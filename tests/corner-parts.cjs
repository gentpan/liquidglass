// node tests/corner-parts.cjs [--all] — exercise the production bundle and
// actual nested components, including hidden menus and deferred glass.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium, webkit, firefox} = require('playwright');

// Pick the visual part being changed. The first glass in the DOM could
// belong to a nested control (or to the image viewer's unchanged thumbnail).
const parts = {
  'split-button': '.lg-split-action', 'split-view': '.lg-split__body',
  palette: '', 'nav-stack': '.lg-stack__back', 'token-input': '.lg-field',
  calendar: '', submenu: '.lg-sub__panel', 'selection-list': '',
  'swipe-actions': '.lg-swipe__front', chip: '', textarea: '.lg-field',
  picker: '', 'radio-group': '.lg-radio__band', 'range-slider': '.lg-corner',
  timepicker: '', tooltip: '.lg-tip', 'context-menu': '.lg-overlay',
  stepper: '', datepicker: '', carousel: '.lg-carousel__view',
  accordion: 'summary', input: '.lg-field', select: '.lg-field',
  dialog: '.lg-overlay', 'slide-confirm': '.lg-confirm__track',
  sheet: '.lg-sheet__face .lg-corner', popover: '.lg-overlay',
  sidebar: '', 'speed-dial': '.lg-dial__trigger', menubar: '',
  menu: '.lg-menu__panel', toast: '', 'large-title': '.lg-title__bar > button',
  'edit-menu': '.lg-edit__bar .lg-corner', 'reorder-list': '[data-lg-lift]',
  'command-palette': '.lg-overlay', 'image-viewer': '.lg-view__bar',
  'control-center': '', 'media-controls': '.lg-media', 'notification-stack': '.lg-notes__card',
};

async function check(browser) {
  const page = await browser.newPage({viewport:{width:1280,height:840},reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  await page.route('**/*',route=>{
    const {origin,pathname} = new URL(route.request().url());
    if (origin !== 'http://localhost' || !/^\/(?:index\.html$|lib\/|assets\/|images\/)/.test(pathname)) return route.abort();
    return route.fulfill({path:path.resolve(__dirname,'..',pathname.slice(1))});
  });
  await page.goto('http://localhost/index.html');
  await page.waitForFunction(()=>document.querySelector('lg-notification-stack .lg-notes__card'));
  await page.evaluate(()=>{
    const toast = document.createElement('lg-toast');
    toast.textContent = 'Saved';
    document.body.append(toast);
  });
  const handle = page.locator('lg-reorder-list .lg-reorder__handle:enabled').first();
  await handle.press('Space');
  await page.locator('lg-reorder-list [data-lg-lift]').first().waitFor();
  for (const preset of ['soft','classic','soft']) {
    await page.evaluate(preset=>{
      document.documentElement.dataset.lgShape=preset;
      return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
    },preset);
    const issues = await page.evaluate(async ({parts,preset})=>{
      const native = CSS.supports('corner-shape','superellipse(1.16)');
      const issues = [];
      for (const [name,selector] of Object.entries(parts)) {
        const el = document.querySelector(('lg-'+name+' '+selector).trim());
        if (!el) { issues.push('missing '+name); continue; }
        // WebKit postpones style resolution inside display:none layers.
        // Wake each deferred surface the same way an actual scroll would.
        const frame = el.querySelector(':scope > .lg-surface .lg-corner.lg-profile');
        if (frame?.closest('[data-lg-away]') && el.getClientRects().length) {
          el.scrollIntoView({block:'center',behavior:'instant'});
          for (let i=0; i<12 && frame.closest('[data-lg-away]'); i++) await new Promise(requestAnimationFrame);
          if (frame.closest('[data-lg-away]')) issues.push([name,'did not wake']);
        }
        const css = getComputedStyle(el);
        const k = Number(css.getPropertyValue('--_lg-k'));
        const r = parseFloat(css.getPropertyValue('--_lg-r'));
        const expected = preset==='classic' ? [2] : [1.16,1.34,1.46];
        if (!expected.includes(k)) issues.push([name,'K',k]);
        if (el.offsetWidth && el.offsetHeight && !(r>0)) issues.push([name,'radius',r]);
        if (native && !['superellipse('+k+')',k===2?'squircle':''].includes(css.cornerTopLeftShape))
          issues.push([name,'CSS',css.cornerTopLeftShape,k]);
        if (!frame || !el.getClientRects().length) continue;
        for (const layer of frame.parentElement.querySelectorAll(':scope > .lg-profile')) {
          const style = getComputedStyle(layer);
          if (Number(style.getPropertyValue('--_lg-k'))!==k) issues.push([name,'layer',layer.className,style.getPropertyValue('--_lg-k')]);
          if (!native && style.clipPath==='none') issues.push([name,'clip',layer.className,style.getPropertyValue('--_lg-k')]);
        }
      }
      return issues;
    },{parts,preset});
    assert.deepEqual(issues,[],preset+' local profiles: '+JSON.stringify(issues.slice(0,2)));
  }
  await handle.press('Escape');
  assert.equal(await page.locator('lg-reorder-list [data-lg-lift]').count(),0);
  // The label or list owns the spring but its child input receives focus.
  // Moving focus before keyup must release the pressed shape as well.
  for (const tag of ['lg-checkbox','lg-radio-group']) {
    const control = page.locator(tag).first();
    await control.locator('input:enabled').first().focus();
    await page.keyboard.down('Space');
    try {
      assert.equal(await control.evaluate(c=>c.press.value),1,tag);
      await handle.focus();
      assert.equal(await control.evaluate(c=>c.press.value),0,tag+' stuck on blur');
    } finally { await page.keyboard.up('Space'); }
  }
  // A scaled full-width fill has the correct visible length but squashes
  // both ends. Check its actual box, including a fill shorter than its height.
  const fills = await page.locator('.fx-progress lg-progress').first().evaluate(bar => {
    const samples = [];
    for (const dir of ['ltr','rtl']) {
      bar.dir = dir;
      const track = bar.track.getBoundingClientRect();
      for (const value of [20,1,0,100,null]) {
        bar.value = value;
        const fill = bar.fill.getBoundingClientRect();
        const offset = dir === 'rtl' ? track.right-fill.right : fill.left-track.left;
        samples.push({dir,value,width:fill.width,layout:bar.fill.offsetWidth,track:track.width,offset});
      }
    }
    return samples;
  });
  for (const {dir,value,width,layout,track,offset} of fills) {
    const label = 'progress ' + dir + ' ' + value;
    assert.ok(track>0 && Math.abs(width-track*(value ?? 40)/100)<.1, label+' length');
    assert.ok(Math.abs(width-layout)<1, label+' stretched corners');
    assert.ok(Math.abs(offset-(value===null ? track*.3 : 0))<.1, label+' alignment');
  }
  const unchanged = await page.evaluate(()=>{
    const selectors = ['.lg-cal__row button','.lg-palette__tile','.lg-date__band','.lg-view__trigger',
      '.lg-bulk__row','.lg-notes__archive','.lg-verify__digit','.lg-split__handle'];
    return selectors.filter(selector=>{
      const node = document.querySelector(selector);
      return !node || parseFloat(getComputedStyle(node).getPropertyValue('--_lg-r'))>0;
    });
  });
  assert.deepEqual(unchanged,[]);
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  for (const engine of process.argv.includes('--all')?[chromium,webkit,firefox]:[chromium]) {
    const browser=await engine.launch();
    try {
      await check(browser);
      console.log('ok   '+engine.name()+' 40 local component profiles, lifted rows and preserved inner parts');
    } finally { await browser.close(); }
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
