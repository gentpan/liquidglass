// Smoke tests: the site and docs load without errors, the components behave, and the library
// can be imported outside a browser. Run with `npm test` (needs Playwright's Chromium).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const GITHUB_API = 'https://api.github.com/**';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };

const FIXTURE = `<!doctype html><meta charset="utf-8"><body>
<lg-switch id="sw" checked>Wi-Fi</lg-switch>
<lg-slider id="sl" value="40" label="Volume"></lg-slider>
<lg-segmented id="seg" value="week"><button value="day">Day</button><button value="week">Week</button></lg-segmented>
<lg-menubar><lg-menu id="menu" label="Edit"><button data-shortcut="<img src=x onerror=window.pwned=1>">Copy</button></lg-menu></lg-menubar>
<script type="module">
  import * as lg from '/lib/components.js';
  window.lg = lg;
  window.ready = true;
</script>`;

function serve() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/__fixture.html') return res.end(FIXTURE);
    let file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (!file.startsWith(ROOT + path.sep) && file !== ROOT) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    fs.readFile(file, (err, body) => {
      if (err) return res.writeHead(404).end();
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    });
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('source and standalone bundle expose the same API outside a browser (SSR)', async () => {
  const source = await import('../lib/components.js');
  const bundle = await import('../lib/components.min.js');
  assert.deepEqual(Object.keys(bundle), Object.keys(source));
  assert.deepEqual(bundle.DEFAULTS, source.DEFAULTS);
});

test('source modules reuse the documented engine URL even with a stale unversioned cache', async ({ page, base }) => {
  const docs = fs.readFileSync(path.join(ROOT, 'docs/index.html'), 'utf8');
  const version = docs.match(/\/lib\/liquid-glass\.js(\?v=[\w-]+)/)[1];
  const engines = [];
  page.on('request', req => {
    const url = new URL(req.url());
    if (url.pathname === '/lib/liquid-glass.js') engines.push(url.search);
  });
  await page.route('**/lib/liquid-glass.js', route => route.abort());
  await page.route('**/__engine.html', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>' }));
  await page.goto(base + '/__engine.html');
  const shared = await page.evaluate(async version => {
    const source = await import('/lib/components.js' + version);
    await import('/lib/glass-webgl.js' + version);
    const core = await import('/lib/liquid-glass.js' + version);
    return source.createGlass === core.createGlass && source.renderLensMap === core.renderLensMap;
  }, version);
  assert.equal(shared, true);
  assert.deepEqual(engines, [version]);
});

test('README links and runnable examples work in every language', async ({ page, base }) => {
  const { languages, route } = await import('../scripts/languages.mjs');
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const [code, lang] of Object.entries(languages)) {
    const file = path.join(ROOT, code === 'en' ? 'README.md' : `readme/${code}.md`);
    const guide = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(guide, /undefined|<a href="[^"]+" download>|<code>/, code);
    for (const [, href] of guide.matchAll(/(?:\]\(|<a href=")([^)"]+)/g)) {
      if (!href.startsWith('http')) {
        assert.ok(fs.existsSync(path.resolve(path.dirname(file), href)), `${code}: ${href}`);
        continue;
      }
      const { hostname, pathname, hash } = new URL(href);
      if (!['liquidglass.dev', 'localhost'].includes(hostname)) continue;
      assert.ok([route(code), route(code, true)].includes(pathname), `${code}: ${href}`);
      if (hash) {
        const html = fs.readFileSync(path.join(ROOT, pathname, 'index.html'), 'utf8');
        assert.ok(html.includes(`id="${hash.slice(1)}"`), `${code}: ${href}`);
      }
    }

    // Serve the examples together, substituting only the local module host and sample photo.
    const [controls, photo, lens] = [...guide.matchAll(/```(?:html|js)\n([\s\S]*?)```/g)].map(m => m[1]);
    const html = `${controls}\n${photo}\n<script type="module">${lens}</script>`
      .replaceAll('https://liquidglass.dev/lib/', '/lib/').replace('photo.jpg', '/images/alpine-social.jpg');
    const url = base + '/example-' + code;
    await page.route(url, request => request.fulfill({ contentType: 'text/html', body: html }));
    await page.goto(url);
    assert.equal(await page.locator('html').getAttribute('lang'), lang.tag);
    assert.equal(await page.getByRole('switch').isChecked(), true);
    assert.equal(await page.getByRole('slider', { name: /.+/ }).inputValue(), '40');
    assert.equal(await page.getByRole('radiogroup', { name: /.+/ }).count(), 1);
    const image = page.locator('.hero > img');
    await page.waitForFunction(() => document.querySelector('.hero > img').style.filter.includes('url('));
    await image.dblclick({ position: { x: 10, y: 10 } });
    assert.equal(await image.evaluate(node => node.style.filter), '', code);
    assert.deepEqual(errors, [], code);
  }
});

test('site and docs load without errors', async ({ page, base }) => {
  for (const url of ['/', '/docs/']) {
    const errors = [];
    const modules = [];
    const collect = req => {
      if (req.url().startsWith(base + '/lib/')) modules.push(req.url().slice(base.length));
    };
    page.on('request', collect);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base + url, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    page.off('request', collect);
    page.removeAllListeners('pageerror');
    assert.deepEqual(errors, [], `${url}: ${errors.join('; ')}`);
    const preload = await page.locator('link[rel="modulepreload"][href*="lib/"]').evaluate(link => link.href);
    assert.equal(new URL(preload).pathname, '/lib/components.min.js');
    assert.deepEqual(modules, [preload.slice(base.length)]);
    const media = page.locator('lg-media-controls');
    assert.equal(await media.evaluate(el=>el.media === document.querySelector('audio#track')), true);
    const sample = await page.request.get(await media.evaluate(el=>el.media.src));
    assert.ok(sample.ok());
    assert.equal(sample.headers()['content-type'], 'audio/mpeg');
    assert.equal(await page.locator('lg-notification-stack .lg-notes__row:visible').count(), 1);
    assert.deepEqual(await page.locator('lg-dial').evaluateAll(nodes=>nodes.map(el=>[el.value,el.wrap])),
      [[64,false],[42,true]]);
  }
});

test('standalone filters coexist with the engine and immediate toast close cancels entry', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/__fixture.html');
  await page.waitForFunction(() => document.querySelector('#sw').glass?.filterId);
  await page.evaluate(async () => {
    const bundle = await import('/lib/components.min.js');
    const target = document.createElement('div');
    target.style.height = '100px';
    document.body.append(target);
    window.glass = bundle.createGlass(target);
  });
  await page.waitForFunction(() => window.glass.filterId);
  const result = await page.evaluate(async () => {
    const bundle = await import('/lib/components.min.js');
    const ids = [...document.querySelectorAll('filter[id]')].map(filter => filter.id);
    window.glass.destroy();
    const toast = bundle.toast('Test', { duration: 0 });
    toast.close();
    await new Promise(requestAnimationFrame);
    return { ids, opacity: toast.element.style.opacity, styles: document.querySelectorAll('#liquid-glass-components').length };
  });
  assert.ok(result.ids.length > 1);
  assert.equal(new Set(result.ids).size, result.ids.length);
  assert.equal(result.opacity, '0');
  assert.equal(result.styles, 1);
});

test('code blocks follow the theme and preserve source through numbering and wrapping', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 800 });
  for (const path of ['/', '/docs/']) {
    await page.goto(base + path);
    await page.evaluate(() => document.fonts.ready);
    const blocks = page.locator('figure.code');
    const palette = async () => {
      const expected = await page.locator('html').getAttribute('data-theme') === 'light'
        ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)';
      const colors = await page.locator('figure.code, .code__bar').evaluateAll(elements =>
        elements.map(el => getComputedStyle(el).backgroundColor));
      assert.deepEqual([...new Set(colors)], [expected]);
      return blocks.first().locator('.tok-tag').first().evaluate(tag => getComputedStyle(tag).color);
    };
    const before = await palette();
    await page.locator('.theme-toggle').click();
    const after = await palette();
    assert.notEqual(before, after);
    const failures = await blocks.evaluateAll(figures => figures.filter(figure => {
      const source = figure.dataset.source;
      const code = figure.querySelector('code');
      const lines = source.split('\n').length;
      return code.textContent !== source || code.scrollWidth > code.clientWidth + 1 ||
        code.querySelectorAll('.code__line').length !== (lines > 1 ? lines : 0);
    }).map(figure => figure.dataset.source));
    assert.deepEqual(failures, []);
  }
});

test('glass corners match buttons, tabs and menu highlights with and without native support', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/');
  const menu = page.locator('.scene-desktop lg-menu').first();
  await menu.locator('.lg-menu__trigger').click();
  await menu.locator('.lg-menu__items button').first().hover();
  await menu.locator('.lg-menu__panel > .lg-corner').waitFor({ state: 'visible' });

  const expected = {
    '.btn': 23,
    '.playground-card': 22,
    '.cc lg-segmented': 19,
    '.cc lg-segmented button': 15,
    '.cc lg-segmented > .lg-corner': 15,
    '.cc lg-segmented > .lg-lens-shadow': 15,
    '.scene-desktop lg-menubar > .lg-surface > .lg-surface__shadow': 22,
    '.scene-desktop .lg-menu__panel > .lg-corner': 16,
    '.scene-desktop .lg-menu__panel > .lg-lens-shadow': 16,
  };
  const samples = await page.evaluate((selectors) => {
    const measure = () => selectors.map((selector) => {
      const style = getComputedStyle(document.querySelector(selector));
      return { selector, radius: parseFloat(style.borderTopLeftRadius), shape: style.cornerTopLeftShape };
    });
    const native = CSS.supports('corner-shape', 'squircle') ? measure() : [];
    // Disable only the enhancement in this isolated page to exercise the default rule.
    const sheet = document.querySelector('link[href*="site.css"]').sheet;
    const index = [...sheet.cssRules].findIndex(rule => rule instanceof CSSSupportsRule && rule.conditionText.includes('corner-shape'));
    if (index >= 0) sheet.deleteRule(index);
    return { native, fallback: measure(), soft: CSS.supports('corner-shape', 'superellipse(1.46)') };
  }, Object.keys(expected));
  for (const { selector, radius, shape } of samples.native) {
    assert.equal(radius, expected[selector], selector);
    if (samples.soft && selector.includes('lg-menubar')) assert.equal(shape, 'superellipse(1.34)');
    else if (samples.soft && selector !== '.playground-card') assert.equal(shape, 'superellipse(1.16)');
    else assert.ok(['squircle', 'superellipse(2)'].includes(shape), selector);
  }
  for (const { selector, radius } of samples.fallback) {
    // The component stylesheet is self-contained even without site.css.
    assert.equal(radius, samples.soft && (selector.startsWith('.cc ') || selector.startsWith('.scene-desktop')) ? expected[selector] : 0, selector);
  }
});

test('split desktop menu keeps clear glass and supports keyboard navigation', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 960, height: 800 });
  await page.goto(base + '/');
  const stage = page.locator('.scene-desktop');
  const bar = await stage.locator('lg-menubar').boundingBox();
  const status = await stage.locator('.menubar__status').boundingBox();
  assert.ok(bar.x + bar.width < status.x);
  assert.equal(bar.y, status.y);
  for (const selector of ['lg-menubar', '.menubar__status', 'lg-dock']) {
    const { blur, chroma, refraction } = await stage.locator(selector).evaluate(el => el.surface.glass.params);
    assert.ok(blur === 0 && chroma === 0 && refraction > 0, selector);
  }
  const triggers = stage.locator('.lg-menu__trigger');
  await triggers.first().press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  assert.equal(await triggers.nth(1).getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  assert.equal(await triggers.nth(1).getAttribute('aria-expanded'), 'false');
});

test('pressed switch glass and shadow follow the thumb corners', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/');
  const control = page.locator('.cc lg-switch').nth(1);
  await control.locator('input').hover();
  await page.mouse.down();
  try {
    await page.waitForFunction(() => document.querySelectorAll('.cc lg-switch')[1].p === 1);
    const { outlines, expected } = await control.evaluate(async sw => {
      const { renderLensMap } = await import('/lib/liquid-glass.js');
      const outlines = [sw.thumb, sw.corner, sw.shadow].map(node => {
        const css = getComputedStyle(node);
        return { radius: parseFloat(css.borderTopLeftRadius), shape: css.cornerTopLeftShape };
      });
      // The filter itself can still draw a capsule even when the CSS frames agree.
      const params = sw.glass.params;
      const scale = params.mapScale || Math.min(devicePixelRatio, 2);
      const map = renderLensMap({ ...params, radius: outlines[0].radius, cornerK: 1.16 }, scale, { normalizedSpecular: true });
      return { outlines, expected: map.canvas.toDataURL() };
    });
    assert.deepEqual(outlines[1], outlines[0]);
    assert.deepEqual(outlines[2], outlines[0]);
    await page.waitForFunction(expected => {
      // The map can finish decoding after the press settles.
      const { filterId } = document.querySelectorAll('.cc lg-switch')[1].glass;
      return document.getElementById(filterId)?.querySelector('feImage')?.getAttribute('href') === expected;
    }, expected);
  } finally {
    await page.mouse.up();
  }
});

test('fitted lenses keep the outside mask and reuse their map for highlight updates', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate(() => {
    const target = document.createElement('div');
    target.style.cssText = 'width:120px;height:120px';
    document.body.append(target);
    window.lens = window.lg.createGlass(target, { fit: true, radius: 60, blur: 4, sync: true });
  });
  await page.waitForFunction(() => window.lens.filterId);
  const result = await page.evaluate(() => {
    const { lens } = window;
    const filter = document.getElementById(lens.filterId);
    const masked = !!filter.querySelector('[result="outside"][operator="out"]');
    const initialId = lens.filterId;
    const rim = filter.querySelector('[result="rim"]');
    const original = rim.getAttribute('values');
    const url = filter.querySelector('feImage').getAttribute('href');
    const encode = HTMLCanvasElement.prototype.toDataURL;
    let calls = 0;
    HTMLCanvasElement.prototype.toDataURL = function (...args) {
      calls++;
      return encode.apply(this, args);
    };
    try {
      for (let i = 1; i <= 10; i++) lens.update({ specular: i / 10 });
      const changed = original !== rim.getAttribute('values');
      const sameMap = url === filter.querySelector('feImage').getAttribute('href');
      const stable = initialId === lens.filterId;
      return { masked, changed, sameMap, stable, calls };
    } finally {
      HTMLCanvasElement.prototype.toDataURL = encode;
      lens.destroy();
    }
  });
  assert.deepEqual(result, { masked: true, changed: true, sameMap: true, stable: true, calls: 0 });
});

test('wide backdrops cap automatic maps but respect explicit scales', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate(() => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 2 });
    const bar = document.createElement('div');
    bar.style.cssText = 'width:1300px;height:64px;border-radius:28px';
    document.body.append(bar);
    window.barGlass = window.lg.createGlass(bar, { mode: 'backdrop', fit: true, radius: 28, blur: 2, chroma: 0 });
  });
  await page.waitForFunction(() => window.barGlass.filterId);
  const mapSize = () => page.evaluate(async () => {
    const filter = document.getElementById(window.barGlass.filterId);
    const image = new Image();
    image.src = filter.querySelector('feImage').getAttribute('href');
    await image.decode();
    return [image.width, image.height, filter.children.length];
  });
  assert.deepEqual(await mapSize(), [1300, 64, 5]);
  const oldMap = await page.evaluate(() => {
    const filter = document.getElementById(window.barGlass.filterId);
    window.barGlass.update({ mapScale: 2 });
    return filter.querySelector('feImage').getAttribute('href');
  });
  await page.waitForFunction(old => {
    const filter = document.getElementById(window.barGlass.filterId);
    return filter.querySelector('feImage').getAttribute('href') !== old;
  }, oldMap);
  assert.deepEqual(await mapSize(), [2600, 128, 5]);
});

test('full-width navigation never expands the page before or after surface layout', async ({ page, base }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/__fixture.html');
  await page.waitForFunction(() => window.ready);
  const widths = await page.evaluate(async () => {
    document.body.style.margin = '0';
    document.body.innerHTML = '<lg-navbar style="width:100%"><button>Menu</button><button>Next</button></lg-navbar>';
    const nav = document.querySelector('lg-navbar');
    const measure = () => document.documentElement.scrollWidth;
    const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const first = measure();
    await settle();
    const laidOut = measure();
    nav.remove();
    document.body.append(nav);
    const reattached = measure();
    await settle();
    return [first, laidOut, reattached, measure()];
  });
  assert.deepEqual(widths, [390, 390, 390, 390]);
});

test('pressing a glass button at either page edge keeps the glass inside its frame', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(base + '/__fixture.html');
  await page.waitForFunction(() => window.ready);
  for (const dir of ['ltr', 'rtl']) {
    await page.evaluate(dir => {
      document.documentElement.dir = dir;
      document.body.innerHTML = '<lg-button class="squircle" style="position:absolute;inset-inline-end:0;bottom:0">Test</lg-button>';
    }, dir);
    const button = page.locator('lg-button');
    await button.hover();
    await page.mouse.down();
    try {
      const result = await button.evaluate(el => {
        const { layer, corner, pressLayer } = el.surface;
        const html = document.documentElement;
        return {
          pressed: pressLayer.style.transform.includes('scale'),
          framed: corner.contains(layer) && pressLayer.contains(corner),
          overflow: [html.scrollWidth - html.clientWidth, html.scrollHeight - html.clientHeight],
        };
      });
      assert.deepEqual(result, { pressed: true, framed: true, overflow: [0, 0] }, dir);
    } finally {
      await page.mouse.up();
    }
  }
});

test('components render glass and keep state in sync', async ({ page, base }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/__fixture.html');
  await page.waitForFunction(() => window.ready);
  await page.waitForFunction(() => document.querySelector('#sw .lg-refract')?.style.filter.startsWith('url('));

  const r = await page.evaluate(() => {
    const sw = document.getElementById('sw');
    sw.querySelector('input').click(); // user turns it off
    const afterClick = sw.checked;
    sw.checked = true; // attribute is still present: must still apply
    const afterSet = sw.checked;

    const seg = document.createElement('lg-segmented');
    seg.value = 'b'; // before it is built
    seg.innerHTML = '<button value="a">A</button><button value="b">B</button>';
    document.body.append(seg);

    const sl = document.getElementById('sl');
    sl.setAttribute('max', '200');

    return {
      afterClick,
      afterSet,
      segValue: seg.value,
      segIndex: document.getElementById('seg').value,
      sliderMax: sl.querySelector('input').max,
      kbd: document.querySelector('#menu kbd')?.textContent,
      pwned: !!window.pwned,
    };
  });
  assert.equal(r.afterClick, false);
  assert.equal(r.afterSet, true);
  assert.equal(r.segValue, 'b');
  assert.equal(r.segIndex, 'week');
  assert.equal(r.sliderMax, '200');
  assert.equal(r.kbd, '<img src=x onerror=window.pwned=1>');
  assert.equal(r.pwned, false);
  assert.deepEqual(errors, []);
});

test('desktop navigation stays centred and keeps its size across languages, widths and star counts', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/docs/']) {
    for (const lang of ['en', 'zh-CN', 'zh-TW', 'pt-BR']) {
      await page.goto(base + (lang === 'en' ? '' : '/' + lang) + path);
      await page.waitForSelector(`html[lang|="${lang}"]`);
      assert.equal(await page.locator('header nav a > svg[aria-hidden="true"]:visible').count(), 5);
      assert.equal(await page.locator('header .lg-nav__copy > span > svg').count(), 5);
      let wide;
      for (const width of [2056, 1280, 1024, 961]) {
        await page.setViewportSize({ width, height: 900 });
        const layout = await page.evaluate(() => {
          const nav = document.querySelector('header nav');
          const link = getComputedStyle(nav.querySelector('a'));
          const count = document.querySelector('[data-stars]');
          const original = count.textContent;
          const aligned = ['0', '59', '999.9K'].every(value => {
            count.textContent = value;
            const { left, right } = nav.getBoundingClientRect();
            return Math.abs((left + right - document.documentElement.clientWidth) / 2) < 0.5 &&
              left > document.querySelector('header .brand').getBoundingClientRect().right &&
              right < document.querySelector('.theme-toggle').getBoundingClientRect().left;
          });
          count.textContent = original;
          const headings = [...document.querySelectorAll('main h1, main h2')];
          return {
            sizes: headings.map(el => getComputedStyle(el).fontSize),
            aligned, navWidth: nav.offsetWidth, gap: getComputedStyle(nav).gap,
            linkSize: link.fontSize, padding: link.paddingInline,
          };
        });
        assert.ok(layout.aligned && layout.navWidth > 0);
        wide ??= layout;
        assert.deepEqual(layout, wide, `${path} ${lang} at ${width}px`);
      }
    }
  }
});

test('full-width headers show profile names on hover and keyboard focus', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ['/', '/docs/']) {
    await page.goto(base + path);
    const bar = page.locator('body > header');
    assert.equal((await bar.boundingBox()).width, 1440);
    const x = bar.locator('a[href="https://x.com/gentpan"]');
    const blog = bar.locator('a[href="https://xifeng.net/"]');
    const opacity = link => link.locator('.profile-tip').evaluate(el => getComputedStyle(el).opacity);
    assert.equal(await opacity(x), '0');
    await x.hover();
    assert.equal(await opacity(x), '1');
    await bar.locator('.brand').hover();
    await blog.focus();
    assert.equal(await opacity(blog), '1');
    assert.equal(await opacity(x), '0');
    assert.equal(await blog.innerText(), 'Blog · xifeng.net');
  }
});

test('the mobile studio reserves its height and works before translations arrive', async ({ page, base }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/assets/site.js?*', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.goto(base + '/zh-CN/');
  const stage = page.locator('.hero__stage');
  const before = await stage.evaluate(el => el.offsetHeight);
  assert.ok(before > 0);
  let release;
  const pause = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/locales/zh.js?*', async route => {
    await pause;
    await route.continue();
  });
  const requested = page.waitForRequest('**/assets/locales/zh.js?*');
  const ready = page.evaluate(() => import('/assets/site.js').then(() => true));
  try {
    await requested;
    const layout = await stage.evaluate(el => {
      const lens = el.querySelector('.lg-lens-shadow').getBoundingClientRect();
      const panel = el.querySelector('.hero__control').getBoundingClientRect();
      return { height: el.offsetHeight, gap: panel.top - lens.bottom };
    });
    assert.equal(before, layout.height);
    assert.ok(layout.gap > 0, 'The initial lens must clear the control panel');
    const chroma = () => stage.locator('.hero__lens').evaluate(el => el.glass.params.chroma);
    await stage.locator('#demo-chroma input').press('ArrowRight');
    assert.equal(await chroma(), .06);
    await stage.locator('.hero__control button').click();
    assert.equal(await chroma(), .05);
  } finally {
    release();
    await ready;
  }
});

test('the photo studio is ready by default and resets all lens controls', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/');
  const photo = page.locator('.hero__lens img');
  await photo.evaluate(image => image.decode());
  assert.equal(await page.locator('.hero__control lg-slider').count(), 3);
  const settings = () => page.locator('.hero__lens').evaluate(el => {
    const { refraction, chroma, blur } = el.glass.params;
    return [refraction, chroma, blur];
  });
  const initial = await settings();
  for (const input of await page.locator('.hero__control input').all()) await input.press('ArrowRight');
  assert.deepEqual(initial, [26, .05, 0]);
  assert.deepEqual(await settings(), [27, .06, .5]);
  await page.locator('.studio-title button').click();
  assert.deepEqual(await settings(), initial);
  const panel = page.locator('.hero__control');
  await page.waitForFunction(() => document.querySelector('.hero__control').surface?.mode === 'copy');
  for (const width of [1440, 768, 740, 390, 320]) {
    await page.setViewportSize({width, height: 850});
    await page.waitForFunction(() => {
      const image = document.querySelector('.hero__img').getBoundingClientRect();
      const copy = document.querySelector('.hero__control .lg-surface__copy').getBoundingClientRect();
      return ['left', 'top', 'width', 'height'].every(key => Math.abs(copy[key] - image[key]) < 1);
    });
    const safe = await panel.evaluate(node => {
      const panel = node.getBoundingClientRect();
      const stage = node.parentNode.getBoundingClientRect();
      const lens = document.querySelector('.hero__lens .lg-lens-shadow').getBoundingClientRect();
      const inside = [...node.querySelectorAll('label, output, input, button')].every(child => {
        const rect = child.getBoundingClientRect();
        return rect.left >= panel.left && rect.right <= panel.right && rect.top >= panel.top && rect.bottom <= panel.bottom;
      });
      return inside && panel.left > stage.left && panel.right < stage.right && lens.bottom < panel.top;
    });
    assert.ok(safe, 'Separate the resting lens and controls at ' + width);
  }
});

test('home, Playground, copied HTML and docs share the same backdrop', async ({ page, base }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + '/');
  const path = await page.locator('.hero__img').evaluate(img => new URL(img.src).pathname);
  async function checkBackdrop(selector) {
    const image = page.locator(selector);
    await image.scrollIntoViewIfNeeded();
    await page.waitForFunction(sel => document.querySelector(sel).naturalWidth > 0, selector);
    const backdrop = await image.evaluate(async img => {
      await img.decode();
      const frame = img.closest('lg-lens, .demo, .stage');
      return [img.currentSrc, img.clientHeight === frame.clientHeight];
    });
    assert.deepEqual(backdrop, [base + path, true], selector);
  }
  await checkBackdrop('.scene-desktop > .stage__img');
  await checkBackdrop('#pg-lens img');
  assert.ok((await page.locator('#pg-code code').textContent()).includes('https://liquidglass.dev' + path));
  await page.goto(base + '/docs/');
  await checkBackdrop('#button .demo__img');
  await checkBackdrop('#menubar .demo__img');
  await checkBackdrop('#dock .demo__img');
  await checkBackdrop('#lens lg-lens img');
});

test('translated game navigation and actions fit beside the rank panel', async ({ page, base }) => {
  const { languages, route } = await import('../scripts/languages.mjs');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const code of Object.keys(languages)) {
    await page.goto(base + route(code));
    await page.evaluate(() => document.fonts.ready);
    const stage = page.locator('.scene-game');
    for (const width of [320, 961, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      const frame = await stage.boundingBox();
      const nav = await stage.locator('lg-navbar').boundingBox();
      const actions = await stage.locator('.hud').boundingBox();
      const rank = await stage.locator('.hud__mode').boundingBox();
      const at = `${code} / ${width}px`;
      assert.ok(nav.x >= frame.x && nav.x + nav.width <= frame.x + frame.width, at);
      if (rank) {
        assert.ok(actions.x + actions.width <= rank.x, at);
        assert.ok(rank.x + rank.width <= frame.x + frame.width, at);
      }
    }
  }
});

test('mobile tables keep labels and values together in every language', async ({ page, base }) => {
  const { languages, route } = await import('../scripts/languages.mjs');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const code of Object.keys(languages)) {
    for (const docs of [false, true]) {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(base + route(code, docs));
      if (!docs) await page.waitForSelector('.params lg-slider', { state: 'attached' });
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 390, 740, 741]) {
        await page.setViewportSize({ width, height: 800 });
        const at = code + (docs ? ' docs ' : ' home ') + width;
        const issues = await page.evaluate(() => {
          const issues = [];
          const tables = document.querySelectorAll('.matrix, .props');
          if (!tables.length || document.documentElement.scrollWidth > innerWidth) issues.push('page');
          for (const table of tables) {
            const wrap = table.parentElement;
            const section = table.closest('section').id;
            if (wrap.scrollWidth > wrap.clientWidth + 1) issues.push(section + ' overflow');
            const headers = table.tHead.rows[0].cells;
            for (const row of table.tBodies[0].rows) {
              for (const cell of row.cells) {
                if (innerWidth <= 740 && cell.offsetWidth < table.offsetWidth - 1) issues.push(section + ' narrow cell');
                const index = cell.cellIndex;
                if (!index || headers.length === 2 || (index === 2 && ['theming', 'optics'].includes(section))) continue;
                const label = cell.querySelector('.table-label');
                if (label?.textContent !== headers[index].textContent || !!label.offsetWidth !== (innerWidth <= 740)) {
                  issues.push(section + ' column ' + index);
                }
              }
            }
          }
          for (const text of document.querySelectorAll('.status-pill span')) {
            if (text.offsetHeight > parseFloat(getComputedStyle(text).lineHeight) + 1) issues.push(text.textContent);
          }
          const sliders = Array.from(document.querySelectorAll('.params lg-slider'), n => n.getBoundingClientRect().top);
          for (let i = 1; i < sliders.length; i += 2) {
            if (Math.abs(sliders[i] - sliders[i - 1]) > 1) issues.push('unaligned sliders');
          }
          return issues;
        });
        assert.deepEqual(issues, [], at);
      }
    }
  }
});

test('Docs navbar fits long labels and tracks selection on narrow screens', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(base + '/fr-FR/docs/#navbar');
  await page.evaluate(() => document.fonts.ready);
  const stage = page.locator('#navbar .demo');
  const bar = stage.locator('lg-navbar');
  await bar.locator(':scope > button').last().click();
  for (const width of [320, 640, 375, 320]) {
    await page.setViewportSize({ width, height: 640 });
    const frame = await stage.boundingBox();
    const bounds = await bar.boundingBox();
    assert.ok(bounds.x >= frame.x + 8 && bounds.x + bounds.width <= frame.x + frame.width - 8);
    assert.ok(Math.abs(bounds.x + bounds.width / 2 - frame.x - frame.width / 2) < 1);
    await page.waitForFunction(() => {
      const nav = document.querySelector('#navbar lg-navbar');
      const selected = nav.querySelector('[aria-current="page"]').getBoundingClientRect();
      const highlight = nav.querySelector('.lg-lens-shadow').getBoundingClientRect();
      const copy = nav.querySelector('.lg-nav__copy > span:last-child').getBoundingClientRect();
      return [highlight, copy].every(r => Math.abs(r.x - selected.x) < 1 && Math.abs(r.width - selected.width) < 1);
    });
  }
});

test('Docs menus switch on a single tap and stay inside the demo', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(base + '/fr-FR/docs/#menubar');
  const stage = page.locator('#menubar .demo');
  await stage.scrollIntoViewIfNeeded();
  const frame = await stage.boundingBox();
  const triggers = stage.locator('.lg-menu__trigger');
  for (const trigger of await triggers.all()) {
    await trigger.dispatchEvent('pointerenter', { pointerType: 'touch' });
    await trigger.dispatchEvent('click');
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    const menu = await stage.locator('.lg-menu__panel:visible').boundingBox();
    assert.ok(menu.x >= frame.x && menu.x + menu.width <= frame.x + frame.width);
    assert.ok(menu.y >= frame.y && menu.y + menu.height <= frame.y + frame.height);
  }
  await triggers.first().hover();
  assert.equal(await triggers.first().getAttribute('aria-expanded'), 'true');
});

test('Docs toast stays centred above the button without shifting the demo', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/docs/#toast');
  const stage = page.locator('#toast-demo');
  const trigger = stage.locator('#toast-demo-button');
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 850 });
    await stage.scrollIntoViewIfNeeded();
    const height = await stage.evaluate(el => el.clientHeight);
    await trigger.click();
    const toast = stage.locator('lg-toast').first();
    await page.waitForFunction(() => document.querySelector('#toast-demo lg-toast')?.style.opacity === '1');
    const frame = await stage.boundingBox();
    const position = await toast.boundingBox();
    const button = await trigger.boundingBox();
    assert.equal(await stage.evaluate(el => el.clientHeight), height);
    for (const box of [button, position]) {
      assert.ok(Math.abs(box.x + box.width / 2 - frame.x - frame.width / 2) < 1);
      assert.ok(box.width < frame.width);
    }
    assert.ok(position.y > frame.y && position.y + position.height < button.y);
    await toast.click();
    await toast.waitFor({ state: 'detached' });
  }
});

test('home and docs share header, content and footer boundaries', async ({ page, base }) => {
  const home = new Map();
  for (const path of ['/', '/docs/']) {
    await page.goto(base + path);
    const logos = page.locator('header .brand, footer .brand');
    assert.deepEqual(await logos.evaluateAll(links => links.map(link => link.href)), [base + '/', base + '/']);
    for (const width of [1440, 1280, 961, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const { edges, links } = await page.evaluate(() => ({
        edges: [...document.querySelectorAll('.topbar__row, .hero__stage, main > .section, .docs, .footer__row')]
          .map(el => [el.offsetLeft, el.offsetWidth]),
        links: [...document.querySelectorAll('header lg-navbar > a, .footer a')].map(a => a.textContent.trim()),
      }));
      for (const edge of edges) assert.deepEqual(edge, edges[0], path + ' at ' + width);
      if (path === '/') home.set(width, [edges[0], links]);
      else assert.deepEqual([edges[0], links], home.get(width));
    }
  }
});

test('header glass previews a link and returns to the selected destination', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const nav = page.locator('header lg-navbar');
  const links = nav.locator('a');
  const aligned = index => page.waitForFunction(i => {
    const bar = document.querySelector('header lg-navbar');
    const lens = bar.querySelector(':scope > .lg-corner').getBoundingClientRect();
    const item = bar.querySelectorAll('a')[i].getBoundingClientRect();
    return lens.width > 0 && Math.abs(lens.left - item.left) < 1 && Math.abs(lens.width - item.width) < 1;
  }, index);
  await page.goto(base + '/');
  await page.evaluate(() => document.fonts.ready);
  await aligned(0);
  await links.nth(2).hover();
  await aligned(2);
  await links.nth(2).click();
  await page.waitForURL(base + '/#how');
  await links.nth(1).hover();
  await aligned(1);
  await page.locator('header .brand').hover();
  await aligned(2);
  assert.equal(await nav.locator('a[aria-current]').getAttribute('href'), '#how');
  await page.goto(base + '/docs/');
  await links.first().focus();
  await aligned(0);
  await page.locator('.theme-toggle').focus();
  await aligned(4);
});

test('docs separate adjacent highlights and align the content with the header', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(base + '/docs/');
  await page.locator('#doc-links a[href="#install"]').hover();
  const layout = await page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    return {
      gap: rect('#doc-links a:hover').top - rect('#doc-links a[aria-current]').bottom,
      header: rect('.topbar__row').right,
      main: rect('.docs__main').right,
      code: rect('#install .code').right,
    };
  });
  assert.ok(layout.gap >= 4);
  assert.equal(layout.main, layout.header);
  assert.equal(layout.code, layout.header);
  const last = page.locator('#doc-links a').last();
  await last.click();
  await page.waitForSelector('#doc-links a[href="#skill"][aria-current]');
  const marker = await last.evaluate(el => {
    const css = getComputedStyle(el, '::after');
    return [css.width, css.borderRadius, css.animationName];
  });
  assert.deepEqual(marker, ['2px', '0px', 'none']);
});

test('site and docs fit narrow screens and switch to Chinese paths', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/docs/']) {
    await page.goto(base + path);
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    for (const width of [320, 390, 768, 961, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.equal(overflow, 0, `${path} at ${width}px`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('.locale__trigger').click();
    await page.locator('#lang-switch [hreflang="zh-CN"]').click();
    await page.waitForURL(base + '/zh-CN' + path);
    assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');
    const toggle = page.locator('.nav-toggle');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    await toggle.click();
    const hash = path === '/' ? '#components' : '#slider';
    await page.locator(`nav a[href="${hash}"]`).first().click();
    assert.equal(new URL(page.url()).hash, hash);
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    if (path === '/') {
      await page.locator('.scene-desktop .lg-menu__trigger').nth(1).click();
      const bounds = await page.locator('.scene-desktop .lg-menu__panel:visible').boundingBox();
      const stage = await page.locator('.scene-desktop').boundingBox();
      assert.ok(bounds.x >= stage.x && bounds.x + bounds.width <= stage.x + stage.width);
    }
  }
});

test('GitHub stars match the static snapshot on first and repeat visits, even with a legacy cache', async ({ page, base }) => {
  const requests = [];
  await page.route(GITHUB_API, route => {
    requests.push(route.request().url());
    return route.abort();
  });
  let stars;
  for (const pathname of ['/', '/docs/', '/zh-CN/', '/zh-CN/docs/', '/']) {
    const response = await page.goto(base + pathname);
    const snapshot = await page.evaluate(html => {
      const link = new DOMParser().parseFromString(html, 'text/html').querySelector('.btn-github');
      return { text: link.querySelector('[data-stars]').textContent, label: link.getAttribute('aria-label') };
    }, await response.text());
    if (stars === undefined) {
      stars = Number(snapshot.label.match(/\d+/)?.[0]);
      assert.ok(Number.isSafeInteger(stars) && stars >= 0);
      // Simulate a different count left by the old header before the next visit.
      await page.evaluate(value => {
        localStorage.setItem('stars:/gentpan/liquidglass', JSON.stringify({ value, time: Date.now() }));
      }, stars === 1234 ? 0 : 1234);
    }
    const label = pathname.startsWith('/zh-CN/') ? `GitHub · 星标数 ${stars}` : `GitHub · ${stars} stars`;
    const text = stars.toLocaleString('en-US', { notation: stars >= 1000 ? 'compact' : 'standard', maximumFractionDigits: 1 });
    assert.deepEqual(snapshot, { text, label }, pathname);
    assert.equal(await page.locator('[data-stars]').innerText(), text, pathname);
    assert.equal(await page.locator('.btn-github').getAttribute('aria-label'), label, pathname);
    assert.deepEqual(requests, [], pathname);
  }
});

test('themes, flags and keyboard language selection persist across pages', async ({ page, base }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(base + '/');
  const root = page.locator('html');
  const trigger = page.locator('.locale__trigger');
  assert.equal(await root.getAttribute('data-theme'), 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForSelector('html[data-theme="dark"]');
  await page.locator('.theme-toggle').click();
  assert.equal(await root.getAttribute('data-theme'), 'light');
  await trigger.press('ArrowDown');
  await page.keyboard.press('End');
  await page.keyboard.press('Escape');
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  assert.ok(await trigger.evaluate(el => el === document.activeElement));
  await trigger.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForURL(base + '/ja-JP/');
  await page.locator('footer a[data-i18n="nav.docs"]').click();
  await page.waitForURL(base + '/ja-JP/docs/');
  await page.waitForSelector('html[lang="ja-JP"]');
  assert.equal(await root.getAttribute('data-theme'), 'light');
  assert.equal(await page.locator('h1').textContent(), 'Liquid Glass ドキュメント');
  const options = page.locator('#languages [role="menuitemradio"]');
  assert.equal(await options.count(), 10);
  for (const option of await options.all()) {
    await trigger.click();
    const value = await option.getAttribute('hreflang');
    const target = await option.evaluate(link => link.href);
    await option.click();
    await page.waitForURL(target);
    await page.waitForSelector(`html[lang="${value}"]`);
    assert.equal(await option.getAttribute('aria-checked'), 'true');
    assert.equal(await trigger.locator('img').evaluate(el => el.src), await option.locator('img').evaluate(el => el.src));
    assert.ok(await trigger.locator('img').evaluate(async img => { await img.decode(); return img.naturalWidth > 0; }));
    assert.equal(await page.locator('#install a[download]').count(), 3);
    const code = await option.getAttribute('data-locale');
    const labels = code === 'en' ? { Volume: 'Volume', Range: 'Range' }
      : (await import(`../assets/locales/${code}.js`)).default.ui.labels;
    assert.equal(await page.locator('#slider lg-slider:not([range]) input').getAttribute('aria-label'), labels.Volume);
    assert.equal(await page.locator('#segmented [role="radiogroup"]').getAttribute('aria-label'), labels.Range);
    const starLabel = await page.locator('.btn-github').getAttribute('aria-label');
    assert.equal(starLabel.endsWith(' stars'), code === 'en');
    assert.ok(!starLabel.includes('{{'));
  }
});

test('English is the default and locale links preserve a shared lens URL', async ({ page, base }) => {
  await page.addInitScript(() => localStorage.setItem('lang', 'ja'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/?width=180#playground');
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  await page.locator('.locale__trigger').click();
  await page.locator('#languages [hreflang="zh-CN"]').click();
  await page.waitForURL(base + '/zh-CN/?width=180#playground');
  assert.equal(await page.locator('#pg-width input').inputValue(), '180');
  await page.locator('.locale__trigger').click();
  await page.locator('#languages [hreflang="zh-TW"]').click();
  await page.waitForURL(base + '/zh-TW/?width=180#playground');
  assert.equal(await page.locator('#pg-width input').inputValue(), '180');
  assert.equal(await page.locator('label[for="pg-width-input"]').textContent(), '寬度');
  await page.goto(base + '/zh-CN/docs/#api');
  await page.locator('.locale__trigger').click();
  await page.locator('#languages [hreflang="fr-FR"]').click();
  await page.waitForURL(base + '/fr-FR/docs/#api');
  await page.locator('header .brand').click();
  await page.waitForURL(base + '/fr-FR/');
});

test('llms.txt preserves API names, localized anchors and links to every language', async () => {
  const { languages, route } = await import('../scripts/languages.mjs');
  const origin = 'https://liquidglass.dev';
  const editions = Object.entries(languages);
  const alternates = editions.map(([code, lang]) => [lang.name, origin + route(code) + 'llms.txt']);
  const summaries = new Set();
  for (const [code] of editions) {
    const home = route(code);
    const docs = route(code, true);
    const guide = fs.readFileSync(path.join(ROOT, home, 'llms.txt'), 'utf8');
    assert.doesNotMatch(guide, /undefined|<code>|&lt;/, code);
    const [intro, links, translations] = guide.trim().split(/^## .+\n/gm);
    summaries.add(intro.match(/^> (.+)$/m)?.[1]);
    for (const term of ['68', 'SVG', 'WebGL', 'components.min.js', 'type="module"', 'data-lg-backdrop="img"',
      '`data-lg-backdrop`', 'lg-panel', 'Chromium', 'Safari', 'Firefox', '--lg-fallback']) {
      assert.ok(intro.includes(term), `${code}: ${term}`);
    }
    const list = section => [...section.matchAll(/^- \[([^\]]+)\]\((https:\/\/[^)]+)\)$/gm)].map(m => m.slice(1));
    assert.deepEqual(list(translations), alternates, code);
    const targets = new Map(list(links).map(([name, url]) => [url, name]));
    assert.ok(intro.includes('<lg-switch checked>Wi-Fi</lg-switch>'), code);
    for (const [root, ids] of [[home, ['', 'playground', 'how', 'components']], [docs, ['', 'install', 'react', 'vue',
      'backdrops', 'theming', 'switch', 'slider', 'segmented', 'button', 'panel', 'navbar', 'menubar', 'toast', 'dock',
      'lens', 'optics', 'api', 'map-options', 'render-lens-map', 'webgl', 'support', 'a11y', 'skill']]]) {
      const html = fs.readFileSync(path.join(ROOT, root, 'index.html'), 'utf8');
      for (const id of ids) {
        const url = origin + root + (id ? '#' + id : '');
        assert.ok(targets.has(url) && (!id || html.includes(`id="${id}"`)), url);
      }
    }
    for (const element of ['switch', 'slider', 'segmented', 'button', 'action-button', 'slide-confirm', 'sheet',
      'popover', 'search', 'input', 'select', 'dialog', 'tabbar', 'datepicker', 'carousel', 'accordion', 'scroll-area', 'context-menu', 'stepper', 'progress',
      'checkbox', 'radio-group', 'range-slider', 'timepicker', 'tooltip', 'spinner',
      'counter', 'badge', 'toolbar', 'sidebar', 'speed-dial', 'glass-group',
      'swipe-actions', 'chip', 'textarea', 'picker',
      'page-control', 'edit-menu', 'reorder-list', 'command-palette', 'pull-refresh',
      'text-magnifier', 'morph', 'spotlight', 'large-title', 'token-input', 'calendar', 'submenu', 'selection-list', 'split-view', 'palette', 'nav-stack',
      'image-viewer', 'control-center', 'transform-box', 'pin-input', 'split-button', 'tabs', 'media-controls', 'notification-stack', 'dial', 'panel', 'navbar', 'menubar', 'menu', 'toast', 'dock', 'lens']) {
      const id = element === 'menu' ? 'menubar' : element;
      assert.ok(targets.get(origin + docs + '#' + id).includes('`lg-' + element + '`'), code + ': ' + element);
    }
    assert.match(targets.get(origin + docs + '#webgl'), /createGlassRenderer/);
    assert.match(targets.get(origin + docs + '#render-lens-map'), /renderLensMap\(options, scale, encoding\)/);
  }
  assert.ok(!summaries.has(undefined) && summaries.size === editions.length);
});

test('each localized route has static content, self-canonical metadata and reciprocal alternates', async ({ page, base }) => {
  const { languages, route } = await import('../scripts/languages.mjs');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const origin = 'https://liquidglass.dev';
  const titles = new Set();
  const descriptions = new Set();
  for (const docs of [false, true]) {
    for (const [code, lang] of Object.entries(languages)) {
      const pathname = route(code, docs);
      if (code !== 'en') {
        assert.match(lang.tag, /^[a-z]{2}-[A-Z]{2}$/);
        assert.equal(pathname, '/' + lang.tag + (docs ? '/docs/' : '/'));
      }
      const response = await page.request.get(base + pathname);
      assert.equal(response.status(), 200);
      const canonical = origin + pathname;
      assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
      const info = await page.evaluate(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const content = selector => {
          const tags = doc.head.querySelectorAll('meta' + selector);
          if (tags.length !== 1 || !tags[0].content.trim()) throw new Error(`Missing or duplicate metadata: ${selector}`);
          return tags[0].content;
        };
        if (doc.head.querySelectorAll('title').length !== 1) throw new Error('Missing or duplicate title');
        return {
          sections: [...doc.querySelectorAll('section[id] h2, section[id] h3[id]')].map(heading => ({
            id: heading.matches('h3') ? heading.id : heading.closest('section').id,
            name: heading.textContent.trim().replace(/\s+/g, ' '),
          })),
          examples: [...doc.querySelectorAll('#start a[href^="docs/#"]')].map(a => a.getAttribute('href')),
          images: [...doc.querySelectorAll('img[srcset]')].flatMap(image => image.srcset.split(',').map(source => source.trim().split(' ')[0])),
          lensAlts: [...doc.querySelectorAll('lg-lens img')].map(img => img.getAttribute('alt')),
          decorativeAlts: [...doc.querySelectorAll('.demo__img, .scene-desktop > .stage__img, .player__art')].map(img => img.getAttribute('alt')),
          lang: doc.documentElement.lang, title: doc.title, description: content('[name=description]'), keywords: content('[name=keywords]'),
          canonical: doc.querySelector('link[rel=canonical]').href, url: content('[property="og:url"]'),
          twitterTitle: content('[name="twitter:title"]'), twitterDescription: content('[name="twitter:description"]'),
          ogTitle: content('[property="og:title"]'), ogDescription: content('[property="og:description"]'),
          locale: content('[property="og:locale"]'),
          data: JSON.parse(doc.querySelector('[type="application/ld+json"]').textContent),
          alternates: Object.fromEntries([...doc.querySelectorAll('link[hreflang]')].map(link => [link.hreflang, link.href])),
          intro: doc.querySelector('[data-i18n="docs.lead"], [data-i18n="hero.lede"]').innerHTML,
          controls: Object.fromEntries([...doc.querySelectorAll('.hero__control [data-prop]')]
            .map(row => [row.dataset.prop, row.querySelector('label').textContent])),
          share: doc.querySelector('#pg-share')?.getAttribute('aria-label'),
        };
      }, await response.text());
      for (const img of info.images) assert.equal(new URL(img, canonical).pathname.startsWith('/images/'), true, img);
      assert.deepEqual(info.lensAlts, docs ? [lang.lensAlt] : [lang.alt, lang.playgroundAlt], canonical);
      assert.ok(info.lensAlts.every(alt => alt?.trim()), canonical);
      assert.ok(info.decorativeAlts.every(alt => alt === ''), canonical);
      assert.equal(info.lang, lang.tag);
      assert.equal(info.canonical, canonical);
      assert.equal(info.url, canonical);
      assert.equal(info.title, docs ? lang.docs : lang.home, canonical);
      assert.equal(info.description, docs ? lang.summary : lang.intro, canonical);
      assert.equal(info.keywords, 'Liquid Glass, ' + (docs ? lang.docsKeywords : lang.homeKeywords), canonical);
      const terms = info.keywords.split(',').map(term => term.trim().toLowerCase());
      assert.ok(terms.every(Boolean) && new Set(terms).size === terms.length, canonical);
      assert.equal(info.locale, lang.locale);
      assert.equal(info.twitterTitle, info.title);
      assert.equal(info.twitterDescription, info.description);
      assert.equal(info.ogTitle, info.title);
      assert.equal(info.ogDescription, info.description);
      assert.equal(info.data.name, info.title);
      assert.equal(info.data.headline, info.title);
      assert.deepEqual(info.data.hasPart, info.sections.map(({ id, name }) => ({
        '@type': 'WebPageElement', name, url: canonical + '#' + id,
      })), canonical);
      if (!docs) {
        assert.ok(info.examples.includes('docs/#react') && info.examples.includes('docs/#vue'), canonical);
      }
      assert.equal(info.data.keywords, info.keywords);
      assert.equal(info.data.inLanguage, lang.tag);
      assert.equal(info.data.url, canonical);
      assert.equal(info.data.description, info.description);
      assert.equal(info.alternates['x-default'], origin + route('en', docs));
      for (const [other, entry] of Object.entries(languages)) assert.equal(info.alternates[entry.tag], origin + route(other, docs));
      if (code !== 'en') {
        const dict = (await import(`../assets/locales/${code}${docs ? '.docs' : ''}.js`)).default;
        assert.equal(info.intro, dict[docs ? 'docs.lead' : 'hero.lede']);
        if (!docs) {
          const { refraction, chroma, blur } = dict.ui.params;
          assert.deepEqual(info.controls, { refraction, chroma, blur }, code);
          assert.equal(info.share, dict.ui.share, code);
        }
      }
      titles.add(info.title);
      descriptions.add(info.description);
    }
  }
  const pageCount = Object.keys(languages).length * 2;
  assert.equal(titles.size, pageCount);
  assert.equal(descriptions.size, pageCount);
});

test('all translations preserve links and API names on the home page and in the docs', async () => {
  const { languages } = await import('../scripts/languages.mjs');
  const files = ['index.html', 'docs/index.html'].map(name => fs.readFileSync(path.join(ROOT, name), 'utf8'));
  const tokens = html => [...html.matchAll(/<code>(.*?)<\/code>|href="([^"]+)"/g)].map(m => m[1] || m[2]).sort();
  for (const lang of Object.keys(languages).filter(code => code !== 'en')) {
    const site = (await import(`../assets/locales/${lang}.js`)).default;
    const manual = (await import(`../assets/locales/${lang}.docs.js`)).default;
    for (const [index, html] of files.entries()) {
      const messages = index ? { ...site, ...manual } : site;
      for (const [, key] of html.matchAll(/data-(?:i18n|trigger)="([^"]+)"/g)) {
        assert.ok(messages[key], `${lang}: ${key}`);
      }
      for (const [, , key, source] of html.matchAll(/<([\w-]+)[^>]*data-i18n="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g)) {
        assert.deepEqual(tokens(messages[key]), tokens(source), `${lang}: ${key}`);
      }
    }
  }
});

test('localized examples keep program values and translate controls, accessible names and messages', async () => {
  const { languages, route } = await import('../scripts/languages.mjs');
  for (const code of Object.keys(languages)) {
    const read = docs => fs.readFileSync(path.join(ROOT, route(code, docs), 'index.html'), 'utf8');
    const docs = read(true);
    assert.match(docs, /renderLensMap\(options, scale, encoding\)/);
    for (const key of ['mapWidth', 'mapHeight', 'mapRadius', 'mapScale', 'opaque', 'normalizedSpecular']) {
      assert.ok(docs.includes('<code>' + key + '</code>'), code + ': ' + key);
    }
    assert.match(docs, /data-i18n="docs.blur">.*--lg-fallback.*--lg-tint/);
    if (code === 'en') continue;
    const messages = (await import(`../assets/locales/${code}.js`)).default;
    const labels = messages.ui.labels;
    const snippets = html => [...html.matchAll(/<script type="text\/plain" data-code="(?:html|js)"[^>]*>([\s\S]*?)<\/script>/g)]
      .map(match => match[1]).join('\n');
    for (const source of [snippets(read(false)), snippets(docs)]) {
      assert.ok(source.includes(`label="${labels.Volume}"`));
      assert.ok(source.includes(`label="${labels.Range}"`));
      assert.ok(source.includes(`value="week">${messages['demo.Week']}</button>`));
      assert.ok(source.includes(JSON.stringify(messages['example.saved'])));
      assert.doesNotMatch(source, /Saved to Photos|New message|>Continue<|>Day<|>Week<|>New Window<|aria-label="Dark mode"/);
    }
    const source = snippets(docs);
    assert.ok(source.includes(`for="track" label="${messages['fx.track']}"`),code);
    assert.ok(source.includes(`data-group="${messages['fx.studio']}" data-title="${messages['fx.mixReady']}"`),code);
    assert.ok(source.includes(`undo-label="${messages['demo.Undo']}"`),code);
    assert.ok(source.includes(`name="angle" label="${messages['fx.angle']}"`),code);
    assert.ok(source.includes(`aria-label="${labels['Dark mode']}"`));
    assert.ok(source.includes(`value="new">${messages['demo.NewWindow']}</button>`));
    assert.ok(source.includes(JSON.stringify(messages['example.message'])));
    if (code === 'zh-TW') assert.doesNotMatch(docs, /data-i18n="docs\.(select|update)">.*專案/);
  }
});

test('live lens, share links, reset and clipboard fallback', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    // Keep tests independent of OS clipboard access and browser permissions.
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true, value: { writeText: async (text) => { window.copied = text; } },
    });
  });
  await page.goto(base + '/?utm_source=social&width=99999&blur=invalid');
  await page.locator('#bend input').press('ArrowRight');
  assert.equal(await page.locator('.hero__control [data-prop=refraction] output').textContent(), '27');
  assert.equal(await page.locator('.hero__lens').evaluate((el) => el.glass.params.refraction), 27);

  await page.locator('#pg-width input').press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('#pg-code code').textContent.includes('width="242"'));
  await page.locator('#pg-share').click();
  assert.equal(await page.locator('#pg-share').textContent(), '');
  assert.equal(await page.locator('#pg-share').getAttribute('aria-label'), 'Copy link');
  const notice = page.locator('#live-toasts .message').last();
  assert.equal(await notice.locator('.content').textContent(), 'Copied');
  await notice.waitFor({ state: 'visible' });
  assert.deepEqual(await notice.evaluate(el => {
    const style = getComputedStyle(el);
    return [style.color, style.borderRadius, style.getPropertyValue('--background-color').trim()];
  }), ['rgb(50, 151, 0)', '8px', '#32970040']);
  const bounds = await notice.boundingBox();
  assert.equal(bounds.x + bounds.width, page.viewportSize().width - 10);
  assert.equal(bounds.y + bounds.height, page.viewportSize().height - 16);
  await notice.click();
  await notice.waitFor({ state: 'detached' });
  const link = await page.evaluate(() => window.copied);
  assert.equal(link, base + '/?width=242#playground');
  await page.goto(link);
  assert.equal(await page.locator('#pg-width input').inputValue(), '242');
  await page.locator('#pg-code button').click();
  assert.equal(await page.locator('#pg-code button').textContent(), '');
  assert.equal(await page.locator('#pg-code button').getAttribute('aria-label'), 'Copy code');
  const snippet = await page.evaluate(() => window.copied);
  assert.match(snippet, /<script type="module".*<\/script>/);
  assert.ok(snippet.includes('width="242"'));

  await page.locator('#pg-reset').click();
  await page.waitForFunction(() => document.querySelector('#pg-code code').textContent.includes('width="240"'));
  assert.equal(await page.locator('#pg-width input').inputValue(), '240');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.locator('#pg-share').click();
  assert.equal(await page.locator('.share-url').inputValue(), base + '/#playground');
  assert.equal(await notice.locator('.content').textContent(), 'Select and copy');
  assert.equal(await notice.evaluate(el => getComputedStyle(el).color), 'rgb(101, 121, 143)');
  await page.locator('#pg-code button').click();
  assert.equal(await page.evaluate(() => getSelection().toString()), await page.locator('#pg-code code').textContent());
});

test('a shared lens fits a phone during a press and restores its requested size on rotation', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(base + '/?width=360&height=280#playground');
  const lens = page.locator('#pg-lens');
  await page.waitForFunction(() => document.querySelector('#pg-code code')?.textContent.includes('width="360"'));
  const check = async () => {
    const frame = await lens.boundingBox();
    const glass = await lens.locator('.lg-lens-shadow').boundingBox();
    assert.ok(glass.width > 0 && glass.height > 0);
    assert.ok(glass.x >= frame.x - 1 && glass.x + glass.width <= frame.x + frame.width + 1);
    assert.ok(glass.y >= frame.y - 1 && glass.y + glass.height <= frame.y + frame.height + 1);
    return glass;
  };
  const initial = await check();
  assert.ok(Math.abs(initial.width / initial.height - 360 / 280) < 0.01);
  await lens.dispatchEvent('pointerdown', { pointerType: 'touch', clientX: 0, clientY: 0 });
  await check();
  await lens.dispatchEvent('pointercancel', { pointerType: 'touch' });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForFunction(() => document.querySelector('#pg-lens').glass.params.width === 360);
  assert.equal((await check()).height, 280);
  assert.equal(await page.locator('#pg-width input').inputValue(), '360');
  // The Playground changes from one column to two at 961px. The old thumb
  // position must not contribute to the width of the new layout.
  for (const width of [960, 961, 390]) {
    await page.setViewportSize({ width, height: 700 });
    await page.waitForFunction(() => {
      const slider = document.querySelector('#pg-width');
      return slider.controlWidth === slider.control.clientWidth;
    });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  }
});

test('remounting pressed controls clears their touch state but preserves values', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/__fixture.html');
  await page.waitForFunction(() => window.ready);
  const state = await page.evaluate(() => {
    const sw = document.querySelector('#sw');
    const slider = document.querySelector('#sl');
    const btn = document.createElement('lg-button');
    btn.textContent = 'Press';
    document.body.append(btn);
    for (const control of [sw, slider, btn]) {
      (control.input ?? control.button).dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }));
      control.remove();
      document.body.append(control);
    }
    return [sw.p, slider.p, btn.surface.delta.w, sw.checked, slider.value];
  });
  assert.deepEqual(state, [0, 0, 0, true, 40]);
});

test('Escape closes a menu from the trigger and navbar buttons respect explicit form actions', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  const trigger = page.locator('#menu .lg-menu__trigger');
  await trigger.click();
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  await trigger.press('Escape');
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  const submitted = await page.evaluate(() => {
    const form = document.createElement('form');
    form.innerHTML = '<lg-navbar><button>Preview</button><button type="submit">Save</button></lg-navbar>';
    document.body.append(form);
    const actions = [];
    form.onsubmit = event => {
      event.preventDefault();
      actions.push(event.submitter.textContent);
    };
    for (const button of form.querySelectorAll('button')) button.click();
    return actions;
  });
  assert.deepEqual(submitted, ['Save']);
});

test('scroll skips distant glass and refreshes it when jumping to its section', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  await page.evaluate(() => {
    const panel = document.createElement('lg-panel');
    panel.style.cssText = 'margin-top:4000px;height:100px';
    panel.textContent = 'Panel';
    document.body.append(panel);
  });
  await page.waitForFunction(() => document.querySelector('lg-panel').surface.offscreen);
  const count = await page.evaluate(async () => {
    const panel = document.querySelector('lg-panel');
    const { surface } = panel;
    const measure = surface.measure.bind(surface);
    window.reads = 0;
    surface.measure = (...args) => { window.reads++; return measure(...args); };
    window.dispatchEvent(new Event('scroll'));
    await new Promise(requestAnimationFrame);
    return window.reads;
  });
  assert.equal(count, 0);
  await page.locator('lg-panel').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => window.reads > 0 && !document.querySelector('lg-panel').surface.offscreen);
});

test('WebGL keeps repeated lens instances independent and reuses fixed-size maps', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  const result = await page.evaluate(async () => {
    const { createGlassRenderer } = await import('/lib/glass-webgl.js');
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'width:200px;height:100px';
    document.body.append(canvas);
    const renderer = createGlassRenderer(canvas, document.createElement('canvas'), { pixelRatio: 1 });
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const upload = gl.texImage2D.bind(gl);
    const textures = new Set();
    const maps = [];
    gl.texImage2D = (...args) => {
      if (gl.getParameter(gl.ACTIVE_TEXTURE) === gl.TEXTURE1) {
        textures.add(gl.getParameter(gl.TEXTURE_BINDING_2D));
        maps.push(args.at(-1).width);
      }
      upload(...args);
    };
    const lens = { width: 80, height: 44, mapWidth: 72, mapHeight: 44, mapRadius: 20 };
    renderer.setLenses([lens]);
    renderer.render();
    renderer.setLenses([lens, lens]);
    renderer.render();
    renderer.updateLens(1, { x: 96, width: 90 });
    renderer.render();
    renderer.destroy();
    return [textures.size, maps, gl.getError()];
  });
  assert.deepEqual(result, [1, [72], 0]);
});

test('glass surfaces measure a shared backdrop once per scroll frame', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  const reads = await page.evaluate(async () => {
    const stage = document.createElement('div');
    stage.dataset.lgBackdrop = '';
    stage.innerHTML = '<lg-panel>A</lg-panel><lg-panel>B</lg-panel>';
    document.body.append(stage);
    const frame = () => new Promise(requestAnimationFrame);
    await frame();
    await frame();
    let count = 0;
    const measure = stage.getBoundingClientRect.bind(stage);
    stage.getBoundingClientRect = () => { count++; return measure(); };
    const counts = [];
    for (let i = 0; i < 2; i++) {
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('scroll'));
      await frame();
      counts.push(count);
    }
    return counts;
  });
  assert.deepEqual(reads, [1, 2]);
});

test('glass copies follow responsive image changes', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  await page.evaluate(() => {
    const stage = document.createElement('div');
    stage.dataset.lgBackdrop = '.source';
    stage.innerHTML = '<picture><source srcset="/images/city-1200.jpg"><img class="source" src="/images/game-1200.jpg"></picture><lg-panel>Panel</lg-panel>';
    document.body.append(stage);
  });
  for (const file of ['city-1200.jpg', 'game-1200.jpg']) {
    await page.waitForFunction((name) => {
      const copy = document.querySelector('lg-panel .lg-surface__copy');
      return copy.naturalWidth && copy.currentSrc.endsWith(name);
    }, file);
    if (file === 'city-1200.jpg') await page.locator('picture source').evaluate((source) => source.remove());
  }
});

test('native form submission, empty values and reset', async ({ page, base }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/__fixture.html');
  await page.waitForFunction(() => window.ready);

  const res = await page.evaluate(async () => {
    const form = document.createElement('form');
    form.innerHTML = `
      <lg-switch id="f_sw" name="wifi" checked></lg-switch>
      <lg-slider id="f_sl" name="brightness" value="80"></lg-slider>
    `;
    document.body.append(form);

    const data1 = new FormData(form);
    const wifi1 = data1.get('wifi');
    const bright1 = data1.get('brightness');

    const sw = document.getElementById('f_sw');
    sw.checked = false;
    const sl = document.getElementById('f_sl');
    sl.value = 25;

    const data2 = new FormData(form);
    const wifi2 = data2.get('wifi');
    const bright2 = data2.get('brightness');

    form.reset();
    const dataReset = new FormData(form);
    const wifiReset = dataReset.get('wifi');

    sw.setAttribute('value', '');
    const empty = new FormData(form).get('wifi');
    const range = document.createElement('lg-slider');
    range.setAttribute('min', '0');
    range.setAttribute('max', '10');
    form.append(range);
    const initial = range.value;
    range.value = 9;
    form.reset();
    sl.setAttribute('disabled', '');
    return {
      initial,
      empty,
      reset: range.value,
      disabled: new FormData(form).has('brightness'),
      wifi1,
      bright1,
      wifi2,
      bright2,
      wifiReset,
      brightReset: dataReset.get('brightness'),
    };
  });

  assert.equal(res.wifi1, 'on');
  assert.equal(res.bright1, '80');
  assert.equal(res.wifi2, null);
  assert.equal(res.bright2, '25');
  assert.equal(res.wifiReset, 'on');
  assert.equal(res.brightReset, '80');
  assert.equal(res.initial, 5);
  assert.equal(res.reset, 5);
  assert.equal(res.empty, '');
  assert.equal(res.disabled, false);
  assert.deepEqual(errors, []);
});

test('WebGL reuses static textures and releases pending image handlers', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  const result = await page.evaluate(async () => {
    const { createGlassRenderer } = await import('/lib/glass-webgl.js');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 100;
    document.body.append(canvas);
    const source = document.createElement('canvas');
    const ctx = source.getContext('2d');
    const renderer = createGlassRenderer(canvas, source, { pixelRatio: 1 });
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const sample = () => {
      renderer.render();
      const pixel = new Uint8Array(4);
      gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return pixel[2];
    };
    renderer.setLenses([{ x: 10, y: 10, width: 40, height: 40, radius: 20 }]);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, source.width, source.height);
    const first = sample();
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, source.width, source.height);
    const cached = sample();
    renderer.markSourceDirty();
    const updated = sample();

    const pending = new Image();
    Object.defineProperty(pending, 'complete', { value: false });
    let listeners = 0;
    const add = pending.addEventListener.bind(pending);
    const remove = pending.removeEventListener.bind(pending);
    pending.addEventListener = (...args) => { listeners++; add(...args); };
    pending.removeEventListener = (...args) => { listeners--; remove(...args); };
    renderer.setSource(pending);
    renderer.render();
    renderer.render();
    const loading = listeners;
    renderer.setSource(source);
    const replaced = listeners;
    renderer.setSource(pending);
    renderer.render();
    renderer.destroy();
    return { first, cached, updated, loading, replaced, listeners, error: gl.getError() };
  });
  assert.deepEqual(result, { first: 255, cached: 255, updated: 0, loading: 1, replaced: 0, listeners: 0, error: 0 });
});

async function drag(page, selector, dx, dy = 0, offset = 24) {
  const box = await page.locator(selector).boundingBox();
  const x = box.x + offset;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 8 });
}

test('drag previews preserve the committed segment, cancellation and keyboard selection', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/__fixture.html');
  await page.evaluate(() => {
    const seg = document.querySelector('#seg');
    seg.dataset.changes = '0';
    seg.addEventListener('change', () => seg.dataset.changes++);
    document.querySelector('#sw input').focus();
  });
  const state = () => page.locator('#seg').evaluate(s => [s.value, s.dataset.changes, s.dragging]);
  await drag(page, '#seg', -72, 0, 105);
  assert.deepEqual(await state(), ['week', '0', true]);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.mouse.up();
  assert.deepEqual(await state(), ['week', '0', false]);
  await drag(page, '#seg', -72, 0, 105);
  await page.mouse.up();
  assert.deepEqual(await state(), ['day', '1', false]);
  await page.keyboard.press('ArrowRight');
  assert.deepEqual(await state(), ['week', '2', false]);
  await page.evaluate(() => {
    const nav = document.createElement('lg-navbar');
    nav.innerHTML = '<button aria-current="page">A</button><button>B</button>';
    document.body.append(nav);
  });
  await drag(page, 'lg-navbar', 46);
  await page.mouse.up();
  assert.equal(await page.locator('lg-navbar [aria-current]').textContent(), 'B');
});

test('action buttons reject duplicate runs, retry failures and ignore obsolete completions', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  const result = await page.evaluate(async () => {
    const control = document.createElement('lg-action-button');
    control.textContent = 'Save';
    document.body.append(control);
    const stages = [];
    let runs = 0;
    let done;
    let signal;
    control.addEventListener('action', (e) => {
      runs++;
      signal = e.detail.signal;
      e.detail.waitUntil(new Promise(resolve => { done = resolve; }));
    }, { once: true });
    const pending = control.run();
    control.button.click();
    stages.push(control.state, runs);
    control.reset();
    done();
    await pending;
    stages.push(signal.aborted, control.state);
    control.action = async () => { throw new Error('offline'); };
    control.addEventListener('actionerror', (e) => stages.push(e.detail.error.message));
    await control.run();
    stages.push(control.state);
    control.action = () => 42;
    control.addEventListener('success', (e) => stages.push(e.detail.value));
    await control.run();
    stages.push(control.state);
    control.remove();
    document.body.append(control);
    stages.push(control.state, control.querySelectorAll('button').length);
    control.disabled = true;
    await control.run();
    stages.push(control.state, control.button.disabled);
    return stages;
  });
  assert.deepEqual(result, ['pending', 1, true, 'idle', 'offline', 'error', 42, 'success', 'idle', 1, 'idle', true]);
});

test('slide confirmation requires a full drag and release or an accessible activation', async ({ page, base }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/__fixture.html');
  const slide = page.locator('lg-slide-confirm');
  await page.evaluate(() => {
    const control = document.createElement('lg-slide-confirm');
    control.textContent = 'Publish';
    document.body.replaceChildren(control);
    window.count = 0;
    control.addEventListener('confirm', () => window.count++);
  });
  const state = () => slide.evaluate(s => [s.state, window.count, s.progress.value]);
  await slide.click();
  await drag(page, 'lg-slide-confirm', 112);
  await page.mouse.up();
  assert.deepEqual(await state(), ['idle', 0, 0]);
  await drag(page, 'lg-slide-confirm', 248);
  assert.deepEqual(await state(), ['idle', 0, 1]);
  await page.mouse.up();
  assert.deepEqual(await state(), ['success', 1, 1]);
  await slide.evaluate(el => el.reset());
  await slide.locator('button').press('Space');
  assert.deepEqual(await state(), ['success', 2, 1]);
});

test('top-layer controls restore focus, snap and dismiss on a narrow viewport', async ({ page, base }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/__fixture.html');
  await page.evaluate(() => {
    document.body.innerHTML = '<lg-sheet snap-points=".4 .8"><button slot="trigger">Sheet</button><button data-lg-close>Close</button></lg-sheet>' +
      '<button id="anchor" style="position:fixed;right:0;bottom:0">Popover</button><lg-popover trigger="#anchor"><button data-lg-close>Close</button></lg-popover>';
  });
  const panel = page.locator('lg-popover .lg-overlay');
  await page.locator('#anchor').click();
  const bounds = await panel.boundingBox();
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 375 && bounds.y + bounds.height < 700);
  await page.keyboard.press('Escape');
  assert.ok(await panel.isHidden());
  assert.equal(await page.evaluate(() => document.activeElement.id), 'anchor');
  await page.locator('#anchor').click();
  await page.mouse.click(12, 40);
  assert.ok(await panel.isHidden());
  const sheet = page.locator('lg-sheet');
  await sheet.locator('[slot]').click();
  await drag(page, '.lg-sheet__handle', 0, -235);
  await page.mouse.up();
  assert.equal(await sheet.evaluate(s => s.snapIndex), 1);
  await page.locator('.lg-sheet__handle').press('ArrowDown');
  assert.equal(await sheet.evaluate(s => s.snapIndex), 0);
  await page.keyboard.press('Escape');
  assert.ok(await sheet.evaluate(s => !s.open && document.activeElement === s.trigger));
  await sheet.evaluate(s => { s.open = true; });
  await sheet.locator('[data-lg-close]').click();
  assert.ok(await sheet.evaluate(s => !s.open && !s.panel.open));
});

test('image-backed automatic tones follow a change in luminance', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  await page.evaluate(() => {
    document.body.innerHTML = '<div data-lg-backdrop=".photo" style="position:relative;width:240px;height:120px">' +
      '<img class="photo" style="position:absolute;width:100%;height:100%"><lg-panel tone="auto" style="height:100%">Auto</lg-panel></div>';
    window.paint = (color) => {
      const c = document.createElement('canvas');
      const context = c.getContext('2d');
      context.fillStyle = color;
      context.fillRect(0,0,c.width,c.height);
      document.querySelector('.photo').src = c.toDataURL();
    };
    window.paint('white');
  });
  await page.waitForSelector('lg-panel[data-lg-ink="dark"]');
  await page.evaluate(() => window.paint('black'));
  await page.waitForSelector('lg-panel[data-lg-ink="light"]');
});

test('WebGL frost, blur gradient and merged contours change only the lens region', async ({ page, base }) => {
  await page.goto(base + '/__fixture.html');
  const result = await page.evaluate(async () => {
    const { createGlassRenderer } = await import('/lib/glass-webgl.js');
    const src = document.createElement('canvas');
    src.width = 200;
    src.height = 100;
    const ctx = src.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,200,100);
    ctx.fillStyle = 'black';
    for (let x = 0; x < 200; x += 4) ctx.fillRect(x,0,2,100);
    const out = document.createElement('canvas');
    out.style.cssText = 'width:200px;height:100px';
    document.body.append(out);
    const r = createGlassRenderer(out, src, { pixelRatio: 1 });
    const gl = out.getContext('webgl2') || out.getContext('webgl');
    const read = (x,y) => {
      const p = new Uint8Array(4);
      gl.readPixels(x, 99-y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p);
      return p[0];
    };
    const lens = { x: 10, y: 10, width: 80, height: 80, radius: 28, refraction: 0, specular: 0 };
    r.setLenses([lens, { ...lens, x: 110 }]);
    r.render();
    const sharp = read(48, 50);
    r.updateLens(0, { blur: 2, blurGradient: 'top' });
    r.render();
    const top = read(48,14), bottom = read(48,86), gap = read(100,50);
    r.updateLens(0, { blurGradient: undefined });
    r.setMergeDistance(60);
    r.render();
    const bridge = read(100,50), outside = read(0,0);
    r.destroy();
    return { sharp, top, bottom, gap, bridge, outside, error: gl.getError() };
  });
  assert.deepEqual([result.sharp, result.bottom, result.gap, result.outside, result.error], [0,0,0,0,0]);
  assert.ok(result.top > 30 && result.bridge > 30, JSON.stringify(result));
});

async function mountFields(page, base, content) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/__fixture.html');
  await page.evaluate(html => { document.body.innerHTML = html; }, content);
}

test('clearable input preserves native validation, focus, submission and reset', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-input label="Title" name="title" value="Glass" required></lg-input></form>');
  const host = page.locator('lg-input');
  const input = page.getByRole('textbox', { name: 'Title' });
  await host.evaluate(h => {
    h.events = [];
    for (const name of ['input', 'change', 'clear']) h.addEventListener(name, e => h.events.push(e.type));
  });
  await page.getByRole('button', { name: 'Clear' }).click();
  assert.deepEqual(await host.evaluate(h => [h.value, h.control.validity.valueMissing,
    document.activeElement === h.control, h.events]), ['', true, true, ['input', 'change', 'clear']]);
  await input.fill('Water');
  assert.equal(await host.evaluate(h => new FormData(h.control.form).get('title')), 'Water');
  await host.evaluate(h => h.control.form.reset());
  assert.equal(await input.inputValue(), 'Glass');
  await host.evaluate(h => { h.disabled = true; h.clear(); });
  assert.deepEqual(await host.evaluate(h => [h.value, new FormData(h.control.form).has('title')]), ['Glass', false]);
  await host.evaluate(h => { h.disabled = false; h.setAttribute('readonly', ''); });
  assert.equal(await page.getByRole('button', { name: 'Clear' }).isVisible(), false);
});

test('scoped search filters safely and commits only the chosen enabled result', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-search name="query" label="Find"><option data-scope="A">Sea</option>' +
    '<option data-scope="B" disabled>Seal</option><option data-scope="B">Seat</option></lg-search></form>');
  const field = page.getByRole('combobox', { name: 'Find' });
  await field.fill('se');
  const host = page.locator('lg-search');
  await host.evaluate(h => {
    h.picks = [];
    h.addEventListener('pick', e => h.picks.push(e.detail.value));
  });
  const composing = await field.evaluate(input => ['ArrowDown', 'Enter'].map(key =>
    input.dispatchEvent(new KeyboardEvent('keydown', { key, isComposing: true, bubbles: true, cancelable: true }))));
  assert.deepEqual(composing, [true, true]);
  assert.equal(await field.inputValue(), 'se');
  await page.locator('lg-search select').selectOption('B');
  assert.equal(await page.getByRole('option', { name: 'Sea', exact: true }).count(), 0);
  await field.press('ArrowDown');
  assert.equal(await field.inputValue(), 'se');
  await field.press('Enter');
  assert.deepEqual(await host.evaluate(h => [h.value, h.scope, h.open, h.picks]), ['Seat', 'B', false, ['Seat']]);
  await field.fill('no matches');
  assert.equal(await page.getByRole('status').textContent(), 'No results');
  await field.press('Escape');
  assert.equal(await field.getAttribute('aria-expanded'), 'false');
  await host.evaluate(h => h.control.form.reset());
  assert.deepEqual(await host.evaluate(h => [h.value, h.scope, h.open]), ['', '', false]);
});

test('select previews, cancels, skips disabled options and submits native values', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-select label="Range" name="range"><option value="1">First</option>' +
    '<option disabled>Skip</option><option value="3">Third</option></lg-select></form>');
  const host = page.locator('lg-select');
  const trigger = page.getByRole('combobox', { name: 'Range' });
  await host.evaluate(h => { h.count = 0; h.addEventListener('change', () => h.count++); });
  await trigger.click();
  await trigger.press('ArrowDown');
  assert.equal(await page.locator('[data-active]').textContent(), 'Third');
  assert.equal(await page.locator('lg-select .lg-choices__copy').isVisible(), true);
  await trigger.press('Escape');
  assert.deepEqual(await host.evaluate(h => [h.value, h.count, h.open]), ['1', 0, false]);
  await trigger.press('ArrowDown');
  await trigger.press('Enter');
  assert.deepEqual(await host.evaluate(h => [new FormData(h.control.form).get('range'), h.count, h.open]), ['3', 1, false]);
  await host.evaluate(h => h.control.form.reset());
  assert.equal(await trigger.textContent(), 'First');
  await host.evaluate(h => { h.show(); h.disabled = true; });
  assert.equal(await trigger.isDisabled(), true);
  assert.equal(await page.locator('[role=listbox]').isVisible(), false);
});

test('long select lists flip above the trigger and scroll without a full list filter', async ({ page, base }) => {
  await page.setViewportSize({ width: 340, height: 600 });
  const options = Array.from({ length: 100 }, (_, i) => '<option>' + i + '</option>').join('');
  await mountFields(page, base, '<lg-select style="position:fixed;bottom:8px" label="Number">' + options + '</lg-select>');
  const trigger = page.getByRole('combobox');
  await trigger.click();
  await trigger.press('End');
  const box = await page.locator('[data-active]').boundingBox();
  assert.ok(box.y > 0 && box.y + box.height < (await trigger.boundingBox()).y);
  assert.equal(await page.locator('.lg-choices__copy').count(), 0);
  await trigger.press('Enter');
  assert.equal(await page.locator('lg-select').evaluate(h => h.value), '99');
});

test('dialog keeps nested list dismissal local, returns form results and restores focus', async ({ page, base }) => {
  await page.setViewportSize({ width: 340, height: 580 });
  await mountFields(page, base, '<lg-dialog><button slot="trigger">Edit</button><form method="dialog">' +
    '<lg-select label="Color"><option>Blue</option><option>Black</option></lg-select>' +
    '<button value="saved">Save</button></form></lg-dialog>');
  const trigger = page.getByRole('button', { name: 'Edit' });
  await trigger.click();
  const modal = page.locator('lg-dialog');
  await page.getByRole('combobox').click();
  await page.keyboard.press('Escape');
  assert.deepEqual(await modal.evaluate(d => [d.open, d.querySelector('lg-select').open]), [true, false]);
  await page.getByRole('button', { name: 'Save' }).click();
  await page.waitForFunction(() => !document.querySelector('lg-dialog').open);
  assert.equal(await modal.evaluate(d => d.returnValue), 'saved');
  assert.ok(await trigger.evaluate(t => t === document.activeElement));
  await trigger.click();
  await page.keyboard.press('Escape');
  assert.deepEqual(await modal.evaluate(d => [d.open, d.returnValue]), [false, '']);
  await trigger.click();
  await page.mouse.click(5, 5);
  assert.equal(await modal.evaluate(d => d.open), false);
});

test('tab bar supports preview, cancelled drag, commit and keyboard navigation', async ({ page, base }) => {
  await mountFields(page, base, '<lg-tabbar value="a" fixed><button value="a">Home</button>' +
    '<button disabled value="b">B</button><button value="c">Sea</button></lg-tabbar>');
  const bar = page.locator('lg-tabbar');
  await bar.evaluate(h => { h.count = 0; h.addEventListener('change', () => h.count++); });
  const state = () => bar.evaluate(h => [h.value, h.count, h.querySelector('[aria-current]').value]);
  await drag(page, 'lg-tabbar', 330);
  assert.deepEqual(await state(), ['a', 0, 'a']);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual(await state(), ['a', 0, 'a']);
  await drag(page, 'lg-tabbar', 330);
  await page.mouse.up();
  assert.deepEqual(await state(), ['c', 1, 'c']);
  await page.getByRole('button', { name: 'Sea' }).focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  assert.deepEqual(await state(), ['a', 2, 'a']);
});


test('calendar wheels honor locale order, leap years, range limits and native form reset', async ({ page, base }) => {
  await mountFields(page, base, '<form lang="zh-CN"><lg-datepicker label="Date" value="2024-02-29" name="date" ' +
    'min="2024-01-15" max="2025-03-08"></lg-datepicker></form>');
  const picker = page.locator('lg-datepicker');
  assert.deepEqual(await picker.getByRole('spinbutton').evaluateAll(nodes => nodes.map(n => n.dataset.part)),
    ['year', 'month', 'day']);
  const day = picker.locator('[data-part=day]');
  const field = () => picker.evaluate(d => new FormData(d.control.form).get('date'));
  assert.equal(await field(), '2024-02-29');
  await picker.locator('[data-part=year]').press('ArrowUp');
  assert.equal(await field(), '2025-02-28');
  assert.equal(await day.getAttribute('aria-valuemax'), '28');
  await picker.locator('[data-part=month]').press('End');
  assert.equal(await field(), '2025-03-08');
  await day.press('ArrowUp');
  assert.equal(await field(), '2025-03-08');
  await picker.evaluate(d => d.value = '2023-09-01');
  assert.equal(await field(), '2024-01-15');
  assert.equal(await day.getAttribute('aria-valuemin'), '15');
  await picker.evaluate(d => d.control.form.reset());
  assert.equal(await field(), '2024-02-29');
  assert.equal(await day.getAttribute('aria-valuenow'), '29');
  await picker.evaluate(d => { d.disabled = true; });
  assert.equal(await field(), null);
  assert.equal(await day.getAttribute('tabindex'), '-1');
});

test('date picker commits a drag once, restores a cancelled gesture and bounds the number of rows', async ({ page, base }) => {
  await mountFields(page, base, '<lg-datepicker lang="en-US" value="2026-06-15"></lg-datepicker>');
  const picker = page.locator('lg-datepicker');
  const year = 'lg-datepicker [data-part=year]';
  await picker.evaluate(d => { d.changes = 0; d.addEventListener('change', () => d.changes++); });
  const state = () => picker.evaluate(d => [d.value, d.changes]);
  await drag(page, year, 0, -76);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual(await state(), ['2026-06-15', 0]);
  await drag(page, year, 0, -76);
  assert.deepEqual(await state(), ['2026-06-15', 0]);
  await page.mouse.up();
  assert.deepEqual(await state(), ['2028-06-15', 1]);
  await page.locator(year).dispatchEvent('wheel', { deltaY: 100 });
  assert.deepEqual(await state(), ['2029-06-15', 2]);
  await page.locator(year).press('End');
  assert.deepEqual(await state(), ['9999-06-15', 3]);
  assert.equal(await page.locator(year + ' .lg-date__strip > span').count(), 7);
  assert.equal(await picker.locator('[role=spinbutton]').first().getAttribute('data-part'), 'month');
});

test('carousel preserves links, cancels swipes and limits focus to the current slide', async ({ page, base }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await mountFields(page, base, '<lg-carousel><a href="#one">One</a><a href="#two">Two</a><div>Three</div></lg-carousel>');
  const bar = page.locator('lg-carousel');
  await bar.evaluate(c => { c.changes = 0; c.addEventListener('change', () => c.changes++); });
  const state = () => bar.evaluate(c => [c.index, c.changes, c.querySelectorAll('[inert]').length]);
  const view = '.lg-carousel__view';
  await drag(page, view, -155, 0, 245);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual(await state(), [0, 0, 2]);
  await drag(page, view, -155, 0, 245);
  await page.mouse.up();
  assert.deepEqual(await state(), [1, 1, 2]);
  assert.equal(new URL(page.url()).hash, '');
  await page.getByRole('link', { name: 'Two' }).click({ position: { x: 20, y: 30 } });
  assert.equal(new URL(page.url()).hash, '#two');
  const next = bar.getByRole('button', { name: 'Next' });
  await next.click();
  assert.equal(await next.getAttribute('aria-disabled'), 'true');
  await next.press('ArrowLeft');
  assert.deepEqual(await state(), [1, 3, 2]);
  await bar.evaluate(c => { c.goTo(-1); c.previous(); });
  assert.deepEqual(await state(), [0, 4, 2]);
  assert.ok(await page.locator(view).evaluate(v => v.style.filter.includes('url(')));
});

test('accordion supports exclusive and multiple sections, keyboard navigation and focus return', async ({ page, base }) => {
  await mountFields(page, base, '<lg-accordion><details open><summary>One</summary><input></details>' +
    '<details><summary>Two</summary><button>Action</button></details></lg-accordion>');
  const accordion = page.locator('lg-accordion');
  const sections = accordion.locator('summary');
  const state = () => accordion.evaluate(a => a.openIndices);
  assert.deepEqual(await state(), [0]);
  await sections.first().press('ArrowDown');
  assert.ok(await sections.last().evaluate(s => s === document.activeElement));
  await page.keyboard.press('Enter');
  assert.deepEqual(await state(), [1]);
  assert.equal(await accordion.locator('input').isVisible(), false);
  await accordion.evaluate(a => { a.multiple = true; a.open(0); });
  assert.deepEqual(await state(), [0, 1]);
  await accordion.locator('button').focus();
  await accordion.evaluate(a => a.close(1));
  assert.ok(await sections.last().evaluate(s => s === document.activeElement));
  await accordion.evaluate(a => { a.toggle(1); a.multiple = false; });
  assert.deepEqual(await state(), [0]);
  assert.equal(await accordion.locator('details[open]').count(), 1);
});

test('rapid accordion reversals and reattachment settle on the last requested state', async ({ page, base }) => {
  await mountFields(page, base, '<lg-accordion><details><summary>Open</summary><p>Content</p></details></lg-accordion>');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const accordion = page.locator('lg-accordion');
  await accordion.evaluate(a => { a.open(0); a.close(0); a.open(0); });
  await page.waitForFunction(() => {
    const a = document.querySelector('lg-accordion');
    return a.querySelector('details').open && a.querySelector('.lg-fold__reveal').style.height === '' &&
      a.querySelector('.lg-fold__panel').offsetHeight > 0;
  });
  await accordion.evaluate(a => { a.close(0); a.remove(); document.body.append(a); });
  assert.deepEqual(await accordion.evaluate(a => a.openIndices), []);
  await accordion.locator('summary').click();
  assert.deepEqual(await accordion.evaluate(a => a.openIndices), [0]);
});


test('stepper respects decimal limits, repeated holds, form reset and cancellation', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-stepper name="qty" label="Quantity" min="0" max="2" step="0.25" value="0.5"></lg-stepper></form>');
  const host = page.locator('lg-stepper');
  const more = host.locator('button').last();
  await more.click();
  assert.equal(await host.evaluate(h => new FormData(h.closest('form')).get('qty')), '0.75');
  await more.hover();
  await page.mouse.down();
  await page.waitForFunction(() => document.querySelector('lg-stepper').value >= 1.25);
  await page.mouse.move(500, 300);
  const value = await host.evaluate(h => h.value);
  await page.waitForTimeout(180);
  await page.mouse.up();
  assert.equal(await host.evaluate(h => h.value), value);
  await host.evaluate(h => h.value = 2);
  assert.ok(await more.isDisabled());
  await host.evaluate(h => h.closest('form').reset());
  assert.equal(await host.evaluate(h => h.value), .5);
  assert.ok(await more.isEnabled());
  await host.evaluate(h => h.disabled = true);
  assert.equal(await host.evaluate(h => new FormData(h.closest('form')).has('qty')), false);
});

test('progress retains native semantics and a static indeterminate state under reduced motion', async ({ page, base }) => {
  await mountFields(page, base, '<lg-progress max="100" label="Loading"></lg-progress>');
  const bar = page.locator('lg-progress');
  assert.equal(await bar.evaluate(b => b.control.position), -1);
  assert.equal(await bar.evaluate(b => b.getAnimations({ subtree: true }).length), 0);
  assert.deepEqual(await bar.evaluate(b => {
    b.value = 50;
    const half = b.control.position;
    const width = b.fill.getBoundingClientRect().width / b.track.clientWidth;
    b.value = 150;
    const max = b.value;
    b.value = null;
    return [half, width, max, b.control.position];
  }), [.5, .5, 100, -1]);
});

test('scroll edges disappear at their bounds and expose focused rows', async ({ page, base }) => {
  await mountFields(page, base, '<lg-scroll-area label="Rows" style="height:120px">' +
    Array.from({ length: 10 }, (_, i) => '<button style="display:block;height:36px">' + i + '</button>').join('') + '</lg-scroll-area>');
  const area = page.locator('lg-scroll-area');
  assert.deepEqual(await area.evaluate(a => {
    const edges = () => ['--lg-top','--lg-bottom'].map(k => parseFloat(a.style.getPropertyValue(k)) > 0);
    const initial = edges();
    a.scrollTop = 110;
    a.refresh();
    const middle = edges();
    a.children[4].focus();
    const visible = a.children[4].getBoundingClientRect().bottom <= a.getBoundingClientRect().bottom - 27;
    a.scrollTop = a.scrollHeight;
    a.refresh();
    return [initial, middle, visible, edges()];
  }), [[false,true], [true,true], true, [true,false]]);
});

test('context menu fits the viewport, skips disabled items and returns keyboard focus', async ({ page, base }) => {
  await page.setViewportSize({ width: 320, height: 460 });
  await mountFields(page, base, '<lg-context-menu><button slot="trigger" style="position:fixed;bottom:0;right:0">File</button>' +
    '<button disabled>One</button><button value="2">Two</button><button value="3">Three</button></lg-context-menu>');
  const menu = page.locator('lg-context-menu');
  const trigger = menu.locator('[slot=trigger]');
  await menu.evaluate(m => m.addEventListener('select', e => m.dataset.value = e.detail.value));
  await trigger.click({ button: 'right' });
  const rect = await menu.locator('[role=menu]').boundingBox();
  assert.ok(rect.x >= 0 && rect.x + rect.width <= 320 && rect.y + rect.height <= 460);
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Two');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  assert.equal(await menu.getAttribute('data-value'), '3');
  await trigger.press('Shift+F10');
  assert.equal(await menu.evaluate(m => m.open), true);
  await page.keyboard.press('Escape');
  assert.ok(await trigger.evaluate(t => t === document.activeElement));
  await trigger.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true, button: 0 });
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
  await page.waitForTimeout(550);
  assert.equal(await menu.evaluate(m => m.open), false);
  await trigger.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true, button: 0 });
  await menu.locator('[role=menu]').waitFor({ state: 'visible' });
});

test('dynamic choices preserve selection and abort stale searches', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-search></lg-search><lg-select multiple searchable name="days"><option value="a" selected>A</option></lg-select></form>');
  const select = page.locator('lg-select');
  await select.evaluate(s => {
    s.setOptions([{ label: 'Alpha', value: 'a' }]);
    s.append(new Option('Beta', 'b'));
    s.show();
  });
  await select.locator('input').fill('be');
  await select.locator('[role=option]').click();
  assert.deepEqual(await select.evaluate(s => new FormData(s.closest('form')).getAll('days')), ['a','b']);
  await page.keyboard.press('Escape');
  assert.equal(await select.locator('input').inputValue(), '');
  const search = page.locator('lg-search');
  assert.deepEqual(await search.evaluate(async s => {
    s.append(new Option('Late'));
    s.show();
    const late = s.list.panel.textContent;
    let pending, old;
    s.provider = (query, { signal }) => query === 'a' ? new Promise(resolve => {
      pending = resolve;
      old = signal;
    }) : ['fresh'];
    s.control.value = 'a';
    s.show();
    await Promise.resolve();
    s.control.value = 'ab';
    s.show();
    pending(['stale']);
    await new Promise(requestAnimationFrame);
    return [late, old.aborted, s.list.panel.textContent];
  }), ['Late', true, 'fresh']);
});

test('range handles clamp independently and date wheels accept numeric entry', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-slider range show-value name="price" value="10" end="75" step="5" start-label="From" end-label="To"></lg-slider>' +
    '<lg-datepicker mode="month" value="2025-06" name="month" time="12:30" time-name="clock"></lg-datepicker></form>');
  const start = page.getByRole('slider', { name: 'From' });
  const end = page.getByRole('slider', { name: 'To' });
  const slider = page.locator('lg-slider');
  assert.deepEqual(await slider.evaluate(s => {
    s.values = [0, 5];
    const pair = s.values;
    s.values = [10, 75];
    return pair;
  }), [0, 5]);
  await start.press('End');
  assert.equal(await start.inputValue(), '75');
  await start.press('ArrowLeft');
  await end.press('Home');
  assert.equal(await end.inputValue(), '70');
  await end.press('ArrowRight');
  await page.locator('[data-part=minute]').pressSequentially('45');
  await page.locator('[data-part=month]').pressSequentially('11');
  const data = () => page.evaluate(() => [...new FormData(document.querySelector('form')).values()]);
  assert.deepEqual(await data(), ['70', '75', '12:45', '2025-11']);
  await page.evaluate(() => document.querySelector('form').reset());
  assert.deepEqual(await data(), ['10', '75', '12:30', '2025-06']);
});

test('toast backlog waits for a slot, expands and supports Undo and Escape', async ({ page, base }) => {
  await mountFields(page, base, '');
  await page.evaluate(() => {
    window.undo = 0;
    window.notes = Array.from({ length: 6 }, (_, i) => window.lg.toast('Note ' + i, {
      duration: 0, action: { label: 'Undo', onClick: () => window.undo++ },
    }));
  });
  const notes = page.locator('lg-toast:visible');
  assert.equal(await notes.count(), 3);
  await page.getByText('+3', { exact: true }).click();
  assert.equal(await notes.count(), 6);
  await page.getByRole('button', { name: 'Undo' }).first().click();
  assert.equal(await page.evaluate(() => window.undo), 1);
  await notes.first().press('Escape');
  assert.equal(await notes.count(), 4);
  await page.locator('.lg-toast-region > button').click();
  assert.equal(await notes.count(), 3);
  await page.evaluate(() => window.notes.forEach(n => n.close()));
  assert.equal(await notes.count(), 0);
});

test('horizontal wheel gestures wrap a looping carousel and vertical scroll compacts the tab bar', async ({ page, base }) => {
  await mountFields(page, base, '<lg-carousel loop><div>1</div><div>2</div></lg-carousel>' +
    '<lg-scroll-area id="rows" style="height:100px"><div style="height:600px"></div></lg-scroll-area>' +
    '<lg-tabbar collapse-on-scroll="#rows"><button>A</button><button>B</button></lg-tabbar>');
  const el = page.locator('lg-carousel');
  await el.locator('.lg-carousel__view').dispatchEvent('wheel', { deltaX: -50, deltaY: 1 });
  assert.equal(await el.evaluate(c => c.index), 1);
  await el.locator('.lg-carousel__view').dispatchEvent('wheel', { deltaX: 2, deltaY: 60 });
  assert.equal(await el.evaluate(c => c.index), 1);
  await page.locator('#rows').evaluate(a => a.scrollTop = 48);
  await page.waitForSelector('lg-tabbar[data-compact]');
  await page.locator('#rows').evaluate(a => a.scrollTop = 25);
  await page.waitForSelector('lg-tabbar[data-compact]', { state: 'detached' });
});


test('WebGL shares optics, idles, restores alpha and smooths fine stripes after context loss', async ({ page, base }) => {
  await mountFields(page, base, '<canvas width="128" height="64"></canvas>');
  const result = await page.evaluate(async () => {
    const { createGlassRenderer } = await import('/lib/glass-webgl.js');
    const canvas = document.querySelector('canvas');
    const src = canvas.cloneNode();
    const ctx = src.getContext('2d');
    const r = createGlassRenderer(canvas, src, { pixelRatio: 1, quality: 'low' });
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    let draws = 0, maps = 0;
    const upload = gl.texImage2D.bind(gl), draw = gl.drawArrays.bind(gl);
    gl.texImage2D = (...args) => {
      if (args.length === 6 && args[5] !== src) maps++;
      return upload(...args);
    };
    gl.drawArrays = (...args) => { draws++; return draw(...args); };
    const lens = { x: 0, y: 0, width: 64, height: 64, radius: 10, blur: 12, refraction: 0 };
    r.setLenses([lens, { ...lens, x: 64 }]);
    const pixels = new Uint8Array(32 * 4);
    const sample = () => {
      r.render();
      gl.readPixels(16, 32, 32, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return pixels[3];
    };
    const empty = sample();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.fillRect(0, 0, 128, 64);
    r.markSourceDirty();
    const half = sample();
    r.updateLens(0, { opaque: true });
    const opaque = sample();
    r.updateLens(0, { opaque: false });
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = 'black';
    for (let x = 0; x < 128; x += 4) ctx.fillRect(x, 0, 2, 64);
    r.markSourceDirty();
    r.updateLens(0, { specular: .3 });
    sample();
    const stripe = pixels.filter((_, i) => i % 4 === 0);
    const shared = maps;
    const frames = async () => { for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame); };
    r.start();
    await frames();
    const count = draws;
    await frames();
    const idle = draws - count;
    r.updateLens(1, { x: 60 });
    await frames();
    const wake = draws > count;
    const cycles = gl.getExtension('WEBGL_lose_context') ? 2 : 0;
    const restoredFrames = [];
    canvas.style.backgroundSize = 'cover';
    for (let i = 0; i < cycles; i++) {
      const ext = gl.getExtension('WEBGL_lose_context');
      const event = name => new Promise(resolve => canvas.addEventListener(name, resolve, { once: true }));
      const lost = event('webglcontextlost');
      ext.loseContext();
      await lost;
      const restored = event('webglcontextrestored');
      if (i === 0) {
        const deadline = performance.now() + 1500;
        while (!canvas.style.backgroundImage && performance.now() < deadline) await new Promise(requestAnimationFrame);
        if (!canvas.style.backgroundImage.includes('blob:')) throw new Error('Missing source preview');
      } else await new Promise(resolve => setTimeout(resolve, 100));
      ext.restoreContext();
      await restored;
      restoredFrames.push(sample() === 255 && !canvas.style.backgroundImage && canvas.style.backgroundSize === 'cover');
    }
    const after = sample(), error = gl.getError();
    const matches = stripe.every((v, i) => pixels[i * 4] === v);
    r.destroy();
    return { empty, half, opaque, restored: restoredFrames.every(Boolean), shared, idle, wake, after, matches, error, range: Math.max(...stripe) - Math.min(...stripe) };
  });
  assert.ok(result.range < 12, JSON.stringify(result));
  assert.deepEqual({ ...result, range: 0 }, { empty: 0, half: 128, opaque: 255, restored: true, shared: 1, idle: 0, wake: true, after: 255, matches: true, error: 0, range: 0 });
});

test('responsive image and CSS backdrop styles update without remounting controls', async ({ page, base }) => {
  await mountFields(page, base, '<style>#photo{object-position:left}#art{background-size:50% auto}' +
    '@media(max-width:500px){#photo{object-position:right}#art{background-size:75% auto}}</style>' +
    '<img id="photo" src="/images/city-1200.jpg" width="80" height="80"><div id="art"></div>' +
    '<lg-button backdrop="#photo">A</lg-button><lg-button backdrop="#art">B</lg-button>');
  const positions = () => page.evaluate(() => [...document.querySelectorAll('lg-button .lg-surface__copy')].map(
    n => n.style.objectPosition || n.style.backgroundSize));
  await page.waitForFunction(() => document.querySelectorAll('lg-button .lg-surface__copy').length === 2);
  assert.deepEqual(await positions(), ['0% 50%', '50% auto']);
  await page.setViewportSize({ width: 380, height: 720 });
  await page.waitForFunction(() => document.querySelector('lg-button .lg-surface__copy').style.objectPosition === '100% 50%');
  assert.deepEqual(await positions(), ['100% 50%', '75% auto']);
});


test('reopening a returning popover preserves the glass and drops it after the last close', async ({ page, base }) => {
  await mountFields(page, base, '<lg-popover><button slot="trigger">Show</button><p>Info</p></lg-popover>');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const pop = page.locator('lg-popover');
  const status = await pop.evaluate(async p => {
    p.show();
    const animation = p.animation;
    await animation.finished;
    p.close();
    await new Promise(requestAnimationFrame);
    p.show();
    const resumed = p.animation === animation;
    await p.animation.finished;
    const visible = !p.panel.hidden && !!p.surface.mode && !p.panel.inert;
    p.close();
    await p.animation.finished;
    await new Promise(requestAnimationFrame);
    return [resumed, visible, p.panel.hidden, p.surface.mode, p.open];
  });
  assert.deepEqual(status, [true, true, true, null, false]);
});

test('toast focus pauses its timer and horizontal swipes dismiss without firing an action', async ({ page, base }) => {
  await mountFields(page, base, '');
  await page.evaluate(() => {
    window.lg.toast('Pause', { duration: 180 }).element.focus();
  });
  await page.waitForTimeout(260);
  const note = page.locator('lg-toast');
  assert.equal(await note.count(), 1);
  await note.evaluate(t => t.blur());
  await note.waitFor({ state: 'detached' });
  await page.evaluate(() => {
    window.actions = 0;
    window.lg.toast('Undo last edit', { duration: 0, progress: .5, action: { label: 'Undo', onClick: () => window.actions++ } });
  });
  assert.equal(await note.locator('lg-progress').evaluate(b => b.control.position), .5);
  await drag(page, 'lg-toast', 125);
  await page.mouse.up();
  assert.equal(await note.count(), 0);
  assert.equal(await page.evaluate(() => window.actions), 0);
});


test('checkbox handles mixed state, select all, disabled rows, reset and native validation', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-checkbox select-all="files">All</lg-checkbox>' +
    '<lg-checkbox name="files" value="one" checked>One</lg-checkbox>' +
    '<lg-checkbox name="files" value="two" required>Two</lg-checkbox>' +
    '<lg-checkbox name="files" value="three" disabled>Three</lg-checkbox></form>');
  const all = page.getByRole('checkbox', { name: 'All' });
  const state = () => page.evaluate(() => {
    const form = document.querySelector('form');
    const master = form.querySelector('lg-checkbox');
    return [master.checked, master.indeterminate, new FormData(form).getAll('files'), form.checkValidity()];
  });
  assert.deepEqual(await state(), [false,true,['one'],false]);
  await all.press('Space');
  assert.deepEqual(await state(), [true,false,['one','two'],true]);
  await page.getByText('All', { exact: true }).click();
  assert.deepEqual(await state(), [false,false,[],false]);
  await page.locator('lg-checkbox[value=two]').evaluate(c => c.checked = true);
  assert.deepEqual(await state(), [false,true,['two'],true]);
  await page.locator('form').evaluate(f => f.reset());
  assert.deepEqual(await state(), [false,true,['one'],false]);
  await page.locator('lg-checkbox[value=two]').evaluate(c => c.remove());
  assert.deepEqual(await state(), [true,false,['one'],true]);
  await page.locator('lg-checkbox[value=one]').evaluate(c => c.indeterminate = true);
  assert.equal(await page.getByRole('checkbox', { name: 'One' }).evaluate(i => i.indeterminate), true);
});

test('radio group skips disabled options and aligns the lens with wrapped rows', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-radio-group style="width:180px" label="Delivery" required name="choice" value="a">' +
    '<option value="a">First</option><option value="b" disabled>Disabled</option>' +
    '<option value="c">A longer description that wraps across multiple lines</option></lg-radio-group></form>');
  const group = page.getByRole('radiogroup', { name: 'Delivery' });
  await group.evaluate(g => { g.changes = 0; g.addEventListener('change', () => g.changes++); g.focus(); });
  await page.keyboard.press('ArrowDown');
  assert.deepEqual(await group.evaluate(g => {
    const row = g.inputs[2].parentNode.getBoundingClientRect();
    const lens = g.band.getBoundingClientRect();
    return [g.value, new FormData(g.closest('form')).get('choice'), g.changes, Math.abs(lens.top - row.top) < 1,
      Math.abs(lens.height - row.height) < 1, row.height > 44];
  }), ['c','c',1,true,true,true]);
  await group.evaluate(g => { g.value = null; });
  assert.equal(await group.evaluate(g => g.closest('form').checkValidity()), false);
  await group.evaluate(g => g.closest('form').reset());
  assert.equal(await group.evaluate(g => g.value), 'a');
  await group.evaluate(g => g.disabled = true);
  assert.equal(await group.evaluate(g => new FormData(g.closest('form')).has('choice')), false);
});

test('range slider merges visual lenses without merging native controls or form values', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-range-slider name="price" min="0" max="100" value="25" end="75" step="5" start-label="From" end-label="To" show-value></lg-range-slider></form>');
  const range = page.locator('lg-range-slider');
  const start = page.getByRole('slider', { name: 'From' });
  const end = page.getByRole('slider', { name: 'To' });
  assert.equal(await range.evaluate(r => r.hasAttribute('data-joined')), false);
  await start.press('End');
  assert.deepEqual(await range.evaluate(r => [r.values, r.hasAttribute('data-joined'), r.highCorner.style.opacity]), [[75,75],true,'0']);
  await end.press('ArrowRight');
  await start.press('ArrowLeft');
  assert.deepEqual(await range.evaluate(r => new FormData(r.closest('form')).getAll('price')), ['70','80']);
  await range.evaluate(r => r.closest('form').reset());
  assert.deepEqual(await range.evaluate(r => r.values), [25,75]);
  const rect = await range.boundingBox();
  await drag(page, 'lg-range-slider', 32, 0, 18 + (rect.width-36)*.25);
  await page.mouse.up();
  const [a,b] = await range.evaluate(r => r.values);
  assert.ok(a > 25 && a < b && b === 75);
});

test('time picker clamps each wheel, accepts numeric entry and restores form values', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-timepicker lang="zh-CN" name="meeting" min="08:30" max="18:15" value="12:20" label="Time"></lg-timepicker></form>');
  const time = page.locator('lg-timepicker');
  const hour = time.locator('[data-part=hour]'), minute = time.locator('[data-part=minute]');
  assert.equal(await time.locator('[role=spinbutton]').count(), 2);
  await hour.press('Home');
  assert.equal(await time.evaluate(t => t.value), '08:30');
  await hour.press('End');
  assert.equal(await minute.getAttribute('aria-valuemax'), '15');
  assert.equal(await time.evaluate(t => t.value), '18:15');
  await hour.pressSequentially('09');
  await minute.pressSequentially('45');
  assert.equal(await time.evaluate(t => new FormData(t.closest('form')).get('meeting')), '09:45');
  await drag(page, 'lg-timepicker [data-part=minute]', 0, -52);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.equal(await time.evaluate(t => t.value), '09:45');
  await time.evaluate(t => t.closest('form').reset());
  assert.equal(await time.evaluate(t => t.value), '12:20');
  await time.evaluate(t => { t.disabled = true; });
  assert.equal(await time.evaluate(t => new FormData(t.closest('form')).has('meeting')), false);
});

test('tooltip tracks the pointer, describes keyboard focus and cleans up on removal', async ({ page, base }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await mountFields(page, base, '<button id="target" aria-describedby="description" style="width:295px">Target</button>' +
    '<lg-tooltip trigger="#target" delay="0">More details</lg-tooltip>');
  const anchor = page.locator('#target');
  const tip = page.getByRole('tooltip');
  await anchor.hover({ position: { x: 14, y: 8 } });
  await tip.waitFor();
  const first = await tip.boundingBox();
  await anchor.hover({ position: { x: 283, y: 8 } });
  await page.waitForFunction(() => document.querySelector('[role=tooltip]').getBoundingClientRect().left > 100);
  const next = await tip.boundingBox();
  assert.ok(first.x >= 0 && next.x + next.width <= 320 && next.y >= 0);
  await page.keyboard.press('Escape');
  assert.equal(await tip.count(), 0);
  await page.mouse.move(1, 350);
  await page.keyboard.press('Tab');
  await tip.waitFor();
  assert.equal(await anchor.evaluate(a => a === document.activeElement), true);
  assert.match(await anchor.getAttribute('aria-describedby'), /^description lg-tip-/);
  await page.locator('lg-tooltip').evaluate(t => t.remove());
  assert.equal(await anchor.getAttribute('aria-describedby'), 'description');
});

test('tooltip cancels a moving touch, opens on hold and hides on release', async ({ page, base }) => {
  await mountFields(page, base, '<lg-tooltip><button slot="trigger">Details</button>Hint</lg-tooltip>');
  const anchor = page.locator('button');
  const down = { pointerType: 'touch', isPrimary: true, button: 0, clientX: 35, clientY: 22 };
  await anchor.dispatchEvent('pointerdown', down);
  await anchor.dispatchEvent('pointermove', { ...down, clientY: 60 });
  await page.waitForTimeout(550);
  const tip = page.getByRole('tooltip');
  assert.equal(await tip.count(), 0);
  await anchor.dispatchEvent('pointerup', down);
  await anchor.dispatchEvent('pointerdown', down);
  await tip.waitFor();
  await anchor.dispatchEvent('pointerup', down);
  assert.equal(await tip.count(), 0);
});

test('spinner respects reduced motion, label changes, custom sizing and remount', async ({ page, base }) => {
  await mountFields(page, base, '<lg-spinner label="Saving" size="56"></lg-spinner>');
  const spinner = page.getByRole('status');
  assert.equal(await spinner.textContent(), 'Saving');
  assert.equal((await spinner.boundingBox()).width, 56);
  assert.equal(await spinner.evaluate(s => s.getAnimations({ subtree: true }).length), 0);
  await spinner.evaluate(s => { s.setAttribute('label', 'Loading'); s.remove(); document.body.append(s); });
  assert.equal(await spinner.textContent(), 'Loading');
  assert.equal(await spinner.locator('.lg-surface').count(), 1);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  assert.equal(await spinner.evaluate(s => s.getAnimations({ subtree: true }).length), 1);
});


test('counter rolls through a carry, cancels stale glyphs and honors reduced motion', async ({ page, base }) => {
  await mountFields(page, base, '<lg-counter value="999" label="Total" lang="en-US"></lg-counter>');
  const counter = page.locator('lg-counter');
  assert.equal(await counter.evaluate(c => c.increment()), 1000);
  assert.equal(await counter.getByRole('status').textContent(), 'Total 1,000');
  assert.equal(await counter.locator('.lg-roll').textContent(), '1,000');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  assert.ok(await counter.evaluate(c => {
    c.increment(-1);
    c.value = -12;
    return c.querySelectorAll('.lg-roll__old').length;
  }));
  await counter.locator('.lg-roll__old').first().waitFor({ state: 'detached' });
  assert.equal(await counter.locator('.lg-roll').textContent(), '-12');
  await counter.evaluate(c => { c.setAttribute('digits', 2); c.value = 1.25; c.remove(); document.body.append(c); });
  assert.equal(await counter.locator('.lg-roll').textContent(), '1.25');
  assert.equal(await counter.locator('.lg-surface').count(), 1);
});

test('badge caps only the visible count and supports dots, labels and hide-zero', async ({ page, base }) => {
  await mountFields(page, base, '<lg-badge value="103" max="99" label="Unread" hide-zero></lg-badge><lg-badge>New</lg-badge>');
  const badge = page.locator('lg-badge').first();
  assert.equal(await badge.locator('.lg-roll').textContent(), '99+');
  assert.equal(await badge.getByRole('status').textContent(), 'Unread 103');
  assert.equal(await page.locator('lg-badge').last().getByRole('status').textContent(), 'New');
  await badge.evaluate(b => { b.value = 0; });
  assert.equal(await badge.isVisible(), false);
  await badge.evaluate(b => { b.value = 1; b.dot = true; });
  assert.equal(await badge.getByRole('status').textContent(), 'Unread');
  assert.equal(await badge.locator('.lg-roll').textContent(), '');
  assert.equal((await badge.boundingBox()).width, 10);
});

test('toolbar roves past disabled buttons, expands extra actions and restores focus', async ({ page, base }) => {
  await mountFields(page, base, '<form><lg-toolbar label="Tools"><button>Start</button><button disabled>Skip</button>' +
    '<button data-extra value="save">Save</button></lg-toolbar></form>');
  const tools = page.getByRole('toolbar');
  const more = tools.getByRole('button', { name: 'More actions' });
  await tools.evaluate(t => t.addEventListener('select', e => { t.selected = e.detail.value; }));
  assert.equal(await tools.locator('[data-extra]').isVisible(), false);
  await tools.getByText('Start').press('ArrowRight');
  assert.ok(await more.evaluate(b => b.matches(':focus')));
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  assert.equal(await tools.evaluate(t => t.selected), 'save');
  await page.keyboard.press('Escape');
  assert.equal(await more.getAttribute('aria-expanded'), 'false');
  assert.ok(await more.evaluate(b => b.matches(':focus')));
  await tools.evaluate(t => t.querySelector('[data-extra]').remove());
  await more.waitFor({ state: 'hidden' });
  assert.equal(await tools.locator('button[tabindex="0"]:visible').count(), 1);
});

test('sidebar retains accessible names when collapsed and follows navigation and scroll', async ({ page, base }) => {
  await mountFields(page, base, '<lg-sidebar label="Workspace" style="--lg-sidebar-height:160px">' +
    '<button aria-current="page">Home</button><button disabled>Skip</button><button value="docs">Docs</button></lg-sidebar>');
  const side = page.getByRole('navigation', { name: 'Workspace' });
  assert.equal(await side.evaluate(s => s.value), 'Home');
  await side.evaluate(s => s.addEventListener('change', () => s.count = (s.count || 0) + 1));
  const handle = side.getByRole('button', { name: 'Toggle sidebar' });
  await handle.click();
  assert.equal(await handle.getAttribute('aria-expanded'), 'false');
  assert.equal((await side.boundingBox()).width, 64);
  await side.getByRole('button', { name: 'Home' }).press('ArrowDown');
  await page.keyboard.press('Enter');
  assert.deepEqual(await side.evaluate(s => [s.value, s.count]), ['docs', 1]);
  assert.equal(await side.getByRole('button', { name: 'Docs' }).getAttribute('aria-current'), 'page');
  await page.waitForFunction(() => parseFloat(document.querySelector('lg-scroll-area').style.getPropertyValue('--lg-top')) > 0);
  await handle.click();
  assert.equal(await side.locator('.lg-side__title').textContent(), 'Workspace');
});

test('speed dial flips near the viewport edge, restores focus and tears down on detach', async ({ page, base }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await mountFields(page, base, '<button id="outside">Outside</button><lg-speed-dial fixed label="Actions">' +
    '<button disabled>Skip</button><button value="edit">Edit</button><button value="copy">Copy</button></lg-speed-dial>');
  const dial = page.locator('lg-speed-dial');
  const trigger = dial.getByRole('button');
  await dial.evaluate(d => d.addEventListener('select', e => d.selected = e.detail.value));
  await trigger.press('ArrowUp');
  const menu = dial.getByRole('menu');
  const box = await menu.boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 320 && box.y + box.height < (await trigger.boundingBox()).y);
  assert.equal(await page.evaluate(() => document.activeElement.value), 'edit');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  assert.equal(await dial.evaluate(d => d.selected), 'copy');
  assert.ok(await trigger.evaluate(b => b.matches(':focus')));
  await trigger.click();
  await page.keyboard.press('Escape');
  assert.ok(await trigger.evaluate(b => b.matches(':focus')));
  await trigger.click();
  await page.locator('#outside').click();
  assert.equal(await menu.isVisible(), false);
  await dial.evaluate(d => { d.show(); d.remove(); document.body.append(d); d.disabled = true; d.show(); });
  assert.ok(await trigger.isDisabled());
  assert.equal(await dial.evaluate(d => d.open), false);
});

test('glass group joins nearby contours, preserves transparent gaps and recomputes on resize', async ({ page, base }) => {
  await mountFields(page, base, '<lg-glass-group gap="8" merge-distance="16"><button>A</button><button>B</button></lg-glass-group>');
  const group = page.locator('lg-glass-group');
  const pixels = await page.evaluate(() => {
    const read = mergeDistance => {
      const contours = [0, 56].map(x => ({ x, y: 0, width: 48, height: 48, radius: 20 }));
      const { canvas } = window.lg.renderLensMap({ width: 104, height: 48, contours, mergeDistance });
      const context = canvas.getContext('2d');
      return [context.getImageData(52, 24, 1, 1).data[3], context.getImageData(2, 24, 1, 1).data[0]];
    };
    return [read(0), read(16)];
  });
  assert.equal(pixels[0][0], 0);
  assert.equal(pixels[1][0], 255);
  assert.notEqual(pixels[1][1], 128);
  const mask = async () => await group.evaluate(g => g.querySelector('.lg-surface').style.maskImage);
  await page.waitForFunction(() => document.querySelector('lg-glass-group > .lg-surface').style.maskImage);
  const joined = await mask();
  await group.evaluate(g => { g.mergeDistance = 0; });
  await page.waitForFunction(prev => document.querySelector('lg-glass-group > .lg-surface').style.maskImage !== prev, joined);
  const separate = await mask();
  await group.evaluate(g => { g.querySelector('button').style.width = '120px'; });
  await page.waitForFunction(prev => document.querySelector('lg-glass-group > .lg-surface').style.maskImage !== prev, separate);
  await group.evaluate(g => { g.querySelectorAll('button').forEach(b => b.remove()); });
  await group.locator('.lg-surface').waitFor({ state: 'hidden' });
  await group.evaluate(g => { g.remove(); g.append(document.createElement('button')); document.body.append(g); });
  assert.equal(await group.locator(':scope > .lg-surface:visible').count(), 1);
});

test('glass buttons share the group surface and regain their own lens when moved out', async ({ page, base }) => {
  await mountFields(page, base, '<lg-glass-group><lg-button>One</lg-button><lg-button>Two</lg-button></lg-glass-group>');
  const group = page.locator('lg-glass-group');
  const first = page.getByRole('button', { name: 'One' });
  assert.equal(await group.locator('.lg-surface:visible').count(), 1);
  await first.evaluate(b => b.addEventListener('click', () => { b.clicked = true; }));
  await first.click();
  assert.ok(await first.evaluate(b => b.clicked));
  await first.evaluate(b => document.body.append(b.closest('lg-button')));
  assert.equal(await first.locator('.lg-surface:visible').count(), 1);
  await first.evaluate(b => document.querySelector('lg-glass-group').append(b.closest('lg-button')));
  assert.equal(await group.locator('.lg-surface:visible').count(), 1);
});

test('localized demos change counts and update shared glass spacing on a narrow screen', async ({ page, base }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/zh-CN/docs/');
  await page.locator('.demo-counter button').last().click();
  assert.equal(await page.locator('lg-counter').evaluate(c => c.value), 1281);
  const add = page.locator('.demo-badge button').last();
  await add.click();
  await add.click();
  assert.equal(await page.locator('.demo-badge .lg-roll').textContent(), '99+');
  const demo = page.locator('.demo-glass-group');
  await demo.getByRole('slider', { name: '间距' }).press('End');
  assert.equal(await demo.locator('lg-glass-group').getAttribute('gap'), '28');
  assert.ok(await demo.locator('.lg-slider__bubble').evaluate(b => b.offsetHeight > 0 && b.offsetHeight < 30));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
});


test('contour maps and WebGL agree on two and three lenses, overlap and separation', async ({ page, base }) => {
  await mountFields(page, base, '<canvas style="width:216px;height:64px"></canvas>');
  const data = await page.evaluate(async () => {
    const { createGlassRenderer } = await import('/lib/glass-webgl.js');
    const canvas = document.querySelector('canvas');
    const src = document.createElement('canvas');
    src.getContext('2d').clearRect(0, 0, 216, 64);
    const engine = createGlassRenderer(canvas, src, { pixelRatio: 1, mergeDistance: 16 });
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const results = [];
    for (const [n, gap, x] of [[2,12,66],[3,4,62],[2,20,70],[2,-48,8],[3,-48,8]]) {
      const contours = Array.from({length:n}, (_,i) => ({ x:12+i*(48+gap), y:8, width:48, height:48, radius:20 }));
      const { canvas:map } = lg.renderLensMap({width:216, height:64, contours, mergeDistance:16});
      const cpu = map.getContext('2d').getImageData(x,32,1,1).data[3];
      engine.setLenses(contours.map(c => ({...c, opaque:true, refraction:0, blur:0, specular:0})));
      engine.render();
      const pixel = new Uint8Array(4);
      gl.readPixels(x,31,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      results.push([cpu, pixel[3]]);
    }
    engine.destroy();
    return results;
  });
  assert.deepEqual(data, [[255,255],[255,255],[0,0],[0,0],[0,0]]);
});

test('segments skip disabled choices and move monotonically across unequal widths', async ({page,base}) => {
  await mountFields(page, base, '<lg-segmented><button>A</button><button disabled>B</button><button>C</button></lg-segmented>');
  const host = page.locator('lg-segmented');
  await host.locator('button').first().press('ArrowRight');
  assert.deepEqual(await host.evaluate(h => [h.value, document.activeElement.textContent]), ['C','C']);
  await page.evaluate(() => { document.body.innerHTML = '<style>.lg-seg__option:first-child{width:64px}.lg-seg__option:nth-child(2){width:176px}</style><lg-segmented><button>A</button><button>Long</button></lg-segmented>'; });
  const a = await host.locator('button').first().boundingBox();
  await page.mouse.move(a.x+32,a.y+15);
  await page.mouse.down();
  const centers = [];
  for (const x of [93,95]) {
    await page.mouse.move(a.x+x,a.y+15);
    const r = await host.locator('.lg-lens-shadow').boundingBox();
    centers.push(r.x+r.width/2-a.x);
  }
  await page.mouse.up();
  assert.ok(Math.abs(centers[0]-93)<1 && Math.abs(centers[1]-95)<1, centers.join(','));
});

test('background crop updates without a window resize and changes auto ink', async ({page,base}) => {
  await mountFields(page, base, '<div data-lg-backdrop="img" style="position:relative;width:140px;height:100px"><img style="width:140px;height:100px;object-fit:cover;object-position:0% 50%"><lg-panel tone="auto" style="position:absolute;inset:5px">Text</lg-panel></div>');
  await page.evaluate(() => {
    const c=document.createElement('canvas');
    c.width=280; c.height=100;
    const ctx=c.getContext('2d');
    ctx.fillRect(0,0,140,100);
    ctx.fillStyle='white'; ctx.fillRect(140,0,140,100);
    document.querySelector('img').src=c.toDataURL();
  });
  await page.waitForSelector('lg-panel[data-lg-ink=light]');
  await page.locator('div > img').first().evaluate(img => img.style.objectPosition='100% 50%');
  await page.waitForSelector('lg-panel[data-lg-ink=dark]');
  assert.equal(await page.locator('.lg-surface__copy').evaluate(el=>el.style.objectPosition), '100% 50%');
});

test('chips submit, reset, allow cancelled removal and transfer focus', async ({page,base}) => {
  await mountFields(page, base, '<form><lg-chip removable name="tag" value="a" selected>One</lg-chip><lg-chip name="tag" value="b">Two</lg-chip></form>');
  const chip = page.locator('lg-chip').first();
  const values = () => page.evaluate(()=>new FormData(document.querySelector('form')).getAll('tag'));
  assert.deepEqual(await values(), ['a']);
  await chip.getByText('One').click();
  assert.deepEqual(await values(), []);
  await page.evaluate(()=>document.querySelector('form').reset());
  assert.deepEqual(await values(), ['a']);
  await chip.evaluate(h=>h.addEventListener('remove',e=>e.preventDefault(),{once:true}));
  await chip.getByRole('button').click();
  assert.equal(await page.locator('lg-chip').count(),2);
  await chip.getByRole('checkbox').press('Delete');
  assert.equal(await page.locator('lg-chip').count(),1);
  assert.ok(await chip.getByRole('checkbox').evaluate(e=>e.matches(':focus')));
});

test('multiline field grows to its limit and keeps native validation, counter and reset', async ({page,base}) => {
  await mountFields(page, base, '<form><lg-textarea label="Note" rows="2" max-rows="4" name="note" required maxlength="80" show-count>Hi</lg-textarea></form>');
  const input = page.getByRole('textbox',{name:'Note'});
  assert.equal(await input.inputValue(),'Hi');
  assert.equal((await input.boundingBox()).height,48);
  await input.fill('a\nb\nc\nd\ne');
  assert.equal((await input.boundingBox()).height,96);
  assert.equal(await page.locator('.lg-area__count').textContent(),'9 / 80');
  assert.equal(await page.evaluate(()=>new FormData(document.querySelector('form')).get('note')),'a\nb\nc\nd\ne');
  await input.fill('');
  assert.ok(await input.evaluate(el=>el.validity.valueMissing));
  await input.evaluate(el=>el.form.reset());
  assert.equal(await input.inputValue(),'Hi');
  assert.equal((await input.boundingBox()).height,48);
});

test('picker reuses the wheel and submits only enabled options', async ({page,base}) => {
  await mountFields(page, base, '<form><lg-picker name="unit" label="Unit" value="m"><option value="s">Seconds</option><option disabled>Skip</option><option value="m">Minutes</option></lg-picker></form>');
  const wheel = page.getByRole('spinbutton',{name:'Unit'});
  assert.equal(await wheel.getAttribute('aria-valuetext'),'Minutes');
  await wheel.press('Home');
  const value = () => page.evaluate(()=>new FormData(document.querySelector('form')).get('unit'));
  assert.equal(await value(),'s');
  await wheel.press('ArrowUp');
  assert.equal(await value(),'m');
  await wheel.press('Home');
  await page.locator('form').evaluate(f=>f.reset());
  assert.equal(await value(),'m');
  await page.locator('lg-picker').evaluate(h=>h.append(new Option('Hours','h')));
  await wheel.press('End');
  assert.equal(await value(),'h');
  await page.locator('lg-picker').evaluate(h=>h.disabled=true);
  assert.equal(await value(),null);
});

test('swipe actions support two rails, exclusivity, keyboard dismissal and opt-in full swipe', async ({page,base}) => {
  const row = '<lg-swipe-actions><button slot="start" value="save">Save</button>Mail<button slot="end" value="archive">Archive</button></lg-swipe-actions>';
  await mountFields(page,base,'<div>'+row+row+'</div>');
  const first = page.locator('lg-swipe-actions').first();
  const second = page.locator('lg-swipe-actions').last();
  await first.evaluate(h=>{h.log=[];h.addEventListener('select',e=>h.log.push([e.detail.value,e.detail.fullSwipe]));});
  await drag(page,'lg-swipe-actions:first-child',-280,0,300);
  await page.mouse.up();
  assert.equal(await first.evaluate(h=>h.side),'end');
  await second.evaluate(h=>h.show('start'));
  assert.equal(await first.evaluate(h=>h.side),null);
  await page.keyboard.press('Escape');
  assert.equal(await second.evaluate(h=>h.side),null);
  await first.locator('.lg-swipe__toggle').press('ArrowRight');
  await page.keyboard.press('Enter');
  assert.deepEqual(await first.evaluate(h=>h.log),[['save',false]]);
  await first.evaluate(h=>h.setAttribute('full-swipe',''));
  await drag(page,'lg-swipe-actions:first-child',-280,0,300);
  await page.mouse.up();
  assert.deepEqual(await first.evaluate(h=>h.log),[['save',false],['archive',true]]);
});

test('group wakes for animation seeks and does not encode new masks while offscreen', async ({page,base}) => {
  await mountFields(page,base,'<lg-glass-group gap="32"><button>A</button><button>B</button></lg-glass-group>');
  const result = await page.evaluate(async () => {
    const group = document.querySelector('lg-glass-group');
    const root = group.querySelector('.lg-surface');
    const frame = () => new Promise(requestAnimationFrame);
    const wait = async condition => {
      for (let i=0; i<60 && !condition(); ++i) await frame();
      if (!condition()) throw Error('Group did not synchronize');
    };
    await wait(()=>root.style.maskImage);
    const old = root.style.maskImage;
    const a = group.lastElementChild.animate([{transform:'none'},{transform:'translateX(-48px)'}],{duration:1000,fill:'both'});
    a.pause();
    a.currentTime = 500;
    await wait(()=>root.style.maskImage !== old);
    a.cancel();
    await wait(()=>root.style.maskImage === old);
    group.style.cssText='position:absolute;top:5000px';
    await wait(()=>group.surface.offscreen);
    const encode = HTMLCanvasElement.prototype.toDataURL;
    let count = 0;
    HTMLCanvasElement.prototype.toDataURL = function(...args) { count++; return encode.apply(this,args); };
    for (let i=0;i<6;i++) { group.setAttribute('gap',i+3); await frame(); await frame(); }
    HTMLCanvasElement.prototype.toDataURL = encode;
    group.style.top='10px';
    await wait(()=>root.style.maskImage !== old);
    return count;
  });
  assert.equal(result,0);
});

test('live sidebar and speed dial additions, removals and same-item label edits stay operable', async ({page,base}) => {
  await mountFields(page,base,'<lg-sidebar><button value="a">A</button></lg-sidebar><lg-speed-dial><button>A</button></lg-speed-dial>');
  await page.evaluate(()=>{
    for(const host of document.querySelectorAll('lg-sidebar,lg-speed-dial')) {
      const item=document.createElement('button'); item.textContent='B'; item.value='b'; host.append(item);
    }
  });
  await page.locator('lg-sidebar [value=b]').click();
  assert.equal(await page.locator('lg-sidebar').evaluate(h=>h.value),'b');
  const dial = page.locator('lg-speed-dial');
  await dial.locator('.lg-dial__trigger').click();
  assert.equal(await dial.getByRole('menuitem').count(),2);
  await dial.locator('[value=b]').evaluate(b=>b.textContent='Updated');
  await dial.getByRole('menuitem',{name:'Updated'}).focus();
  await dial.locator('[value=b]').evaluate(b=>b.remove());
  assert.ok(await dial.locator('[role=menuitem]').evaluate(b=>b.matches(':focus')));
  await page.keyboard.press('Escape');
});

test('layered background copies, adaptive frost and dynamic light update independently', async ({page,base}) => {
  await mountFields(page,base,'<div style="width:120px;height:120px;position:relative"><img id="wall" style="width:120px;height:120px"><div id="layer" style="position:absolute;inset:0;background:linear-gradient(black,transparent)"></div><lg-panel lighting="dynamic" tone="auto" backdrop-layers="#wall,#layer" style="position:absolute;inset:0">Test</lg-panel></div>');
  const panel = page.locator('lg-panel');
  const update = async stripes => page.evaluate(stripes=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=120;
    const ctx=canvas.getContext('2d');
    for (let i=0;i<12;i++) {
      ctx.fillStyle=stripes ? (i%2?'white':'black') : '#808080';
      ctx.fillRect(i*10,0,10,120);
    }
    document.querySelector('#wall').src=canvas.toDataURL();
  },stripes);
  await update(false);
  await page.waitForSelector('[data-lg-ink]');
  assert.equal(await panel.locator('.lg-surface__copy').count(),2);
  const blur=await panel.evaluate(h=>h.surface.glass.params.blur);
  await update(true);
  await page.waitForFunction(n=>document.querySelector('lg-panel').surface.glass.params.blur>n,blur);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await panel.hover();
  await page.waitForFunction(()=>document.querySelector('.lg-light').style.getPropertyValue('--lg-light-x'));
  await page.locator('#layer').evaluate(l=>l.style.background='black');
  await page.waitForFunction(()=>document.querySelectorAll('.lg-surface__copy')[1].style.backgroundColor==='rgb(0, 0, 0)');
});

test('drag-select toolbar previews without committing until release', async ({page,base})=>{
  await mountFields(page,base,'<lg-toolbar drag-select><button>A</button><button>B</button></lg-toolbar>');
  const toolbar = page.locator('lg-toolbar');
  await toolbar.evaluate(h=>{ h.log=[]; h.addEventListener('select',e=>h.log.push(e.detail.value)); });
  await drag(page,'lg-toolbar',48);
  assert.equal(await toolbar.locator('[data-lg-preview]').textContent(),'B');
  assert.deepEqual(await toolbar.evaluate(h=>h.log),[]);
  await page.mouse.up();
  assert.deepEqual(await toolbar.evaluate(h=>h.log),['B']);
});

test('automatic quality restores full resolution after sustained slow updates', async ({page,base}) => {
  await mountFields(page,base,'<div id="target" style="width:200px;height:128px"></div>');
  const result = await page.evaluate(async () => {
    const target = document.querySelector('#target');
    const lens = lg.createGlass(target, {fit:true,quality:'auto',sync:true,maskTarget:target});
    const readWidth = async () => {
      const img = new Image();
      img.src = target.style.maskImage.slice(5,-2);
      await img.decode();
      return img.width;
    };
    const wait = async condition => {
      for (let i=0;i<80 && !condition();i++) await new Promise(requestAnimationFrame);
      if (!condition()) throw Error('Map did not settle');
    };
    await wait(()=>target.style.maskImage);
    const initial = target.style.maskImage;
    const full = await readWidth();
    let now = 1000;
    const encode = HTMLCanvasElement.prototype.toDataURL;
    try {
      performance.now = () => now;
      // A slow input cadence alone does not require lower resolution.
      // Simulate actual map generation costing 12 ms per 35 ms frame.
      HTMLCanvasElement.prototype.toDataURL = function(...args) {
        now += 12;
        return encode.apply(this,args);
      };
      for (let i=0;i<8;i++) {
        now += 23;
        lens.update({curvature:i===7 ? 4 : 4.01+i*.05});
      }
    } finally {
      HTMLCanvasElement.prototype.toDataURL = encode;
      delete performance.now;
    }
    // Decodes complete asynchronously. The first replacement may still
    // be a full-size map from one of the early curvature changes.
    let low = full;
    for (let i=0; i<80 && low===full; i++) {
      if (target.style.maskImage!==initial) low = await readWidth();
      if (low===full) await new Promise(requestAnimationFrame);
    }
    await wait(()=>target.style.maskImage===initial);
    const restored = await readWidth();
    lens.destroy();
    return [full,low,restored];
  });
  assert.deepEqual(result,[200,150,200]);
});

test('dragging scrolled sheet content spends its scroll offset before pulling the sheet', async ({page,base}) => {
  await page.setViewportSize({width:390,height:780});
  await mountFields(page,base,'<lg-sheet snap-points=".4 .8"><div style="height:1200px">Rows</div></lg-sheet>');
  const sheet = page.locator('lg-sheet');
  const body = sheet.locator('.lg-overlay__body');
  await sheet.evaluate(h => { h.show(); h.snapTo(1,true); h.body.scrollTop=60; });
  const r = await body.boundingBox();
  await page.mouse.move(r.x+45,r.y+48);
  await page.mouse.down();
  await page.mouse.move(r.x+45,r.y+88,{steps:4});
  assert.deepEqual(await sheet.evaluate(h=>[h.body.scrollTop,h.motion.value]),[20,624]);
  await page.mouse.move(r.x+45,r.y+358,{steps:6});
  await page.mouse.up();
  assert.deepEqual(await sheet.evaluate(h=>[h.body.scrollTop,h.snapIndex]),[0,0]);
});

test('page control follows a carousel and restores its slide on cancelled preview', async ({page,base}) => {
  await mountFields(page,base,'<lg-carousel id="pics"><div>A</div><div>B</div><div>C</div></lg-carousel><lg-page-control for="pics"></lg-page-control>');
  const h = page.locator('lg-page-control');
  await h.evaluate(h => {
    h.log = [];
    h.addEventListener('change',e => h.log.push(e.detail.index));
  });
  await h.press('End');
  assert.equal(await page.locator('#pics').evaluate(c => c.index),2);
  await page.locator('#pics').evaluate(c => c.goTo(0));
  assert.equal(await h.getAttribute('aria-valuenow'),'1');
  const box = await h.locator('.lg-pages__dots').boundingBox();
  await page.mouse.move(box.x+12,box.y+20);
  await page.mouse.down();
  await page.mouse.move(box.x+68,box.y+20,{steps:6});
  assert.equal(await h.getAttribute('aria-valuenow'),'3');
  assert.equal(await page.locator('#pics').evaluate(c => c.index),0);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.equal(await h.getAttribute('aria-valuenow'),'1');
  await drag(page,'lg-page-control .lg-pages__dots',55,0,12);
  await page.mouse.up();
  assert.deepEqual(await h.evaluate(h => [h.count,h.index,h.log,document.getElementById('pics').index]),[3,2,[2,2],2]);
});

test('page control keeps a bounded window for many pages and supports RTL and disabled states', async ({page,base}) => {
  await mountFields(page,base,'<lg-page-control dir="rtl" count="300" index="140"></lg-page-control>');
  const h = page.locator('lg-page-control');
  assert.equal(await h.locator('.lg-pages__dots > span').count(),7);
  assert.equal(await h.locator('[data-small]').count(),2);
  const dots = h.locator('.lg-pages__dots');
  const r = await dots.boundingBox();
  await page.mouse.move(r.x + r.width/2, r.y+12);
  await page.mouse.down();
  await page.mouse.move(r.x+10, r.y+12,{steps:6});
  assert.ok(await dots.locator('span').last().evaluate(dot=>dot.hasAttribute('data-active')));
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await h.press('ArrowLeft');
  assert.equal(await h.getAttribute('aria-valuetext'),'142 / 300');
  await h.evaluate(h => { h.count = 8; h.disabled = true; });
  await h.locator('.lg-pages__dots > span').first().click({force:true});
  assert.equal(await h.evaluate(h => h.index),7);
  await h.evaluate(h => { h.disabled = false; h.count = 0; });
  assert.equal(await h.getAttribute('aria-disabled'),'true');
  assert.equal(await h.getAttribute('aria-valuetext'),'0 / 0');
  await h.evaluate(h => { h.remove(); h.index = 7; h.count = 9; document.body.append(h); });
  assert.equal(await h.getAttribute('aria-valuetext'),'8 / 9');
});

test('edit menu follows scoped selections and gives custom actions a range without replacing the native menu', async ({page,base}) => {
  await page.setViewportSize({width:320,height:480});
  await mountFields(page,base,'<p id="text" tabindex="0">Select this</p><p id="other">Outside</p><lg-edit-menu for="text"><button value="copy">Copy</button><button data-extra value="all">Select all</button></lg-edit-menu>');
  const h = page.locator('lg-edit-menu');
  const bar = h.locator('lg-toolbar');
  await h.evaluate(h => {
    h.addEventListener('select',e => h.action=[e.detail.value,e.detail.text,e.detail.range.toString()]);
    window.pick = id => {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById(id));
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    };
    window.pick('other');
    h.show();
  });
  assert.equal(await h.evaluate(h => h.open),false);
  await page.evaluate(() => window.pick('text'));
  await bar.waitFor({state:'visible'});
  assert.equal(await page.locator('#text').evaluate(t => t.dispatchEvent(new MouseEvent('contextmenu',{cancelable:true,bubbles:true}))),true);
  await bar.locator('.lg-tools__more').click();
  await bar.locator('[data-extra]').waitFor({state:'visible'});
  const rect = await bar.boundingBox();
  assert.ok(rect.x >= 0 && rect.y >= 0 && rect.x+rect.width <= 320);
  await bar.locator('[data-extra]').click();
  assert.deepEqual(await h.evaluate(h => [h.open,...h.action]),[false,'all','Select this','Select this']);
});

test('edit menu handles keyboard access, Escape, disabling, detach and ignores password fields', async ({page,base}) => {
  await mountFields(page,base,'<lg-edit-menu><p slot="target" tabindex="0">Text</p><button>Copy</button></lg-edit-menu><input type="password" value="ignore" id="field">');
  const h = page.locator('lg-edit-menu');
  await h.evaluate(h => { h.target.focus(); getSelection().selectAllChildren(h.target); h.show(); });
  await page.keyboard.press('Alt+F10');
  assert.equal(await h.evaluate(h=>h.contains(document.activeElement) && document.activeElement.localName === 'button'),true);
  await page.keyboard.press('Escape');
  assert.equal(await h.evaluate(h=>h.open),false);
  await h.evaluate(h => { getSelection().selectAllChildren(h.target); h.show(); h.disabled = true; });
  assert.equal(await h.evaluate(h=>h.open),false);
  await h.evaluate(h => {
    h.disabled = false;
    h.setAttribute('for','field');
    const field = h.target;
    field.focus();
    field.select();
    h.show();
  });
  assert.equal(await h.evaluate(h=>h.open),false);
  assert.equal(await h.evaluate(h=>{h.remove(); return h.listeners.signal.aborted;}),true);
});

test('edit menu closes as a nested scroll container clips the selection', async ({page,base}) => {
  await mountFields(page,base,'<div id="clip" style="margin-top:190px;height:54px;overflow:auto">' +
    '<p id="text">Selected</p><div style="height:500px"></div></div><lg-edit-menu for="text"><button>Edit</button></lg-edit-menu>');
  const bar = page.locator('lg-edit-menu lg-toolbar');
  await page.evaluate(()=>getSelection().selectAllChildren(document.getElementById('text')));
  await bar.waitFor();
  await page.locator('#clip').evaluate(n=>n.scrollTop = 150);
  await bar.waitFor({state:'hidden'});
});

test('reorder list supports keyboard moves, fixed rows and cancellation without hijacking content', async ({page,base}) => {
  await mountFields(page,base,'<lg-reorder-list handle-label="Move"><div data-value="a">A</div>' +
    '<div data-value="b"><button type="button">B</button></div><div data-fixed data-value="c">C</div>' +
    '<div data-value="d">D</div></lg-reorder-list>');
  const host = page.locator('lg-reorder-list');
  const values = () => host.evaluate(h=>h.values);
  const handle = host.getByRole('button',{name:'Move A',exact:true});
  await host.evaluate(h=>{
    h.log=[];
    h.addEventListener('reorder',e=>h.log.push([e.detail.from,e.detail.to,e.detail.item.dataset.value]));
  });
  await host.getByRole('button',{name:'B',exact:true}).click();
  assert.deepEqual(await values(),['a','b','c','d']);
  await handle.press('ArrowDown');
  assert.deepEqual(await values(),['b','a','c','d']);
  assert.ok(await handle.evaluate(b=>b.matches(':focus')));
  await handle.press('End');
  assert.deepEqual(await values(),['b','a','c','d']);
  await handle.press('Space');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Escape');
  assert.deepEqual(await host.evaluate(h=>h.log),[[0,1,'a']]);
  assert.equal(await handle.getAttribute('aria-pressed'),'false');
  await host.evaluate(h=>{h.disabled=true;});
  assert.ok(await handle.isDisabled());
  assert.equal(await host.evaluate(h=>h.move(0,1)),false);
  await host.evaluate(h=>{h.disabled=false; h.remove(); document.body.append(h);});
  assert.equal(await host.locator('.lg-reorder__handle').count(),4);
  assert.equal(await host.locator('.lg-surface').count(),4);
  await handle.click();
  await host.getByRole('button',{name:'Move B'}).click();
  assert.deepEqual(await values(),['a','b','c','d']);
});

test('reorder drag defers commits, cancels on escape and autoscrolls a constrained list', async ({page,base}) => {
  await mountFields(page,base,'<lg-reorder-list style="max-height:180px;overflow:auto">' +
    Array.from({length:8},(_,i)=>'<div data-value="'+i+'">Row '+i+'</div>').join('')+'</lg-reorder-list>');
  const host = page.locator('lg-reorder-list');
  const first = 'lg-reorder-list [data-value="0"] .lg-reorder__handle';
  await drag(page,first,0,72);
  assert.equal(await host.evaluate(h=>h.values[0]),'0');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.equal(await host.evaluate(h=>h.values[0]),'0');
  await drag(page,first,0,146);
  await page.waitForFunction(()=>document.querySelector('lg-reorder-list').scrollTop>90);
  await page.mouse.up();
  assert.ok(await host.evaluate(h=>h.values.indexOf('0')>=4));
  assert.equal(await host.locator('[data-lg-lift]').count(),0);
});

test('holding a handle lifts a row before movement and releasing in place leaves it at rest', async ({page,base}) => {
  await mountFields(page,base,'<lg-reorder-list><div>A</div><div>B</div></lg-reorder-list>');
  const h = page.locator('lg-reorder-list');
  await h.locator('.lg-reorder__handle').first().hover();
  await page.mouse.down();
  await h.locator('[data-lg-lift]').waitFor();
  await page.mouse.up();
  assert.equal(await h.locator('[data-lg-lift]').count(),0);
  assert.deepEqual(await h.evaluate(h=>h.values),['A','B']);
});

test('command palette filters groups and keywords, skips disabled commands and restores focus', async ({ page, base }) => {
  await page.setViewportSize({ width: 320, height: 460 });
  await mountFields(page, base, '<lg-command-palette placeholder="Find" empty-label="Nothing found">' +
    '<button slot="trigger">Commands</button><section aria-label="File"><button value="save" data-keywords="store">Save</button>' +
    '<button disabled>Archive</button><button value="print">Print</button></section>' +
    '<section aria-label="Edit"><a href="#copy" aria-disabled="true">Copy</a></section></lg-command-palette>');
  const host = page.locator('lg-command-palette');
  const trigger = page.getByRole('button', { name: 'Commands' });
  await host.evaluate(h => {
    h.events = [];
    h.addEventListener('select', e => h.events.push([e.detail.value, e.detail.item.textContent]));
  });
  await trigger.click();
  const query = page.getByRole('combobox', { name: 'Find' });
  assert.ok(await query.evaluate(q => q === document.activeElement));
  assert.ok(await host.evaluate(h => h.panel.getBoundingClientRect().right <= innerWidth));
  await query.fill('file STORE');
  assert.deepEqual(await page.getByRole('option').allTextContents(), ['Save']);
  assert.equal(await page.getByRole('group').count(), 1);
  await query.fill('absent');
  await query.press('Enter');
  assert.equal(await page.getByRole('status').textContent(), 'Nothing found');
  assert.equal(await query.getAttribute('aria-activedescendant'), null);
  await query.fill('');
  await query.press('ArrowDown');
  assert.equal(await page.getByRole('option', { selected: true }).textContent(), 'Print');
  await query.press('Enter');
  assert.deepEqual(await host.evaluate(h => [h.open, h.events]), [false, [['print','Print']]]);
  assert.ok(await trigger.evaluate(t => t === document.activeElement));
  await trigger.click();
  await page.getByRole('option', { name: 'Save' }).click();
  assert.deepEqual(await host.evaluate(h => h.events.at(-1)), ['save','Save']);
  await host.evaluate(h => { h.disabled = true; h.show(); });
  assert.equal(await trigger.isDisabled(), true);
  assert.equal(await host.evaluate(h => h.open), false);
});

test('command shortcut is opt-in, preserves editors and defers to IME composition', async ({ page, base }) => {
  await mountFields(page, base, '<input><button id="origin">Origin</button><lg-command-palette>' +
    '<button slot="trigger">Open</button><button>Run</button></lg-command-palette>');
  const host = page.locator('lg-command-palette');
  const origin = page.locator('#origin');
  await origin.press('Control+k');
  assert.equal(await host.evaluate(h => h.open), false);
  await host.evaluate(h => h.setAttribute('shortcut',''));
  await page.getByRole('textbox').press('Control+k');
  assert.equal(await host.evaluate(h => h.open), false);
  await origin.press('Control+k');
  const query = page.getByRole('combobox');
  await query.dispatchEvent('compositionstart');
  await query.press('Enter');
  await query.press('Escape');
  assert.equal(await host.evaluate(h => h.open), true);
  await query.dispatchEvent('compositionend');
  await query.press('Escape');
  assert.ok(await origin.evaluate(t => t === document.activeElement));
  await host.evaluate(h => h.remove());
  await origin.press('Control+k');
  assert.equal(await page.getByRole('dialog').count(), 0);
});

test('hidden palettes leave shortcuts alone and hidden commands never receive keyboard selection', async ({page,base}) => {
  await mountFields(page,base,'<div style="display:none"><lg-command-palette shortcut><button slot="trigger">Open</button>' +
    '<button style="display:none">Skip</button><button>Use</button></lg-command-palette></div>');
  const h = page.locator('lg-command-palette');
  const shortcut = () => page.evaluate(() => document.body.dispatchEvent(
    new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true,cancelable:true})));
  assert.equal(await shortcut(),true);
  assert.equal(await page.locator('dialog:modal').count(),0);
  assert.ok(await h.evaluate(h => {
    h.parentElement.style.display = '';
    h.trigger.disabled = true;
    h.refresh();
    return h.trigger.disabled;
  }));
  await h.evaluate(h => h.trigger.disabled = false);
  assert.equal(await shortcut(),false);
  assert.equal(await h.locator('[aria-selected=true]').innerText(),'Use');
  await h.evaluate(h => h.hidden = true);
  assert.equal(await page.locator('dialog:modal').count(),0);
  assert.ok(await h.locator('button[slot=trigger]').isHidden());
});

test('pull refresh starts only at the top, honors direction, threshold and cancellation', async ({page,base}) => {
  await mountFields(page,base,'<lg-pull-refresh threshold="60">' +
    '<button>Open</button><div style="height:600px">Rows</div></lg-pull-refresh>');
  const host = page.locator('lg-pull-refresh');
  await host.evaluate(h => {
    h.events = 0;
    h.addEventListener('refresh', e => {
      h.events++;
      e.detail.waitUntil(new Promise(resolve => { h.done = resolve; }));
    });
    h.scroller.scrollTop = 45;
  });
  await drag(page,'.lg-pull__list',0,85);
  await page.mouse.up();
  await host.evaluate(h => { h.scroller.scrollTop = 0; });
  await drag(page,'.lg-pull__list button',0,85);
  await page.mouse.up();
  await drag(page,'.lg-pull__list',120,70);
  await page.mouse.up();
  // Horizontal text selection can scroll the Firefox scrollport near an edge.
  await host.evaluate(h => { h.scroller.scrollTop = 0; });
  await drag(page,'.lg-pull__list',0,42);
  assert.equal(await host.getAttribute('data-state'),'pulling');
  await page.mouse.up();
  await drag(page,'.lg-pull__list',0,65);
  assert.equal(await host.getAttribute('data-state'),'armed');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual(await host.evaluate(h => [h.events,h.state]),[0,'idle']);
  await drag(page,'.lg-pull__list',0,65);
  await page.mouse.up();
  assert.ok(await host.getByRole('button',{name:'Refreshing'}).isVisible());
  await host.evaluate(h => { void h.refresh(); });
  assert.deepEqual(await host.evaluate(h => [h.events,h.state]),[1,'pending']);
  await host.evaluate(h => h.done());
  assert.equal(await host.getAttribute('data-state'),'idle');
});

test('pull refresh supports keyboard retry and aborts on detach', async ({page,base}) => {
  await mountFields(page,base,'<lg-pull-refresh label="Sync" pending-label="Syncing" error-label="Try again"></lg-pull-refresh>');
  const host = page.locator('lg-pull-refresh');
  await host.evaluate(h => {
    h.calls = 0;
    h.action = async signal => {
      if (++h.calls === 1) throw new Error('offline');
      if (h.calls === 3) {
        h.signal = signal;
        await new Promise(resolve => { h.done = resolve; });
      }
    };
  });
  await host.getByRole('button',{name:'Sync'}).press('Enter');
  await host.getByRole('button',{name:'Try again'}).press('Space');
  assert.deepEqual(await host.evaluate(h => [h.calls,h.state]),[2,'idle']);
  await host.getByRole('button',{name:'Sync'}).click();
  assert.ok(await host.getByRole('button',{name:'Syncing'}).isVisible());
  assert.ok(await host.evaluate(h => {
    h.remove();
    document.body.append(h);
    h.done();
    return h.signal.aborted;
  }));
  await host.evaluate(h => { h.disabled = true; return h.refresh(); });
  assert.deepEqual(await host.evaluate(h => [h.calls,h.state]),[3,'idle']);
});

test('text magnifier follows both ends of a selected line without changing native selection', async ({page,base}) => {
  await page.setViewportSize({width:320,height:420});
  await mountFields(page,base,'<lg-text-magnifier zoom="2"><p>Glass bends light.</p></lg-text-magnifier>');
  const host = page.locator('lg-text-magnifier');
  const lens = page.locator('.lg-mag__lens');
  await host.evaluate(h => {
    const node = h.querySelector('p').firstChild;
    getSelection().setBaseAndExtent(node,0,node,5);
  });
  await lens.waitFor();
  assert.equal(await lens.locator('.lg-mag__selection').textContent(),'Glass');
  assert.ok(await lens.evaluate(l => l.inert && l.getAttribute('aria-hidden') === 'true' && getComputedStyle(l).pointerEvents === 'none'));
  assert.equal(await page.evaluate(()=>getSelection().toString()),'Glass');
  const rect = await lens.boundingBox();
  assert.ok(rect.x>=0 && rect.y>=0 && rect.x+rect.width<=320 && rect.y+rect.height<=420);
  await host.evaluate(h => {
    const node = h.querySelector('p').firstChild;
    getSelection().setBaseAndExtent(node,11,node,6);
    h.zoom = 4;
  });
  await lens.locator('[data-back]').waitFor();
  assert.equal(await lens.locator('.lg-mag__selection').innerText(),'bends');
  assert.equal(await host.evaluate(h=>h.zoom),3);
  await page.keyboard.press('Escape');
  assert.equal(await lens.count(),0);
  assert.equal(await page.evaluate(()=>getSelection().toString()),'bends');
});

test('text magnifier ignores controls, outside ranges and hidden text and cleans up on removal', async ({page,base}) => {
  await mountFields(page,base,'<p id="outside">Outside</p><div id="sample"><input type="password" value="private">' +
    '<textarea>ignore</textarea><span hidden>Hidden</span><p>Visible</p></div><lg-text-magnifier for="sample"></lg-text-magnifier>');
  const host = page.locator('lg-text-magnifier');
  assert.deepEqual(await host.evaluate(h => {
    const results = [];
    for (const tag of ['input','textarea','span','#outside']) {
      const node = document.querySelector(tag);
      if (node.select) { node.focus(); node.select(); }
      else { document.activeElement.blur(); getSelection().selectAllChildren(node); }
      h.show();
      results.push(h.open);
    }
    getSelection().selectAllChildren(h.target.querySelector('p'));
    h.show();
    results.push(h.open,h.strip.textContent);
    h.disabled = true;
    results.push(h.open);
    h.disabled = false;
    h.show();
    h.remove();
    results.push(h.open,h.strip.textContent);
    return results;
  }),[false,false,false,false,true,'Visible',false,false,'']);
  assert.equal(await page.locator('.lg-mag__lens').count(),0);
});

test('text magnifier follows a pointer drag and hides when its line scrolls out of view',async ({page,base}) => {
  await mountFields(page,base,'<div id="clip" style="height:90px;overflow:auto;margin-top:170px">' +
    '<lg-text-magnifier><p>Drag across this line of text.</p></lg-text-magnifier><div style="height:600px"></div></div>');
  await drag(page,'lg-text-magnifier p',86,0,1);
  await page.mouse.up();
  const lens = page.locator('.lg-mag__lens');
  await lens.waitFor();
  assert.ok((await lens.locator('.lg-mag__selection').innerText()).startsWith('Drag'));
  await page.locator('#clip').evaluate(n=>n.scrollTop = 152);
  await lens.waitFor({state:'detached'});
});

test('morph shares one glass surface and hands keyboard focus back without submitting a form', async ({page,base}) => {
  await mountFields(page,base,'<form><lg-morph label="Tools"><button slot="trigger">Open</button>' +
    '<button disabled>Skip</button><button data-lg-close>Save</button><button data-lg-close>Cancel</button></lg-morph></form>');
  const h = page.locator('lg-morph');
  const trigger = h.locator('button[slot=trigger]');
  await h.evaluate(h => {
    h.log = [];
    for (const type of ['open','close','submit']) h.parentElement.addEventListener(type,e => {
      e.preventDefault();
      h.log.push(e.type);
    });
  });
  await trigger.press('Enter');
  const group = h.getByRole('group',{name:'Tools'});
  assert.ok(await group.isVisible());
  assert.equal(await trigger.getAttribute('aria-controls'),await group.getAttribute('id'));
  assert.equal(await trigger.getAttribute('aria-expanded'),'true');
  assert.deepEqual(await h.evaluate(h => [h.open,document.activeElement.textContent,h.getAnimations({subtree:true}).length]),[true,'Save',0]);
  await page.keyboard.press('Escape');
  assert.ok(await trigger.evaluate(t => t === document.activeElement));
  assert.equal(await trigger.getAttribute('aria-expanded'),'false');
  await trigger.click();
  await group.getByRole('button',{name:'Save'}).click();
  assert.deepEqual(await h.evaluate(h => h.log),['open','close','open','close']);
  await h.evaluate(h => { h.disabled = true; h.show(); });
  assert.ok(await trigger.isDisabled());
  assert.ok(await group.isHidden());
  await h.evaluate(h => { h.disabled = false; h.toggle(); h.disabled = true; });
  assert.equal(await h.evaluate(h => h.open),false);
  assert.equal(await h.locator('.lg-surface').count(),1);
});

test('morph reverses from its visible bounds and cleans up animations on detach', async ({page,base}) => {
  await mountFields(page,base,'<div style="display:grid;place-items:center"><lg-morph>' +
    '<button slot="trigger">+</button><input value="Draft"><button data-lg-close>Close</button></lg-morph></div>');
  await page.emulateMedia({reducedMotion:'no-preference'});
  const h = page.locator('lg-morph');
  const result = await h.evaluate(h => {
    const frame = h.querySelector('.lg-morph__frame');
    const initial = frame.getBoundingClientRect();
    h.show();
    const animation = frame.getAnimations()[0];
    animation.pause();
    animation.currentTime = 80;
    const during = frame.getBoundingClientRect();
    h.close();
    const reversed = frame.getBoundingClientRect();
    h.show();
    const parent = h.parentElement;
    h.remove();
    const count = h.getAnimations({subtree:true}).length;
    parent.append(h);
    return [during.width > initial.width, Math.abs(during.left-reversed.left) < 1,
      Math.abs(during.width-reversed.width) < 1,count,h.open,h.querySelector('input').value];
  });
  assert.deepEqual(result,[true,true,true,0,true,'Draft']);
  assert.equal(await h.locator('.lg-surface').count(),1);
  await h.evaluate(h=>h.close());
  await h.evaluate(h=>Promise.all(h.getAnimations({subtree:true}).map(a=>a.finished)));
  assert.equal(await h.evaluate(h=>h.open),false);
});

test('spotlight separates its clear opening from pointer and keyboard permissions', async ({page,base}) => {
  await mountFields(page,base,'<button id="item">Target</button><lg-spotlight for="item" label="Guide" close-label="Exit">' +
    '<button slot="trigger">Start</button>Choose this.</lg-spotlight>');
  const h = page.locator('lg-spotlight');
  const item = page.locator('#item');
  await item.evaluate(n => {n.hits = 0; n.onclick = () => n.hits++;});
  const trigger = h.locator('[slot=trigger]');
  await trigger.click();
  const exit = h.getByRole('button',{name:'Exit'});
  assert.ok(await exit.evaluate(n=>n === document.activeElement));
  await page.keyboard.press('Tab');
  assert.ok(await exit.evaluate(n=>n === document.activeElement));
  const box = await item.boundingBox();
  await page.mouse.click(box.x+5,box.y+5);
  assert.equal(await item.evaluate(n=>n.hits),0);
  assert.ok(await trigger.evaluate(n=>n === document.activeElement));
  await h.evaluate(h=>h.setAttribute('allow-interaction',''));
  await trigger.click();
  await page.keyboard.press('Tab');
  assert.ok(await item.evaluate(n=>n === document.activeElement));
  await item.click();
  assert.equal(await item.evaluate(n=>n.hits),1);
  await page.keyboard.press('Escape');
  assert.equal(await h.evaluate(h=>h.open),false);
  assert.equal(await trigger.getAttribute('aria-expanded'),'false');
});

test('spotlight tracks moving targets, fits narrow screens and cleans up missing targets', async ({page,base}) => {
  await page.setViewportSize({width:320,height:460});
  await mountFields(page,base,'<div id="first">First</div><button id="last" style="position:absolute;bottom:8px;right:8px">Last</button>' +
    '<lg-spotlight for="first" open padding="4">Read this note.</lg-spotlight>');
  const h = page.locator('lg-spotlight');
  const ring = h.locator('.lg-spot__ring');
  await h.evaluate(h=>h.show('last'));
  const last = page.locator('#last');
  const rect = await last.boundingBox();
  assert.ok(Math.abs((await ring.boundingBox()).x-rect.x+4)<1);
  const panel = await h.getByRole('dialog').boundingBox();
  assert.ok(panel.x >= 0 && panel.x+panel.width <= 320 && panel.y+panel.height < rect.y);
  await last.evaluate(n=>n.style.transform='translate(-50px,-55px)');
  await page.waitForFunction(x=>Math.abs(document.querySelector('.lg-spot__ring').getBoundingClientRect().left-x)<1,rect.x-54);
  await last.evaluate(n=>n.remove());
  await h.locator('[role=dialog]').waitFor({state:'hidden'});
  assert.equal(await h.evaluate(h=>h.open),false);
  await h.evaluate(h=>{h.show('first'); h.remove(); document.body.append(h);});
  assert.equal(await h.evaluate(h=>h.open),false);
  await h.evaluate(h=>{h.disabled=true; h.show();});
  assert.equal(await h.evaluate(h=>h.open),false);
});

test('spotlight follows nested scrolling, dismisses clipped or hidden targets and restores its trigger', async ({page,base}) => {
  await mountFields(page,base,'<div id="clip" style="margin-top:110px;height:90px;overflow:auto">' +
    '<div style="height:30px"></div><div id="row" style="height:40px">Row</div><div style="height:200px"></div></div>' +
    '<lg-spotlight for="row" padding="0"><button slot="trigger">Start</button>Guide</lg-spotlight>');
  const h = page.locator('lg-spotlight');
  const trigger = h.locator('[slot=trigger]');
  await trigger.click();
  const clip = page.locator('#clip');
  await clip.evaluate(n=>n.scrollTop=40);
  await page.waitForFunction(()=>document.querySelector('.lg-spot__ring').offsetHeight===30);
  await clip.evaluate(n=>n.scrollTop=90);
  await h.getByRole('dialog').waitFor({state:'hidden'});
  assert.ok(await trigger.evaluate(n=>document.activeElement===n));
  await clip.evaluate(n=>n.scrollTop=0);
  await trigger.click();
  await h.evaluate(h=>h.setAttribute('for','missing'));
  assert.equal(await h.evaluate(h=>h.open),false);
  await h.evaluate(h=>{h.show('row'); h.target.style.visibility='hidden';});
  await h.getByRole('dialog').waitFor({state:'hidden'});
  assert.ok(await trigger.evaluate(n=>document.activeElement===n));
});

test('large title pins within a local scrollport and keeps one heading and native actions', async ({page,base}) => {
  await mountFields(page,base,'<form><div id="port" style="width:300px;height:200px;overflow:auto">' +
    '<div style="height:28px"></div><lg-large-title label="Photos">' +
    '<button slot="start">Back</button><h3>Albums</h3><button slot="end">Edit</button>' +
    '</lg-large-title><div style="height:600px"></div></div></form>');
  await page.emulateMedia({reducedMotion:'no-preference'});
  const title = page.locator('lg-large-title');
  const port = page.locator('#port');
  assert.equal(await title.getByRole('heading',{name:'Albums'}).count(),1);
  assert.equal(await title.getAttribute('aria-label'),'Photos');
  assert.equal(await title.locator('button').first().getAttribute('type'),'button');
  await port.evaluate(el => el.scrollTop = 56);
  await page.waitForFunction(()=>document.querySelector('lg-large-title').progress === .5);
  const middle = await title.locator('h3').evaluate(h => parseFloat(getComputedStyle(h).fontSize));
  assert.ok(middle > 18 && middle < 32);
  await port.evaluate(el => el.scrollTop = 160);
  await page.waitForFunction(()=>document.querySelector('lg-large-title').collapsed);
  const rect = await title.locator('h3').boundingBox();
  const box = await port.boundingBox();
  assert.ok(Math.abs(rect.x + rect.width/2 - box.x - box.width/2) < 2);
  assert.ok(Math.abs(rect.y + rect.height/2 - box.y - 26) < 2);
  const edit = title.getByRole('button',{name:'Edit'});
  await edit.evaluate(b => b.addEventListener('click',()=>b.previousElementSibling.textContent = 'Details'));
  await edit.press('Enter');
  assert.equal(await title.getByRole('heading',{name:'Details'}).count(),1);
  await port.evaluate(el => el.scrollTop = 0);
  await page.waitForFunction(()=>document.querySelector('lg-large-title').progress === 0);
  assert.equal(await title.locator('h3').evaluate(h=>getComputedStyle(h).fontSize),'32px');
});

test('large title follows document scroll, an inset, long RTL labels and reduced motion on reconnect', async ({page,base}) => {
  await page.setViewportSize({width:320,height:480});
  await mountFields(page,base,'<div style="height:90px"></div><lg-large-title dir="rtl" style="--lg-title-top:12px">' +
    '<a href="#back" slot="start">A long back link</a><h2>A very long title that cannot fit in a small space</h2>' +
    '<button slot="end">Next</button></lg-large-title><div style="height:900px"></div>');
  const title = page.locator('lg-large-title');
  await page.evaluate(()=>window.scrollTo(0,100));
  await page.waitForFunction(()=>document.querySelector('lg-large-title').collapsed);
  assert.ok(await title.evaluate(h => {
    const r = selector => h.querySelector(selector).getBoundingClientRect();
    return r('h2').right <= r('a').left && r('h2').left >= r('button').right &&
      Math.abs(r('.lg-title__bar').top-12)<1 && document.documentElement.scrollWidth <= innerWidth;
  }));
  await title.evaluate(h => {
    const port = document.createElement('div');
    port.style.cssText = 'overflow:auto;height:168px;width:230px';
    const rows = document.createElement('div');
    rows.style.height = '500px';
    h.before(port);
    h.style.removeProperty('--lg-title-top');
    port.append(h,rows);
  });
  assert.equal(await title.evaluate(h=>h.progress),0);
  assert.equal(await title.locator('.lg-surface').count(),1);
  await title.evaluate(h=>h.parentElement.scrollTop=68);
  await page.waitForFunction(()=>document.querySelector('lg-large-title').collapsed);
  assert.ok(await title.evaluate(h=>h.parentElement.scrollWidth <= h.parentElement.clientWidth));
});

(async () => {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let failed = 0;
  for (const { name, fn } of tests) {
    const page = await browser.newPage({ locale: 'en-US' });
    // Page visits must never depend on the GitHub API.
    await page.route(GITHUB_API, route => route.abort());
    // Do not count automated visits in production analytics.
    await page.route('https://tongji.giantaccel.com/**', route => route.abort());
    page.setDefaultTimeout(8000);
    try {
      await fn({ page, base });
      console.log(`ok   ${name}`);
    } catch (e) {
      failed++;
      console.log(`FAIL ${name}\n     ${e.message}`);
    }
    await page.close();
  }
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
})();
