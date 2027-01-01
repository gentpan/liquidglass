// node tests/optical-fallbacks.cjs [--all] — controls with fixed or authored geometry.
const {chromium,webkit,firefox} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check(browser) {
  const page = await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const url = new URL(route.request().url());
    if (url.pathname==='/') return route.fulfill({contentType:'text/html',body:`<!doctype html>
      <lg-spinner size="60" label="Loading"></lg-spinner>
      <lg-checkbox>Include</lg-checkbox>
      <lg-scroll-area label="Rows" edge-blur style="height:120px">
        <div style="height:240px"></div><button>Middle</button><div style="height:240px"></div>
      </lg-scroll-area>
      <lg-glass-group gap="10" merge-distance="0"><button>A</button><button>B</button></lg-glass-group>
      <div style="transform:scale(.5);transform-origin:0 0">
        <lg-lens style="width:320px;height:180px" width="72" height="60" radius="12"></lg-lens>
      </div>
      <script type="module" src="/components.js"></script>`});
    if (['/components.js','/liquid-glass.js'].includes(url.pathname))
      return route.fulfill({path:path.resolve(__dirname,'../lib',url.pathname.slice(1))});
    return route.abort();
  });
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>document.querySelector('lg-glass-group').surface?.root.style.maskImage);
  await page.locator('lg-checkbox input').focus();
  await page.evaluate(async()=>{
    const check = (ok,name)=>{if (!ok) throw Error(name);};
    const native = CSS.supports('corner-shape','superellipse(1.16)');
    const spin = document.querySelector('lg-spinner'), box = document.querySelector('lg-checkbox');
    const group = document.querySelector('lg-glass-group'), rows = document.querySelector('lg-scroll-area');
    const mask = ()=>getComputedStyle(group.surface.root).maskImage;
    const separated = mask();
    const ring = css=>css.clipPath.startsWith('polygon(evenodd');
    for (const preset of ['classic','soft']) {
      document.body.dataset.lgShape = preset;
      for (const control of [spin,box]) {
        const css = getComputedStyle(control.surface.corner);
        check(native ? ['squircle','superellipse(2)'].includes(css.cornerTopLeftShape) :
          css.clipPath!=='none' && +css.getPropertyValue('--_lg-k')===2, control.localName+' '+preset);
      }
      check(native ? getComputedStyle(spin.ring).maskImage!=='none' : ring(getComputedStyle(spin.ring)),'spinner ring');
      if (!native) {
        // Check the actual polygon, not just its presence. Each diagonal
        // must cross the outer edge and then enter the same transparent hole.
        const r=spin.ring.getBoundingClientRect();
        const hits=(x,y)=>document.elementFromPoint(r.x+r.width*x,r.y+r.height*y)===spin.ring;
        for (const x of [1,-1]) for (const y of [1,-1]) {
          check(hits(.5+x*.37,.5+y*.37) && !hits(.5+x*.26,.5+y*.26),'broken spinner corner');
        }
      }
      const tint = box.surface.tint;
      check(native ? getComputedStyle(tint).boxShadow!=='none' : ring(getComputedStyle(tint,'::after')),'checkbox border');
      check(mask()===separated && separated.includes('data:image/png'),'stable group mask');
      check(document.querySelector('lg-lens').glass.params.radius===12,'authored radius');
    }
    check(getComputedStyle(box.box).outlineStyle!=='none','checkbox focus');
    box.indeterminate = true;
    check(getComputedStyle(box.mark,'::before').width==='12px' && box.control.indeterminate,'mixed checkbox');

    // Inspect the actual mask used for backdrop rendering, including WebKit/Firefox fallback.
    const image = new Image();
    image.src = separated.match(/data:image\/png;[^"')]+/)[0];
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width; canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image,0,0);
    const alpha = x=>ctx.getImageData(image.width*x,image.height/2,1,1).data[3];
    check(alpha(.25)===255 && alpha(.5)===0 && alpha(.75)===255,'group gap');

    // Simulate an elastic scroll offset which cannot be set via scrollTop in Blink.
    const max = rows.scrollHeight-rows.clientHeight;
    for (const [value,expected] of [[-15,0],[max+15,max]]) {
      Object.defineProperty(rows,'scrollTop',{configurable:true,value});
      rows.refresh();
      check(parseFloat(rows.style.getPropertyValue('--lg-top'))===expected &&
        parseFloat(rows.style.getPropertyValue('--lg-bottom'))===max-expected,'overscroll '+value);
    }
    delete rows.scrollTop;
    const middle = rows.querySelector('button');
    middle.focus({preventScroll:true});
    const rect = middle.getBoundingClientRect(), area = rows.getBoundingClientRect();
    check(rect.top>=area.top+27 && rect.bottom<=area.bottom-27,'focus clear of faded edges');
  });
  const lens = page.locator('lg-lens');
  await lens.evaluate(el=>{
    el.configure({radius:20});
    el.addEventListener('pointerdown',e=>el.lastPointer=e.pointerId,{once:true});
  });
  const rect = await lens.boundingBox();
  await page.mouse.move(rect.x+120,rect.y+60);
  await page.mouse.down();
  const position = ()=>lens.evaluate(el=>[el.pos.x,el.pos.y,el.press,el.glass.params.radius]);
  assert.deepEqual(await position(),[240,120,1,20]);
  await lens.evaluate(el=>el.dispatchEvent(new PointerEvent('pointercancel',{pointerId:el.lastPointer})));
  assert.deepEqual(await position(),[160,90,0,20]);
  await page.mouse.up();
  await page.emulateMedia({forcedColors:'active'});
  if (await page.evaluate(()=>matchMedia('(forced-colors: active)').matches)) {
    assert.deepEqual(await page.locator('lg-scroll-area').evaluate(el=>[
      getComputedStyle(el).maskImage,getComputedStyle(el,'::before').display]),['none','none']);
  }
  assert.deepEqual(errors,[]);
}

(async()=>{
  for (const kind of process.argv.includes('--all')?[chromium,webkit,firefox]:[chromium]) {
    const browser = await kind.launch(kind===chromium && process.argv.includes('--all')?{channel:'chrome'}:{});
    try { await check(browser); console.log('ok   '+kind.name()+' fixed contours, scroll edges, mask and lens coordinates'); }
    finally { await browser.close(); }
  }
})().catch(e=>{console.error(e);process.exitCode=1});
