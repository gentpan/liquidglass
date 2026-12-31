// Folded notifications keep real actions and revoke glass for covered cards.
const {chromium,webkit,firefox}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');

async function check(browser) {
  const page=await browser.newPage({viewport:{width:390,height:800},reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()).pathname;
    if(u==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><body></body></html>'});
    if(['/components.js','/liquid-glass.js','/components.min.js'].includes(u))
      return route.fulfill({contentType:'text/javascript',path:path.resolve('lib',u.slice(1))});
    return route.abort();
  });
  await page.goto('http://localhost/');
  await page.evaluate(async min=>{
    await import(min?'/components.min.js':'/components.js');
    document.body.style.cssText='font-family:system-ui;padding:24px 8px';
    document.body.innerHTML=
      '<div id="bg" style="position:fixed;inset:0;background:linear-gradient(120deg,#111 30%,#075ce5 30% 66%,#ddd 66%)"></div>'+
      '<lg-notification-stack label="Notifications" backdrop="#bg">'+
      '<article data-group="Studio" data-title="Review ready" data-time="Now">Open the latest design before launch. <button>Inspect</button></article>'+
      '<article data-group="Studio" data-title="New comment" data-time="3m">Please check details.</article>'+
      '<article data-group="Studio" data-title="Sketch" data-time="10m">Initial delivery.</article>'+
      '<article data-group="Music" data-title="Listen" data-time="12m">A new track is ready.</article>'+
      '</lg-notification-stack>';
    window.stack=document.querySelector('lg-notification-stack');
    window.items=[...stack.querySelectorAll('article')];
    window.events=[];
    for(const name of ['archive','undo']) stack.addEventListener(name,e=>events.push([name,e.detail.group,e.detail.item.dataset.title]));
    window.announcements=[];
    const live=stack.querySelector('[role=status]');
    new MutationObserver(()=>announcements.push(live.textContent)).observe(live,{childList:true});
  },!!process.env.LG_MIN);
  const cards=page.locator('.lg-notes__row:visible'), copies=page.locator('lg-notification-stack .lg-surface__copy');
  const button=name=>page.getByRole('button',{name});
  const heading=button(/^Studio/),first=button(/^Review ready/),second=button(/^New comment/);
  const verify=async n=>{
    assert.equal(await cards.count(),n);
    assert.equal(await copies.count(),n);
    assert.equal(await page.locator('.lg-notes__row[hidden] .lg-surface').count(),0);
  };
  await verify(2);
  assert.equal(await heading.getAttribute('aria-expanded'),'false');
  await heading.press('Enter');
  await verify(4);
  await first.press('Space');
  assert.equal(await button('Inspect').count(),1);
  await button('Inspect').press('Escape');
  assert.equal(await button('Inspect').count(),0);
  assert.equal(await first.evaluate(b=>b===document.activeElement),true);
  await page.evaluate(()=>stack.addEventListener('archive',e=>e.preventDefault(),{once:true}));
  await second.press('Delete');
  await verify(4);
  await second.press('Delete');
  await verify(3);
  assert.equal(await button('Undo').evaluate(b=>b===document.activeElement),true);
  await button('Undo').press('Enter');
  await verify(4);
  assert.equal(await second.evaluate(b=>b===document.activeElement),true);
  await heading.click();
  const drag=async(dx,dy,escape=false)=>{
    const box=await first.boundingBox();
    const x=box.x+box.width*.84,y=box.y+box.height/2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+dx,y+dy,{steps:5});
    if(escape)await page.keyboard.press('Escape');
    await page.mouse.up();
  };
  await drag(0,70);
  await drag(-50,0);
  await drag(-210,0,true);
  await verify(2);
  assert.equal(await first.getAttribute('aria-expanded'),'false');
  await drag(-210,0);
  await verify(2);
  assert.equal(await first.count(),0);
  await button('Undo').click();
  assert.equal(await first.count(),1);
  assert.deepEqual(await page.evaluate(()=>events.splice(0)),[
    ['archive','Studio','New comment'],['archive','Studio','New comment'],['undo','Studio','New comment'],
    ['archive','Studio','Review ready'],['undo','Studio','Review ready']
  ]);
  await first.focus();
  await page.evaluate(()=>{
    const a=document.createElement('article');
    a.dataset.title='Welcome';
    a.dataset.group='Studio';
    a.textContent='A new member joined.';
    stack.prepend(a);
    stack.toggleGroup('Music',true);
    stack.toggleGroup('Music',false);
  });
  await page.waitForFunction(()=>announcements.length);
  assert.equal(await first.evaluate(b=>b===document.activeElement),true);
  await heading.click();
  assert.equal(await first.count(),0);
  await page.evaluate(()=>{
    stack.toggleGroup('Studio',true);
    stack.toggleItem(items[0],true);
    stack.archive(items[0]);
    stack.archive(items[1]);
    stack.undo();
    stack.undo();
    stack.refresh();
    items[1].dataset.group='Music';
    items[2].remove();
  });
  await verify(3);
  assert.equal(await button('Inspect').count(),1);
  assert.deepEqual(await page.evaluate(()=>announcements),['Studio · Welcome']);
  await page.evaluate(()=>{
    stack.remove();
    document.body.append(stack);
    stack.setAttribute('expanded','');
    stack.setAttribute('archive-label','Move');
    stack.setAttribute('undo-label','Recover');
  });
  await verify(4);
  await button('Move Welcome').click();
  await button('Recover').click();
  assert.equal(await page.locator('.lg-notes__group').count(),2);
  assert.equal(await page.locator('lg-notification-stack [role=status]').count(),1);
  await page.setViewportSize({width:280,height:800});
  await page.evaluate(()=>{
    stack.dir='rtl';
    items[0].dataset.title='VeryLongName'.repeat(10);
    items[0].dataset.time='12 December 2024';
  });
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const engines=process.argv.includes('--all')?
    [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}],['Firefox',firefox,{}]]:[['Chromium',chromium,{}]];
  for(const [name,type,opts] of engines) {
    const browser=await type.launch(opts);
    try {
      await check(browser);
      console.log('ok   '+name+' notification groups, swipe archive, undo, focus and live updates');
    } finally {await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
