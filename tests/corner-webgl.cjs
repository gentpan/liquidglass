// node tests/corner-webgl.cjs [--all] — compare the analytic shader and cached textures to the CPU outline.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit, firefox } = require('playwright');

async function inspect() {
  const { createGlassRenderer } = await import('/glass-webgl.js');
  const { renderLensMap } = await import('/liquid-glass.js');
  const width = 240, height = 112, mergeDistance = 12;
  const source = document.createElement('canvas');
  source.width = width;
  source.height = height;
  source.getContext('2d').clearRect(0,0,width,height);
  const a = { x:12, y:24, width:64, height:64, radius:32, cornerK:1.16 };
  const b = { ...a, x:84, cornerK:1.46 }, c = { ...a, x:156, cornerK:1.34 };
  const results = [];
  for (const version of ['webgl2','webgl']) {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'width:240px;height:112px';
    document.body.append(canvas);
    // Pre-create the context to exercise the WebGL 1 fallback as well.
    const gl = canvas.getContext(version,{antialias:false,alpha:true});
    if (!gl) { canvas.remove(); continue; }
    const renderer = createGlassRenderer(canvas,source,{pixelRatio:1,mergeDistance});
    const upload = gl.texImage2D;
    let uploads = 0;
    gl.texImage2D = function(...args) {
      if (gl.getParameter(gl.ACTIVE_TEXTURE) === gl.TEXTURE1) uploads++;
      return upload.apply(this,args);
    };
    const set = boxes => renderer.setLenses(boxes.map(box => ({...box,opaque:true,specular:0,refraction:0,chroma:0})));
    const pixels = new Uint8Array(width*height*4);
    function draw() {
      renderer.render();
      gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      if (gl.getError()) throw Error('WebGL readback failed');
      let area = 0;
      for (let i=3;i<pixels.length;i+=4) area += pixels[i];
      return area;
    }
    // With a transparent source and opaque lenses, output alpha is coverage.
    function compare(contours,cutouts) {
      set(contours);
      draw();
      const map = renderLensMap({width,height,contours,cutouts,mergeDistance}).canvas;
      const cpu = map.getContext('2d').getImageData(0,0,width,height).data;
      let error = 0;
      for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
        error = Math.max(error,Math.abs(cpu[4*(y*width+x)+3]-pixels[4*((height-y-1)*width+x)+3]));
      }
      return error;
    }
    try {
      set([a]);
      const areas = [1,1.16,1.34,1.46,2,1.16,0,3].map(cornerK => {
        renderer.updateLens(0,{cornerK});
        return draw();
      });
      renderer.updateLens(0,{x:15});
      draw();
      const cached = uploads;
      const pair = compare([a,b]);
      const reverse = compare([b,a]);
      const legacy = compare([a,{...b,cornerK:undefined}]);
      const analytic = uploads === cached;
      const group = compare([a,b,c]);
      const separate = compare([c,a]);
      const coincident = compare([a,{...a,cornerK:2}]);
      const holes = [{x:0,y:0,width:42,height:40,radius:20,transform:[0,1,-1,0,52,11]}];
      const punched = [undefined,1.16,2].map(cornerK => {
        const hole = {...holes[0],cornerK};
        const transform = [0,1,-1,0,b.x+52,b.y+11];
        const error = compare([a,{...b,cutouts:[hole]}],[{...hole,transform}]);
        return {error,area:draw()};
      });
      results.push({version,areas,cached,analytic,pair,reverse,legacy,group,separate,coincident,punched});
    } finally {
      gl.texImage2D = upload;
      renderer.destroy();
      canvas.remove();
    }
  }
  return results;
}

(async () => {
  const all = process.argv.includes('--all');
  for (const type of all ? [chromium,webkit,firefox] : [chromium]) {
    const browser = await type.launch(all && type===chromium ? {channel:'chrome'} : {});
    try {
      const page = await browser.newPage();
      await page.route('**/*',route=>{
        const {pathname} = new URL(route.request().url());
        if (pathname==='/') return route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'});
        if (['/liquid-glass.js','/glass-webgl.js'].includes(pathname))
          return route.fulfill({contentType:'text/javascript',path:path.resolve(__dirname,'../lib',pathname.slice(1))});
        return route.abort();
      });
      await page.goto('http://localhost/');
      const results = await page.evaluate(inspect);
      assert.ok(results.length,'WebGL unavailable');
      for (const r of results) {
        const {areas,punched} = r;
        assert.ok(areas.slice(1,5).every((area,i)=>area>areas[i]),JSON.stringify(r));
        assert.equal(areas[1],areas[5]);
        assert.equal(areas[0],areas[6]);
        assert.equal(areas[4],areas[7]);
        assert.equal(r.cached,5);
        assert.ok(r.analytic,'Two-lens movement must not upload new textures');
        for (const error of [r.pair,r.reverse,r.legacy,r.group,r.separate,r.coincident,...punched.map(v=>v.error)])
          assert.ok(error<=1,JSON.stringify(r));
        assert.equal(punched[0].area,punched[2].area);
        assert.ok(punched[1].area>punched[2].area);
      }
      console.log('ok   '+type.name()+' WebGL superellipses, mixed joins, transformed holes and texture reuse');
    } finally { await browser.close(); }
  }
})().catch(error=>{console.error(error);process.exitCode=1});
