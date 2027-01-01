// Native control behaviour and one visible highlight per component.
const {chromium,webkit,firefox} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check(browser) {
  const page = await browser.newPage({viewport:{width:720,height:760},reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*', route=>{
    const u = new URL(route.request().url()).pathname;
    if (u==='/') return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><body></body></html>'});
    if (['/components.js','/liquid-glass.js','/components.min.js'].includes(u))
      return route.fulfill({contentType:'text/javascript',path:path.resolve('lib',u.slice(1))});
    return route.abort();
  });
  await page.goto('http://localhost/');
  await page.evaluate(async min=>{
    await import(min?'/components.min.js':'/components.js');
    document.body.innerHTML =
      '<div id="bg" style="position:fixed;inset:0;background:linear-gradient(120deg,#111 30%,#075ce5 30% 66%,#ddd 66%)"></div>'+
      '<form style="position:relative;width:min(100%,440px)">'+
      '<lg-pin-input backdrop="#bg" name="code" label="Access code" required value="01"></lg-pin-input>'+
      '<p><lg-split-button backdrop="#bg" label="Save" menu-label="More" type="submit" name="task" value="save">'+
      '<button disabled>Skip</button><button value="copy">Copy</button><button value="post">Post</button></lg-split-button></p>'+
      '<lg-tabs label="Details" backdrop="#bg" value="a">'+
      '<button value="a">One</button><button disabled value="b">Two</button><button value="c">Three</button>'+
      '<div data-panel="a" style="overflow:auto;height:100px"><input value="Keep"><div style="height:350px"></div></div>'+
      '<div data-panel="b">Second</div><div data-panel="c">Third</div></lg-tabs></form>';
    window.form = document.forms[0];
    window.pin = document.querySelector('lg-pin-input');
    window.split = document.querySelector('lg-split-button');
    window.tabs = document.querySelector('lg-tabs');
    window.events=[];
    pin.addEventListener('complete',e=>events.push('complete '+e.detail.value));
    split.addEventListener('primary',e=>events.push('primary '+e.detail.value));
    split.addEventListener('select',e=>events.push('select '+e.detail.value));
    tabs.addEventListener('change',e=>{ if (e.target===tabs) events.push('tab '+e.detail.value); });
    form.addEventListener('submit',e=>{ e.preventDefault(); events.push('submit '+e.submitter.value); });
  },!!process.env.LG_MIN);

  const input = page.getByRole('textbox',{name:'Access code'});
  const readPin = ()=>page.evaluate(()=>[pin.value,new FormData(form).get('code'),pin.control.validity.valid,events.splice(0)]);
  assert.equal(await input.count(),1);
  assert.equal(await input.getAttribute('autocomplete'),'one-time-code');
  assert.deepEqual(await readPin(),['01','01',false,[]]);
  await input.evaluate(f=>{f.focus();f.setSelectionRange(f.value.length,f.value.length);});
  await input.pressSequentially('a2345');
  assert.deepEqual(await readPin(),['012345','012345',true,['complete 012345']]);
  await input.press('Backspace');
  assert.deepEqual(await readPin(),['01234','01234',false,[]]);
  await input.evaluate(f=>f.setSelectionRange(1,3));
  await page.keyboard.insertText('０９');
  assert.deepEqual(await readPin(),['00934','00934',false,[]]);
  await input.blur();
  await input.focus();
  await input.evaluate(f=>{
    f.addEventListener('change',()=>events.push('commit '+f.value),{once:true});
    f.dispatchEvent(Object.assign(new Event('paste',{bubbles:true,cancelable:true}),{clipboardData:{getData:()=> '001-٢٣٤'}}));
  });
  assert.deepEqual(await readPin(),['001234','001234',true,['complete 001234']]);
  await input.blur();
  assert.deepEqual(await page.evaluate(()=>events.splice(0)),['commit 001234']);
  await page.evaluate(()=>{ pin.disabled=true; });
  assert.deepEqual(await readPin(),['001234',null,true,[]]);
  await page.evaluate(()=>{pin.disabled=false;form.reset();});
  assert.deepEqual(await readPin(),['01','01',false,[]]);
  await page.evaluate(()=>{pin.length=4;pin.value='040788';pin.focus();pin.control.setSelectionRange(4,4);});
  assert.deepEqual(await readPin(),['0407','0407',true,[]]);
  assert.equal(await page.locator('.lg-verify__digit').count(),4);
  await page.waitForFunction(()=>pin.cells[3].hasAttribute('data-current'));
  assert.equal(await page.locator('.lg-verify [data-current]').textContent(),'7');
  await page.evaluate(()=>{pin.readOnly=true;pin.clear();});
  assert.equal(await input.inputValue(),'0407');
  assert.equal(await page.locator('.lg-verify .lg-surface__copy').count(),1);

  const primary = page.getByRole('button',{name:'Save'});
  const menu = page.getByRole('button',{name:'More'});
  const events = ()=>page.evaluate(()=>window.events.splice(0));
  assert.ok(await primary.evaluate(b=>b.scrollWidth<=b.clientWidth+1));
  await primary.click();
  assert.deepEqual(await events(),['primary save','submit save']);
  await page.evaluate(()=>split.addEventListener('primary',e=>e.preventDefault(),{once:true}));
  await primary.press('Enter');
  assert.deepEqual(await events(),['primary save']);
  await primary.press('Alt+ArrowDown');
  assert.deepEqual(await page.evaluate(()=>[split.open,document.activeElement.value]),[true,'copy']);
  await page.keyboard.press('Escape');
  assert.ok(await page.evaluate(()=>!split.open && document.activeElement===split.primary));
  // Enter moves focus into the menu before keyup can reach the trigger.
  await menu.press('Enter');
  assert.deepEqual(await page.evaluate(()=>[split.open,document.activeElement.value,
    split.press.value,split.face.tint.offsetWidth-split.wrap.offsetWidth]),[true,'copy',0,0]);
  await page.keyboard.press('Escape');
  await menu.click();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  assert.deepEqual(await events(),['select post']);
  assert.ok(await page.evaluate(()=>!split.open && document.activeElement===split.trigger));
  const a=await primary.boundingBox(), b=await menu.boundingBox();
  for (const [from,to] of [[a,b],[b,a]]) {
    await page.mouse.move(from.x+from.width/2,from.y+17);
    await page.mouse.down();
    assert.equal(await page.evaluate(()=>split.press.value),1);
    await page.mouse.move(to.x+to.width/2,to.y+17,{steps:3});
    await page.mouse.up();
    assert.equal(await page.evaluate(()=>split.press.value),0);
  }
  assert.deepEqual(await events(),[]);
  assert.ok(await page.evaluate(()=>!split.open));
  await page.evaluate(()=>{
    split.disabled = true;
    split.primary.click(); split.trigger.click(); split.show();
  });
  assert.deepEqual(await events(),[]);
  assert.ok(await page.evaluate(()=>!split.open));
  await page.evaluate(()=>{
    split.disabled = false;
    const button=document.createElement('button');
    button.value='new';button.textContent='New';split.append(button);
  });
  await menu.click();
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  assert.deepEqual(await events(),['select new']);

  const one=page.getByRole('tab',{name:'One'}), three=page.getByRole('tab',{name:'Three'});
  const state=()=>page.evaluate(()=>[tabs.value,document.activeElement.value,
    tabs.querySelector('[role=tabpanel]:not([hidden])')?.dataset.panel,
    tabs.querySelectorAll('[role=tab][tabindex="0"]').length,window.events.splice(0)]);
  assert.equal(await page.getByRole('tablist',{name:'Details'}).count(),1);
  assert.equal(await page.getByRole('tabpanel',{name:'One'}).count(),1);
  await page.evaluate(()=>{tabs.querySelector('[data-panel=a]').scrollTop=100;});
  await one.press('ArrowRight');
  assert.deepEqual(await state(),['c','c','c',1,['tab c']]);
  await page.evaluate(()=>{tabs.activation='manual';});
  await three.press('Home');
  assert.deepEqual(await state(),['c','a','c',1,[]]);
  assert.equal(await one.getAttribute('tabindex'),'0');
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(()=>document.activeElement===tabs.querySelector('[data-panel=c]')));
  await three.press('Home');
  await page.keyboard.press('Enter');
  assert.deepEqual(await state(),['a','a','a',1,['tab a']]);
  assert.deepEqual(await page.evaluate(()=>[tabs.querySelector('input').value,tabs.querySelector('[data-panel=a]').scrollTop]),['Keep',100]);
  await page.evaluate(()=>{
    tabs.dir='rtl';tabs.activation='auto';
    tabs.insertAdjacentHTML('beforeend','<button value="d">New tab</button><div data-panel="d">D</div>');
  });
  await one.press('ArrowRight');
  assert.deepEqual(await state(),['d','d','d',1,['tab d']]);
  await page.evaluate(()=>document.activeElement.remove());
  assert.deepEqual(await state(),['c','c','c',1,[]]);
  await page.evaluate(()=>{tabs.value='a';});
  const rects = await page.evaluate(()=>{
    const box=x=>x.getBoundingClientRect();
    const t=box(tabs.querySelector('[aria-selected=true]')),l=box(tabs.querySelector('.lg-choice-glass'));
    return [t.x-l.x,t.width-l.width];
  });
  assert.ok(rects.every(n=>Math.abs(n)<1));
  await page.evaluate(()=>{
    for(const node of [tabs,pin,split]) {node.remove();form.append(node);}
    split.primary.click();
  });
  assert.deepEqual(await events(),['primary save','submit save']);
  assert.equal(await page.getByRole('tablist').count(),1);
  assert.equal(await page.locator('lg-split-button .lg-split-action > .lg-surface').count(),1);
  assert.equal(await page.locator('lg-pin-input input').count(),1);
  assert.equal(await page.locator('lg-tabs .lg-surface__copy').count(),1);
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  const engines = process.argv.includes('--all') ?
    [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}],['Firefox',firefox,{}]] : [['Chromium',chromium,{}]];
  for (const [name,type,opts] of engines) {
    const browser=await type.launch(opts);
    try {
      await check(browser);
      console.log('ok   '+name+' verification code, split actions and content tabs');
    } finally {await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
