// liquidglass.dev page behaviour: language, code blocks, demos, playground.
import './header.js?v=locales-2';
import { toast, renderLensMap } from '../lib/components.min.js?v=controls-16';
import { notifyCopy } from './toast/notify.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

// Localized pages can wait on a language pack. Fit the lens before that wait.
const lens = $('.hero__lens');
if (lens) {
  let currentSize = 0;
  function sizeLens({ width, height }) {
    const size = Math.round(Math.min(300, width * .34, height * .62));
    if (!size || size === currentSize) return;
    lens.configure({ width: size, height: size });
    currentSize = size;
  }
  sizeLens(lens.getBoundingClientRect());
  new ResizeObserver(([entry]) => sizeLens(entry.contentRect)).observe(lens);
}
const { t, localLabel } = await import('./i18n.js?v=regions-2');

for (const demo of $$('.fx-count')) {
  const number = $('lg-counter,lg-badge', demo);
  const [minus, plus] = $$('button', demo);
  minus.addEventListener('click', () => { number.value = Math.max(0, number.value - 1); });
  plus.addEventListener('click', () => { number.value += 1; });
}
for (const tools of $$('lg-toolbar,lg-speed-dial,lg-swipe-actions')) {
  if (tools.closest('lg-edit-menu')) continue;
  tools.addEventListener('select', e => toast(e.detail.item.textContent.trim(), { duration: 1400 }));
}
for (const demo of $$('.fx-type')) {
  const sample = $('strong',demo);
  const size = $('output',demo);
  const [decrease,increase] = $$('button[value]',demo);
  for (const button of [decrease,increase]) {
    button.addEventListener('click',() => {
      const next = Number(size.value) + Number(button.value);
      size.value = String(next);
      sample.style.setProperty('--sample-size',next+'px');
      decrease.disabled = next <= 14;
      increase.disabled = next >= 32;
    });
  }
}
for (const demo of $$('.fx-guide')) {
  const guide = $('lg-spotlight',demo);
  const views = $$('.fx-guide-views button',demo);
  for (const view of views) {
    view.addEventListener('click',() => {
      for (const item of views) item.setAttribute('aria-pressed',String(item === view));
      guide.close();
      guide.setAttribute('for',view.id);
    });
  }
  $('button[value=next]',guide).addEventListener('click',() => {
    guide.show(views.find(item => item !== guide.target).id);
  });
}
for (const port of $$('.fx-title-scroll')) {
  $('[slot=start]',port).addEventListener('click',() => { port.scrollTop = port.scrollHeight; });
  $('[slot=end]',port).addEventListener('click',() => { port.scrollTop = 0; });
}
for (const demo of $$('.fx-zoom')) {
  const text = $('p',demo);
  $('button',demo).addEventListener('click',() => {
    const node = text.firstChild;
    const words = typeof Intl.Segmenter === 'function'
      ? [...new Intl.Segmenter(document.documentElement.lang,{granularity:'word'}).segment(node.data)].filter(w=>w.isWordLike) : [];
    // Choose a complete word on one line even when CJK text wraps mid-word.
    const probe = document.createRange();
    const candidates = words.filter(w => {
      probe.setStart(node,w.index);
      probe.setEnd(node,w.index+w.segment.length);
      return probe.getClientRects().length === 1;
    });
    const word = candidates[Math.floor(candidates.length/3)];
    text.focus({preventScroll:true});
    if (word) getSelection().setBaseAndExtent(node,word.index,node,word.index+word.segment.length);
    else getSelection().selectAllChildren(text);
    $('lg-text-magnifier',demo).show();
  });
}
for (const demo of $$('.fx-selection:not(.fx-zoom)')) {
  const menu = $('lg-edit-menu',demo);
  const text = $('[slot="target"]',menu);
  const selectAll = () => {
    text.focus({preventScroll:true});
    getSelection().selectAllChildren(text);
    menu.show();
  };
  $(':scope > button',demo).addEventListener('click',selectAll);
  menu.addEventListener('select',async e => {
    const {value, range} = e.detail;
    if (value === 'all') return selectAll();
    if (value === 'copy') {
      try {
        await navigator.clipboard.writeText(e.detail.text);
        notifyCopy(t().copied,true);
      } catch {
        notifyCopy(t().manual,false);
      }
    } else if (value === 'highlight') {
      const mark = document.createElement('mark');
      mark.append(range.extractContents());
      range.insertNode(mark);
      getSelection().removeAllRanges();
    }
  });
}
for (const demo of $$('.fx-chip-set')) {
  const chips = $$('lg-chip',demo);
  const reset = $(':scope > button',demo);
  reset.addEventListener('click', () => {
    for (const chip of chips) {
      chip.selected = chip.hasAttribute('selected');
      if (!chip.isConnected) demo.insertBefore(chip,reset);
    }
  });
}
for (const demo of $$('.fx-group-demo')) {
  const group = $('lg-glass-group', demo);
  const slider = $('lg-slider', demo);
  slider.addEventListener('input', () => group.setAttribute('gap', slider.value));
  group.addEventListener('click', e => {
    const item = e.target.closest('button');
    if (!item) return;
    for (const button of $$('button', group)) button.setAttribute('aria-pressed', String(button === item));
  });
}

for (const demo of $$('.fx-progress')) {
  const bar = $('lg-progress', demo);
  const stepper = $('lg-stepper', demo);
  stepper.addEventListener('input', () => { if (Number.isFinite(stepper.value)) bar.value = stepper.value; });
}
for (const menu of $$('lg-context-menu')) {
  const trigger = $('[slot="trigger"]', menu);
  trigger.addEventListener('click', () => menu.show());
  menu.addEventListener('select', e => { trigger.textContent = e.detail.item.textContent; });
}

/* ---------------------------------------------------------------- code blocks */

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function spans(src, re, tokens) {
  let out = '';
  let last = 0;
  for (const m of src.matchAll(re)) {
    out += esc(src.slice(last, m.index));
    const token = tokens[m.slice(1).findIndex(value => value !== undefined)];
    out += typeof token === 'function' ? token(m[0]) : `<span class="tok-${token}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(src.slice(last));
}

// Each capture group corresponds to a token style or a nested language.
const JS_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(import|from|export|default|const|let|var|function|return|new|if|else|await|async|for|of|class|extends)\b|\b(true|false|null|undefined|\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\()|([A-Za-z_$][\w$]*)(?=\s*:)|(<\/?[A-Za-z][\w-]*(?:\s[^<>]*?)?\/?>)|(?<=>)([^<>{}\n]+)(?=<\/)|([A-Za-z_$][\w$]*)|([+*/%=!<>&|?-]+)/g;
const highlightJS = (src) => spans(src, JS_RE, ['com', 'str', 'key', 'num', 'fn', 'attr', highlightTag, esc, 'var', 'op']);

const CSS_RE = /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|([\w-]+)(?=\s*:)|(-?\d+(?:\.\d+)?(?:px|%|s|ms|deg|rem|em)?)|(\.[\w-]+)/g;
const highlightCSS = (src) => spans(src, CSS_RE, ['com', 'str', 'attr', 'num', 'key']);

const SH_RE = /((?:^|(?<=\s))#[^\n]*)|("[^"]*"|'[^']*'|https?:\/\/\S+)|((?:^|(?<=\| ))[\w.-]+)|((?<=\s)--?[\w-]+)/gm;
const highlightSH = (src) => spans(src, SH_RE, ['com', 'str', 'key', 'attr']);

function highlightTag(tag) {
  if (tag.startsWith('<!--')) return `<span class="tok-com">${esc(tag)}</span>`;
  const m = tag.match(/^<(\/?)([\w-]+)([\s\S]*?)(\/?)>$/);
  if (!m) return esc(tag);
  const attrs = m[3].replace(/([^\s=]+)(=)("[^"]*"|'[^']*'|[^\s"'>]+)?|([^\s=]+)|(\s+)/g, (all, name, eq, value, bare, ws) => {
    if (ws) return ws;
    if (bare) return `<span class="tok-attr">${esc(bare)}</span>`;
    const attr = `<span class="tok-attr">${esc(name)}</span><span class="tok-op">=</span>`;
    if (!value) return attr;
    if (value.startsWith('{') && value.endsWith('}')) return attr + highlightJS(value);
    return attr + `<span class="tok-str">${esc(value)}</span>`;
  });
  return `&lt;${m[1]}<span class="tok-tag">${m[2]}</span>${attrs}${m[4]}&gt;`;
}

function highlightHTML(src) {
  let out = '';
  let last = 0;
  const re = /<!--[\s\S]*?-->|<\/?[\w-]+(?:\s[^<>]*?)?\/?>/g;
  for (const m of src.matchAll(re)) {
    const text = src.slice(last, m.index);
    const render = m[0] === '</script>' ? highlightJS : m[0] === '</style>' ? highlightCSS : esc;
    out += render(text);
    out += highlightTag(m[0]);
    last = m.index + m[0].length;
  }
  return out + esc(src.slice(last));
}

const HIGHLIGHT = { html: highlightHTML, js: highlightJS, css: highlightCSS, bash: highlightSH };
const LABEL = { html: 'HTML', js: 'JavaScript', css: 'CSS', bash: 'Terminal' };
const CODE_ICON = { html: 'code-html', js: 'code-js', css: 'code-js', bash: 'terminal' };

function renderSource(element, source, kind) {
  const highlighted = (HIGHLIGHT[kind] ?? esc)(source);
  const numbered = source.includes('\n');
  element.classList.toggle('numbered', numbered);
  // Insert only empty markers. The source retains its own whitespace, even
  // inside multiline tokens, and soft wraps never receive an extra number.
  let line = 0;
  element.innerHTML = numbered ? highlighted.replace(/^/gm, () =>
    `<span class="code__line" aria-hidden="true" data-line="${++line}"></span>`
  ) : highlighted;
}

function dedent(text) {
  const lines = text.replace(/<\\\//g, '</').replace(/^\s*\n/, '').replace(/\n\s*$/, '').split('\n');
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(indent)).join('\n');
}

function bindCopy(button, label, getText, fallback) {
  const setLabel = () => {
    button.title = label();
    button.setAttribute('aria-label', button.title);
  };
  setLabel();
  const icon = button.querySelector('svg');
  const check = icon.cloneNode(true);
  check.querySelector('use').setAttribute('href', ICONS + '#check');
  icon.classList.add('t-icon');
  check.classList.add('t-icon');
  const slot = document.createElement('span');
  slot.className = 't-icon-swap';
  icon.replaceWith(slot);
  slot.append(icon, check);
  button.classList.add('t-copy');
  let timer;
  button.addEventListener('click', async () => {
    const text = getText();
    clearTimeout(timer);
    button.classList.remove('is-copied');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      fallback(text);
      notifyCopy(t().manual, false);
      return;
    }
    button.classList.add('is-copied');
    timer = setTimeout(() => button.classList.remove('is-copied'), 1500);
    notifyCopy(t().copied, true);
  });
}

export function codeBlock(code, kind, title) {
  const figure = document.createElement('figure');
  figure.className = 'code squircle';
  figure.innerHTML = `<figcaption class="code__bar">
    <span class="code__title"><svg aria-hidden="true"><use href="${ICONS}#${CODE_ICON[kind] ?? 'code-html'}"/></svg><span></span></span>
    <button type="button" class="code__copy squircle"><svg class="icon" aria-hidden="true"><use href="${ICONS}#copy"/></svg></button>
  </figcaption><pre><code></code></pre>`;
  const label = figure.querySelector('.code__title span');
  const button = figure.querySelector('.code__copy');
  const codeEl = figure.querySelector('code');
  const set = (src) => {
    figure.dataset.source = src;
    renderSource(codeEl, src, kind);
  };
  set(code);
  label.textContent = title || LABEL[kind] || '';
  bindCopy(button, () => t().copy, () => figure.dataset.source, () => {
    // Keep the code selectable even when clipboard access is denied.
    const range = document.createRange();
    range.selectNodeContents(codeEl);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  });
  figure.update = set;
  return figure;
}

const ICONS = new URL('icons.svg?v=alpine-1', import.meta.url).href;
for (const script of $$('script[type="text/plain"][data-code]')) {
  script.replaceWith(codeBlock(dedent(script.textContent), script.dataset.code, script.dataset.title));
}

/* ---------------------------------------------------------------- demos */

if (lens) {
  const controls = $('.hero__control');
  const sliders = $$('lg-slider', controls);
  const defaults = sliders.map(slider => slider.value);
  for (const slider of sliders) {
    const row = slider.parentElement;
    const key = row.dataset.prop;
    const output = $('output', row);
    const input = $('input', slider);
    input.id = slider.id + '-input';
    input.removeAttribute('aria-label');
    slider.addEventListener('input', () => {
      output.value = slider.value;
      lens.configure({ [key]: slider.value });
    });
  }
  $('.studio-title button', controls).addEventListener('click', () => {
    sliders.forEach((slider, index) => {
      slider.value = defaults[index];
      slider.dispatchEvent(new Event('input'));
    });
  });
}

// On small line icons a full dome bends individual strokes. Keep the centre clear.
for (const dock of $$('lg-dock')) {
  dock.lens?.update({ bezel: .36, curvature: 3, refraction: 11, specular: .65 });
}
for (const menu of $$('lg-menubar lg-menu')) {
  menu.lens?.update({ bezel: .2, refraction: 3, chroma: 0 });
}

// Keep repeated taps from stacking notifications over the controls.
for (const stage of $$('.scene-desktop, .scene-game, .scene-notify, #toast-demo')) {
  let current;
  let note = 0;
  const notify = (text, icon = 'check') => {
    current?.close();
    current = toast(text, { container: stage, icon });
  };
  $('#notify-trigger, #toast-demo-button', stage)?.addEventListener('click', () => {
    const list = t().notifications;
    notify(list[note++ % list.length], 'bell');
  });
  for (const button of $$('lg-dock button, .hud lg-button', stage)) {
    button.addEventListener('click', () => notify(button.getAttribute('aria-label') || button.textContent.trim()));
  }
  stage.addEventListener('select', (e) => {
    if (e.target.matches('lg-menu')) notify(e.detail.item.firstChild.textContent);
  });
}

for (const demo of $$('.fx-transform')) {
  const box = $('lg-transform-box', demo);
  const readout = $('output', demo);
  const update = () => {
    const { scale, rotation } = box.value;
    readout.value = `${Math.round(scale * 100)}% · ${Math.round(rotation)}°`;
  };
  box.addEventListener('input', update);
  $('.fx-transform__tools button', demo).addEventListener('click', () => {
    box.reset();
    update();
  });
  new ResizeObserver(update).observe(box);
  update();
}

for (const albums of $$('.fx-albums')) {
  const split = albums.closest('lg-split-view');
  const print = $('.fx-print', split);
  albums.addEventListener('click', e => {
    const chosen = e.target.closest('button[data-photo]');
    if (!chosen) return;
    for (const button of $$('button', albums)) button.setAttribute('aria-pressed', button === chosen);
    print.dataset.photo = chosen.dataset.photo;
    $('output', print).textContent = chosen.textContent;
    if (split.compact) split.active = 'end';
  });
}

for (const example of $$('.fx-folder')) {
  example.addEventListener('select', e => {
    if (e.target.matches('lg-menu')) $('output',example).textContent = e.detail.item.textContent;
  });
}

const player = $('.player');
if (player) {
  const tracks = [['Blue Hour', 'anime'], ['City Lights', 'city'], ['Low Tide', 'beach']];
  const [prev, play, next] = $$('.player__controls button', player);
  const progress = $('lg-slider', player);
  let track = 0;
  let timer;
  const skip = (direction) => {
    track = (track + direction + tracks.length) % tracks.length;
    const [title, art] = tracks[track];
    $('.player__meta b', player).textContent = title;
    $('.player__art', player).src = new URL(`../images/${art}-1200.jpg`, import.meta.url).href;
    progress.value = 0;
  };
  prev.addEventListener('click', () => skip(-1));
  next.addEventListener('click', () => skip(1));
  const labelPlayback = () => play.setAttribute('aria-label', localLabel(timer ? 'Pause' : 'Play'));
  play.addEventListener('click', () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    } else {
      timer = setInterval(() => {
        if (progress.value >= 100) skip(1);
        else progress.value += 1;
      }, 1000);
    }
    labelPlayback();
    $('use', play).setAttribute('href', ICONS + (timer ? '#pause' : '#play'));
  });
}

/* A disclosure on narrow screens shares its links with desktop navigation. */
const toggle = $('.nav-toggle');
const chapters = $('#doc-links');
if (toggle) {
  const menu = document.getElementById(toggle.getAttribute('aria-controls'));
  const compact = matchMedia('(max-width: 960px)');
  function setOpen(open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      const current = (chapters && $('a[aria-current]', chapters)) ?? $('a[aria-current]', menu);
      (current ?? $('a', menu)).focus();
    }
  }
  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  const dismiss = (e) => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  };
  document.addEventListener('pointerdown', dismiss);
  document.addEventListener('focusin', dismiss);
  // A single mobile disclosure includes the site links and the existing chapter list.
  function layoutMenu() {
    setOpen(false);
    if (!chapters) return;
    if (compact.matches) menu.append(chapters);
    else $('.docs').prepend(chapters);
  }
  compact.addEventListener('change', layoutMenu);
  layoutMenu();
}

const anchors = $$('a[href^="#"]', chapters ?? $('#site-links'));
const sections = anchors.map((a) => document.getElementById(a.hash.slice(1)));
const headerNav = $('.home .topbar__links lg-navbar');
let active;
function trackSection() {
  // An explicit destination stays selected through scrolling and hover previews.
  // A visit without a section link follows the visible section instead.
  const pinned = headerNav ? anchors.findIndex(a => a.hash === location.hash) : -1;
  // Chapters are in document order. Locate the last one above the header
  // without measuring every chapter on every scroll event.
  let low = 0;
  let high = sections.length;
  while (pinned < 0 && low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sections[mid].getBoundingClientRect().top <= 120) low = mid + 1;
    else high = mid;
  }
  const index = pinned >= 0 ? pinned : low - 1;
  if (headerNav) {
    const current = Math.max(0, index);
    if (anchors[current].getAttribute('aria-current') === 'location') return;
    if (!anchors[current].hasAttribute('aria-current')) headerNav.setCurrent(current);
    anchors[current].setAttribute('aria-current', 'location');
    return;
  }
  // The last sections can reach the bottom of the page before they reach the header.
  let next = anchors[index];
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
    const target = anchors.findIndex(a => a.hash === location.hash);
    next = target >= 0 && sections[target].getBoundingClientRect().top >= $('.topbar').offsetHeight
      ? anchors[target] : anchors.at(-1);
  }
  if (active === next) return;
  // Account for group headings and translated links that wrap onto two lines.
  const from = active && next ? active.offsetTop - next.offsetTop : 0;
  active?.removeAttribute('aria-current');
  active = next;
  if (!active) return;
  active.style.setProperty('--slide-from', from + 'px');
  active.setAttribute('aria-current', 'location');
  const sidebar = active.parentElement;
  if (!sidebar.clientHeight) return;
  const top = active.offsetTop;
  const bottom = top + active.offsetHeight;
  if (top < sidebar.scrollTop) sidebar.scrollTop = top;
  else if (bottom > sidebar.scrollTop + sidebar.clientHeight) sidebar.scrollTop = bottom - sidebar.clientHeight;
}
addEventListener('hashchange', trackSection);
addEventListener('scroll', trackSection, { passive: true });
addEventListener('resize', trackSection);
trackSection();

const brightness = $('#brightness');
brightness?.addEventListener('input', () => {
  $('[data-brightness]').textContent = `${Math.round(brightness.value)}%`;
  $('.scene-control').style.setProperty('--brightness', (30 + brightness.value) / 100);
});
$('.cc lg-segmented')?.addEventListener('change', (event) => {
  $('.cc').dataset.appearance = event.detail.value;
});

const clock = $('[data-clock]');
if (clock) {
  const tick = () => {
    const format = new Intl.DateTimeFormat(document.documentElement.lang, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
    clock.textContent = format.format(new Date()).replace(',', '');
  };
  tick();
  setInterval(tick, 30000);
}

/* ---------------------------------------------------------------- playground */

const pgLens = $('#pg-lens');
if (pgLens) {
  const demoImage = new URL($('img', pgLens).getAttribute('src'), 'https://liquidglass.dev/').href;
  const defaults = { width: 240, height: 160, radius: 80, refraction: 28, bezel: 0.6, curvature: 4, chroma: 0.15, blur: 0, specular: 0.5 };
  const params = { ...defaults };
  const RANGES = {
    width: [120, 360, 2],
    height: [80, 280, 2],
    radius: [0, 140, 1],
    refraction: [0, 60, 1],
    bezel: [0.1, 1, 0.05],
    curvature: [1.5, 8, 0.5],
    chroma: [0, 0.5, 0.01],
    blur: [0, 8, 0.5],
    specular: [0, 1, 0.05],
  };
  // Encode only the known numeric controls. Avoid sharing unrelated tracking parameters.
  const search = new URLSearchParams(location.search);
  const share = $('#pg-share');
  const shareField = $('.share-url');
  function clearShare() {
    shareField.hidden = true;
    share.classList.remove('is-copied');
  }
  bindCopy(share, () => t().share, () => {
    clearShare();
    const url = new URL(location.pathname, location.origin);
    url.hash = 'playground';
    for (const [key, value] of Object.entries(params)) {
      if (value !== defaults[key]) url.searchParams.set(key, value);
    }
    return url.href;
  }, url => {
    shareField.value = url;
    shareField.hidden = false;
    shareField.focus();
    shareField.select();
  });

  const box = $('#pg-params');
  const map = $('#pg-map');
  const code = codeBlock('', 'html', 'HTML');
  $('#pg-code').append(code);

  for (const [key, [min, max, step]] of Object.entries(RANGES)) {
    const row = document.createElement('div');
    row.className = 'param';
    const id = `pg-${key}`;
    row.innerHTML = '<label></label><output></output>';
    const slider = document.createElement('lg-slider');
    slider.className = 'squircle';
    const raw = search.get(key);
    const value = Number(raw);
    if (raw?.trim() && Number.isFinite(value) && value >= min && value <= max) params[key] = value;
    Object.entries({ min, max, step, value: params[key], label: key, id }).forEach(([k, v]) => slider.setAttribute(k, v));
    row.append(slider);
    box.append(row);
    params[key] = slider.value; // the native range snaps to its step
    const label = row.querySelector('label');
    const out = row.querySelector('output');
    const input = slider.querySelector('input');
    input.id = id + '-input';
    input.removeAttribute('aria-label');
    label.htmlFor = input.id;
    out.htmlFor.add(input.id);
    label.textContent = t().params[key];
    out.textContent = params[key];
    slider.addEventListener('input', () => {
      params[key] = Number(slider.value);
      out.textContent = params[key];
      update();
    });
  }

  $('#pg-reset').addEventListener('click', () => {
    Object.assign(params, defaults);
    for (const [key, value] of Object.entries(defaults)) {
      const slider = $('#pg-' + key);
      slider.value = value;
      $('output', slider.parentNode).value = value;
    }
    update();
  });

  // Refraction strength, blur and chroma change the filter, not the displacement texture.
  let lastMap;
  function drawMap() {
    const dpr = window.devicePixelRatio || 1;
    const width = Math.round(map.clientWidth * dpr);
    const height = Math.round(map.clientHeight * dpr);
    const key = [width, height, params.width, params.height, params.radius, params.bezel, params.curvature, params.specular].join('|');
    if (key === lastMap) return;
    lastMap = key;
    map.width = width;
    map.height = height;
    const ctx = map.getContext('2d');
    ctx.fillStyle = 'rgb(128,128,128)';
    ctx.fillRect(0, 0, map.width, map.height);
    const { canvas } = renderLensMap(params, 1);
    const s = Math.min(map.width / canvas.width, map.height / canvas.height) * 0.86;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, (map.width - canvas.width * s) / 2, (map.height - canvas.height * s) / 2, canvas.width * s, canvas.height * s);
  }

  let frame = 0;
  function update() {
    clearShare();
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      pgLens.configure(params);
      drawMap();
      const attrs = Object.entries(params)
        .map(([k, v]) => `${k}="${v}"`)
        .join('\n  ');
      code.update(`<script type="module" src="https://liquidglass.dev/lib/components.min.js?v=controls-16"></script>

<lg-lens
  ${attrs}>
  <img src="${demoImage}"
       style="display:block;width:100%" alt="">
</lg-lens>`);
    });
  }
  update();
  new ResizeObserver(() => {
    if (!frame) drawMap();
  }).observe(map);
}

// Demo actions stay local. The component owns cancellation and reset timing.
for (const control of $$('[data-demo-task]')) {
  if (control.matches('lg-pull-refresh')) {
    control.addEventListener('success', () => {
      const list = control.scroller;
      list.prepend(list.lastElementChild);
      list.scrollTop = 0;
    });
  }
  control.action = signal => new Promise(resolve => {
    const id = setTimeout(resolve, 950);
    signal.addEventListener('abort', () => { clearTimeout(id); resolve(); }, { once: true });
  });
}

// Keep WebGL optional. No GPU context or extra module until the demo is requested.
$('#fx-start')?.addEventListener('click', async ({ currentTarget: start }) => {
  const stage = start.parentElement;
  const output = $('canvas', stage);
  const input = $('input', stage);
  start.disabled = true;
  try {
    const { createGlassRenderer } = await import('../lib/glass-webgl.js?v=controls-16');
    const source = document.createElement('canvas');
    source.width = 1440;
    source.height = 576;
    const paint = source.getContext('2d');
    paint.fillStyle = '#111';
    paint.fillRect(0, 0, source.width, source.height);
    paint.fillStyle = '#075ce5';
    for (let x = -576; x < 1440; x += 72) {
      paint.beginPath();
      paint.moveTo(x, 0);
      paint.lineTo(x+576, 576);
      paint.lineTo(x+608, 576);
      paint.lineTo(x+32, 0);
      paint.fill();
    }
    paint.fillStyle = 'white';
    paint.font = '800 284px system-ui';
    paint.textAlign = 'center';
    paint.fillText('Glass', 720, 388);
    const renderer = createGlassRenderer(output, source);
    const draw = () => {
      const w = output.clientWidth;
      const h = output.clientHeight;
      const size = h * 0.72;
      const gap = w * (0.22 - Number(input.value) * 0.003);
      renderer.setLenses([-1, 1].map(side => ({
        x: (w - size + side * (size + gap)) / 2, y: (h-size)/2,
        width: size, height: size, radius: size/2, squircle: true,
        refraction: size*0.18, specular: 0.95, bezel: 0.56, chroma: 0.04,
        depth: .4, dispersion: .18, specularSecondary: .6, reflection: .7,
        blur: size*0.014, blurGradient: 'top',
      })));
      renderer.setMergeDistance(size * 0.56);
      renderer.render();
    };
    start.hidden = true;
    output.hidden = input.parentElement.hidden = false;
    input.addEventListener('input', draw);
    new ResizeObserver(draw).observe(output);
    draw();
    input.focus({ preventScroll: true });
  } catch {
    start.hidden = true;
    stage.lastElementChild.hidden = false;
  }
});

// The tab bar changes the same image that its glass surface samples.
for (const bar of $$('lg-tabbar[data-views]')) {
  const photo = $('.stage__img', bar.closest('.fx-views'));
  const images = { mountain: 'alpine.webp', city: 'city-1200.jpg', sea: 'beach-1200.jpg' };
  bar.addEventListener('change', () => {
    photo.src = new URL('../images/' + images[bar.value], import.meta.url).href;
  });
}
for (const dialog of $$('lg-dialog[data-rename]')) {
  const input = $('lg-input', dialog);
  const output = dialog.previousElementSibling;
  dialog.addEventListener('open', () => {
    input.value = output.textContent;
    input.focus({ preventScroll: true });
    input.control.select();
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'save') output.textContent = input.value;
  });
}

for (const example of $$('.fx-action-pair')) {
  const button = $('lg-split-button',example);
  const feedback = $('output',example);
  const confirm = e => {
    feedback.textContent = '✓ ' + e.detail.item.textContent.trim();
  };
  button.addEventListener('primary', confirm);
  button.addEventListener('select', confirm);
}
