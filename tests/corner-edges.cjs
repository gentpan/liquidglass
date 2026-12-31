// Straight internal seams and a sheet that remains flush with the screen.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium,webkit,firefox} = require('playwright');

async function check(browser) {
  const page = await browser.newPage({ viewport:{width:420,height:700}, reducedMotion:'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(6000);
  await page.route('**/*', route => {
    const file = new URL(route.request().url()).pathname;
    if (file === '/') return route.fulfill({contentType:'text/html', body:`<!doctype html>
      <style>
        body { margin: 36px; font: 16px system-ui; }
        #wall { position:fixed; inset:0; z-index:-1; background:linear-gradient(110deg,#111,#075ce5,#eee); }
        main { position:relative; }
      </style>
      <main data-lg-backdrop="#wall">
        <div id="wall"></div>
        <lg-split-button label="Export" menu-label="Options"><button>Copy</button></lg-split-button>
        <lg-sheet snap-points=".3 .6"><button slot="trigger">Show</button>Sheet</lg-sheet>
      </main>
      <script type="module" src="/components.js"></script>`});
    if (['/components.js','/liquid-glass.js'].includes(file))
      return route.fulfill({contentType:'text/javascript',path:path.resolve(__dirname,'../lib',file.slice(1))});
    return route.abort();
  });
  await page.goto('http://localhost/');
  const split = page.locator('lg-split-button');
  const sheet = page.locator('lg-sheet');
  await page.waitForFunction(() => document.querySelector('lg-split-button').face?.layer.style.filter);
  for (const [dir,mode,k,r] of [['ltr','soft',1.16,22],['rtl','classic',2,20]]) {
    await split.evaluate((el,[dir,mode])=>{
      el.dir = dir;
      el.parentNode.dataset.lgShape = mode;
    },[dir,mode]);
    await split.locator('.lg-split-action__trigger').hover();
    const seam = await split.evaluate(el => {
      const a=el.primary.getBoundingClientRect(), b=el.trigger.getBoundingClientRect();
      const css=getComputedStyle(el.face.tint,'::after');
      const x=el.face.corner.getBoundingClientRect().left;
      return [Math.abs(el.dir==='rtl' ? b.right-a.left : a.right-b.left)<.01,
        Math.abs(x-el.face.tint.getBoundingClientRect().left)<.01,
        b.width,parseFloat(css.width),parseFloat(getComputedStyle(el.primary).borderStartEndRadius),
        parseFloat(getComputedStyle(el.trigger).borderStartStartRadius),el.face.glass.params.cornerK,el.face.glass.params.radius];
    });
    assert.deepEqual(seam,[true,true,44,44,0,0,k,r]);
    await sheet.locator('button[slot=trigger]').click();
    await sheet.locator('.lg-sheet__handle').press('ArrowUp');
    await page.waitForFunction(() => document.querySelector('lg-sheet').surface?.layer.style.filter);
    const bottom = await sheet.evaluate(el => {
      const panel=el.panel.getBoundingClientRect();
      const face=el.surface.corner.getBoundingClientRect();
      const css=getComputedStyle(el.panel);
      return [el.snapIndex, panel.bottom, face.bottom-panel.bottom, parseFloat(css.borderBottomLeftRadius),
        parseFloat(css.borderBottomRightRadius), el.surface.glass.params.cornerK, el.surface.glass.params.radius];
    });
    const radius = mode==='soft'?34:26;
    assert.deepEqual(bottom,[1,700,radius,0,0,mode==='soft'?1.46:2,radius]);
    // Reprofiling an open sheet must keep the detent and the window edge.
    await sheet.evaluate((el,mode) => el.dataset.lgShape=mode,mode==='soft'?'classic':'soft');
    await page.waitForFunction(r => {
      const el=document.querySelector('lg-sheet');
      return el.surface.glass.params.radius===r && el.snapIndex===1 &&
        el.panel.getBoundingClientRect().bottom===innerHeight &&
        el.surface.corner.getBoundingClientRect().bottom===innerHeight+r;
    },mode==='soft'?26:34);
    await sheet.evaluate(el => delete el.dataset.lgShape);
    await page.keyboard.press('Escape');
  }
  assert.deepEqual(errors,[]);
  await page.close();
}

(async () => {
  for (const type of process.argv.includes('--all') ? [chromium,webkit,firefox] : [chromium]) {
    const browser = await type.launch();
    try {
      await check(browser);
      console.log('ok   '+type.name()+' split button seams, RTL feedback and flush bottom sheets');
    } finally { await browser.close(); }
  }
})().catch(e=>{ console.error(e);process.exitCode=1; });
