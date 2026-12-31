// node tests/corner-sliders.cjs [--all]
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium, webkit, firefox} = require('playwright');

const fixture = `<!doctype html>
<style>
  body {margin:64px;background:#aaa}
  lg-range-slider,lg-slide-confirm {width:336px;margin:24px;display:block}
</style>
<form>
  <lg-range-slider id="pair" value="20" end="75" name="limit" dir="rtl"
    start-label="From" end-label="To"></lg-range-slider>
  <lg-slide-confirm id="slide" strict>Approve</lg-slide-confirm>
</form>
<script type="module" src="/lib/components.js"></script>`;

async function check(browser) {
  const page=await browser.newPage({reducedMotion:'reduce'});
  const errors=[];
  page.setDefaultTimeout(6000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const {pathname}=new URL(route.request().url());
    if (pathname==='/') return route.fulfill({contentType:'text/html',body:fixture});
    if (['/lib/components.js','/lib/liquid-glass.js'].includes(pathname))
      return route.fulfill({contentType:'text/javascript',path:path.join(__dirname,'..',pathname)});
    return route.abort();
  });
  await page.goto('http://localhost/');
  const pair=page.locator('#pair'), slide=page.locator('#slide');
  await page.waitForFunction(()=>pair.controlWidth && pair.highGlass?.filterId && slide.glass?.filterId);
  // Both native sliders stay independently operable under the joined frame.
  await pair.evaluate(r=>r.values=[40,50]);
  const joined=await pair.evaluate(r=>[
    r.hasAttribute('data-joined'),r.highCorner.style.opacity,r.corner.offsetWidth,r.glass.params.mapWidth,
    new FormData(r.closest('form')).getAll('limit')
  ]);
  assert.deepEqual(joined,[true,'0',66,66,['40','50']]);
  for(const [profile,k,track,handle] of [['soft',1.16,28,24],['classic',2,22,22]]) {
    await page.evaluate(value=>document.body.dataset.lgShape=value,profile);
    await page.waitForFunction(expected=>[pair.glass,pair.highGlass,slide.glass]
      .every(g=>g.params.cornerK===expected),k);
    const sample=await page.evaluate(()=>{
      const read=node=>{
        const s=getComputedStyle(node),r=parseFloat(s.getPropertyValue('--_lg-r'));
        const clipped=s.clipPath!=='none'||parseFloat(s.borderTopLeftRadius)>0;
        return clipped ? [parseFloat(s.getPropertyValue('--_lg-k')),Math.min(r,node.offsetHeight/2)] : null;
      };
      return [pair.corner,pair.shadow,pair.thumb,pair.highCorner,pair.highShadow,pair.highThumb,
        slide.sweepTrack,slide.corner,slide.shadow].map(read);
    });
    assert.deepEqual(sample,[...Array(6).fill([k,12]),[k,track],[k,handle],[k,handle]]);
  }
  await page.getByRole('slider',{name:'From'}).press('End');
  assert.deepEqual(await pair.evaluate(r=>r.values),[50,50]);
  await page.getByRole('slider',{name:'To'}).press('End');
  assert.deepEqual(await pair.evaluate(r=>[r.values,r.hasAttribute('data-joined'),r.highCorner.style.opacity]),
    [[50,100],false,'1']);

  // Switching the preset during a drag must change the optics, not the
  // confirmation threshold, travel or active pointer.
  const box=await slide.boundingBox();
  const x=box.x+28,y=box.y+28,distance=box.width-56;
  for (const [fraction,state] of [[.93,'idle'],[.95,'success']]) {
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+distance*fraction,y,{steps:5});
    await slide.evaluate(el=>el.dataset.lgShape='soft');
    await page.waitForFunction(()=>slide.glass.params.cornerK===1.16 && slide.hasAttribute('dragging'));
    assert.ok(Math.abs(await slide.evaluate(el=>el.progress.value)-fraction)<.01);
    await page.mouse.up();
    await page.waitForFunction(expected=>slide.state===expected,state);
    assert.deepEqual(await slide.boundingBox(),box);
  }
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  for(const engine of process.argv.includes('--all')?[chromium,webkit,firefox]:[chromium]){
    const browser=await engine.launch();
    try {
      await check(browser);
      console.log('ok   '+engine.name()+' fused slider contours and slide-to-confirm travel');
    } finally {await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
