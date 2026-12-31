// Regression cases for input ownership, nested overlays and dynamic layouts.
const { chromium, webkit, firefox } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function open(browser,mobile=false) {
  const p = await browser.newPage({reducedMotion:'reduce',viewport:mobile?{width:390,height:844}:{width:960,height:800},
    ...(mobile?{hasTouch:true,isMobile:true}:{})});
  p.setDefaultTimeout(5000);
  p.errors = [];
  p.on('pageerror',e=>p.errors.push(e.message));
  await p.route('**/*',r=>{
    const pathname = new URL(r.request().url()).pathname;
    if (pathname==='/') return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body></body>'});
    if (/^\/(components(\.min)?|liquid-glass)\.js$/.test(pathname))
      return r.fulfill({contentType:'text/javascript',path:path.resolve('lib',pathname.slice(1))});
    return r.abort();
  });
  await p.goto('http://localhost/');
  await p.evaluate(async min=>{await import(min?'/components.min.js':'/components.js')},!!process.env.LG_MIN);
  p.mount = html=>p.evaluate(s=>{document.body.innerHTML=s},html);
  return p;
}

async function controls(p) {
  await p.mount('<lg-button disabled href="#old">Next</lg-button>');
  const button = p.locator('lg-button');
  const link = button.locator('a');
  await button.evaluate(n=>{n.activations=0;n.addEventListener('click',()=>n.activations++)});
  await link.click({force:true});
  await button.evaluate(n=>{
    n.setAttribute('href','#new');
    n.button.click();
    n.click();
  });
  assert.deepEqual(await button.evaluate(n=>[n.activations,location.hash,n.button.getAttribute('href'),n.button.getAttribute('aria-disabled')]),[0,'',null,'true']);
  await button.evaluate(n=>n.removeAttribute('disabled'));
  await link.focus();
  await p.keyboard.press('Enter');
  await p.waitForFunction(()=>location.hash==='#new');
  assert.equal(await button.evaluate(n=>n.activations),1);

  for (const type of ['lg-slider','lg-range-slider']) {
    const pair=type==='lg-range-slider';
    const expected=pair?[20,70]:[20];
    for (const dir of ['ltr','rtl']) {
      await p.mount('<form dir="'+dir+'"><'+type+' name="level" value="20" end="70" style="width:336px" show-value></'+type+'></form>');
      const slider=p.locator(type);
      const track=await slider.boundingBox();
      await p.waitForFunction(()=>document.querySelector('form').firstElementChild.controlWidth>0);
      for (const [i,value] of expected.entries()) {
        const thumb=await slider.locator('.lg-thumb').nth(i).boundingBox();
        const x=track.x+18+(dir==='rtl'?100-value:value)*3;
        assert.ok(Math.abs(thumb.x+thumb.width/2-x)<1);
        const corner=await slider.locator('.lg-corner').nth(i).boundingBox();
        assert.ok(Math.abs(corner.x+corner.width/2-x)<1);
        await p.mouse.click(x,track.y+18);
        assert.deepEqual(await slider.evaluate(s=>s.values),expected);
        assert.deepEqual(await slider.evaluate(s=>new FormData(s.closest('form')).getAll('level')),expected.map(String));
      }
      await slider.locator('input').first().press('Home');
      assert.equal(await slider.evaluate(s=>s.value),0);
      await slider.evaluate(s=>s.closest('form').reset());
      assert.deepEqual(await slider.evaluate(s=>s.values),expected);
    }
  }
}

async function touch(browser) {
  const p=await open(browser,true);
  const cdp=await p.context().newCDPSession(p);
  const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,id:1}]});
  for (const type of ['lg-slider','lg-range-slider']) {
    const pair=type==='lg-range-slider';
    for (const dir of ['ltr','rtl']) {
      for (const mode of ['scroll','cancel','drag','tap']) {
        await p.mount('<form dir="'+dir+'" style="padding-top:240px;height:1900px"><'+type+' name="n" style="width:336px" value="20" end="65"></'+type+'></form>');
        await p.evaluate(()=>{
          scrollTo(0,0);
          window.s=document.forms[0].firstElementChild;
          window.commits=window.inputs=0;
          s.addEventListener('input',()=>inputs++);
          s.addEventListener('change',()=>commits++);
        });
        await p.waitForFunction(()=>s.controlWidth>0);
        const box=await p.locator(type).boundingBox();
        const x=box.x+(dir==='rtl'?78:258), y=box.y+18;
        const dx=dir==='rtl'?-36:36;
        await send('touchStart',x,y);
        if (mode==='scroll') for(let i=1;i<=6;i++) await send('touchMove',x,y-i*20);
        if (mode==='drag'||mode==='cancel') await send('touchMove',x+dx,y);
        await send(mode==='cancel'?'touchCancel':'touchEnd');
        await p.waitForTimeout(80);
        const [values,data,count,preview,scroll]=await p.evaluate(()=>[s.values,new FormData(document.forms[0]).getAll('n'),commits,inputs,scrollY]);
        const changed=mode==='tap'||mode==='drag';
        const target=changed?(mode==='tap'?80:92):(pair?65:20);
        assert.deepEqual(values,pair?[20,target]:[target],type+' '+dir+' '+mode);
        assert.deepEqual(data,values.map(String));
        assert.equal(count,Number(changed));
        if (mode==='scroll') {
          assert.ok(scroll>0);
          assert.equal(preview,0);
        }
      }
    }
  }
  assert.deepEqual(p.errors,[]);
  await p.close();
}

async function viewerAndCenter(p) {
  const image='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="960" height="800"><path fill="#005ce5" d="M0 0H960V800H0z"/></svg>');
  await p.mount('<lg-carousel id="car" style="width:450px;height:310px"><div><lg-image-viewer id="v"><img alt="Photo" src="'+image+'"></lg-image-viewer></div><div>Page 2</div></lg-carousel>');
  await p.locator('.lg-view__trigger').click();
  await p.waitForFunction(()=>v.image.naturalWidth>0);
  await p.mouse.move(320,310);
  await p.mouse.wheel(160,0);
  await p.waitForTimeout(180);
  assert.deepEqual(await p.evaluate(()=>[car.index,v.open,!!v.trigger.closest('[inert]')]),[0,true,false]);
  await p.evaluate(()=>{
    v.zoomTo(4);
    v.setAttribute('max-zoom','2');
    v.querySelector('.lg-view__trigger img').alt='Street';
  });
  assert.deepEqual(await p.evaluate(()=>[v.zoom,v.more.disabled,v.trigger.getAttribute('aria-label'),v.image.alt]),[2,true,'Street','Street']);
  const replacement=image.replace('960','640');
  await p.evaluate(src=>{v.setAttribute('label','Open photo');v.setAttribute('full-src',src)},replacement);
  await p.waitForFunction(()=>v.image.naturalWidth===640);
  assert.equal(await p.evaluate(()=>v.trigger.getAttribute('aria-label')),'Open photo');
  await p.evaluate(()=>v.removeAttribute('full-src'));
  await p.waitForFunction(()=>v.image.naturalWidth===960);
  await p.keyboard.press('Escape');
  assert.deepEqual(await p.evaluate(()=>[car.index,v.open,document.activeElement===v.trigger]),[0,false,true]);
  await p.mouse.move(170,110);
  await p.mouse.wheel(160,0);
  await p.waitForFunction(()=>car.index===1);
  await p.evaluate(()=>{car.goTo(0);v.show();car.goTo(1);v.close()});
  assert.equal(await p.evaluate(()=>document.activeElement===car),true);

  await p.mount('<form><lg-control-center><div data-unit="native" data-suffix="%"><input type="range" value="45"></div>'+
    '<div data-unit="pair" data-suffix=" dB"><lg-range-slider value="20" end="60"></lg-range-slider></div></lg-control-center></form>');
  const tile=key=>p.locator('[data-for='+key+']');
  const summary=key=>tile(key).locator('.lg-center__value').textContent();
  await tile('native').click();
  await p.locator('[data-unit=native] input').press('ArrowRight');
  assert.equal(await summary('native'),'46%');
  await p.locator('[data-unit=native] input').evaluate(n=>{n.valueAsNumber=34});
  assert.equal(await summary('native'),'34%');
  await tile('pair').click();
  await p.locator('lg-range-slider input').last().press('ArrowRight');
  assert.equal(await summary('pair'),'20–61 dB');
  await p.locator('lg-range-slider').evaluate(s=>{s.values=[30,72]});
  assert.equal(await summary('pair'),'30–72 dB');
  await p.evaluate(()=>document.forms[0].reset());
  assert.equal(await summary('native'),'45%');
  assert.equal(await summary('pair'),'20–60 dB');
}

async function stackAndTransform(p) {
  await p.mount('<lg-nav-stack id="nav" style="width:560px;height:540px"><div data-page="one" data-title="First">'+
    '<button data-push="two">Next</button><div data-push="two"><lg-transform-box id="tx" snap-edges snap-angle style="width:500px;height:360px">'+
    '<div style="width:180px;height:120px"></div></lg-transform-box></div></div>'+
    '<div data-page="two"><button data-push="three">More</button></div><div data-page="three"><input></div></lg-nav-stack>');
  const frame=p.locator('.lg-tx__frame');
  const drag=async (dx,dy)=>{
    const r=await frame.boundingBox();
    await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
    await p.mouse.down();
    await p.mouse.move(r.x+r.width/2+dx,r.y+r.height/2+dy,{steps:6});
    await p.mouse.up();
  };
  await drag(40,0);
  assert.deepEqual(await p.evaluate(()=>[tx.x,nav.current]),[40,'one']);
  await drag(95,0);
  assert.equal(await p.evaluate(()=>tx.x),140);
  await p.evaluate(()=>tx.reset());
  const rect=await frame.boundingBox();
  const turn=await p.locator('.lg-tx__turn').boundingBox();
  const radius=(rect.height+turn.height)/2+rect.y-turn.y-turn.height;
  const x=rect.x+rect.width/2, y=rect.y+rect.height/2;
  const angle=28*Math.PI/180;
  await p.mouse.move(x,y-radius);
  await p.mouse.down();
  await p.mouse.move(x+radius*Math.sin(angle),y-radius*Math.cos(angle),{steps:5});
  await p.mouse.up();
  assert.equal(await p.evaluate(()=>tx.rotation),30);
  await p.evaluate(()=>{tx.setTransform({x:70,y:30,scale:1.35,rotation:20});tx.style.width='140px'});
  await p.waitForFunction(()=>tx.scale<1);
  await p.evaluate(()=>{tx.style.width='500px'});
  await p.waitForFunction(()=>tx.scale===1.35);
  assert.deepEqual(await p.evaluate(()=>tx.value),{x:70,y:30,scale:1.35,rotation:20});
  await frame.click();
  assert.equal(await p.evaluate(()=>nav.current),'two');
  await p.locator('[data-push=three]').click();
  const back=p.locator('.lg-stack__back');
  await back.press('Alt+ArrowDown');
  const items=p.locator('lg-nav-stack [role=menuitem]');
  assert.deepEqual(await items.allTextContents(),['two','First']);
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>nav.current),'three');
  await back.hover();
  await p.mouse.down();
  await items.first().waitFor({state:'visible'});
  await p.mouse.up();
  await items.last().click();
  assert.equal(await p.evaluate(()=>nav.current),'one');
  await p.locator('button[data-push=two]').click();
  await p.locator('[data-push=three]').click();
  await p.locator('input').focus();
  await p.evaluate(()=>nav.querySelector('[data-page=three]').remove());
  assert.deepEqual(await p.evaluate(()=>[nav.current,document.activeElement.dataset.push]),['two','three']);
  assert.deepEqual(await p.evaluate(()=>[nav.popTo('bad'),nav.popTo('two'),nav.popTo('one'),nav.current]),[false,false,true,'one']);
}

(async()=>{
  const engines=process.argv.includes('--all')?
    [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}],['Firefox',firefox,{}]]:[['Chromium',chromium,{}]];
  for(const [name,engine,options] of engines){
    const browser=await engine.launch(options);
    try{
      const p=await open(browser);
      for(const fn of [controls,viewerAndCenter,stackAndTransform]) {
        await fn(p);
        assert.deepEqual(p.errors,[]);
      }
      if(engine===chromium) await touch(browser);
      console.log('ok   '+name+' range direction, activation, overlay boundaries, navigation history and transform gestures');
    }finally{await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
