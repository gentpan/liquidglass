// Layout, form and navigation checks with native input events.
const {chromium,webkit,firefox} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check(page, exercise) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const uri = new URL(route.request().url()).pathname;
    if (uri === '/') return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><body></body></html>'});
    if (['/components.js','/liquid-glass.js','/components.min.js'].includes(uri))
      return route.fulfill({contentType:'text/javascript',path:path.resolve('lib',uri.slice(1))});
    return route.abort();
  });
  await page.goto('http://localhost/');
  await page.evaluate(async min => import(min ? '/components.min.js' : '/components.js').then(()=>{}),!!process.env.LG_MIN);
  await exercise(page,assert);
  assert.deepEqual(errors,[]);
}

const testSplit = async function checkSplit(page,assert) {
  await page.evaluate(()=>{
    document.body.innerHTML = '<div style="width:560px;transform-origin:0 0;transform:scale(.6)">' +
      '<form><lg-split-view size="170" min="110" min-end="160" breakpoint="340" label="Resize" start-label="Files" end-label="Editor">' +
      '<div slot="start"><button type="button">Open</button><div style="height:900px"></div></div>' +
      '<div slot="end"><input name="draft" value="Saved"><div style="height:920px"></div></div>' +
      '</lg-split-view></form></div>';
    const split = document.querySelector('lg-split-view');
    split.commits = [];
    split.addEventListener('change',e=>split.commits.push(e.detail));
  });
  const split = page.locator('lg-split-view');
  const handle = split.locator('[role=separator]');
  const start = split.locator('[data-pane=start]'), end = split.locator('[data-pane=end]');
  const read = () => split.evaluate(s=>[s.size,s.collapsed,s.compact,s.active,s.commits.length]);
  assert.deepEqual(await read(),[170,false,false,'start',0]);
  assert.equal(await handle.getAttribute('aria-label'),'Resize');
  assert.equal(await start.evaluate(n=>n.offsetWidth),170);
  assert.equal(await end.evaluate(n=>n.offsetWidth),362);
  await handle.press('ArrowRight');
  await handle.press('Shift+ArrowLeft');
  assert.deepEqual(await read(),[177,false,false,'start',2]);
  await handle.press('Home');
  assert.equal(await start.evaluate(n=>n.offsetWidth),110);
  await handle.press('End');
  assert.equal(await end.evaluate(n=>n.offsetWidth),160);
  assert.equal(await handle.getAttribute('aria-valuenow'),'372');
  await split.evaluate(s=>{s.size=160;s.dir='rtl'});
  await handle.press('ArrowLeft');
  assert.deepEqual(await read(),[168,false,false,'start',5]);
  const drag = async dx=>{
    const b=await handle.boundingBox();
    const x=b.x+b.width/2, y=b.y+b.height/2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+dx,y,{steps:8});
  };
  await drag(-30);
  await page.mouse.up();
  assert.deepEqual(await read(),[218,false,false,'start',6]);
  await drag(30);
  await page.waitForFunction(()=>document.querySelector('lg-split-view').size===168);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual(await read(),[218,false,false,'start',6]);
  await start.evaluate(n=>n.scrollTop=80);
  await end.evaluate(n=>n.scrollTop=99);
  await handle.press('Enter');
  assert.equal(await start.isVisible(),false);
  await split.locator('.lg-split__fold').click();
  assert.equal(await start.evaluate(n=>n.scrollTop),80);
  assert.deepEqual(await read(),[218,false,false,'start',8]);
  await split.evaluate(s=>s.style.width='320px');
  await split.locator('.lg-split__nav').waitFor({state:'visible'});
  assert.equal(await handle.isVisible(),false);
  await split.getByRole('button',{name:'Editor'}).click();
  assert.equal(await end.evaluate(n=>n.scrollTop),99);
  assert.equal(await start.isVisible(),false);
  await split.getByRole('button',{name:'Files'}).click();
  assert.equal(await start.evaluate(n=>n.scrollTop),80);
  await split.evaluate(s=>{s.style.width='';s.disabled=true});
  await handle.waitFor({state:'visible'});
  await drag(-30);
  await page.mouse.up();
  assert.deepEqual(await read(),[218,false,false,'start',10]);
  await split.evaluate(s=>{const p=s.parentElement;s.remove();p.append(s);s.disabled=false});
  assert.deepEqual(await split.evaluate(s=>[s.startPane.scrollTop,s.endPane.scrollTop]),[80,99]);
  await handle.press('ArrowRight');
  assert.deepEqual(await read(),[210,false,false,'start',11]);
  assert.deepEqual(await split.evaluate(s=>s.commits.at(-1)),{size:210,collapsed:false,active:'start',compact:false});
  assert.equal(await split.evaluate(s=>new FormData(s.closest('form')).get('draft')),'Saved');
  await split.evaluate(s=>{
    const item=document.createElement('p');
    item.slot='end';
    item.textContent='Later';
    s.append(item);
  });
  assert.equal(await end.locator('p').textContent(),'Later');
};

const testPalette = async (page, assert) => {
  await page.evaluate(() => {
    document.body.innerHTML = '<form id="theme"></form><lg-palette form="theme" name="ink" label="Ink" value="#000" columns="4" required>' +
      '<option value="#000">Black</option><option disabled value="#222">Coal</option>' +
      '<option value="#444">Slate</option><option value="#666">Gray</option>' +
      '<option value="#777">Steel</option><option value="#999">Silver</option>' +
      '<option value="#065fe5">Blue</option><option value="#fff">White</option></lg-palette>';
    const palette = document.querySelector('lg-palette');
    palette.events = [];
    for (const type of ['input','change']) palette.addEventListener(type,e=>palette.events.push([type,palette.value]));
    palette.focus();
  });
  const palette = page.locator('lg-palette');
  const data = () => palette.evaluate(p=>[p.value,p.selectedLabel,...new FormData(document.forms[0]).getAll('ink')]);
  const press = key=>page.keyboard.press(key);
  assert.deepEqual(await data(),['#000','Black','#000']);
  await press('ArrowRight');
  await press('ArrowDown');
  assert.deepEqual(await data(),['#065fe5','Blue','#065fe5']);
  assert.deepEqual(await palette.evaluate(p=>p.events),[
    ['input','#444'],['change','#444'],['input','#065fe5'],['change','#065fe5']
  ]);
  assert.ok(await palette.locator('input:checked + svg').isVisible());
  await palette.evaluate(p=>p.dir='rtl');
  await press('ArrowLeft');
  assert.deepEqual(await data(),['#fff','White','#fff']);
  await press('Home');
  assert.deepEqual(await data(),['#000','Black','#000']);
  await press('End');
  assert.deepEqual(await data(),['#fff','White','#fff']);
  await palette.evaluate(p=>{ p.style.width='146px'; p.dir='ltr'; document.forms[0].reset(); });
  assert.deepEqual(await data(),['#000','Black','#000']);
  assert.equal(await palette.evaluate(p=>p.control.scrollWidth<=p.control.clientWidth+1),true);
  await palette.evaluate(p=>p.focus());
  await press('ArrowDown');
  assert.deepEqual(await data(),['#444','Slate','#444']);
  await palette.evaluate(p=>p.disabled=true);
  assert.deepEqual(await data(),['#444','Slate']);
  await palette.evaluate(p=>{ p.disabled=false; p.value=null; });
  assert.equal(await page.evaluate(()=>document.forms[0].checkValidity()),false);
  await palette.evaluate(p=>{
    p.setOptions([{value:'#111',label:'Ink',selected:true},{value:'#eee',label:'Pearl'},'invalid']);
    p.columns=2;
  });
  assert.deepEqual(await data(),['#111','Ink','#111']);
  assert.equal(await palette.evaluate(p=>p.inputs[2].disabled),true);
  await palette.getByRole('radio',{name:'Pearl'}).click();
  await palette.evaluate(p=>{
    p.remove();
    document.body.append(p);
    p.append(new Option('Blue','#065fe5'));
  });
  assert.deepEqual(await data(),['#eee','Pearl','#eee']);
  await palette.getByRole('radio',{name:'Blue'}).click();
  assert.deepEqual(await data(),['#065fe5','Blue','#065fe5']);
  await page.evaluate(()=>document.forms[0].reset());
  assert.deepEqual(await data(),['#111','Ink','#111']);
  await palette.evaluate(p=>p.setOptions(['#000',{value:'#111',label:'Night',selected:true}]));
  assert.deepEqual(await data(),['#111','Night','#111']);
  await palette.evaluate(p=>p.setOptions([]));
  assert.deepEqual(await data(),[null,'']);
  await page.evaluate(()=>document.body.replaceChildren());
};

const testNav = async function(page,assert) {
  const stack = page.locator('lg-nav-stack').first();
  const before = await page.evaluate(()=>[location.href,history.length]);
  await page.evaluate(()=>{
    document.body.innerHTML = '<form><lg-nav-stack label="Library" back-label="Back" style="width:300px;height:220px">'+
      '<div data-page="home" data-title="Library"><div style="height:220px"></div><button data-push="tools">Tools</button></div>'+
      '<div data-page="tools" data-title="Tools"><button data-push="info">Info</button><div style="height:300px"></div></div>'+
      '<div data-page="info" data-title="Info"><button data-pop>Done</button></div></lg-nav-stack></form>';
    const stack = document.querySelector('lg-nav-stack');
    stack.changes = [];
    stack.addEventListener('change', e=>stack.changes.push(e.detail));
    stack.closest('form').addEventListener('submit',e=>{ e.preventDefault(); stack.submitted=true; });
  });
  const wait = () => page.waitForFunction(()=>!document.querySelector('lg-nav-stack [data-lg-front]'));
  assert.deepEqual(await stack.evaluate(n=>[n.current,n.path,n.depth,n.pop(),n.push('bad'),n.push('home')]),
    ['home',['home'],1,false,false,false]);
  const scroll = await stack.evaluate(n=>{
    const root = n.querySelector('[data-page=home]');
    root.scrollTop = 120;
    return root.scrollTop;
  });
  assert.ok(scroll>0);
  await stack.locator('[data-push=tools]').click();
  await wait();
  assert.deepEqual(await stack.evaluate(n=>[n.changes,!!n.submitted,n.querySelector('[data-page=home]').inert,
    n.querySelector('[data-page=tools]').contains(document.activeElement)]),
    [[{from:'home',to:'tools',path:['home','tools']}],false,true,true]);
  await stack.locator('[data-push=info]').click();
  await wait();
  assert.equal(await stack.evaluate(n=>n.depth),3);
  await page.keyboard.press('Escape');
  await wait();
  assert.deepEqual(await stack.evaluate(n=>[n.current,document.activeElement.dataset.push]),['tools','info']);
  await stack.evaluate(n=>n.addEventListener('beforechange',e=>e.preventDefault(),{once:true}));
  await stack.locator('.lg-stack__back').click();
  assert.equal(await stack.evaluate(n=>n.current),'tools');
  const edge = async (distance,rtl=false) => {
    const r=await stack.boundingBox();
    const x=rtl ? r.x+r.width-7 : r.x+7, y=r.y+r.height-28;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+distance,y,{steps:8});
  };
  await edge(180);
  assert.deepEqual(await stack.evaluate(n=>[n.current,n.querySelector('[data-page=home]').hidden,
    n.querySelector('[data-page=home]').inert]),['tools',false,true]);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await wait();
  assert.deepEqual(await stack.evaluate(n=>[n.current,n.changes.length]),['tools',3]);
  await edge(190);
  await page.mouse.up();
  await wait();
  assert.deepEqual(await stack.evaluate(n=>[n.current,n.querySelector('[data-page=home]').scrollTop,document.activeElement.dataset.push]),
    ['home',scroll,'tools']);
  await stack.evaluate(n=>{n.dir='rtl'; n.push('tools');});
  await wait();
  await edge(-200,true);
  await page.mouse.up();
  await wait();
  assert.deepEqual(await stack.evaluate(n=>[n.current,n.changes.length]),['home',6]);
  assert.deepEqual(await stack.evaluate(n=>{
    n.push('tools');
    n.push('info');
    n.disabled = true;
    const blocked = n.pop();
    n.disabled = false;
    n.popToRoot();
    n.push('tools');
    const parent = n.parentNode;
    n.remove();
    parent.append(n);
    return [blocked,n.current,n.path,n.querySelectorAll('[data-page]:not([hidden])').length];
  }),[false,'tools',['home','tools'],1]);
  await stack.evaluate(n=>n.querySelector('[data-page=tools]').remove());
  assert.equal(await stack.evaluate(n=>n.current),'home');
  assert.deepEqual(await page.evaluate(()=>[location.href,history.length]),before);
};

(async()=>{
  const engines = process.argv.includes('--all') ?
    [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}],['Firefox',firefox,{}]] : [['Chromium',chromium,{}]];
  for(const [name,type,options] of engines){
    const browser=await type.launch(options);
    try {
      for (const exercise of [testSplit, testPalette, testNav]) {
        const page=await browser.newPage({viewport:{width:960,height:800},reducedMotion:'reduce'});
        page.setDefaultTimeout(5000);
        await check(page,exercise);
        await page.close();
      }
      console.log('ok   '+name+' split view, colour palette and navigation stack');
    } finally {await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
