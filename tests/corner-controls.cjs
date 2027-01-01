// node tests/corner-controls.cjs [--all] — standalone module and the bundled homepage.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium, webkit, firefox} = require('playwright');

const fixture = `<!doctype html>
<style>
  #wall {position:fixed;inset:0;background:linear-gradient(120deg,#111,#075ce5,#eee)}
  main {position:relative;display:grid;grid-template-columns:repeat(2,360px);gap:20px;align-items:center;justify-items:start}
  lg-panel {padding:16px} lg-dock button {height:40px}
</style>
<main data-lg-backdrop="#wall">
  <div id="wall"></div>
  <lg-switch>Wi-Fi</lg-switch>
  <lg-slider value="37" label="Brightness"></lg-slider>
  <lg-segmented label="Period"><button value="d">Day</button><button value="w">Week</button></lg-segmented>
  <lg-button>Start</lg-button>
  <lg-action-button>Save changes</lg-action-button>
  <lg-search label="Search"></lg-search>
  <lg-navbar><button aria-current="page">Feed</button><button>Saved</button></lg-navbar>
  <lg-tabbar><button aria-current="page">Home</button><button>Library</button></lg-tabbar>
  <lg-tabs label="Settings"><button value="a">First</button><button value="b">Second</button>
    <div data-panel="a">Appearance</div><div data-panel="b">Sounds</div></lg-tabs>
  <lg-toolbar label="Tools"><button>Open</button><button data-extra>Copy</button></lg-toolbar>
  <lg-dock><button>Mail</button><button>Notes</button></lg-dock>
  <lg-panel><lg-button>Nested</lg-button></lg-panel>
  <lg-panel radius="0">Square</lg-panel>
  <lg-panel id="compact" style="height:42px;width:64px;box-sizing:border-box">OK</lg-panel>
</main>
<lg-action-button progress error-label="Erneut versuchen">Speichern</lg-action-button>
<div style="width:144px"><lg-action-button pending-label="Processing" success-label="OK">Save changes</lg-action-button></div>
<script type="module" src="/lib/components.js"></script>`;

// Check the rendered frame and its peers. A matching outer shell alone can
// still leave a square shadow or a different contour when a thumb is pressed.
async function checkLayers(page, rules) {
  const samples = await page.evaluate(rules => {
    const native = CSS.supports('corner-shape', 'superellipse(1.16)');
    const result = [];
    for (const [selector, expected] of rules) {
      const frames = document.querySelectorAll(selector);
      if (!frames.length) throw Error('Missing optical frame: ' + selector);
      for (const frame of frames) {
        const peers = frame.classList.contains('lg-corner') ? frame.parentElement.querySelectorAll(
          ':scope > :is(.lg-surface__tint,.lg-surface__shadow,.lg-lens-shadow,.lg-thumb)') : [];
        const radius = css => native ? css.borderTopLeftRadius : css.getPropertyValue('--_lg-r');
        const expectedRadius = radius(getComputedStyle(frame));
        for (const node of [frame,...peers]) {
          const css = getComputedStyle(node);
          const k = native ? (css.cornerTopLeftShape === 'squircle' ? 2 :
            parseFloat(css.cornerTopLeftShape?.match(/superellipse\(([^)]+)/)?.[1])) :
            parseFloat(css.getPropertyValue('--_lg-k'));
          const clipped = native ? parseFloat(css.borderTopLeftRadius) > 0 : css.clipPath !== 'none';
          result.push({name:selector+' / '+node.className, k, expected, clipped, frame:node===frame,
            radius:radius(css), expectedRadius});
        }
      }
    }
    return result;
  }, rules);
  for (const {name,k,expected,clipped,frame,radius,expectedRadius} of samples) {
    assert.ok(Math.abs(k-expected)<.001, name+' expected K='+expected+', got '+k);
    assert.equal(radius,expectedRadius,name+' inconsistent radius');
    if (frame) assert.ok(clipped, name+' missing clip');
  }
}

// Exercise both the copied homepage backdrop and the docs' standalone
// surface. A scaleX can look the right width but stretch the corner itself.
async function checkActionButtons(page) {
  await page.waitForFunction(() => [...document.querySelectorAll('lg-action-button')]
    .every(c => c.face.tint.offsetWidth));
  for (const preset of ['classic','soft']) {
    const results = await page.evaluate(async preset => {
      document.body.dataset.lgShape = preset;
      const frame = () => new Promise(requestAnimationFrame);
      await frame();
      const results = [];
      for (const c of document.querySelectorAll('lg-action-button')) {
        const {button,face,label} = c;
        const width = button.offsetWidth;
        const read = () => {
          const box = n => n.getBoundingClientRect();
          const center = n => box(n).x + box(n).width / 2;
          results.push({state:c.state,width,actual:button.offsetWidth,available:c.parentElement.clientWidth,
            height:button.offsetHeight,drop:c.drop.offsetWidth,lines:label.offsetHeight,
            center:center(label)-center(face.tint),map:face.glass?.params.mapWidth,
            radius:parseFloat(getComputedStyle(face.tint).getPropertyValue('--_lg-r')),
            layers:[face.corner,face.tint,face.shadow].map(n=>[n.offsetWidth,box(n).width])});
        };
        read();
        c.action = () => Promise.reject(Error('offline'));
        await c.run();
        await frame();
        read();
        let resolve;
        c.action = () => new Promise(r=>{resolve=r;});
        const task = c.run();
        await frame();
        read();
        resolve();
        await task;
        await frame();
        read();
        c.reset();
        await frame();
        read();
      }
      delete document.body.dataset.lgShape;
      return results;
    },preset);
    for (const s of results) {
      const name = preset+' '+s.state+' '+s.available;
      const width = s.width - (['idle','error'].includes(s.state) ? 56 : 0);
      assert.equal(s.actual,s.width,name+' changed button width');
      assert.ok(s.actual <= s.available,name+' overflow');
      assert.equal(s.drop,48,name);
      if (s.available > 200) {
        assert.equal(s.height,48,name);
        assert.ok(s.lines < 30,name+' wrapped label');
      }
      assert.equal(s.radius,preset==='classic'?20:24,name);
      assert.ok(Math.abs(s.center)<1,name+' label off center');
      for (const [layout,rendered] of s.layers) {
        assert.equal(layout,width,name+' wrong frame width');
        assert.ok(Math.abs(rendered-width)<1,name+' stretched contour');
      }
      if (s.map != null) assert.equal(s.map,width,name+' wrong optical map width');
    }
  }
}

async function check(browser) {
  const page = await browser.newPage({viewport:{width:1280,height:860},reducedMotion:'reduce'});
  const errors=[];
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://localhost') return route.abort();
    if (url.pathname === '/') return route.fulfill({contentType:'text/html',body:fixture});
    if (/^\/(lib|assets|images)\//.test(url.pathname) || url.pathname === '/index.html')
      return route.fulfill({path:path.resolve(__dirname,'..',url.pathname.slice(1))});
    return route.abort();
  });
  await page.goto('http://localhost/');
  const rules = [];
  for (const [k,tags] of [
    [1.16,['switch','slider','segmented','button','search']],
    [1.34,['navbar','tabbar','tabs','toolbar','dock']],
  ]) for (const tag of tags) rules.push(['lg-'+tag+' .lg-corner',k]);
  rules.push(['lg-action-button :is(.lg-task__body,.lg-task__drop) > .lg-surface .lg-corner',1.16]);
  rules.push(['lg-panel:not([radius]) > .lg-surface .lg-corner',1.46]);
  rules.push(['lg-switch :is(.lg-switch__track,.lg-switch__fill)',1.16]);
  rules.push(['lg-slider .lg-slider__track',1.16]);
  await page.waitForFunction(() => document.querySelector('lg-panel').surface?.layer.style.filter);
  await checkLayers(page,rules);
  // CSS reduces overlapping radii on native boxes. A polygon must do the
  // same for short panels and for the old slider thumb, even after a resize.
  const polygon = await page.evaluate(() => !CSS.supports('corner-shape','superellipse(1.16)'));
  if (polygon) {
    const panel = page.locator('#compact .lg-corner');
    const cap = el => parseFloat(getComputedStyle(el).getPropertyValue('--_lg-r'));
    assert.equal(await panel.evaluate(cap),21);
    await page.locator('#compact').evaluate(el => el.style.height='36px');
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#compact .lg-corner'))
      .getPropertyValue('--_lg-r').trim()==='18px');
  }
  assert.equal(await page.locator('lg-panel[radius] .lg-surface__tint').evaluate(n =>
    parseFloat(getComputedStyle(n).borderTopLeftRadius)),0);

  // A live preset change without a resize must invalidate the optical map.
  await page.evaluate(() => {
    window.switchMap = () => {
      const id = document.querySelector('lg-switch').glass.filterId;
      return document.getElementById(id)?.querySelector('feImage')?.getAttribute('href');
    };
  });
  await page.waitForFunction(() => window.switchMap());
  await page.evaluate(() => {
    window.softMap = window.switchMap();
    document.querySelector('main').dataset.lgShape = 'classic';
  });
  await page.waitForFunction(() => window.switchMap() && window.switchMap() !== window.softMap);
  await checkLayers(page,[['lg-switch .lg-corner',2],['lg-button .lg-corner',2]]);
  if (polygon) {
    const radii = await page.locator('lg-slider :is(.lg-slider__track,.lg-corner)').evaluateAll(nodes =>
      nodes.map(el => parseFloat(getComputedStyle(el).getPropertyValue('--_lg-r'))));
    assert.deepEqual(radii.sort((a,b)=>a-b),[3,3,12]); // track, refracted copy, thumb
  }
  await page.locator('lg-switch').evaluate(el => el.dataset.lgShape = 'soft');
  await page.waitForFunction(() => window.switchMap() === window.softMap);
  await checkLayers(page,[['lg-switch .lg-corner',1.16],['lg-button .lg-corner',2]]);
  await page.locator('main').evaluate(el => delete el.dataset.lgShape);
  await page.locator('lg-switch input').press('Space');
  await page.locator('lg-slider input').press('ArrowRight');
  await page.locator('lg-segmented > button').first().press('ArrowRight');
  await page.getByRole('tab',{name:'Second'}).click();
  assert.deepEqual(await page.evaluate(() => ['switch','slider','segmented','tabs'].map(tag => {
    const el = document.querySelector('lg-'+tag);
    return tag==='switch' ? el.checked : el.value;
  })),[true,38,'w','b']);
  await checkLayers(page,rules);
  await checkActionButtons(page);

  // The site's .squircle rules and the minified bundle must agree, including
  // the floating panel's nested slider and the moving navbar selection.
  await page.goto('http://localhost/index.html');
  await page.locator('#bend-input').waitFor({state:'attached'});
  const home = [
    ['.topbar__links > lg-navbar .lg-corner',1.34],
    ['.hero__control > .lg-surface .lg-corner',1.46],
    ['#bend .lg-corner',1.16],
  ];
  await checkLayers(page,home);
  await page.locator('#bend-input').hover();
  await page.mouse.down();
  try {
    await page.waitForFunction(() => document.querySelector('#bend').p === 1);
    await checkLayers(page,home);
  } finally { await page.mouse.up(); }
  assert.deepEqual(errors,[]);
  await page.close();
}

(async () => {
  const engines = process.argv.includes('--all') ? [chromium,webkit,firefox] : [chromium];
  for (const engine of engines) {
    const browser = await engine.launch();
    try {
      await check(browser);
      console.log('ok   '+engine.name()+' component contours, live preset changes and homepage glass');
    } finally { await browser.close(); }
  }
})().catch(e=>{console.error(e);process.exitCode=1});
