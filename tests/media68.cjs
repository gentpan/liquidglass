// Exercise native audio and deterministic buffering, live streams and play failures.
const {chromium,webkit,firefox} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

async function check(browser) {
  const page = await browser.newPage({viewport:{width:690,height:460},reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*', route=>{
    const u = new URL(route.request().url()).pathname;
    if (u==='/') return route.fulfill({contentType:'text/html',body:`<!doctype html><html lang="en">
      <body><div id="bg" style="position:fixed;inset:0;background:linear-gradient(120deg,#111 30%,#075ce5 30% 66%,#ddd 66%)"></div>
      <audio id="track"></audio>
      <lg-media-controls for="track" backdrop="#bg" style="margin:60px auto"></lg-media-controls>
      </body></html>`});
    if (['/components.js','/liquid-glass.js','/components.min.js'].includes(u))
      return route.fulfill({contentType:'text/javascript',path:path.resolve('lib',u.slice(1))});
    return route.abort();
  });
  await page.goto('http://localhost/');
  await page.evaluate(async min=>{
    await import(min?'/components.min.js':'/components.js');
    window.controls = document.querySelector('lg-media-controls');
    window.failures = [];
    controls.addEventListener('playerror',e=>failures.push(e.detail.error.name));
    // Silent ten-second mono PCM source, no codecs or external fixture.
    const data = new Uint8Array(160044);
    const view = new DataView(data.buffer);
    const put = (offset,word)=>data.set(new TextEncoder().encode(word),offset);
    put(0,'RIFF'); put(8,'WAVEfmt '); put(36,'data');
    for (const [at,n] of [[4,160036],[16,16],[24,8000],[28,16000],[40,160000]]) view.setUint32(at,n,true);
    for (const [at,n] of [[20,1],[22,1],[32,2],[34,16]]) view.setUint16(at,n,true);
    track.src = 'data:audio/wav;base64,'+btoa([...data].map(n=>String.fromCharCode(n)).join(''));
    track.load();
  },!!process.env.LG_MIN);
  await page.waitForFunction(()=>controls.media===track && controls.seek.input.max==='10');
  const button = name=>page.getByRole('button',{name,exact:true});
  const seek = page.getByRole('slider',{name:'Seek'});
  await button('Play').click();
  await page.waitForFunction(()=>!track.paused);
  await button('Pause').click();
  await page.waitForFunction(()=>track.paused);
  await button('Mute').click();
  assert.ok(await page.evaluate(()=>track.muted));
  await button('Unmute').click();
  assert.ok(await page.evaluate(()=>!track.muted));
  await page.getByRole('combobox',{name:'Playback speed'}).selectOption('1.5');
  assert.equal(await page.evaluate(()=>track.playbackRate),1.5);
  const volume = page.getByRole('slider',{name:'Volume'});
  await volume.press('End');
  await volume.press('ArrowLeft');
  assert.equal(await page.evaluate(()=>track.volume.toFixed(2)),'0.99');
  await page.evaluate(()=>{track.volume = .25; track.playbackRate=1.1;});
  await page.waitForFunction(()=>controls.volume.value===25 && controls.speed.value==='1.1');
  await seek.press('Home');
  await seek.press('ArrowRight');
  assert.ok(await page.evaluate(()=>track.currentTime>0 && track.currentTime<.1));
  const r = await seek.boundingBox();
  await page.mouse.move(r.x+18,r.y+18);
  await page.mouse.down();
  await page.mouse.move(r.x+r.width*.7,r.y+18,{steps:8});
  assert.ok(await page.evaluate(()=>controls.seek.value>6 && track.currentTime<1 && ['0:06','0:07'].includes(controls.now.textContent)));
  await page.mouse.up();
  await page.waitForFunction(()=>track.currentTime>6 && track.currentTime<8);
  await page.evaluate(()=>{
    track.removeAttribute('src');
    track.load();
  });
  await page.waitForFunction(()=>controls.seek.input.disabled && controls.seek.value===0);
  assert.deepEqual(errors,[]);
  await page.evaluate(()=>{
    const video = document.createElement('video');
    video.id = 'track';
    video.hidden = true;
    Object.defineProperties(video,{
      paused:{value:true,writable:true},
      currentTime:{value:12,writable:true},
      duration:{value:100,writable:true},
      buffered:{value:{length:2,start:i=>i*50,end:i=>i*50+20}}
    });
    video.play = ()=>Promise.reject(new DOMException('Blocked','NotAllowedError'));
    track.replaceWith(video);
  });
  await page.waitForFunction(()=>controls.media===track && controls.seek.value===12);
  assert.equal(await page.locator('lg-media-controls canvas').count(),0);
  assert.equal(await page.evaluate(()=>getComputedStyle(controls.seek.querySelector('.lg-slider__track')).backgroundImage.split('linear-gradient').length-1),2);
  await button('Play').click();
  await page.waitForFunction(()=>controls.status.textContent==='Playback failed');
  assert.deepEqual(await page.evaluate(()=>failures.splice(0)),['NotAllowedError']);
  await page.evaluate(()=>{
    track.duration=Infinity;
    track.dispatchEvent(new Event('emptied'));
  });
  assert.ok(await seek.isDisabled());
  assert.deepEqual(await page.evaluate(()=>[controls.now.textContent,controls.total.textContent,controls.status.textContent]),['Live','','']);
  await page.evaluate(()=>{
    controls.setAttribute('auto-hide',80);
    track.duration=100;
    track.paused=false;
    track.dispatchEvent(new Event('playing'));
    controls.playButton.focus();
  });
  await page.waitForTimeout(140);
  assert.ok(await page.evaluate(()=>getComputedStyle(controls.bar).opacity==='1'));
  await page.evaluate(()=>document.activeElement.blur());
  await page.waitForFunction(()=>controls.bar.hasAttribute('data-idle'));
  const thumb = await seek.boundingBox();
  await page.mouse.move(4,4);
  await page.mouse.move(thumb.x+24,thumb.y+12);
  await page.mouse.down();
  await page.mouse.move(thumb.x+70,thumb.y+12);
  await page.waitForTimeout(140);
  assert.ok(await page.evaluate(()=>controls.pointer!=null && !controls.bar.hasAttribute('data-idle')));
  await page.mouse.up();
  await page.evaluate(()=>{
    controls.htmlFor='missing';
    controls.lang='zh-CN';
  });
  assert.ok(await button('播放').isDisabled());
  await page.evaluate(()=>{
    controls.remove();
    controls.htmlFor='track';
    controls.removeAttribute('auto-hide');
    document.body.append(controls);
    track.paused=true;
    track.dispatchEvent(new Event('pause'));
  });
  assert.equal(await page.locator('lg-media-controls .lg-surface').count(),1);
  assert.equal(await page.getByRole('slider',{name:'播放进度'}).count(),1);
  await button('播放').click();
  assert.deepEqual(await page.evaluate(()=>failures),['NotAllowedError']);
  for (const width of [414,320,256]) {
    await page.setViewportSize({width,height:460});
    await page.waitForFunction(()=>document.documentElement.scrollWidth===innerWidth);
    assert.ok(await page.evaluate(()=>[...controls.bar.children].filter(n=>!n.classList.contains('lg-surface')).every(n=>n.getBoundingClientRect().right<=controls.bar.getBoundingClientRect().right+1)));
  }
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
      console.log('ok   '+name+' media playback, preview, volume, speed, buffering, live, errors and rebind');
    } finally {await browser.close()}
  }
})().catch(e=>{console.error(e);process.exitCode=1});
