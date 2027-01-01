// node tests/morph-page.cjs [--all]
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium,webkit,firefox} = require('playwright');

const fixture = `<!doctype html><meta charset="utf-8">
<style>
  body {margin:0;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;gap:30px}
  #wall {position:fixed;inset:0;background:linear-gradient(40deg,#111,#075ce5)}
</style>
<div id="wall"></div>
<lg-page-control backdrop="#wall" count="12"></lg-page-control>
<lg-morph backdrop="#wall"><button slot="trigger">Open</button>
  <button>Decrease</button><output>20</output><button>Increase</button><button data-lg-close>Close</button>
</lg-morph>
<script type="module" src="/components.js"></script>`;

async function check(browser) {
  const page = await browser.newPage({viewport:{width:420,height:540},reducedMotion:'no-preference'});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const name = new URL(route.request().url()).pathname.slice(1);
    if (!name) return route.fulfill({contentType:'text/html',body:fixture});
    if (!['components.js','liquid-glass.js'].includes(name)) return route.abort();
    return route.fulfill({path:path.resolve(__dirname,'../lib',name)});
  });
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>document.querySelector('lg-morph').surface?.copy?.offsetWidth);
  const pager = page.locator('lg-page-control');
  const morph = page.locator('lg-morph');
  for (const dir of ['ltr','rtl']) {
    for (const [width,count] of [[420,12],[240,128]]) {
      await page.setViewportSize({width,height:540});
      const samples = await pager.evaluate((p,{dir,count})=>{
        p.dir = dir;
        p.count = count;
        p.status.style.fontSize = count>100 ? '16px' : '';
        return [8,9,count-1].map(i=>{
          p.index = i;
          const dots = p.dots.getBoundingClientRect();
          return [p.offsetWidth,dots.left,dots.width,p.status.offsetWidth];
        });
      },{dir,count});
      for (const row of samples) {
        assert.deepEqual(row,samples[0],dir+' moved on a digit boundary');
        assert.ok(row[0]<=width && row[2]>0);
      }
      assert.equal(await pager.getAttribute('aria-valuetext'),count+' / '+count);
    }
  }

  for (const width of [420,240]) {
    await page.setViewportSize({width,height:540});
    const result = await morph.evaluate(async m=>{
      const settle = ()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      await settle();
      const {frame,surface} = m;
      const samples = [], encoded = [];
      const clip = getComputedStyle(m.trigger).clipPath;
      const save = HTMLCanvasElement.prototype.toDataURL;
      HTMLCanvasElement.prototype.toDataURL = function(...args) {
        encoded.push([this.width,this.height]);
        return save.apply(this,args);
      };
      try {
        for (const open of [true,false]) {
          const before = frame.getBoundingClientRect();
          m.open = open;
          const animations = m.getAnimations({subtree:true});
          animations.forEach(a=>a.pause());
          for (const ms of [0,35,100,220]) {
            animations.forEach(a=>{a.currentTime=ms;});
            await settle();
            const {left,width,height} = frame.getBoundingClientRect();
            const copy = surface.copy.getBoundingClientRect();
            const {mapWidth,mapHeight} = surface.glass.params;
            samples.push({ms,from:before.width,x:before.left,left,width,height,
              rendered:[frame,surface.tint,surface.corner,surface.shadow].map(n=>[n.offsetWidth,n.offsetHeight]),
              map:[mapWidth,mapHeight],target:[m.offsetWidth,m.offsetHeight],copy:[copy.x,copy.y],
              clipped:open || getComputedStyle(m.trigger).clipPath===clip,
              overflow:document.documentElement.scrollWidth-innerWidth});
          }
        }
      } finally { HTMLCanvasElement.prototype.toDataURL = save; }
      return {samples,encoded};
    });
    assert.ok(result.encoded.length<=2,'encoded intermediate maps '+JSON.stringify(result.encoded));
    for (const s of result.samples) {
      if (!s.ms) assert.ok(Math.abs(s.from-s.width)<1 && Math.abs(s.x-s.left)<1,'reversal jumped');
      for (const [w,h] of s.rendered)
        assert.ok(Math.abs(w-s.width)<1 && Math.abs(h-s.height)<1,'stretched frame');
      assert.deepEqual(s.map,s.target,'optics followed intermediate geometry');
      assert.ok(s.copy.every(v=>Math.abs(v)<1),'misaligned backdrop');
      assert.ok(s.clipped,'trigger lost its corner clip');
      assert.equal(s.overflow,0);
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>!document.querySelector('lg-morph').motion);
    assert.ok(await morph.evaluate(m=>!m.getAnimations({subtree:true}).length && !m.surface.mapSize));
    await page.emulateMedia({reducedMotion:'no-preference'});
  }
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  for (const engine of process.argv.includes('--all') ? [chromium,webkit,firefox] : [chromium]) {
    const browser = await engine.launch();
    try {
      await check(browser);
      console.log('ok   '+engine.name()+' stable page markers and unscaled morph transitions');
    } finally { await browser.close(); }
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
