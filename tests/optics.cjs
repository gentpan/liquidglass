// Run with node tests/optics.cjs. Add --all to include WebKit and Firefox.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit, firefox } = require('playwright');

async function inspect() {
  const { renderLensMap, createGlass } = await import('/liquid-glass.js');
  const { createGlassRenderer } = await import('/glass-webgl.js');
  const result = {};
  const frame = () => new Promise(requestAnimationFrame);
  const until = async predicate => {
    for (let i=0; i<80 && !predicate(); i++) await frame();
    if (!predicate()) throw Error('Map did not settle');
  };

  const first = { x:16, y:24, width:64, height:64, radius:20 };
  const second = { ...first, x:84 };
  const third = { ...first, x:228 };
  const tiny = { ...third, width:8, height:8, radius:4 };
  const width = 320, height = 184;
  function map(contours, options) {
    const {canvas} = renderLensMap({ width, height, contours, mergeDistance:16, ...options });
    const ctx = canvas.getContext('2d');
    return (x,y) => ctx.getImageData(x,y,1,1).data;
  }
  const base = map([first,second]);
  result.localBevel = base(16,56)[0] === map([first,second,tiny])(16,56)[0];
  result.depth = map([first,second],{depth:1})(21,56)[0] > base(21,56)[0];
  // 90° clockwise around the local origin, then translation by (100,20).
  const rotated = map([{x:0,y:0,width:80,height:30,radius:0,transform:[0,1,-1,0,100,20]}]);
  result.rotation = [rotated(85,80)[3],rotated(55,15)[3],rotated(69,80)[3]];
  const host = document.createElement('div');
  host.style.cssText = 'width:142px;height:52px;overflow:hidden';
  document.body.append(host);
  const lens = createGlass(host,{fit:true,cornerFrame:host,lightAngle:0,sync:true,chroma:0});
  const filter = () => document.getElementById(lens.filterId);
  const url = () => filter()?.querySelector('feImage')?.getAttribute('href');
  await until(url);
  const oldMap=url(), markup=filter().innerHTML;
  const encode = HTMLCanvasElement.prototype.toDataURL;
  let calls = 0;
  HTMLCanvasElement.prototype.toDataURL = function(...args) { calls++; return encode.apply(this,args); };
  try {
    for(let i=1;i<=20;i++) lens.update({lightAngle:9*i});
    result.light = [calls,oldMap===url(),markup!==filter().innerHTML];
  } finally { HTMLCanvasElement.prototype.toDataURL = encode; }
  host.style.borderRadius = '24px';
  if (CSS.supports('corner-shape','squircle')) host.style.cornerShape = 'squircle';
  lens.flush();
  await until(() => oldMap !== url());
  lens.update({dispersion:.65});
  await until(() => filter()?.querySelector('feImage')?.hasAttribute('href'));
  result.dispersionPasses = filter().querySelectorAll('feDisplacementMap').length;
  lens.destroy();
  host.remove();

  const source=document.createElement('canvas'), out=document.createElement('canvas');
  source.width=width;
  source.height=height;
  out.style.cssText='width:320px;height:184px';
  document.body.append(out);
  const ctx=source.getContext('2d');
  const renderer=createGlassRenderer(out,source,{mergeDistance:16,pixelRatio:1});
  const gl=out.getContext('webgl2') || out.getContext('webgl');
  const image=(boxes,opt={})=>{
    renderer.setLenses(boxes.map(box=>({...box,chroma:0,specular:0,refraction:0,...opt})));
    renderer.render();
    const data=new Uint8Array(width*height*4);
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);
    if(gl.getError()) throw Error('GL readback');
    return (x,y,c=0)=>data[4*((height-y-1)*width+x)+c];
  };
  const identical=(a,b,c=0,tolerance=0)=>{
    for(let y=0;y<112;y++) for(let x=0;x<160;x++)
      if(Math.abs(a(x,y,c)-b(x,y,c))>tolerance) return false;
    return true;
  };
  const square=[first,second,third].map(a=>({...a,radius:0}));
  const pair=image(square.slice(0,2),{opaque:true});
  const triple=image(square,{opaque:true});
  const adjacent=image([...square.slice(0,2),{...square[0],x:152}],{opaque:true});
  result.padding = [identical(pair,triple,3),pair(81,21,3),adjacent(81,21,3)];
  ctx.fillRect(0,0,width,height);
  renderer.markSourceDirty();
  const light={specular:1,lightAngle:-90};
  result.highlights = identical(image([first,second],light),image([first,second,third],light));
  const noBack=image([first],{...light,specularSecondary:0});
  const brightBack=image([first],{...light,specularSecondary:1});
  result.secondary=brightBack(48,87)>noBack(48,87)+60;
  ctx.fillStyle='white';
  ctx.fillRect(0,0,width,24);
  renderer.markSourceDirty();
  const bounce=image([first],{reflection:1});
  result.reflection=bounce(48,24)>20 && bounce(48,56)===0 && bounce(48,23)===255;
  for (let x=0;x<width;x+=4) ctx.fillRect(x,0,2,height);
  renderer.markSourceDirty();
  const stack={...first,y:92};
  const gradient={blur:12,blurGradient:'bottom'};
  result.gradient=identical(image([first,stack],gradient),image([stack,first],gradient));
  // Separate draws quantize coverage to 8 bits in the map, unlike the
  // analytic pair. Allow one level of antialiasing error at the crossover.
  result.split=identical(image([first,{...stack,y:120}],gradient),image([first,{...stack,y:121}],gradient),0,1);
  result.duplicate=identical(image([first,stack],gradient),image([first,stack,first],gradient));
  result.size=identical(image([first,second,third],{refraction:16}),image([first,second,tiny],{refraction:16}));
  const fringe=image([first],{refraction:12,dispersion:.85});
  result.fringe=Array.from({length:12},(_,i)=>Math.abs(fringe(16+i,56,0)-fringe(16+i,56,2))).some(x=>x>40)
    && fringe(48,56,0)===fringe(48,56,2);
  renderer.destroy();

  // Exercise the native video branch with a controlled frame producer,
  // including a callback queued just before swapping sources. Substitute
  // the canvas only at upload time so this test needs no codec or fixtures.
  const movie = document.createElement('video');
  let callback, serial=0, uploads=0, time=1, paused=false;
  Object.defineProperties(movie,{
    readyState:{value:4}, paused:{get:()=>paused}, currentTime:{get:()=>time},
    requestVideoFrameCallback:{value:fn=>{callback=fn;return ++serial;}},
    cancelVideoFrameCallback:{value:()=>{callback=null;}}
  });
  const media=createGlassRenderer(out,movie,{pixelRatio:1});
  media.setLenses([first]);
  const upload=gl.texImage2D;
  gl.texImage2D=function(...args) {
    if (args[5]===movie || args[5]===source) {
      uploads++;
      args[5]=source;
    }
    return upload.apply(this,args);
  };
  try {
    media.render();
    for(let i=0;i<12;i++){
      time+=.02;
      media.updateLens(0,{x:16+i});
      media.render();
    }
    result.video=[uploads];
    callback();
    media.render();
    media.render();
    result.video.push(uploads);
    media.markSourceDirty();
    media.render();
    result.video.push(uploads);
    paused=true;
    time=8;
    media.render();
    result.video.push(uploads);
    const stale=callback;
    media.setSource(source);
    media.render();
    stale();
    media.render();
    result.video.push(uploads,callback===null);
  } finally {
    gl.texImage2D=upload;
    media.destroy();
  }

  // Controlled animation timestamps measure the state machine, not hardware throughput.
  const raf=window.requestAnimationFrame, cancel=window.cancelAnimationFrame;
  let id=0, now=100, clock=now;
  const callbacks=new Map();
  window.requestAnimationFrame=f=>{ callbacks.set(++id,f);return id; };
  window.cancelAnimationFrame=i=>callbacks.delete(i);
  performance.now=()=>clock;
  try {
    const r=createGlassRenderer(out,source,{quality:'auto',pixelRatio:2});
    r.setLenses([first]);
    r.start();
    function step(n,dt,busy=false) {
      for(let i=0;i<n;i++){
        clock=busy ? now : now+dt-1;
        r.updateLens(0,{x:first.x+i%2});
        const queue=[...callbacks.values()];
        callbacks.clear();
        now+=dt;
        clock=now;
        for(const f of queue) f(now);
      }
      return out.width;
    }
    result.quality=[step(1,33),step(24,33),step(1,2000),step(14,33,true),step(1,2000)];
    r.destroy();
  } finally {window.requestAnimationFrame=raf;window.cancelAnimationFrame=cancel;delete performance.now}
  return result;
}

async function run() {
  const all = process.argv.includes('--all') || process.env.OPTICS_ALL;
  const engines = all ? [[chromium,{channel:'chrome'}],[webkit,{}],[firefox,{}]] : [[chromium,{}]];
  for(const [type, options] of engines) {
    const browser=await type.launch(options);
    try {
      const page=await browser.newPage({viewport:{width:390,height:844}});
      await page.route('**/*',route=>{
        const url=new URL(route.request().url());
        if(url.pathname==='/') return route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'});
        if(['/liquid-glass.js','/glass-webgl.js'].includes(url.pathname))
          return route.fulfill({contentType:'text/javascript',path:path.resolve(__dirname,'../lib',url.pathname.slice(1))});
        return route.abort();
      });
      await page.goto('http://localhost/');
      assert.deepEqual(await page.evaluate(inspect),{
        localBevel:true,depth:true,rotation:[255,0,0],light:[0,true,true],dispersionPasses:3,
        padding:[true,255,255],highlights:true,secondary:true,reflection:true,gradient:true,split:true,duplicate:true,size:true,
        fringe:true,video:[1,2,3,4,5,true],quality:[640,640,640,320,640]
      });
      console.log('ok   '+type.name()+' optics, lighting, transformed contours and frame scheduling');
    } finally { await browser.close(); }
  }
}
run().catch(err=>{console.error(err);process.exitCode=1;});
