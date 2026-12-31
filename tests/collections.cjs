// Native form and composability checks for the four collection controls.
const {chromium,webkit,firefox} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check(page) {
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
  const mount = html => page.evaluate(markup => {
    document.body.innerHTML = '<form id="form">'+markup+'</form>';
    window.values = () => [...new FormData(document.forms[0]).values()];
    window.field = document.forms[0].firstElementChild;
  },html);
  const data = () => page.evaluate(()=>values());
  const reset = async () => page.evaluate(()=>document.forms[0].reset());
  const press = key => page.keyboard.press(key);

  await mount('<lg-token-input name="to" required><option value="a" selected>Ada</option><option value="b">Ben</option><option disabled>None</option></lg-token-input>');
  assert.deepEqual(await data(),['a']);
  const text = page.locator('lg-token-input input[type=text]');
  await text.fill('Ben');
  await press('Enter');
  await text.fill('蓝');
  await text.evaluate(n=>n.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true})));
  assert.deepEqual(await data(),['a','b']);
  await press('Enter');
  await text.evaluate(n=>{
    const dt=new DataTransfer();
    dt.setData('text/plain','a, Delft； Tokyo\nNone');
    n.dispatchEvent(Object.assign(new Event('paste',{bubbles:true,cancelable:true}),{clipboardData:dt}));
  });
  assert.deepEqual(await data(),['a','b','蓝','Delft','Tokyo']);
  await press('Backspace');
  assert.equal(await page.evaluate(()=>document.activeElement.tagName),'BUTTON');
  await press('Backspace');
  assert.deepEqual(await data(),['a','b','蓝','Delft']);
  await page.evaluate(()=>{field.values=[]});
  assert.equal(await page.evaluate(()=>document.forms[0].checkValidity()),false);
  await reset();
  assert.deepEqual(await data(),['a']);
  await page.evaluate(()=>{field.disabled=true});
  assert.deepEqual(await data(),[]);

  await mount('<lg-token-input required list-only name="to"><option>Ada</option></lg-token-input>');
  await text.fill('Unknown');
  assert.equal(await page.evaluate(()=>document.forms[0].checkValidity()),false);
  await text.fill('Ad');
  await text.evaluate(n=>n.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:229,bubbles:true})));
  assert.deepEqual(await data(),[]);
  await press('Enter');
  assert.deepEqual(await data(),['Ada']);
  assert.equal(await page.evaluate(()=>document.forms[0].checkValidity()),true);

  await page.evaluate(()=>{
    const cal=document.createElement('lg-calendar');
    cal.range=true;
    cal.value='2024-01-15';
    cal.end='2024-01-30';
    cal.setAttribute('name','dates');
    document.forms[0].replaceChildren(cal);
  });
  assert.deepEqual(await data(),['2024-01-15','2024-01-30']);

  await mount('<lg-calendar range name="from" end-name="to" value="2024-02-29" end="2024-03-03" min="2024-01-15" max="2024-04-01" first-day="1"></lg-calendar>');
  assert.deepEqual(await data(),['2024-02-29','2024-03-03']);
  const day = date => page.locator('[data-date="'+date+'"]');
  await day('2024-02-29').focus();
  await press('ArrowRight');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.date),'2024-03-01');
  await press('Enter');
  await press('ArrowLeft');
  await press('Enter');
  assert.deepEqual(await data(),['2024-02-29','2024-03-01']);
  await page.evaluate(()=>field.setAttribute('disabled-dates','2024-02-28'));
  assert.ok(await day('2024-02-28').isDisabled());
  await day('2024-02-27').click();
  await day('2024-02-29').click();
  assert.deepEqual(await data(),['2024-02-29'], 'a new range starts across a disabled date');
  await reset();
  assert.deepEqual(await data(),['2024-02-29','2024-03-03']);
  await page.evaluate(()=>field.removeAttribute('range'));
  await day('2024-02-26').click();
  assert.deepEqual(await data(),['2024-02-26']);

  const branch = '<lg-submenu label="Export"><button disabled>Blocked</button><button value="svg">SVG</button><lg-submenu label="More"><button>JSON</button></lg-submenu></lg-submenu>';
  await mount('<lg-menubar><lg-menu label="File">'+branch+'<button>Quit</button></lg-menu></lg-menubar>');
  await page.evaluate(()=>{window.picked=[];field.addEventListener('select',e=>picked.push(e.detail.value))});
  await page.locator('.lg-menu__trigger').focus();
  await press('ArrowDown');
  await press('ArrowRight');
  const focused = () => page.evaluate(()=>document.activeElement.textContent.trim());
  assert.equal(await focused(),'SVG');
  await press('ArrowDown');
  await press('ArrowRight');
  assert.equal(await focused(),'JSON');
  await press('Escape');
  assert.equal(await page.locator('lg-submenu').evaluateAll(nodes=>nodes.filter(n=>n.open).length),1);
  await press('ArrowUp');
  await press('Enter');
  assert.deepEqual(await page.evaluate(()=>picked),['svg']);
  assert.equal(await focused(),'File');
  await mount('<lg-dialog><button slot="trigger">Dialog</button><lg-menu label="File">'+branch+'<button>Quit</button></lg-menu></lg-dialog>');
  await page.evaluate(()=>field.show());
  await page.locator('.lg-menu__trigger').focus();
  await press('ArrowDown');
  await press('ArrowRight');
  await press('Escape');
  await press('Escape');
  assert.deepEqual(await page.evaluate(()=>[field.open,field.querySelector('lg-menu').open]),[true,false]);
  await press('Escape');
  assert.equal(await page.evaluate(()=>field.open),false);
  await page.setViewportSize({width:350,height:680});
  await mount('<lg-context-menu dir="rtl"><button slot="trigger">Target</button>'+branch+'</lg-context-menu>');
  await page.evaluate(()=>field.showAt(260,100));
  await page.locator('lg-submenu').first().evaluate(n=>n.trigger.focus());
  await press('ArrowLeft');
  assert.equal(await focused(),'SVG');
  const back = page.locator('lg-submenu').first().locator('.lg-sub__back').first();
  assert.ok(await back.isVisible());
  const rect=await back.boundingBox();
  assert.ok(rect.x>=0 && rect.x+rect.width<=350);
  await back.click();
  assert.equal(await page.evaluate(()=>field.open),true);
  await press('Escape');
  assert.equal(await page.evaluate(()=>field.open),false);

  await mount('<lg-selection-list name="file"><div data-value="a" selected>A</div><div data-value="b">B</div><div data-value="c">C</div><div data-value="d" disabled>D</div></lg-selection-list>');
  const row = key=>page.locator('[data-value="'+key+'"]');
  assert.deepEqual(await data(),['a']);
  await row('b').click();
  await row('c').click({modifiers:['Shift']});
  assert.deepEqual(await data(),['a','b','c']);
  await page.evaluate(()=>field.clear());
  const a=await row('a').boundingBox(), c=await row('c').boundingBox();
  await page.mouse.move(a.x+20,a.y+a.height/2);
  await page.mouse.down();
  await page.mouse.move(c.x+20,c.y+c.height/2,{steps:12});
  await page.mouse.up();
  assert.deepEqual(await data(),['a','b','c']);
  await page.evaluate(()=>field.append(field.querySelector('[data-value=a]')));
  assert.deepEqual(await data(),['b','c','a']);
  await reset();
  assert.deepEqual(await data(),['a']);
  await page.evaluate(()=>field.querySelector('[data-value=a]').setAttribute('disabled',''));
  assert.deepEqual(await data(),[]);
  await page.evaluate(()=>{const f=field; f.remove();document.forms[0].append(f);f.selectAll()});
  assert.deepEqual(await data(),['b','c']);
  await page.evaluate(()=>document.forms[0].append(field.querySelector('[data-value=b]')));
  assert.deepEqual(await data(),['c']);
  await page.evaluate(()=>field.querySelector('[data-value=c]').removeAttribute('data-value'));
  assert.deepEqual(await data(),[]);
  await mount('<lg-selection-list name="entry"><div data-value="a"><label><input type="checkbox">Flag</label>A</div><div data-value="b"><lg-swipe-actions>B<button slot="end">Move</button></lg-swipe-actions></div></lg-selection-list>');
  await page.locator('[data-value=a] label').click();
  assert.deepEqual(await data(),[]);
  await row('b').locator('.lg-bulk__box').click();
  assert.deepEqual(await data(),['b']);
  assert.deepEqual(await page.evaluate(()=>field.values),['b']);
  await page.locator('.lg-bulk__head input').click();
  assert.deepEqual(await data(),['a','b']);
  await page.locator('.lg-bulk__head input').click();
  assert.deepEqual(await data(),[]);
  assert.deepEqual(errors,[]);
}
(async()=>{
  const engines = process.argv.includes('--all') ?
    [['Chrome',chromium,{channel:'chrome'}],['WebKit',webkit,{}],['Firefox',firefox,{}]] : [['Chromium',chromium,{}]];
  for(const [name,type,options] of engines){
    const browser=await type.launch(options);
    try {
      const page=await browser.newPage({viewport:{width:960,height:800},reducedMotion:'reduce'});
      page.setDefaultTimeout(3000);
      await check(page);
      console.log('ok   '+name+' tokens, calendar, cascading menus and selection list');
    } finally {await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
