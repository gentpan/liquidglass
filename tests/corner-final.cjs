// node tests/corner-final.cjs [--all] — check actual layers of the published bundle.
const {chromium,webkit,firefox} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

const fixture = `<!doctype html>
<style>
  #wall {position:fixed;inset:0;background:linear-gradient(100deg,#111,#075ce5,#eee)}
  main {position:relative;display:grid;grid-template-columns:repeat(2,360px);gap:18px;justify-items:start}
  lg-transform-box {height:150px}
</style>
<div id="wall"></div>
<main data-lg-backdrop="#wall">
  <lg-page-control count="12" index="8"></lg-page-control>
  <lg-counter value="1280"></lg-counter>
  <lg-morph><button slot="trigger">Size</button><button>Change value</button></lg-morph>
  <lg-progress max="100" value="1" style="width:304px"></lg-progress>
  <lg-pull-refresh>Messages</lg-pull-refresh>
  <lg-transform-box><span>Resize</span></lg-transform-box>
  <lg-pin-input value="204"></lg-pin-input>
  <lg-badge value="98"></lg-badge>
  <div><button id="goal">View</button><lg-spotlight for="goal" label="Guide">
    <button slot="trigger">Start</button>Choose a view.</lg-spotlight></div>
  <lg-text-magnifier>Magnify selected text</lg-text-magnifier>
</main>
<script type="module" src="/components.min.js"></script>`;

async function check(browser) {
  const p = await browser.newPage({viewport:{width:910,height:720},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(6000);
  await p.route('**/*',r=>new URL(r.request().url()).pathname==='/' ?
    r.fulfill({body:fixture,contentType:'text/html'}) :
    r.fulfill({path:path.resolve(__dirname,'../lib/components.min.js')}));
  await p.goto('http://localhost/');
  await p.waitForFunction(()=>document.querySelector('lg-page-control')?.surface?.tint.offsetWidth);
  await p.evaluate(async()=>{
    const native = CSS.supports('corner-shape','superellipse(1.16)');
    const el = s=>document.querySelector(s);
    const wait = async host=>{
      // An initially hidden surface has a deferred IntersectionObserver.
      for (let frame=0;frame<24;frame++) {
        await new Promise(requestAnimationFrame);
        if (frame && host.querySelector(':scope > .lg-surface .lg-corner')?.offsetWidth) break;
      }
    };
    const main = el('main'), pin = el('lg-pin-input'), badge = el('lg-badge');
    const morph = el('lg-morph'), guide = el('lg-spotlight'), mag = el('lg-text-magnifier');
    function shape(node,k,r,clip=true) {
      if (!node) throw Error('Missing part');
      const css = getComputedStyle(node);
      const actual = parseFloat(css.getPropertyValue('--_lg-k'));
      const radius = parseFloat(native?css.borderTopLeftRadius:css.getPropertyValue('--_lg-r'));
      const painted = native ? (css.cornerTopLeftShape==='superellipse('+k+')' ||
        k===2 && css.cornerTopLeftShape==='squircle') : !clip || css.clipPath!=='none';
      if (k!==actual || Math.abs(radius-r)>.1 || !Number.isFinite(radius) || !painted)
        throw Error(node.className+' expected '+k+' / '+r+', got '+actual+' / '+radius+' clip '+painted);
    }
    function surface(host,k,r) {
      for(const selector of ['.lg-corner','.lg-surface__shadow','.lg-surface__tint']) {
        const layer=host.querySelector(':scope > .lg-surface > '+selector);
        if (!layer?.offsetWidth) throw Error('Inactive '+host.localName+' '+host.className+' '+selector);
        shape(layer,k,native ? r : Math.min(r,host.offsetWidth/2,host.offsetHeight/2));
      }
    }
    for (const soft of [true,false,true]) {
      main.dataset.lgShape=soft?'soft':'classic';
      pin.control.focus();
      await wait(pin.cursor.node);
      const small=soft?1.16:2, bar=soft?1.34:2, panel=soft?1.46:2;
      for(const tag of ['lg-page-control','lg-counter']) surface(el(tag),bar,soft?24:20);
      surface(el('lg-pull-refresh'),panel,soft?30:24);
      surface(el('.lg-pull__button'),small,soft?22:18);
      surface(el('lg-transform-box'),panel,soft?28:22);
      shape(el('.lg-tx__stage'),panel,soft?28:22);
      surface(badge,small,soft?12:10);
      for(const cell of pin.cells) shape(cell,bar,soft?15:14);
      surface(pin.cursor.node,bar,soft?15:14);
      const progress=el('lg-progress');
      surface(progress,small,native?8:7);
      shape(progress.track,small,native?8:5);
      shape(progress.fill,small,native?8:1.5);
      morph.show(); await wait(morph.frame);
      surface(morph.frame,bar,soft?23:22);
      morph.close(); await wait(morph.frame);
      surface(morph.frame,small,soft?24:22);
      shape(morph.trigger,small,soft?24:22);
      guide.show(); await wait(guide.panel);
      surface(guide.panel,panel,soft?28:22);
      shape(guide.exit,small,soft?20:14);
      guide.close();
    }
    badge.setAttribute('dot','');
    await wait(badge);
    surface(badge,2,4);
    if (badge.offsetWidth!==10) throw Error('Dot size changed');
    // The lens is mounted on body. Its live preset must still follow the
    // magnifier, including opt-in overrides under a classic ancestor.
    getSelection().selectAllChildren(mag);
    mag.show();
    for (const soft of [true,false,true]) {
      if (soft && main.dataset.lgShape==='classic') mag.dataset.lgShape='soft';
      else main.dataset.lgShape=soft?'soft':'classic';
      await wait(mag.lens);
      surface(mag.lens,soft?1.34:2,soft?30:24);
      shape(mag.lens.querySelector('.lg-mag__view'),soft?1.34:2,soft?30:24);
    }
    getSelection().removeAllRanges();
    mag.close();
  });
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  for (const engine of process.argv.includes('--all')?[chromium,webkit,firefox]:[chromium]) {
    const browser=await engine.launch();
    try {
      await check(browser);
      console.log('ok   '+engine.name()+' ten additional profiles, nested overrides and portalled magnification');
    } finally {await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
