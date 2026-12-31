// node tests/surfaces.cjs [--all]. All modules and media are local.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, firefox, webkit } = require('playwright');

async function check(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>' });
    if (pathname === '/blocked.svg') return route.fulfill({
      contentType:'image/svg+xml', body:'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120"><rect width="240" height="120"/></svg>'
    });
    if (['/components.js', '/liquid-glass.js'].includes(pathname))
      return route.fulfill({ contentType: 'text/javascript', path: path.join(__dirname, '../lib', pathname) });
    return route.abort();
  });
  await page.goto('http://localhost/');
  await page.evaluate(async () => {
    window.lg = await import('/components.js');
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    ctx.fillRect(0,0,360,120);
    ctx.fillStyle = 'white';
    ctx.fillRect(360,0,240,120);
    document.body.innerHTML = '<div id="stage" style="position:relative;width:240px;height:120px;transform:scale(.75)">' +
      '<img id="photo" style="display:block;width:100%;height:100%;object-fit:cover;object-position:left">' +
      '<div id="veil" style="position:absolute;inset:0;background:white;opacity:.25"></div>' +
      '<div id="alternate" style="position:absolute;inset:0;background:black"></div>' +
      '<lg-panel id="panel" tone="auto" backdrop-layers="#photo,#veil" style="position:absolute;left:48px;top:28px;width:140px;height:64px"></lg-panel></div>';
    photo.src = canvas.toDataURL();
    await photo.decode();
  });
  const ink = value => page.waitForFunction(v => panel.getAttribute('data-lg-ink') === v, value);
  await ink('light');
  assert.equal(await page.evaluate(() => getComputedStyle(panel.surface.extra[0].copy).opacity), '0.25');
  await page.evaluate(() => { veil.style.opacity = '1'; });
  await ink('dark');
  await page.evaluate(() => { veil.style.background = 'transparent'; });
  await ink('light');
  for (const pos of ['95% 0%', 'calc(100% + 18px) 0%', 'right -18px top 0px']) {
    await page.evaluate(value => { photo.style.objectPosition = value; }, pos);
    await ink('dark');
    await page.evaluate(() => { photo.style.objectPosition = '0% 50%'; });
    await ink('light');
  }
  for (const transform of ['scale(.75)', 'scale(1.25)', 'rotate(-23deg) scale(.8,1.1)', 'none']) {
    const mismatch = await page.evaluate(async value => {
      stage.style.transform = value;
      panel.style.transform = 'rotate(9deg) skewX(-8deg) scale(.9)';
      panel.style.transformOrigin = '20px 80%';
      lg.invalidateBackdrop(photo);
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const errors = [];
      for (const [source,copy] of [[photo,panel.surface.copy],[veil,panel.surface.extra[0].copy]]) {
        const original = source.getBoundingClientRect(), actual = copy.getBoundingClientRect();
        for (const prop of ['left','top','width','height']) errors.push(Math.abs(actual[prop]-original[prop]));
      }
      return Math.max(...errors);
    }, transform);
    assert.ok(mismatch < 1, transform + ' produced an error of ' + mismatch + 'px');
  }
  // Rebinding during a pending tone update drops the previous sources and
  // their callbacks. A later load from the removed image cannot reset ink.
  await page.evaluate(() => {
    photo.style.objectPosition = '100% 50%';
    lg.invalidateBackdrop(photo);
    panel.setAttribute('backdrop-layers','#alternate');
  });
  await page.waitForFunction(() => panel.surface.source === alternate);
  await ink('light');
  assert.deepEqual(await page.evaluate(async () => {
    photo.dispatchEvent(new Event('load'));
    await new Promise(resolve => setTimeout(resolve,170));
    return [panel.surface.source.id, panel.querySelectorAll('.lg-surface__copy').length, panel.dataset.lgInk];
  }), ['alternate',1,'light']);
  await page.evaluate(() => { panel.removeAttribute('tone'); });
  await ink(null);
  await page.evaluate(() => {
    panel.removeAttribute('backdrop-layers');
    panel.setAttribute('backdrop','none');
  });
  await page.waitForFunction(() => !panel.querySelector('.lg-surface__copy'));
  await page.evaluate(() => {
    panel.setAttribute('backdrop','#photo');
    panel.setAttribute('tone','auto');
  });
  await ink('dark');
  console.log('ok   transformed layers align, preserve opacity and rebind without stale ink');

  // Opacity applies to an image and its CSS background together. Compositing
  // separately would darken the white base twice, from 255 to 92, not 153.
  await page.evaluate(() => {
    const second = photo.cloneNode();
    second.id = 'second';
    second.style.cssText += ';position:absolute;inset:0;opacity:.4;background:black;object-position:left';
    stage.append(second);
    panel.setAttribute('backdrop-layers','#photo,#second');
  });
  await page.waitForFunction(() => panel.surface.extra.length === 1 && panel.surface.toneKey);
  await ink('dark');
  await page.evaluate(() => {
    second.src = 'http://example.test/blocked.svg';
  });
  await page.waitForFunction(() => panel.surface.unreadable && panel.surface.extra[0].copy.naturalWidth);
  await ink(null);
  await page.evaluate(() => panel.setAttribute('backdrop-layers','#photo'));
  await ink('dark');
  console.log('ok   translucent images composite once, tainted images clear stale ink and recover');

  await page.evaluate(async () => {
    panel.remove();
    stage.style.transform = 'none';
    photo.style.objectPosition = '0% 50%';
    await photo.decode();
    const read = CanvasRenderingContext2D.prototype.getImageData;
    window.reads = 0;
    CanvasRenderingContext2D.prototype.getImageData = function (...args) {
      if (this.canvas.width === 12 && this.canvas.height === 12) reads++;
      return read.apply(this,args);
    };
    stage.insertAdjacentHTML('beforeend','<lg-panel backdrop="#photo" tone="auto" style="position:absolute;inset:0"></lg-panel>'.repeat(12));
  });
  const allInk = expected => page.waitForFunction(v =>
    [...stage.querySelectorAll('lg-panel')].every(n => n.dataset.lgInk === v), expected);
  await allInk('light');
  assert.equal(await page.evaluate(() => reads), 1);
  await page.evaluate(() => {
    reads = 0;
    photo.style.objectPosition = '100% 50%';
  });
  await allInk('dark');
  assert.equal(await page.evaluate(() => reads), 1);
  await page.evaluate(() => {
    reads = 0;
    stage.querySelector('lg-panel').style.right = '120px';
    photo.style.objectPosition = '67% 50%';
  });
  await page.waitForFunction(() => stage.querySelector('lg-panel').dataset.lgInk === 'light');
  await page.waitForFunction(() => reads >= 2);
  assert.equal(await page.evaluate(() => reads), 2);
  console.log('ok   matched regions share a readback, different crops sample independently');

  await page.evaluate(() => {
    document.body.innerHTML = '<lg-glass-group id="group" radius="0" style="width:176px;height:176px;display:grid;place-items:center">' +
      '<button style="width:112px;height:48px;transform:rotate(45deg);border-radius:0">Test</button></lg-glass-group>';
  });
  await page.waitForFunction(() => group.surface.root.style.maskImage);
  const alpha = await page.evaluate(async () => {
    const image = new Image();
    image.src = group.surface.root.style.maskImage.slice(5,-2);
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 176;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image,0,0,176,176);
    return [[122,54],[88,88],[120,120]].map(([x,y]) => ctx.getImageData(x,y,1,1).data[3]);
  });
  assert.deepEqual(alpha,[0,255,255]);
  assert.deepEqual(errors,[]);
  console.log('ok   rotated glass group masks follow the actual child');
}

(async () => {
  const engines = process.argv.includes('--all') ?
    [[chromium,{channel:'chrome'}],[webkit,{}],[firefox,{}]] : [[chromium,{}]];
  for (const [engine,options] of engines) {
    const browser = await engine.launch(options);
    try {
      console.log(engine.name(),browser.version());
      const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
      page.setDefaultTimeout(5000);
      await check(page);
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
