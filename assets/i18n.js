const defaults = {
  language: 'Language', light: 'Switch to light mode', dark: 'Switch to dark mode',
  share: 'Copy link', copy: 'Copy code', copied: 'Copied', manual: 'Select and copy',
  notifications: ['New message from Mia', 'Photos: 24 new memories', 'Your match is ready', 'AirDrop: 3 photos from Leo'],
  params: { width: 'Width', height: 'Height', radius: 'Corner radius', refraction: 'Refraction', bezel: 'Rim width', curvature: 'Curvature', chroma: 'Colour fringing', blur: 'Blur', specular: 'Highlight' },
};
const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const picker = document.querySelector('#lang-switch');
const trigger = picker.querySelector('button');
const menu = picker.querySelector('[role="menu"]');
const links = [...menu.querySelectorAll('a[hreflang]')];
const active = menu.querySelector('[aria-checked="true"]');
const code = active.dataset.locale;
const ui = code === 'en' ? defaults : (await import(`./locales/${code}.js?v=regions-2`)).default.ui;
export const t = () => ui;
export const localLabel = text => ui.labels?.[text] ?? text;

trigger.setAttribute('aria-label', ui.language + ' · ' + active.textContent);
function updateLinks() {
  for (const link of links) {
    link.setAttribute('href', link.pathname + location.search + location.hash);
  }
}
updateLinks();
window.addEventListener('hashchange', updateLinks);

function updateThemeLabel() {
  const label = root.dataset.theme === 'dark' ? t().light : t().dark;
  themeButton.title = label;
  themeButton.setAttribute('aria-label', label);
}
new MutationObserver(updateThemeLabel).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

updateThemeLabel();

function open(start) {
  menu.inert = false;
  menu.classList.remove('is-closing');
  menu.classList.add('is-open');
  trigger.setAttribute('aria-expanded', 'true');
  (start ?? active).focus();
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
    open(e.key === 'ArrowUp' ? links.at(-1) : undefined);
  }
});
menu.addEventListener('click', () => close(true));
menu.addEventListener('keydown', e => {
  const i = links.indexOf(e.target);
  const keys = { Home: 0, End: links.length - 1, ArrowDown: (i + 1) % links.length, ArrowUp: (i + links.length - 1) % links.length };
  if (e.key === ' ') {
    e.preventDefault();
    e.target.click();
  } else if (Object.hasOwn(keys, e.key)) {
    e.preventDefault();
    links[keys[e.key]].focus();
  } else if (e.key === 'Escape') close(true);
});
for (const event of ['pointerdown', 'focusin']) {
  document.addEventListener(event, e => { if (!picker.contains(e.target)) close(); });
}
