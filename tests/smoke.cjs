// Smoke tests: the site and docs load without errors, the components behave, and the library
// can be imported outside a browser. Run with `npm test` (needs Playwright's Chromium).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const REPO_API = 'https://api.github.com/repos/gentpan/liquidglass';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };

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
    const preload = await page.locator('link[rel="modulepreload"]').evaluate(link => link.href);
    assert.equal(new URL(preload).pathname, '/lib/components.min.js');
    assert.deepEqual(modules, [preload.slice(base.length)]);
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
    '.btn': 22,
    '.playground-card': 22,
    '.cc lg-segmented': 19,
    '.cc lg-segmented button': 15,
    '.cc lg-segmented > .lg-corner': 15,
    '.cc lg-segmented > .lg-lens-shadow': 15,
    '.scene-desktop lg-menubar > .lg-surface > .lg-surface__shadow': 20,
    '.scene-desktop .lg-menu__panel > .lg-corner': 14,
    '.scene-desktop .lg-menu__panel > .lg-lens-shadow': 14,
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
    return { native, fallback: measure() };
  }, Object.keys(expected));
  for (const { selector, radius, shape } of samples.native) {
    assert.equal(radius, expected[selector], selector);
    assert.ok(['squircle', 'superellipse(2)'].includes(shape), selector);
  }
  for (const { selector, radius } of samples.fallback) {
    assert.equal(radius, 0, selector);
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
      const map = renderLensMap({ ...params, radius: outlines[0].radius, squircle: CSS.supports('corner-shape', 'squircle') }, scale, { normalizedSpecular: true });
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
  assert.deepEqual(await settings(), [39, .19, .5]);
  await page.locator('.studio-title button').click();
  assert.deepEqual(await settings(), initial);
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

test('GitHub stars refresh from the public repository and survive a failed refresh', async ({ page, base }) => {
  let requests = 0;
  await page.route(REPO_API, route => {
    requests++;
    return route.fulfill({
      status: requests === 1 ? 200 : 403,
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: requests === 1 ? { stargazers_count: 1234 } : {},
    });
  });
  await page.goto(base + '/');
  await page.waitForSelector('.btn-github[aria-label="GitHub · 1234 stars"]');
  await page.goto(base + '/docs/');
  const count = page.locator('[data-stars]');
  assert.equal(await count.textContent(), '1.2K');
  assert.equal(requests, 1);
  await page.evaluate(() => {
    const key = 'stars:/gentpan/liquidglass';
    localStorage.setItem(key, JSON.stringify({ value: 1234, time: Date.now() - 16 * 60 * 1000 }));
  });
  await Promise.all([page.waitForResponse(REPO_API), page.reload()]);
  assert.equal(requests, 2);
  assert.equal(await count.textContent(), '1.2K');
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
    assert.equal(await page.locator('#slider input').getAttribute('aria-label'), labels.Volume);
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
    for (const term of ['15', 'SVG', 'WebGL', 'components.min.js', 'type="module"', 'data-lg-backdrop="img"',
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
      'popover', 'panel', 'navbar', 'menubar', 'menu', 'toast', 'dock', 'lens']) {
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
  assert.equal(await page.locator('.hero__control [data-prop=refraction] output').textContent(), '39');
  assert.equal(await page.locator('.hero__lens').evaluate((el) => el.glass.params.refraction), 39);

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
  assert.deepEqual(result, [2, [72, 72], 0]);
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

(async () => {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let failed = 0;
  for (const { name, fn } of tests) {
    const page = await browser.newPage({ locale: 'en-US' });
    // Keep the suite offline. The star-count test overrides this route.
    await page.route(REPO_API, route => route.abort());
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
