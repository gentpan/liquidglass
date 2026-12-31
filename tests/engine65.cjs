// node tests/engine65.cjs [--all] -- deterministic frame scheduling and real pixel readbacks.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit, firefox } = require('playwright');

async function inspect() {
  const { createGlass, renderLensMap, createSpring } = await import('/liquid-glass.js');
  const { createGlassRenderer } = await import('/glass-webgl.js');
  const result = {};
  const waitFor = async fn => {
    for (let i=0; i<90 && !fn(); i++) await new Promise(requestAnimationFrame);
    if (!fn()) throw Error('Lens did not settle');
  };
  const target = document.createElement('div');
  target.style.cssText = 'width:320px;height:320px;filter:grayscale(1);backdrop-filter:blur(2px);clip-path:inset(3px)';
  document.body.append(target);
  const styles = () => [target.style.filter,target.style.backdropFilter,target.style.clipPath];
  const initial = styles();
  let suspended = true;
  const sizes = [], encode = HTMLCanvasElement.prototype.toDataURL;
  HTMLCanvasElement.prototype.toDataURL = function(...args) {
    sizes.push([this.width,this.height]);
    return encode.apply(this,args);
  };
  try {
    const g = createGlass(target,{width:144,height:96,sync:true,quality:'auto',clip:true,suspended:()=>suspended});
    g.flush();
    result.suspended = sizes.length;
    suspended = false;
    g.flush();
    await waitFor(()=>target.style.filter.includes('#lg'));
    let clock = 1200;
    performance.now = () => clock;
    try {
      for (let i=1; i<=12; i++) {
        clock += 33;
        g.update({x:i, y:i, refraction:i});
      }
    } finally { delete performance.now; }
    result.move = sizes.slice();
    g.update({quality:'low'});
    g.update({quality:'high'});
    result.dynamic = sizes.length;
    g.update({width:0});
    result.empty = JSON.stringify(styles()) === JSON.stringify(initial);
    g.update({width:144});
    await waitFor(()=>target.style.filter.includes('#lg'));
    g.destroy();
    result.restore = JSON.stringify(styles()) === JSON.stringify(initial);
    const next = createGlass(target,{width:144,height:96,clip:true,sync:true});
    await waitFor(()=>target.style.filter.includes('#lg'));
    target.style.filter = 'grayscale(0.5)';
    target.style.clipPath = 'inset(8px)';
    next.destroy();
    result.external = [target.style.filter,target.style.clipPath];
  } finally {
    HTMLCanvasElement.prototype.toDataURL=encode;
    target.remove();
  }
  const hole = { x:48, y:24, width:32, height:32, radius:16 };
  const lens = {width:128,height:80,radius:20,squircle:true,cutouts:[hole],lightAngle:0};
  const sample = options => {
    const ctx = renderLensMap(options).canvas.getContext('2d');
    return (x,y) => ctx.getImageData(x,y,1,1).data;
  };
  const map=sample(lens);
  const group=sample({...lens,mergeDistance:12,contours:[
    {x:0,y:0,width:62,height:80,radius:20},{x:66,y:0,width:62,height:80,radius:20}
  ]});
  result.hole = [map(64,40)[3],group(64,40)[3],map(45,40)[3],map(47,40)[0]<128,
    map(80,40)[0]>128,map(47,40)[2]>map(80,40)[2]];
  const smooth=sample({...lens,cutoutSmooth:8,cutouts:[{...hole,y:-16,radius:0}]});
  result.notch=[smooth(64,5)[3],smooth(47,0)[3]<255,smooth(45,45)[3]];
  const panel=document.createElement('div');
  panel.style.cssText='width:128px;height:80px;mask-image:linear-gradient(black,white)!important';
  document.body.append(panel);
  const oldMask=panel.style.maskImage;
  const punched=createGlass(panel,{...lens,maskTarget:panel,sync:true,fit:true});
  await waitFor(()=>panel.style.maskImage.startsWith('url('));
  const holeMask=panel.style.maskImage;
  punched.update({cutouts:[]});
  await waitFor(()=>panel.style.maskImage!==holeMask);
  punched.update({cutouts:[hole]});
  await waitFor(()=>panel.style.maskImage===holeMask);
  punched.destroy();
  result.mask=[panel.style.maskImage===oldMask,panel.style.getPropertyPriority('mask-image')];
  panel.remove();
  const raf = window.requestAnimationFrame, cancel = window.cancelAnimationFrame;
  let frames = new Map(), time = 0, id = 0;
  window.requestAnimationFrame = f=>{frames.set(++id,f);return id};
  window.cancelAnimationFrame = id=>frames.delete(id);
  performance.now = ()=>time;
  try {
    const step = dt=>{
      time += dt;
      const batch=frames;
      frames=new Map();
      for(const fn of batch.values()) fn(time);
    };
    const group=Array.from({length:80},()=>createSpring(0,()=>{}));
    group.forEach(s=>s.set(1));
    result.frames=[frames.size];
    group.forEach(s=>s.stop());
    result.frames.push(frames.size);
    const tiny = createSpring(0,()=>{},{mass:.1});
    tiny.set(1);
    for(let i=0;i<60;i++) step(1000/60);
    result.tiny = [tiny.value,frames.size];
    tiny.stop();
    const run = hz=>{
      const modes = [2,20,44].map(damping=>createSpring(0,()=>{},{stiffness:100,damping}));
      modes.forEach(s=>s.set(1));
      for(let i=0;i<hz/10;i++) step(1000/hz);
      modes.forEach(s=>s.set(.5));
      for(let i=0;i<hz/10;i++) step(1000/hz);
      const values=modes.map(s=>s.value.toFixed(6));
      modes.forEach(s=>s.stop());
      return JSON.stringify(values);
    };
    result.rates = new Set([30,60,120].map(run)).size;
    const invalid=createSpring(0,()=>{},{stiffness:Infinity,damping:-1,mass:0});
    invalid.set(1);
    for(let i=0;i<120;i++) step(1000/60);
    result.invalid=[invalid.value,frames.size];
    invalid.stop();
    const callbacks=[];
    const first=createSpring(0,()=>{callbacks.push('first');second.stop()});
    const second=createSpring(0,()=>callbacks.push('second'));
    first.set(1);
    second.set(1);
    step(20);
    first.stop();
    result.cancel=[...callbacks,frames.size];
  } finally {
    window.requestAnimationFrame=raf;
    window.cancelAnimationFrame=cancel;
    delete performance.now;
  }
  const output=document.createElement('canvas'), source=document.createElement('canvas');
  const width=320,height=256;
  output.style.cssText='width:320px;height:256px';
  document.body.append(output);
  source.width=width;
  source.height=height;
  const ctx=source.getContext('2d');
  ctx.fillRect(0,0,width,height);
  ctx.fillStyle='white';
  for(let x=0;x<width;x+=4) ctx.fillRect(x,0,2,height);
  const renderer=createGlassRenderer(output,source,{mergeDistance:16,pixelRatio:1});
  const gl=output.getContext('webgl2')||output.getContext('webgl');
  function image(boxes,blurGradient='bottom') {
    renderer.setLenses(boxes.map(box=>({...box,chroma:0,specular:0,refraction:0,blur:12,blurGradient})));
    renderer.render();
    const data=new Uint8Array(width*height*4);
    gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);
    if(gl.getError()) throw Error('WebGL readback');
    return (x,y,c=0)=>data[4*((height-y-1)*width+x)+c];
  }
  const a={x:16,y:24,width:64,height:64,radius:12,squircle:true};
  const b={...a,x:84},c={...a,x:180,y:24,height:160};
  function stable(left,right) {
    for(let y=34;y<78;y++) for(let x=26;x<74;x++)
      if(Math.abs(left(x,y)-right(x,y))>1) return false;
    return true;
  }
  result.split=['top','bottom'].map(dir=>{
    const before=image([a,b,c],dir);
    return stable(before,image([a,b,{...c,x:181}],dir)) &&
      stable(before,image([c,b,a],dir)) && stable(before,image([a,b],dir));
  });
  // A joined neighbour may overlap a subtractive contour. The hole must
  // expose the unblurred stripe through the entire group.
  const panelLens={...lens,x:8,y:8};
  const neighbour={...a,x:64,y:8};
  const whole=image([{...panelLens,cutouts:[]}],null);
  const single=image([panelLens],null);
  const pair=image([neighbour,panelLens],null);
  const moved=image([neighbour,{...panelLens,cutouts:[{...hole,x:12}]}],null);
  result.glCut=[whole(72,48)<245,single(72,48),pair(72,48),moved(72,48)<245,moved(36,48)];
  const img=new Image();
  const load=async color=>{
    ctx.fillStyle=color;
    ctx.fillRect(0,0,width,height);
    const loaded=new Promise(resolve=>{img.onload=resolve});
    img.src=source.toDataURL();
    await loaded;
    await img.decode();
  };
  await load('red');
  renderer.setSource(img);
  renderer.start();
  result.resume=[image([])(0,0)];
  renderer.stop();
  await load('blue');
  renderer.start();
  const next=image([]);
  result.resume.push(next(0,0),next(0,0,2));
  renderer.destroy();
  output.remove();
  const sheet=document.createElement('div');
  sheet.style.cssText='background:white;width:256px;height:128px';
  document.body.append(sheet);
  createGlass(sheet,{sync:true,x:48,y:16,width:128,height:96,radius:46,chroma:0,refraction:0,specular:0,mapScale:1});
  await waitFor(()=>sheet.style.filter.includes('#lg'));
  return result;
}

(async()=>{
  for(const type of process.argv.includes('--all')?[chromium,webkit,firefox]:[chromium]){
    const browser=await type.launch(type===chromium && process.argv.includes('--all') ? {channel:'chrome'} : {});
    try {
      const p=await browser.newPage({viewport:{width:700,height:480},deviceScaleFactor:1,reducedMotion:'no-preference'});
      await p.route('**/*',route=>{
        const {pathname}=new URL(route.request().url());
        if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><body style="background:black;margin:0"></body>'});
        if(['/liquid-glass.js','/glass-webgl.js'].includes(pathname))
          return route.fulfill({contentType:'text/javascript',path:path.resolve(__dirname,'../lib',pathname.slice(1))});
        return route.abort();
      });
      await p.goto('http://localhost/');
      const result=await p.evaluate(inspect);
      await p.waitForTimeout(370);
      const capture=await p.screenshot({clip:{x:0,y:0,width:256,height:128}});
      result.white=await p.evaluate(async base64=>{
        const img=new Image();
        img.src='data:image/png;base64,'+base64;
        await img.decode();
        const canvas=document.createElement('canvas');
        canvas.width=256;
        canvas.height=128;
        const ctx=canvas.getContext('2d');
        ctx.drawImage(img,0,0);
        return ctx.getImageData(0,0,256,128).data.every(n=>n===255);
      },capture.toString('base64'));
      assert.deepEqual(result,{
        suspended:0,move:[[144,96]],dynamic:2,empty:true,restore:true,external:['grayscale(0.5)','inset(8px)'],
        hole:[0,0,255,true,true,true],notch:[0,true,255],mask:[true,'important'],
        frames:[1,0],tiny:[1,0],rates:1,invalid:[1,0],cancel:['first',0],
        split:[true,true],glCut:[true,255,255,true,255],resume:[255,0,255],white:true
      });
      console.log('ok   '+type.name()+' coverage, cleanup, cutouts, animation, WebGL gradients and restart');
    } finally {await browser.close()}
  }
})().catch(error=>{console.error(error);process.exitCode=1});
