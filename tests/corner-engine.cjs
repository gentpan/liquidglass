// node tests/corner-engine.cjs [--all]
const path = require('node:path');
const { chromium, webkit, firefox } = require('playwright');

async function inspect() {
  const { createGlass, renderLensMap } = await import('/liquid-glass.js');
  const check = (condition, name) => { if (!condition) throw Error(name); };
  const waitFor = async fn => {
    for (let i = 0; i < 90 && !fn(); i++) await new Promise(requestAnimationFrame);
    check(fn(), 'Map did not settle');
  };
  const box = { x:0, y:0, width:96, height:64, radius:32 };
  const pixels = (options, lighting) => {
    const {canvas,width,height} = renderLensMap({ ...box, ...options },1,{ lighting });
    const data = canvas.getContext('2d').getImageData(0,0,width,height).data;
    return (x,y,c=3) => data[(y*width+x)*4+c];
  };
  const png = opts => renderLensMap({ ...box, ...opts }).canvas.toDataURL();
  check(png({}) === png({cornerK:1}), 'Default circular lens');
  check(png({squircle:true}) === png({cornerK:2}), 'Legacy squircle');
  check(png({cornerK:0}) === png({}) && png({cornerK:4}) === png({squircle:true}), 'Clamped K');
  check(png({squircle:true,cornerK:NaN}) === png({cornerK:2}), 'Invalid K');
  for (const k of [1,1.16,1.34,1.46,2]) {
    const n = 2**k;
    const opts = { cornerK:k, bezel:1, curvature:2, specular:1, specularWidth:10 };
    const pixel = pixels(opts);
    const group = pixels({ ...opts, contours:[box] });
    const rotated = pixels({ ...opts, width:64, height:96, contours:[
      { ...box, transform:[0,1,-1,0,64,0] }
    ] });
    for (let y=0; y<32; y++) for (let x=0; x<32; x++) {
      const d = ((31.5-x)**n + (31.5-y)**n)**(1/n);
      const alpha = 255*Math.min(1,Math.max(0,32.5-d));
      check(Math.abs(pixel(x,y)-alpha) <= 1, 'Single corner '+k);
      check(Math.abs(group(x,y)-alpha) <= 1, 'Joined corner '+k);
      check(Math.abs(rotated(63-y,x)-alpha) <= 1, 'Transformed corner '+k);
    }
    // The gradient of the same contour drives both displacement and lighting.
    for (const field of [pixel,pixels(opts,'basis')]) {
      const x = Math.abs(field(14,6,0)-128), y = Math.abs(field(14,6,1)-128);
      check(Math.abs(x-y*(17.5/25.5)**(n-1)) < 2, 'Surface normal '+k);
    }
  }
  const round = { ...box, cornerK:1 }, square = { ...box, cornerK:2 };
  check(pixels({cornerK:1, contours:[square]})(6,6) === 255, 'Child override');
  check(png({contours:[round,square]}) === png({contours:[square,round]}), 'Order independent');
  const hole = { ...box, x:32, y:32 };
  const cut = extra => pixels({width:160, height:128, cornerK:1.16, cutouts:[{...hole,...extra}]});
  check(cut({})(38,38) === 0 && cut({cornerK:1.16})(38,38) === 255, 'Independent hole');
  check(cut({cornerK:1,transform:[1,0,0,1,32,32]})(38,38) === 255, 'Transformed hole');

  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:0;top:0;width:220px;height:100px';
  document.body.append(host);
  const original = HTMLCanvasElement.prototype.toDataURL;
  let encodes = 0;
  HTMLCanvasElement.prototype.toDataURL = function(...args) {
    encodes++;
    return original.apply(this,args);
  };
  const lens = createGlass(host,{...box, cornerK:1.16, mapScale:1, lightAngle:15, clip:true, sync:true});
  const hits = x => document.elementFromPoint(x,6) === host;
  try {
    check(!hits(6) && hits(14), 'Soft clip');
    const first = encodes;
    lens.update({x:30,lightAngle:90});
    check(encodes === first && !hits(14) && hits(44), 'Moving clip, same optical maps');
    lens.update({cornerK:2});
    check(encodes === first+2 && hits(36), 'Changed clip and both maps');
    lens.update({cornerK:1.16});
    check(encodes === first+2 && !hits(36), 'Reused original maps');
    lens.update({cornerK:undefined,squircle:true});
    check(encodes === first+2 && hits(36), 'Legacy and explicit corners share maps');
  } finally {
    HTMLCanvasElement.prototype.toDataURL = original;
    lens.destroy();
  }
  check(!host.style.clipPath, 'Clip restored');
  const backdrop = createGlass(host,{...box, mode:'backdrop', cornerK:1.16, clip:true, sync:true});
  check(!hits(6) && hits(14), 'Backdrop clip');
  backdrop.update({cornerK:2});
  check(hits(6), 'Backdrop clip updated');
  backdrop.destroy();

  const native = CSS.supports('corner-shape','superellipse(1.16)');
  const frame = document.createElement('div');
  document.body.append(frame);
  const bind = k => {
    if (native) {
      frame.style.borderRadius = '32px';
      frame.style.cornerShape = 'superellipse('+k+')';
    } else {
      frame.style.clipPath = 'inset(0)';
      frame.style.setProperty('--_lg-k',k);
      frame.style.setProperty('--_lg-r','32px');
    }
  };
  bind(1.16);
  const glass = createGlass(host,{...box, cornerFrame:frame, mapScale:1, sync:true});
  const current = () => document.getElementById(glass.filterId)?.querySelector('feImage')?.getAttribute('href');
  for (const k of [1.16,1.34,1.46,2,1.16]) {
    bind(k);
    glass.flush();
    check(glass.params.cornerK === k && glass.params.radius === box.radius, 'CSS frame '+k);
    const expected = renderLensMap({...box,cornerK:k},1,{normalizedSpecular:true}).canvas.toDataURL();
    await waitFor(() => current() === expected);
  }
  // A percentage belongs to the frame's untransformed border box. Check
  // the encoded optical map itself after a resize, not just the CSS clip.
  bind(2);
  host.style.height = '200px';
  frame.style.transform = 'scale(.75,1.2)';
  for (const [width,height,value,radius] of [
    [160,160,'50%',80], [128,128,'50%',64], [160,96,'25%',24], [160,96,'25% 32px',32]
  ]) {
    frame.style.width = width+'px';
    frame.style.height = height+'px';
    if (native) frame.style.borderTopLeftRadius = value;
    else frame.style.setProperty('--_lg-r',value);
    glass.update({width,height});
    glass.flush();
    check(glass.params.radius === radius, 'Percentage radius '+value+' on '+width+'x'+height);
    const expected = renderLensMap({ ...box,width,height,radius,cornerK:2 },1,{normalizedSpecular:true}).canvas.toDataURL();
    await waitFor(() => current() === expected);
  }
  if (!native) {
    frame.style.clipPath = 'none';
    glass.flush();
    check(glass.params.radius === 0, 'No inherited clip on a plain box');
  }
  glass.destroy();
  host.remove();
  frame.remove();
}

(async () => {
  const all = process.argv.includes('--all');
  for (const type of all ? [chromium,webkit,firefox] : [chromium]) {
    const browser = await type.launch(all && type === chromium ? {channel:'chrome'} : {});
    try {
      const page = await browser.newPage();
      await page.route('**/*', route => new URL(route.request().url()).pathname === '/liquid-glass.js'
        ? route.fulfill({contentType:'text/javascript',path:path.resolve(__dirname,'../lib/liquid-glass.js')})
        : route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
      await page.goto('http://localhost/');
      await page.evaluate(inspect);
      console.log('ok   '+type.name()+' continuous corners, optical normals, clips, cutouts and map reuse');
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode=1; });
