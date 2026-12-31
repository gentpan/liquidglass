// Local browser fixtures. Run with --all for the three engine matrix.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, firefox, webkit } = require('playwright');

async function check(browser) {
  const p = await browser.newPage({viewport:{width:800,height:600},reducedMotion:'reduce'});
  p.setDefaultTimeout(4500);
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*', route => {
    const name = new URL(route.request().url()).pathname;
    if (name === '/') return route.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0} .wall{position:absolute;inset:0;background:white}</style><body>'});
    if (['/components.js','/liquid-glass.js'].includes(name)) return route.fulfill({contentType:'text/javascript',path:path.resolve(__dirname,'../lib',name.slice(1))});
    return route.abort();
  });
  await p.goto('http://localhost/');
  await p.evaluate(async()=>{
    window.lg=await import('/components.js');
    window.mount=markup=>document.body.innerHTML=markup;
    mount('<div id="sources"><div id="wall" class="wall"></div></div>' +
      '<lg-panel id="pane" backdrop-layers=".wall" tone="auto" refraction="0" blur="0" style="width:160px;height:90px"></lg-panel>');
  });
  const ink = expected=>p.waitForFunction(v=>pane.dataset.lgInk===v,expected);
  await ink('dark');
  await p.evaluate(()=>wall.style.filter='brightness(0)');
  await ink('light');
  assert.equal(await p.evaluate(()=>pane.surface.copy.style.filter),'brightness(0)');
  await p.evaluate(()=>{sources.style.visibility='hidden'});
  await p.waitForFunction(()=>!pane.dataset.lgInk && pane.surface.copy.style.visibility==='hidden');
  await p.evaluate(()=>{
    sources.style.visibility='visible';
    wall.outerHTML='<div class="wall" id="wall"></div>';
    lg.invalidateBackdrop(wall);
  });
  await p.waitForFunction(()=>pane.surface.source===wall && pane.dataset.lgInk==='dark');
  await p.evaluate(()=>sources.insertAdjacentHTML('beforeend','<div id="cover" class="wall" style="background:black"></div>'));
  await ink('light');
  await p.evaluate(()=>sources.prepend(cover));
  await ink('dark');
  await p.evaluate(()=>{
    sources.replaceChildren();
    pane.setAttribute('lighting','dynamic');
    pane.setAttribute('refraction','35');
    pane.setAttribute('blur','8');
  });
  await p.waitForFunction(()=>!pane.surface.source && pane.querySelector('.lg-light'));
  await p.evaluate(()=>sources.innerHTML='<div id="wall" class="wall"></div>');
  await p.waitForFunction(()=>pane.surface.source===wall && pane.surface.glass.params.refraction===35 && pane.surface.glass.params.blur===8);
  await p.evaluate(()=>{for (const name of ['lighting','refraction','blur']) pane.removeAttribute(name)});
  await p.waitForFunction(()=>!pane.querySelector('.lg-light') && pane.surface.glass.params.refraction===24 && pane.surface.glass.params.blur===2);
  await p.evaluate(()=>{
    const card=pane;
    card.remove();
    card.setAttribute('blur','5');
    document.body.append(card);
  });
  await p.waitForFunction(()=>pane.surface.glass.params.blur===5 && pane.surface.copy.style.transform);
  console.log('ok   live optics, filtered tone, visibility, replacement, insertion and ordering');

  await p.evaluate(()=>mount('<div class="wall" id="under"></div>' +
    '<lg-transform-box id="tx" style="width:600px;height:400px"><lg-panel id="child" backdrop="#under" style="width:160px;height:100px"></lg-panel></lg-transform-box>'));
  const aligned=()=>p.waitForFunction(()=>{
    const a=under.getBoundingClientRect(), b=child.surface.copy.getBoundingClientRect();
    return child.surface.copy.style.transform && ['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<1);
  });
  await aligned();
  await p.evaluate(()=>tx.setTransform({x:80,y:20}));
  await aligned();
  await p.evaluate(()=>tx.setTransform({rotation:19,scale:1.25}));
  await aligned();
  console.log('ok   transforms update nested copies after translation, rotation and scale');

  await p.evaluate(()=>{
    const encode=HTMLCanvasElement.prototype.toDataURL;
    window.encodes=0;
    HTMLCanvasElement.prototype.toDataURL=function(...args){encodes++;return encode.apply(this,args)};
    mount('<div class="wall" id="under"></div>'+Array.from({length:40},(_,i)=>
      '<lg-panel backdrop="#under" style="position:absolute;top:'+(i?1500+150*i:10)+'px;width:'+(222+i)+'px;height:76px"></lg-panel>').join(''));
    window.panes=[...document.querySelectorAll('lg-panel')];
  });
  await p.waitForFunction(()=>panes[0].surface.layer.style.filter && panes[39].surface.offscreen);
  await p.waitForTimeout(200);
  assert.equal(await p.evaluate(()=>encodes),1);
  assert.equal(await p.evaluate(()=>panes.filter(n=>n.surface.layer.style.filter).length),1);
  await p.evaluate(()=>panes[39].scrollIntoView());
  await p.waitForFunction(()=>panes[39].surface.layer.style.filter);
  await p.evaluate(()=>{
    panes[39].style.width='100%';
    panes[39].style.left='0';
  });
  await p.waitForFunction(()=>panes[39].surface.tint.offsetWidth===800);
  await p.evaluate(()=>scrollTo(0,0));
  await p.waitForFunction(()=>panes[39].surface.offscreen);
  await p.setViewportSize({width:360,height:600});
  await p.waitForFunction(()=>document.documentElement.scrollWidth===360);
  await p.evaluate(()=>panes[39].scrollIntoView());
  await p.waitForFunction(()=>panes[39].surface.tint.offsetWidth===360);
  await p.setViewportSize({width:800,height:600});
  console.log('ok   cold panels defer map encoding, avoid horizontal overflow and wake on jump');
  await p.evaluate(()=>{
    mount('<button style="position:absolute;top:0;left:0;width:300px;height:140px" id="back">Behind</button>'+
      '<lg-panel style="width:300px;height:140px" id="pierced" radius="0" cutout="80 30 60 60 18" backdrop="#back">Front</lg-panel>');
  });
  await p.waitForFunction(()=>pierced.surface.layer.style.filter);
  assert.deepEqual(await p.evaluate(()=>[
    document.elementFromPoint(100,60)===back, document.elementFromPoint(65,60)===back,
    pierced.surface.glass.params.cutouts?.length
  ]),[true,false,1]);
  await p.evaluate(()=>pierced.removeAttribute('cutout'));
  assert.equal(await p.evaluate(()=>document.elementFromPoint(100,60)===back),false);
  await p.evaluate(()=>{
    mount('<lg-sheet id="sheet" dismissible="false" fade-from="1" snap-points=".3 .8"><button data-lg-close>Done</button></lg-sheet>');
    sheet.show();
  });
  assert.deepEqual(await p.evaluate(()=>{
    const dim=()=>Number(sheet.panel.style.getPropertyValue('--lg-dim'));
    const a=dim();
    sheet.snapTo(1,true);
    const b=dim();
    sheet.settleDrag(0,0);
    return [a,b,sheet.open,sheet.snapIndex];
  }),[0,.34,true,0]);
  await p.keyboard.press('Escape');
  assert.ok(await p.evaluate(()=>sheet.open));
  await p.locator('[data-lg-close]').click();
  assert.equal(await p.evaluate(()=>sheet.open),false);
  console.log('ok   refractive holes pass through hits, sheet dim stops and explicit dismissal');

  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await p.evaluate(()=>{
    mount('<lg-popover materialize liquid-bridge id="pop"><button slot="trigger" style="width:160px;margin:48px">Show</button>'+
      '<input value="Keep"></lg-popover>');
    pop.show();
  });
  assert.ok(await p.evaluate(()=>!!pop.materialMotion && !!pop.querySelector('.lg-bridge')));
  await p.waitForTimeout(120);
  await p.evaluate(()=>{
    pop.close();
    pop.show();
  });
  await p.waitForFunction(()=>pop.open && !pop.materialMotion && !document.querySelector('.lg-bridge'));
  assert.deepEqual(await p.evaluate(()=>[pop.panel.inert,pop.panel.hidden,pop.body.querySelector('input').value]),[false,false,'Keep']);
  await p.evaluate(()=>pop.close());
  await p.waitForFunction(()=>pop.panel.hidden && !pop.surface.mode && !document.querySelector('.lg-bridge'));
  await p.evaluate(()=>{
    mount('<lg-panel id="demo" materialize><input value="Keep"></lg-panel>');
    demo.reveal(false);
  });
  await p.waitForFunction(()=>demo.hidden);
  assert.equal(await p.evaluate(()=>demo.getBoundingClientRect().width),0);
  await p.evaluate(()=>demo.reveal());
  await p.waitForFunction(()=>!demo.materialMotion);
  assert.ok(await p.evaluate(()=>!demo.hidden && !demo.inert && demo.querySelector('input').value==='Keep'));
  await p.evaluate(()=>{
    mount('<lg-menu id="menu" liquid-bridge label="Menu"><button>Action</button></lg-menu>'+
      '<lg-select id="choice" liquid-bridge><option>A</option><option>B</option></lg-select>');
  });
  for (const id of ['menu','choice']) {
    const result = await p.evaluate(id=>{
      const host=document.getElementById(id);
      host.show();
      const before=!!host.querySelector('.lg-bridge');
      host.close();
      return before;
    },id);
    assert.ok(result,id+' bridge');
    await p.waitForFunction(()=>!document.querySelector('.lg-bridge'));
  }
  assert.deepEqual(await p.evaluate(()=>{
    mount('<lg-popover id="pop" liquid-bridge><button slot="trigger">Open menu</button>Body</lg-popover>');
    pop.show();
    const connected=!!pop.querySelector('.lg-bridge');
    const detached=pop;
    detached.remove();
    const clean=!detached.querySelector('.lg-bridge');
    mount('<lg-dialog materialize id="dlg"><form method="dialog"><button>Done</button></form></lg-dialog>');
    dlg.show();
    dlg.close();
    return [connected,clean,!dlg.materialMotion,!dlg.panel.open];
  }),[true,true,true,true]);
  await p.evaluate(()=>dlg.show());
  await p.waitForFunction(()=>!dlg.materialMotion);
  await p.locator('#dlg form button').click();
  await p.waitForFunction(()=>!dlg.open);
  assert.ok(await p.evaluate(()=>{
    dlg.show();
    return dlg.open && dlg.panel.open && !dlg.panel.inert;
  }));
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.deepEqual(await p.evaluate(()=>{
    mount('<lg-popover liquid-bridge materialize id="pop"><button slot="trigger">Toggle</button>Content</lg-popover>');
    pop.show();
    const immediate=!pop.materialMotion && !pop.querySelector('.lg-bridge');
    pop.close();
    return [immediate,pop.panel.hidden];
  }),[true,true]);
  console.log('ok   reversible material motion, popup connectors, cleanup and reduced motion');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>{
    // Keep the pointer inside the browser while dragging well past the first option.
    mount('<div style="padding:120px"><lg-tabbar><button>A</button><button>B</button></lg-tabbar>'+
      '<lg-segmented><button>First</button><button>Second</button></lg-segmented></div>');
  });
  for (const tag of ['lg-tabbar','lg-segmented']) {
    const first=p.locator(tag+' button').first();
    const bounds=await first.boundingBox();
    const x=bounds.x+bounds.width/2, y=bounds.y+bounds.height/2;
    await p.mouse.move(x,y);
    await p.mouse.down();
    await p.mouse.move(x-80,y,{steps:6});
    await p.waitForFunction(s=>document.querySelector(s).edgePull < -1,tag);
    assert.equal((await first.boundingBox()).x,bounds.x);
    await p.mouse.up();
    await p.waitForFunction(s=>document.querySelector(s).edgePull===0,tag);
  }
  console.log('ok   edge resistance moves decorative glass without shifting hit targets');
  assert.deepEqual(errors,[]);
}

(async()=>{
  for(const engine of process.argv.includes('--all')?[chromium,webkit,firefox]:[chromium]){
    const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
    try { console.log(engine.name()); await check(browser); }
    finally { await browser.close(); }
  }
})().catch(e=>{console.error(e);process.exitCode=1});
