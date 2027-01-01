// Check the value, announced reading and submitted value together, including
// reversals across the 0° seam and cancellation during live adjustment.
const { chromium, webkit, firefox } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function open(browser,touch=false) {
  const page = await browser.newPage({
    viewport:{width:480,height:600}, reducedMotion:'reduce', hasTouch:touch, isMobile:touch
  });
  page.setDefaultTimeout(5000);
  page.errors = [];
  page.on('pageerror',e=>page.errors.push(e.message));
  await page.route('**/*',route=>{
    const url = new URL(route.request().url()).pathname;
    if (url==='/') return route.fulfill({contentType:'text/html',body:
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body></body>'});
    if (['/components.js','/liquid-glass.js','/components.min.js'].includes(url))
      return route.fulfill({contentType:'text/javascript',path:path.resolve('lib',url.slice(1))});
    return route.abort();
  });
  await page.goto('http://localhost/');
  await page.evaluate(async min=>{
    await import(min?'/components.min.js':'/components.js');
    document.body.innerHTML =
      '<div id="bg" style="position:fixed;inset:0;background:linear-gradient(130deg,#111,#fff)"></div>'+
      '<form style="position:absolute;left:120px;top:120px;--lg-dial-size:200px">'+
      '<lg-dial label="Angle" name="angle" max="360" value="350" suffix="°" wrap backdrop="#bg"></lg-dial>'+
      '<fieldset><lg-dial label="Gain" name="gain" min="-1" max="1" step=".1" value="0.4" suffix=" dB"></lg-dial></fieldset></form>';
    window.form = document.forms[0];
    [window.dial,window.gain] = document.querySelectorAll('lg-dial');
    window.changes = [];
    for (const event of ['input','change']) dial.addEventListener(event,()=>changes.push([event,dial.value]));
  },!!process.env.LG_MIN);
  page.read = ()=>page.evaluate(()=>[dial.value,new FormData(form).get('angle'),
    dial.control.getAttribute('aria-valuetext'),dial.querySelector('.lg-rotary__reading').textContent,
    changes.splice(0).filter(x=>x[0]==='change').length]);
  return page;
}

async function check(browser) {
  const page = await open(browser);
  const angle = page.getByRole('slider',{name:'Angle'});
  assert.equal(await angle.count(),1);
  // The fixed dial shape follows its own size under either preset. Its
  // 50% radius is 80px at 160px, independent of the oversized glass copy.
  for (const [preset,size] of [['soft',160],['classic',160],['soft',200]]) {
    await page.evaluate(([preset,size])=>{
      form.dataset.lgShape = preset;
      dial.style.setProperty('--lg-dial-size',size+'px');
    },[preset,size]);
    await page.waitForFunction(size=>dial.surface.glass?.params.width===size &&
      dial.surface.glass.params.radius===size/2,size);
    const ok = await page.evaluate(size=>{
      const {corner,tint,shadow,glass} = dial.surface;
      const native = CSS.supports('corner-shape','superellipse(1.16)');
      return glass.params.cornerK===2 && [corner,tint,shadow].every(el=>{
        const css = getComputedStyle(el);
        return el.offsetWidth===size && el.offsetHeight===size && (native ?
          css.borderTopLeftRadius==='50%' && ['squircle','superellipse(2)'].includes(css.cornerTopLeftShape) :
          css.clipPath!=='none' && parseFloat(css.getPropertyValue('--_lg-r'))===size/2);
      });
    },size);
    assert.ok(ok,'Inconsistent dial contours for '+preset+' at '+size);
  }
  assert.equal(await angle.getAttribute('max'),'359');
  assert.deepEqual(await page.read(),[350,'350','350°','350°',0]);
  await angle.press('End');
  await angle.press('ArrowUp');
  assert.deepEqual(await page.read(),[0,'0','0°','0°',2]);
  await angle.press('ArrowLeft');
  assert.deepEqual(await page.read(),[359,'359','359°','359°',1]);
  await angle.press('Home');
  await angle.press('PageDown');
  assert.deepEqual(await page.read(),[350,'350','350°','350°',2]);
  const gain = page.getByRole('slider',{name:'Gain'});
  await gain.press('ArrowLeft');
  assert.equal(await gain.getAttribute('aria-valuetext'),'0.3 dB');
  await gain.press('End');
  await gain.press('ArrowRight');
  assert.equal(await gain.inputValue(),'1');
  await gain.press('Home');
  await gain.press('ArrowDown');
  assert.equal(await gain.inputValue(),'-1');
  await page.evaluate(()=>{gain.closest('fieldset').disabled=true;});
  assert.deepEqual(await page.evaluate(()=>[...new FormData(form)]),[['angle','350']]);
  await page.evaluate(()=>{gain.closest('fieldset').disabled=false;form.reset();});
  assert.equal(await gain.getAttribute('aria-valuetext'),'0.4 dB');

  const box = await page.locator('lg-dial').first().boundingBox();
  const x = box.x+box.width/2, y = box.y+box.height/2;
  const mouse = page.mouse;
  // Rotation is relative to the press. Moving clockwise by 90° crosses zero.
  const quarter = async()=>{
    await mouse.move(x,y-80);
    await mouse.down();
    await mouse.move(x+80,y,{steps:5});
  };
  await quarter();
  assert.deepEqual(await page.read(),[80,'80','80°','80°',0]);
  await mouse.up();
  assert.deepEqual(await page.read(),[80,'80','80°','80°',1]);
  await mouse.down();
  await mouse.move(x,y-80,{steps:5});
  await mouse.up();
  assert.deepEqual(await page.read(),[350,'350','350°','350°',1]);
  await page.keyboard.down('Shift');
  await quarter();
  await mouse.up();
  await page.keyboard.up('Shift');
  assert.deepEqual(await page.read(),[359,'359','359°','359°',1]);
  await quarter();
  await page.keyboard.press('Escape');
  await mouse.up();
  assert.deepEqual(await page.read(),[359,'359','359°','359°',0]);
  await quarter();
  await page.evaluate(()=>{dial.disabled=true;});
  await mouse.up();
  await mouse.click(x-80,y);
  assert.deepEqual(await page.read(),[359,null,'359°','359°',0]);
  await page.evaluate(()=>{dial.disabled=false;});
  await mouse.click(x-80,y);
  assert.deepEqual(await page.read(),[270,'270','270°','270°',1]);
  await mouse.move(x,y);
  await mouse.down();
  await mouse.move(x,y-50);
  await mouse.up();
  assert.deepEqual(await page.read(),[0,'0','0°','0°',1]);

  // The same vertical displacement has lower gain during a slow scrub.
  await mouse.move(x,y);
  await mouse.down();
  await page.waitForTimeout(200);
  await mouse.move(x,y-6);
  await mouse.up();
  const [slow] = await page.read();
  assert.ok(slow>0 && slow<8, 'slow center adjustment '+slow);

  // The seam in atan2 itself is at the bottom. A bounded dial must not jump
  // from one endpoint to the other when a finger passes through that area.
  await page.evaluate(()=>{dial.wrap=false;dial.value=350;});
  await mouse.move(x+12,y+80);
  await mouse.down();
  await mouse.move(x-12,y+80,{steps:5});
  await mouse.up();
  assert.deepEqual(await page.read(),[360,'360','360°','360°',1]);
  await page.evaluate(()=>{dial.wrap=true;dial.value=-2;});
  assert.deepEqual(await page.read(),[358,'358','358°','358°',0]);
  await page.evaluate(()=>{
    dial.setAttribute('max','10');
    dial.setAttribute('step','3');
    dial.setAttribute('label','Level');
    dial.setAttribute('suffix','%');
    dial.value=9;
  });
  await page.getByRole('slider',{name:'Level'}).press('ArrowRight');
  assert.deepEqual(await page.read(),[0,'0','0%','0%',1]);
  await page.keyboard.press('ArrowLeft');
  assert.deepEqual(await page.read(),[9,'9','9%','9%',1]);
  await page.evaluate(()=>{
    dial.remove();
    dial.setAttribute('value','3');
    dial.setAttribute('name','other');
    form.append(dial);
    dial.value=6;
    form.reset();
  });
  assert.deepEqual(await page.evaluate(()=>[dial.value,new FormData(form).get('other'),
    dial.control.getAttribute('aria-valuetext'),dial.querySelectorAll('input').length,
    dial.querySelectorAll('.lg-surface__copy').length]),[3,'3','3%',1,1]);
  // A transformed parent must not claim the same gesture.
  await page.evaluate(()=>{
    document.body.innerHTML='<lg-transform-box rotation="90" style="width:440px;height:410px">'+
      '<lg-dial label="Angle" name="angle" max="360" value="0" wrap></lg-dial></lg-transform-box>';
    window.frame = document.querySelector('lg-transform-box');
    window.dial = frame.querySelector('lg-dial');
  });
  await page.waitForFunction(()=>frame.w && dial.clientWidth);
  const nested = await page.locator('lg-dial').boundingBox();
  const left = nested.x+nested.width/2, top = nested.y+nested.height/2;
  await mouse.move(left+60,top);
  await mouse.down();
  await mouse.move(left,top+60,{steps:5});
  await mouse.up();
  assert.deepEqual(await page.evaluate(()=>[dial.value,frame.value.x,frame.value.y]),[90,0,0]);
  assert.deepEqual(page.errors,[]);
  await page.close();
}

async function touch(browser) {
  const page = await open(browser,true);
  const cdp = await page.context().newCDPSession(page);
  const send = (type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const box = await page.locator('lg-dial').first().boundingBox();
  const x = box.x+box.width/2, y = box.y+box.height/2;
  await send('touchStart',{x,y:y-80,id:1});
  await send('touchMove',{x:x+80,y,id:1});
  await page.waitForFunction(()=>dial.value===80);
  await send('touchCancel');
  await page.waitForFunction(()=>!dial.hasAttribute('data-turning'));
  assert.deepEqual(await page.read(),[350,'350','350°','350°',0]);
  await send('touchStart',{x,y:y-80,id:1});
  await send('touchMove',{x:x+80,y,id:1});
  await send('touchEnd');
  await page.waitForFunction(()=>!dial.hasAttribute('data-turning'));
  assert.deepEqual(await page.read(),[80,'80','80°','80°',1]);
  assert.deepEqual(page.errors,[]);
  await page.close();
}

(async()=>{
  const engines = process.argv.includes('--all') ?
    [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}],['Firefox',firefox,{}]] : [['Chromium',chromium,{}]];
  for (const [name,type,opts] of engines) {
    const browser = await type.launch(opts);
    try {
      await check(browser);
      if (type===chromium) await touch(browser);
      console.log('ok   '+name+' rotary gestures, wrap, precision, keyboard, cancellation and forms');
    } finally { await browser.close(); }
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
