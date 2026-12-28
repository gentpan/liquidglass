// The HTML is the English source. Only fetch the selected local translation.
const languages = {
  en: { name: 'English', flag: 'us' },
  zh: { name: '简体中文', flag: 'cn' },
  ja: { name: '日本語', flag: 'jp' },
  ko: { name: '한국어', flag: 'kr' },
  es: { name: 'Español', flag: 'es' },
  fr: { name: 'Français', flag: 'fr' },
  de: { name: 'Deutsch', flag: 'de' },
  pt: { name: 'Português', flag: 'br' },
  it: { name: 'Italiano', flag: 'it' },
};
const defaults = {
  language: 'Language', light: 'Switch to light mode', dark: 'Switch to dark mode',
  share: 'Copy link', copy: 'Copy code', copied: 'Copied', manual: 'Select and copy',
  notifications: ['New message from Mia', 'Photos: 24 new memories', 'Your match is ready', 'AirDrop: 3 photos from Leo'],
  params: { width: 'Width', height: 'Height', radius: 'Corner radius', refraction: 'Refraction', bezel: 'Bezel', curvature: 'Curvature', chroma: 'Chroma', blur: 'Frost', specular: 'Highlight' },
};
const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const picker = document.querySelector('#lang-switch');
const trigger = picker.querySelector('button');
const menu = picker.querySelector('[role="menu"]');
const english = new Map([...document.querySelectorAll('[data-i18n]')]
  .filter(el => !el.closest('.lg-nav__copy, .lg-refract'))
  .map(el => [el, el.innerHTML]));
const labels = new Map([...document.querySelectorAll('[aria-label]:not(.btn-github)')].map(el => [el, el.getAttribute('aria-label')]));
const title = document.title;
const docs = !!document.querySelector('.docs');
const selectedFlag = trigger.querySelector('img');
const flagUrl = code => new URL(`flags/${languages[code].flag}.svg`, import.meta.url).href;
const buttons = Object.entries(languages).map(([code, { name }]) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'squircle';
  button.value = code;
  button.lang = code;
  button.tabIndex = -1;
  button.setAttribute('role', 'menuitemradio');
  const flag = selectedFlag.cloneNode();
  flag.src = flagUrl(code);
  button.append(flag, name);
  button.append(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
  const icon = button.lastChild;
  icon.classList.add('icon');
  icon.setAttribute('aria-hidden', 'true');
  const check = document.createElementNS(icon.namespaceURI, 'use');
  check.setAttribute('href', new URL('icons.svg?v=alpine-1#check', import.meta.url).href);
  icon.append(check);
  menu.append(button);
  return button;
});

let messages = {};
let language = 'en';
let request = 0;
export const langListeners = [];
export const t = () => messages.ui ?? defaults;
export const localLabel = text => t().labels?.[text] ?? text;

function updateThemeLabel() {
  const label = root.dataset.theme === 'dark' ? t().light : t().dark;
  themeButton.title = label;
  themeButton.setAttribute('aria-label', label);
}
new MutationObserver(updateThemeLabel).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

async function applyLanguage(code, save = false) {
  if (!Object.hasOwn(languages, code)) code = 'en';
  const version = ++request;
  let next = {};
  if (code !== 'en') {
    try {
      const [site, manual] = await Promise.all([
        import(`./locales/${code}.js`),
        docs ? import(`./locales/${code}.docs.js`) : null,
      ]);
      next = { ...site.default, ...manual?.default };
    } catch (error) {
      console.warn('Could not load translations', error);
      return;
    }
  }
  if (version !== request) return;
  messages = next;
  language = code;
  root.lang = code === 'zh' ? 'zh-CN' : code;
  for (const [el, label] of labels) el.setAttribute('aria-label', localLabel(label));
  for (const host of document.querySelectorAll('lg-menu[data-trigger]')) {
    host.querySelector('.lg-menu__trigger').textContent = messages[host.dataset.trigger] ?? host.getAttribute('label');
  }
  for (const [el, original] of english) {
    // Only bundled strings contain markup (code, links and line breaks).
    const html = messages[el.dataset.i18n] ?? original;
    if (el.innerHTML !== html) el.innerHTML = html;
  }
  const heading = document.querySelector('h1');
  document.title = code === 'en' ? title : docs ? heading.textContent + ' — Liquid Glass' : 'Liquid Glass — ' + next['nav.components'];
  selectedFlag.src = flagUrl(code);
  trigger.querySelector('span').textContent = languages[code].name;
  trigger.setAttribute('aria-label', t().language + ' · ' + languages[code].name);
  menu.setAttribute('aria-label', t().language);
  for (const button of buttons) button.setAttribute('aria-checked', String(button.value === code));
  updateThemeLabel();
  if (save) {
    try { localStorage.setItem('lang', code); } catch {}
  }
  for (const el of document.querySelectorAll('lg-navbar, lg-segmented')) el.refresh?.();
  for (const fn of langListeners) fn();
}

function open(start) {
  menu.inert = false;
  menu.classList.remove('is-closing');
  menu.classList.add('is-open');
  trigger.setAttribute('aria-expanded', 'true');
  (start ?? buttons.find(b => b.value === language)).focus();
}
function close(restore = false) {
  if (menu.inert) return;
  trigger.setAttribute('aria-expanded', 'false');
  if (restore) trigger.focus({ preventScroll: true });
  menu.inert = true;
  menu.classList.remove('is-open');
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    menu.classList.add('is-closing');
    // Rapid open/close may cancel the transition before transitionend.
    Promise.allSettled(menu.getAnimations().map(animation => animation.finished)).then(() => {
      if (menu.inert) menu.classList.remove('is-closing');
    });
  }
}
trigger.addEventListener('click', () => menu.inert ? open() : close());
trigger.addEventListener('keydown', e => {
  if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault();
    open(e.key === 'ArrowUp' ? buttons.at(-1) : undefined);
  }
});
menu.addEventListener('click', e => {
  const item = e.target.closest('button');
  if (!item) return;
  close(true);
  applyLanguage(item.value, true);
});
menu.addEventListener('keydown', e => {
  const i = buttons.indexOf(e.target);
  const keys = { Home: 0, End: buttons.length - 1, ArrowDown: (i + 1) % buttons.length, ArrowUp: (i + buttons.length - 1) % buttons.length };
  if (Object.hasOwn(keys, e.key)) {
    e.preventDefault();
    buttons[keys[e.key]].focus();
  } else if (e.key === 'Escape') close(true);
});
for (const event of ['pointerdown', 'focusin']) {
  document.addEventListener(event, e => { if (!picker.contains(e.target)) close(); });
}
const preferred = (navigator.languages ?? [navigator.language]).map(tag => tag.split('-')[0]).find(code => Object.hasOwn(languages, code)) ?? 'en';
let initial;
try { initial = localStorage.getItem('lang'); } catch {}
applyLanguage('en');
if ((initial || preferred) !== 'en') await applyLanguage(initial || preferred);
window.addEventListener('storage', e => {
  if (e.key === 'lang' || e.key === null) applyLanguage(e.newValue || preferred);
});
