// node tests/interactions.cjs — isolated local fixtures, no development server.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit, firefox } = require('playwright');

async function exercise(page, touch) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const name = new URL(route.request().url()).pathname;
    if (name === '/') return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><body></body>'});
    if (['/components.js','/liquid-glass.js'].includes(name))
      return route.fulfill({contentType:'text/javascript',path:path.resolve(__dirname,'../lib',name.slice(1))});
    return route.abort();
  });
  page.setDefaultTimeout(4000);
  await page.goto('http://localhost/');
  await page.evaluate(async () => {
    await import('/components.js');
    window.motion = (await import('/liquid-glass.js')).reducedMotion;
  });
  const mount = html => page.evaluate(async html => {
    document.body.innerHTML = html;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  },html);
  const drag = async (selector,start,dx,dy=0) => {
    const b = await page.locator(selector).first().boundingBox();
    const x = b.x + start, y = b.y + b.height/2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+dx,y+dy,{steps:10});
  };
  const swipe = '<lg-swipe-actions id="row" full-swipe style="width:320px">File' +
    '<button slot="end" value="archive" disabled>Archive</button><button slot="end" value="more">More</button></lg-swipe-actions>';
  await mount('<lg-carousel id="slides" style="width:320px"><div>'+swipe+'</div><div>Next</div></lg-carousel>');
  await page.evaluate(() => {
    row.actions = [];
    row.addEventListener('select', e => row.actions.push(e.detail.value));
  });
  await drag('.lg-swipe__front',260,-246);
  assert.deepEqual(await page.evaluate(() => [...row.querySelectorAll('[slot=end]')]
    .filter(n=>getComputedStyle(n).boxShadow!=='none').map(n=>n.value)),['more']);
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(() => [slides.index,row.actions]),[0,['more']]);

  if (touch) {
    const session = await page.context().newCDPSession(page);
    const dispatch = (type,touchPoints) => session.send('Input.dispatchTouchEvent',{type,touchPoints});
    const b = await page.locator('.lg-swipe__front').boundingBox();
    const point = (step=0,id=1) => ({x:b.x+b.width*(.8-step*.75/12),y:b.y+b.height/2,id});
    for (const secondFinger of [true,false]) {
      await dispatch('touchStart',[point()]);
      for (let i=1;i<=12;i++) {
        await dispatch('touchMove',[point(i)]);
        await page.waitForTimeout(15);
      }
      await page.waitForSelector('[data-lg-armed]');
      if (secondFinger) await dispatch('touchStart',[point(12),point(8,2)]);
      await dispatch('touchEnd',[]);
      assert.deepEqual(await page.evaluate(()=>[slides.index,row.actions.splice(1),row.hasAttribute('data-armed')]),
        [0,secondFinger?[]:['more'],false]);
    }
    await session.detach();
  }

  // A disappearing or disabled candidate must never redirect the gesture.
  for (const op of ['disabled','hidden','remove']) {
    await page.evaluate(() => row.querySelector('[value=archive]').disabled=false);
    await drag('.lg-swipe__front',260,-246);
    await page.evaluate(op => {
      const item = row.querySelector('[value=archive]');
      if (op==='remove') item.remove();
      else item[op]=true;
    },op);
    await page.mouse.move(10,36);
    await page.mouse.up();
    assert.deepEqual(await page.evaluate(() => [slides.index,row.actions,row.hasAttribute('data-armed')]),[0,['more'],false]);
    if (op!=='remove') await page.evaluate(() => row.querySelector('[value=archive]').hidden=false);
  }
  await page.locator('.lg-swipe__toggle').click();
  await page.evaluate(() => row.querySelector('[value=more]').disabled=true);
  assert.deepEqual(await page.evaluate(() => [row.side,row.toggle.disabled,row.toggle.getAttribute('aria-expanded'),
    row.motion.value,document.activeElement===row]),[null,true,'false',0,true]);
  await drag('.lg-swipe__front',260,-246);
  await page.mouse.up();
  assert.equal(await page.evaluate(()=>slides.index),1);

  await page.evaluate(() => {
    slides.previous();
    const save = document.createElement('button');
    save.slot = 'start';
    save.value = 'save';
    save.textContent = 'Save';
    row.append(save);
  });
  assert.deepEqual(await page.evaluate(()=>[row.toggle.disabled,row.start.firstElementChild.type]),[false,'button']);
  // The enabled rail can't open in this direction. Transfer to the carousel
  // before capture, but never transfer a cancelled gesture after capture.
  await drag('.lg-swipe__front',260,-246);
  await page.mouse.up();
  assert.equal(await page.evaluate(()=>slides.index),1);
  await page.evaluate(()=>slides.previous());
  await drag('.lg-swipe__front',40,250);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(()=>[row.actions,row.side,slides.index]),[['more'],null,0]);
  await page.evaluate(()=>{row.dir='rtl';});
  await drag('.lg-swipe__front',260,-246);
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(()=>[row.actions,row.side,slides.index]),[['more','save'],null,0]);

  await mount('<lg-dialog id="outer"><button slot="trigger">Open</button>'+
    '<lg-morph id="inner"><button slot="trigger">Expand</button><button data-lg-close>Collapse</button></lg-morph>'+
    '<lg-reorder-list id="list"><div>A</div><div>B</div><div>C</div></lg-reorder-list></lg-dialog>');
  await page.locator('lg-dialog > [slot=trigger]').click();
  await page.locator('lg-morph [slot=trigger]').click();
  await page.locator('lg-morph [data-lg-close]').click();
  assert.deepEqual(await page.evaluate(()=>[outer.open,inner.open,document.activeElement===inner.trigger]),[true,false,true]);
  await drag('.lg-reorder__handle',20,0,72);
  assert.equal(await page.locator('[data-lg-lift]').count(),1);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(()=>[outer.open,list.values]),[true,['A','B','C']]);
  await drag('.lg-reorder__handle',20,0,72);
  await page.evaluate(()=>outer.panel.dispatchEvent(new Event('cancel',{cancelable:true})));
  await page.mouse.up();
  assert.deepEqual(await page.evaluate(()=>[outer.open,list.values]),[true,['A','B','C']]);
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>outer.open),false);

  await mount('<lg-slide-confirm id="slide" strict style="width:200px">Apply</lg-slide-confirm>');
  await drag('#slide button',24,276);
  await page.mouse.up();
  assert.equal(await page.evaluate(()=>slide.state),'idle');
  await drag('#slide button',24,72,42);
  await page.mouse.move(190,32);
  await page.mouse.up();
  assert.equal(await page.evaluate(()=>slide.state),'idle');
  await drag('#slide button',24,160);
  await page.mouse.up();
  assert.equal(await page.evaluate(()=>slide.state),'success');
  await page.evaluate(()=>slide.reset());
  await page.locator('#slide button').press('Space');
  assert.equal(await page.evaluate(()=>slide.state),'success');
  await page.evaluate(()=>{slide.reset();slide.strict=false;});
  await drag('#slide button',24,276);
  await page.mouse.up();
  assert.equal(await page.evaluate(()=>slide.state),'success');

  await mount('<lg-edit-menu id="tools" for="sample"><button>Copy</button></lg-edit-menu>'+
    '<lg-text-magnifier id="glass" for="sample"></lg-text-magnifier><p id="sample" tabindex="0">Text selection example</p>');
  await page.evaluate(()=>getSelection().selectAllChildren(sample));
  await page.waitForFunction(()=>tools.open);
  await page.waitForTimeout(70);
  assert.equal(await page.evaluate(()=>glass.open),false);
  await page.evaluate(()=>getSelection().removeAllRanges());
  await drag('#sample',2,95);
  await page.waitForFunction(()=>glass.open && !tools.open);
  await page.mouse.up();
  await page.waitForFunction(()=>!glass.open && tools.open);

  await mount('<lg-action-button sweep>Apply</lg-action-button><lg-slide-confirm sweep>Slide</lg-slide-confirm><lg-pull-refresh sweep></lg-pull-refresh>');
  const outcomes = () => page.evaluate(async () => {
    const controls = [...document.querySelectorAll('[sweep]')];
    const results = [];
    for (const c of controls) {
      const active = () => !!c.querySelector('.lg-task__sweep');
      const run = () => c.localName==='lg-pull-refresh' ? c.refresh() : c.run();
      c.action = () => Promise.reject(Error('Test error'));
      await run();
      const failed = active();
      c.action = null;
      await run();
      const done = active();
      c.reset();
      results.push([failed,done,active()]);
    }
    return results;
  });
  assert.deepEqual(await outcomes(),Array(3).fill([false,false,false]));
  await page.emulateMedia({reducedMotion:'no-preference'});
  // Some engines update existing MediaQueryLists a frame after new queries.
  await page.waitForFunction(() => !window.motion.matches);
  assert.deepEqual(await outcomes(),Array(3).fill([false,true,false]));
  assert.deepEqual(await page.evaluate(async () => {
    const c = document.querySelector('lg-slide-confirm');
    const active = () => !!c.querySelector('.lg-task__sweep');
    let resolve;
    c.action = () => new Promise(r=>{resolve=r;});
    const pending = c.run();
    await Promise.resolve();
    const atStart = active();
    c.reset();
    resolve();
    await pending;
    const afterCancel = active();
    c.action = null;
    await c.run();
    const shown = active();
    c.remove();
    return [atStart,afterCancel,shown,active()];
  }),[false,false,true,false]);
  await page.evaluate(async ()=>{const c=document.querySelector('lg-action-button');await c.run();});
  await page.waitForSelector('.lg-task__sweep',{state:'detached'});
  assert.deepEqual(errors,[]);
}

(async () => {
  const engines = process.argv.includes('--all') ? {Chrome:chromium,WebKit:webkit,Firefox:firefox} : {Chromium:chromium};
  for (const [name,kind] of Object.entries(engines)) {
    const browser = await kind.launch(name==='Chrome'?{channel:'chrome'}:{});
    try {
      const touch = kind===chromium;
      await exercise(await browser.newPage({viewport:{width:390,height:844},hasTouch:touch,reducedMotion:'reduce'}),touch);
      console.log('ok  ',name,'nested gestures, cancellation, selection and success feedback');
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode=1; });
