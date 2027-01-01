// Layout, form and navigation checks with native input events.
const {chromium,webkit,firefox} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check(browser, exercise) {
  const page=await browser.newPage({viewport:{width:960,height:800},reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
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
  await page.close();
}

const testStableLayout = async function checkStableLayout(page,assert) {
  await page.evaluate(()=>{
    document.body.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:8px;width:280px">' +
      '<lg-chip selected>Mountain</lg-chip><lg-chip>City</lg-chip><lg-chip removable>Sea</lg-chip></div>' +
      '<lg-pull-refresh label="Sync" pending-label="Refreshing" error-label="Try again"></lg-pull-refresh>';
  });
  const chips = page.locator('lg-chip');
  const bounds = () => chips.evaluateAll(nodes=>nodes.map(n=>[n.offsetLeft,n.offsetTop,n.offsetWidth,n.offsetHeight]));
  const pull = page.locator('lg-pull-refresh');
  for (const dir of ['ltr','rtl']) {
    await page.evaluate(dir=>document.body.dir=dir,dir);
    const before = await bounds();
    for (const label of await chips.locator('label').all()) {
      await label.click();
      assert.deepEqual(await bounds(),before,'checking a chip moved the row');
    }
    assert.equal((await chips.locator('.lg-chip__remove:visible').boundingBox()).width,44);
    await pull.evaluate(el=>{
      if (document.body.dir==='rtl') {
        el.style.width = '146px';
        el.setAttribute('pending-label','Updating all messages');
      }
      el.action = () => new Promise((resolve,reject)=>{ el.fail = reject; });
    });
    const button = pull.getByRole('button',{name:'Sync',exact:true});
    const idle = await button.boundingBox();
    await button.click();
    const busy = pull.getByRole('button',{name:/Refreshing|Updating all messages/});
    assert.deepEqual(await busy.boundingBox(),idle);
    assert.ok(await pull.evaluate(el=>el.button.offsetWidth<=el.offsetWidth-16));
    await pull.evaluate(el=>el.fail(new Error('offline')));
    const retry = pull.getByRole('button',{name:'Try again',exact:true});
    assert.deepEqual(await retry.boundingBox(),idle);
    await pull.evaluate(el=>el.reset());
  }
};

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

const testViewer = async (page,assert)=>{
  await page.evaluate(()=>{
    const src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="960" height="800"><path fill="#005ce5" d="M0 0H960V800H0z"/></svg>');
    document.body.innerHTML='<form><lg-image-viewer label="Open image" max-zoom="3"><img alt="Photo" src="'+src+'"></lg-image-viewer></form>';
    document.forms[0].onsubmit = e=>{ e.preventDefault(); window.submitted=true; };
    window.viewer = document.querySelector('lg-image-viewer');
    viewer.addEventListener('zoom',e=>{ viewer.lastZoom=e.detail; });
  });
  const viewer=page.locator('lg-image-viewer');
  const trigger=viewer.locator('.lg-view__trigger');
  const stage=viewer.locator('.lg-overlay__body');
  const read=()=>viewer.evaluate(v=>[v.open,v.zoom,Math.round(v.x)||0,Math.round(v.y)||0]);
  await trigger.click();
  await page.waitForFunction(()=>viewer.image.naturalWidth>0 && viewer.fitWidth>0);
  assert.deepEqual(await viewer.evaluate(v=>[v.panel.matches(':modal'),getComputedStyle(document.documentElement).overflow,
    v.trigger.getAttribute('aria-expanded'),v.surface.source===v.image]),[true,'hidden','true',true]);
  await stage.dblclick({position:{x:360,y:320}});
  assert.deepEqual(await read(),[true,2,120,80]);
  await page.mouse.move(440,400);
  await page.mouse.down();
  await page.mouse.move(480,450,{steps:4});
  await page.mouse.up();
  assert.deepEqual(await read(),[true,2,160,130]);
  await page.keyboard.press('ArrowRight');
  assert.deepEqual(await read(),[true,2,120,130]);
  await viewer.evaluate(v=>v.zoomTo(20));
  assert.equal(await viewer.evaluate(v=>v.lastZoom.zoom),3);
  await viewer.locator('[aria-label="Reset"]').click();
  assert.deepEqual(await read(),[true,1,0,0]);
  const touch = (...events)=>stage.evaluate((node,list)=>{
    for (const [type,pointerId,clientX,clientY] of list) node.dispatchEvent(new PointerEvent('pointer'+type,
      {bubbles:true,pointerType:'touch',pointerId,clientX,clientY}));
  },events);
  await touch(['down',10,380,400],['down',11,580,400],['move',10,280,400],['move',11,680,400]);
  assert.deepEqual(await read(),[true,2,0,0]);
  await touch(['up',10,280,400],['move',11,730,440],['up',11,730,440]);
  assert.deepEqual(await read(),[true,2,50,40]);
  await touch(['down',9,380,400],['move',9,10,100],['cancel',9,10,100]);
  assert.deepEqual(await read(),[true,2,50,40]);
  await page.keyboard.press('0');
  await touch(['down',12,320,200],['move',12,320,440],['cancel',12,320,440]);
  assert.deepEqual(await read(),[true,1,0,0]);
  await touch(['down',14,320,200],['move',14,320,410],['up',14,320,410]);
  assert.deepEqual(await read(),[false,1,0,0]);
  assert.ok(await trigger.evaluate(n=>document.activeElement===n));
  await trigger.press('Enter');
  await page.keyboard.press('Escape');
  assert.equal(await viewer.evaluate(v=>v.open),false);
  await viewer.evaluate(v=>{ v.show(); const p=v.parentElement; v.remove(); p.append(v); });
  await trigger.click();
  await viewer.locator('[aria-label="Close"]').click();
  assert.deepEqual(await viewer.evaluate(v=>[v.open,v.querySelectorAll('.lg-view__bar').length,!!window.submitted]),[false,1,false]);
  await viewer.evaluate(v=>{
    const dialog=document.createElement('lg-dialog');
    dialog.append(v);
    document.body.append(dialog);
    dialog.show();
    v.show();
  });
  await page.keyboard.press('Escape');
  assert.deepEqual(await viewer.evaluate(v=>[v.open,v.closest('lg-dialog').open,document.activeElement===v.trigger]),[false,true,true]);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('lg-dialog').evaluate(n=>n.open),false);
};

const testCenter = async (page,assert) => {
  await page.evaluate(()=>{
    document.body.innerHTML='<form><lg-control-center label="Quick settings" on-label="Yes" off-label="No">'+
      '<div data-unit="wifi" data-title="Wi-Fi"><svg slot="icon" viewBox="0 0 10 10"><path d="M0 5H10"/></svg><lg-switch name="wifi">Wi-Fi</lg-switch></div>'+
      '<div data-unit="brightness" data-title="Brightness" data-suffix="%"><lg-slider value="25" label="Brightness"></lg-slider></div>'+
      '<div data-unit="sound" data-title="Sound"><lg-switch checked name="sound">Sound</lg-switch></div>'+
      '<div data-unit="volume" data-title="Volume" data-suffix="%" data-requires="sound"><lg-slider name="volume" value="60" label="Volume" show-value></lg-slider></div>'+
      '</lg-control-center></form>';
    const center=document.querySelector('lg-control-center');
    center.toggles=[];
    center.addEventListener('toggle',e=>center.toggles.push(e.detail));
  });
  const center=page.locator('lg-control-center');
  const tile=key=>center.locator('[data-for='+key+']');
  const summary=key=>tile(key).locator('.lg-center__value').textContent();
  const expanded=()=>center.evaluate(n=>n.expanded);
  const focused=()=>page.evaluate(()=>document.activeElement.dataset.for);
  assert.equal(await center.locator('[data-unit]:visible').count(),0);
  assert.equal(await tile('wifi').locator('[slot=icon]').count(),1);
  assert.equal(await summary('sound'),'Yes');
  assert.equal(await summary('volume'),'60%');
  await tile('wifi').press('ArrowDown');
  assert.equal(await focused(),'sound');
  await page.keyboard.press('Enter');
  assert.equal(await expanded(),'sound');
  assert.equal(await center.locator('button[tabindex="0"]').getAttribute('data-for'),'sound');
  await center.locator('[data-unit=sound] input').click();
  assert.equal(await summary('sound'),'No');
  assert.equal(await tile('volume').isDisabled(),true);
  assert.equal(await center.evaluate(n=>n.expand('volume')),false);
  await center.evaluate(n=>n.querySelector('[data-unit=sound] lg-switch').checked=true);
  assert.equal(await summary('sound'),'Yes');
  await tile('volume').click();
  const volume=center.locator('[data-unit=volume] input');
  await volume.press('ArrowRight');
  assert.equal(await summary('volume'),'61%');
  await volume.press('Escape');
  assert.equal(await expanded(),null);
  assert.equal(await focused(),'volume');
  assert.deepEqual(await center.evaluate(n=>n.toggles),[
    {previous:null,expanded:'sound'},{previous:'sound',expanded:'volume'},{previous:'volume',expanded:null},
  ]);
  await center.evaluate(n=>n.addEventListener('beforetoggle',e=>e.preventDefault(),{once:true}));
  await tile('volume').click();
  assert.equal(await expanded(),null);
  await tile('volume').click();
  await volume.focus();
  await center.evaluate(n=>n.querySelector('[data-unit=sound] lg-switch').checked=false);
  assert.equal(await expanded(),null);
  assert.equal(await focused(),'sound');
  assert.equal(await center.evaluate(n=>new FormData(n.closest('form')).get('volume')),'61');
  await center.evaluate(n=>n.closest('form').reset());
  assert.equal(await summary('sound'),'Yes');
  assert.equal(await summary('volume'),'60%');
  await center.evaluate(n=>{
    n.querySelector('[data-unit=brightness] lg-slider').value=0;
    n.insertAdjacentHTML('beforeend','<div data-unit="custom" data-title="More"><lg-switch>First</lg-switch><lg-switch data-primary checked>Second</lg-switch></div>');
  });
  assert.equal(await summary('brightness'),'0%');
  assert.equal(await summary('custom'),'Yes');
  await center.evaluate(n=>{n.disabled=true;});
  assert.equal(await center.locator('button:enabled').count(),0);
  await center.evaluate(n=>{n.disabled=false;n.dir='rtl';});
  await tile('wifi').press('ArrowLeft');
  assert.equal(await focused(),'brightness');
  await tile('custom').click();
  await center.evaluate(n=>{const form=n.parentNode;n.remove();form.append(n)});
  assert.equal(await expanded(),'custom');
  assert.equal(await center.locator('.lg-center__tiles').count(),1);
  await center.evaluate(n=>n.querySelector('[data-unit=custom]').remove());
  assert.equal(await expanded(),null);
  assert.equal(await center.locator('[data-for]').count(),4);
};

const testTransform = async (page,assert) => {
  await page.evaluate(()=>{
    document.body.innerHTML = '<div style="width:480px;transform:scale(.75);transform-origin:0 0">' +
      '<lg-transform-box label="Move" scale-label="Zoom" rotate-label="Turn">' +
      '<div style="width:160px;height:100px;background:#000"></div></lg-transform-box></div>';
    const box = document.querySelector('lg-transform-box');
    box.commits = [];
    box.addEventListener('change',e=>box.commits.push(e.detail));
  });
  const box = page.locator('lg-transform-box');
  const art = box.locator('.lg-tx__frame');
  const corner = box.getByRole('slider',{name:'Zoom'});
  const turn = box.getByRole('slider',{name:'Turn'});
  const value = ()=>box.evaluate(b=>b.value);
  const count = ()=>box.evaluate(b=>b.commits.length);
  const center = async node=>{
    const b = await node.boundingBox();
    return {x:b.x+b.width/2,y:b.y+b.height/2};
  };
  const drag = async (node,dx,dy)=>{
    const {x,y} = await center(node);
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+dx,y+dy,{steps:6});
  };
  const initial = {x:0,y:0,rotation:0,scale:1};
  assert.deepEqual(await value(),initial);
  await drag(art,30,15);
  await page.mouse.up();
  const dragged = await value();
  assert.ok(Math.abs(dragged.x-40)<.01 && Math.abs(dragged.y-20)<.01);
  await drag(art,30,0);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual(await value(),dragged);
  assert.equal(await count(),1);
  await box.evaluate(b=>b.reset());
  await drag(corner,24,15);
  await page.mouse.up();
  const scaled = await value();
  assert.ok(Math.abs(scaled.scale-1.2)<.02 && Math.abs(scaled.x-16)<1);
  await box.evaluate(b=>b.reset());
  const a = await center(art), t = await center(turn);
  await drag(turn,a.y-t.y,a.y-t.y);
  await page.mouse.up();
  assert.ok(Math.abs((await value()).rotation-90)<2);
  await turn.press('Home');
  await turn.press('ArrowRight');
  await corner.press('ArrowUp');
  await art.press('Shift+ArrowLeft');
  assert.deepEqual(await value(),{x:-1,y:0,rotation:5,scale:1.1});
  await box.evaluate(b=>b.reset());
  const pinch = (end)=>art.evaluate((frame,end)=>{
    const {left,top,width,height} = frame.getBoundingClientRect();
    const touch = (id,dx,dy,type)=>frame.dispatchEvent(new PointerEvent('pointer'+type,{
      pointerType:'touch',pointerId:id,isPrimary:id===1,bubbles:true,cancelable:true,
      clientX:left+width/2+dx,clientY:top+height/2+dy,
    }));
    touch(1,-20,0,'down');
    touch(2,20,0,'down');
    touch(1,0,-24,'move');
    touch(2,0,24,'move');
    touch(2,0,24,end);
    touch(1,0,-24,'up');
  },end);
  const previous = await count();
  await pinch('cancel');
  assert.deepEqual(await value(),initial);
  assert.equal(await count(),previous);
  await pinch('up');
  const after = await value();
  assert.ok(Math.abs(after.scale-1.2)<.01 && Math.abs(after.rotation-90)<.01);
  assert.equal(await count(),previous+1);
  await box.evaluate(b=>b.setTransform({scale:50,x:300,y:-100,rotation:31}));
  const wide = await value();
  await box.evaluate(b=>b.parentElement.style.width='240px');
  await page.waitForFunction(scale=>document.querySelector('lg-transform-box').scale<scale,wide.scale);
  const outer = await box.boundingBox();
  for (const grip of await box.locator('.lg-tx__grip').all()) {
    const {x,y} = await center(grip);
    assert.ok(x>=outer.x+12 && x<=outer.x+outer.width-12 && y>=outer.y+12 && y<=outer.y+outer.height-12);
  }
  await box.evaluate(b=>b.reset());
  await drag(art,20,10);
  await box.evaluate(b=>{b.disabled=true;});
  await page.mouse.up();
  assert.deepEqual(await value(),initial);
  await drag(art,20,10);
  await page.mouse.up();
  assert.deepEqual(await value(),initial);
  await box.evaluate(b=>{b.disabled=false;const p=b.parentNode;b.remove();p.append(b);});
  await art.press('ArrowRight');
  assert.equal((await value()).x,8);
  assert.equal(await box.locator(':scope > .lg-surface').count(),1);
};

(async()=>{
  const engines = process.argv.includes('--all') ?
    [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}],['Firefox',firefox,{}]] : [['Chromium',chromium,{}]];
  for(const [name,type,options] of engines){
    const browser=await type.launch(options);
    try {
      for (const exercise of [testStableLayout, testSplit, testPalette, testNav]) await check(browser,exercise);
      console.log('ok   '+name+' stable chip and refresh layout, split view, colour palette and navigation stack');
      for (const exercise of [testViewer, testCenter, testTransform]) await check(browser,exercise);
      console.log('ok   '+name+' image viewer, control centre and transform box');
    } finally {await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
