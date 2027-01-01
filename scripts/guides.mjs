import { languages, route } from './languages.mjs';
import { readme } from './readme.mjs';

const elements = {
  switch: 'checkbox', slider: 'range', segmented: 'radios', button: 'press', 'action-button': 'actionHelp', 'slide-confirm': 'slideHelp', sheet: 'sheetHelp', popover: 'popHelp',
  input: 'inputHelp', search: 'searchHelp', select: 'selectHelp', dialog: 'dialogHelp', tabbar: 'tabbarHelp',
  datepicker: 'datepickerHelp', carousel: 'carouselHelp', accordion: 'accordionHelp',
  'scroll-area': 'scroll-areaHelp', 'context-menu': 'context-menuHelp', stepper: 'stepperHelp', progress: 'progressHelp',
  checkbox: 'checkboxHelp', 'radio-group': 'radio-groupHelp', 'range-slider': 'range-sliderHelp',
  timepicker: 'timepickerHelp', tooltip: 'tooltipHelp', spinner: 'spinnerHelp',
  counter: 'counterHelp', badge: 'badgeHelp', toolbar: 'toolbarHelp', sidebar: 'sidebarHelp',
  'speed-dial': 'speed-dialHelp', 'glass-group': 'glass-groupHelp',
  'swipe-actions': 'swipe-actionsHelp', chip: 'chipHelp', textarea: 'textareaHelp', picker: 'pickerHelp',
  'reorder-list': 'reorder-listHelp', 'page-control': 'page-controlHelp', 'command-palette': 'command-paletteHelp',
  'pull-refresh': 'pull-refreshHelp', 'edit-menu': 'edit-menuHelp',
  morph: 'morphHelp', spotlight: 'spotlightHelp', 'large-title': 'large-titleHelp', 'text-magnifier': 'text-magnifierHelp',
  'token-input': 'token-inputHelp', calendar: 'calendarHelp', submenu: 'submenuHelp', 'selection-list': 'selection-listHelp',
  'split-view': 'split-viewHelp', palette: 'paletteHelp', 'nav-stack': 'nav-stackHelp',
  'image-viewer': 'image-viewerHelp', 'control-center': 'control-centerHelp', 'transform-box': 'transform-boxHelp',
  'pin-input': 'pin-inputHelp', 'split-button': 'split-buttonHelp', tabs: 'tabsHelp',
  'media-controls': 'media-controlsHelp', 'notification-stack': 'notification-stackHelp', dial: 'dialHelp',
  panel: 'card',
  navbar: 'current', menubar: 'menus', toast: 'notify', dock: 'dock', lens: 'wrap',
};
const site = 'https://liquidglass.dev';
const entries = Object.entries(languages);
// Repository links in the README point directly at files, without the site's cache key.
const markdown = html => html.replaceAll(/\.js\?v=(?:controls|contours)-\d+"/g, '.js"').replaceAll(/<\/?code>/g, '`').replaceAll('&lt;', '<').replaceAll('&gt;', '>')
  .replaceAll('&amp;', '&').replaceAll(/<a href="([^"]+)"(?: download)?>([^<]+)<\/a>/g, '[$2]($1)');
const text = (strings, name) => markdown(strings['docs.' + name]);
const link = (title, url) => `[${title}](${url})`;

export function guide(code, messages) {
  const lang = languages[code];
  const copy = readme[code];
  const home = site + route(code);
  const docs = site + route(code, true);
  const h = key => text(messages, key);
  const picker = entries.map(([id, entry]) => id === code ? `**${entry.name}**` :
    link(entry.name, id === 'en' ? '../README.md' : id + '.md')).join(' · ');
  const components = Object.entries(elements).map(([tag, key]) => {
    const element = {menubar: '`lg-menubar` + `lg-menu`', toast: '`lg-toast` / `toast()`'}[tag] ?? '`lg-' + tag + '`';
    return '- ' + link(element, docs + '#' + tag) + ' — ' + (copy.components?.[tag] ?? messages['fx.' + key] ?? h(key));
  });
  return [
    '# Liquid Glass for the Web', picker, copy.intro ?? lang.intro,
    [link(messages['nav.home'], home), link(h('showcase'), home + '#components'), link(messages['nav.playground'], home + '#playground'),
      link(h('docs'), docs), link(h('api'), docs + '#api'), link(h('skill'), '../skill/liquid-glass-web/SKILL.md')].join(' · '),
    `[![${lang.alt}](../images/alpine-social.jpg)](${home})`,
    '## ' + h('install'), copy.try,
    `\`\`\`html
<!doctype html>
<html lang="${lang.tag}">
<meta charset="utf-8">
<title>Liquid Glass</title>
<script type="module" src="${site}/lib/components.min.js?v=contours-20"></script>

<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="${messages.ui.labels.Volume}"></lg-slider>
<lg-segmented value="week" label="${messages.ui.labels.Range}">
  <button value="day">${messages['demo.Day']}</button>
  <button value="week">${messages['demo.Week']}</button>
</lg-segmented>
\`\`\``,
    link(messages['pg.title'], home + '#playground') + ' — ' + messages['pg.lede'],
    '## ' + copy.files, h('load'), h('self'), copy.pin, h('types'),
    '## ' + (copy.images ?? h('images')), h('source'), copy.photo,
    `\`\`\`html
<style>
  .hero { position: relative; padding: 3rem; }
  .hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
<div class="hero" data-lg-backdrop="img">
  <img src="photo.jpg" alt="">
  <lg-navbar>
    <a href="${home}" aria-current="page">${messages['nav.home']}</a>
    <a href="${docs}">${h('docs')}</a>
  </lg-navbar>
</div>
\`\`\``,
    `![${copy.menu}](../.github/menubar.jpg)`,
    '## ' + h('components'), components.join('\n'),
    [link(h('optics'), docs + '#optics'), link(h('theme'), docs + '#theming'), link(h('a11y'), docs + '#a11y')].join(' · '),
    '## ' + h('theme'), h('shapes'),
    [
      '- ' + h('smallControls') + ' (K = 1.16) · `lg-switch`, `lg-slider`, `lg-segmented`, `lg-button`, `lg-action-button`, `lg-search`',
      '- ' + h('navigationBars') + ' (K = 1.34) · `lg-navbar`, `lg-tabbar`, `lg-tabs`, `lg-toolbar`, `lg-dock`',
      '- ' + h('panel') + ' (K = 1.46) · `lg-panel`',
    ].join('\n'),
    h('shapeParts'),
    '<details>\n<summary>' + h('shapeExamples') + '</summary>\n\n' +
      ['page-control','pull-refresh','morph','counter','progress','badge','pin-input','spotlight','text-magnifier','transform-box']
        .map(tag => '- ' + link('`lg-' + tag + '`', docs + '#' + tag) + ' — ' + h('shape-' + tag)).join('\n') +
      '\n\n</details>',
    '<details>\n<summary>' + h('shapeKept') + '</summary>\n\n`lg-checkbox`, `lg-dial`, `lg-glass-group`, `lg-lens`, `lg-scroll-area`, `lg-spinner`\n\n</details>',
    h('shapeFallback'), h('shapeOverride'), h('cornerK'),
    '## ' + h('api'), markdown(messages['how.f1.text']), h('create'), copy.lens,
    `\`\`\`js
import { createGlass } from '${site}/lib/liquid-glass.js?v=contours-20'

const photo = document.querySelector('.hero > img')
const lens = createGlass(photo, { x: 40, y: 20, width: 160, height: 96, radius: 48 })
lens.update({ x: 120 })
photo.addEventListener('dblclick', () => lens.destroy(), { once: true })
\`\`\``,
    [
      '- `mapWidth`, `mapHeight` — ' + h('mapSize'),
      '- `mapRadius` — ' + h('mapRadius'),
      '- `mapScale` — ' + h('mapScale'),
    ].join('\n'),
    h('map'), h('mapShape'), h('encoding'),
    '## ' + link('WebGL', docs + '#webgl'), h('webgl'), copy.video,
    '## ' + h('support'), h('engines'), h('arbitrary'), h('limit'),
    link('`lg-panel`', docs + '#panel') + ' — ' + h('blur'),
    '## ' + h('skill'), h('agent'), copy.install,
    '```sh\ncurl -fsSL https://liquidglass.dev/install-skill.sh | sh\n```',
    copy.prompt,
    '## ' + copy.dev,
    '```sh\nnpm ci\nnpx playwright install chromium\nnpm run build\nnpm test\npython3 skill/liquid-glass-web/scripts/serve.py . 4180\n```',
    link(lang.name, 'http://localhost:4180' + route(code)) + ' · ' + link(h('docs'), 'http://localhost:4180' + route(code, true)),
    copy.build, copy.sync,
    '## ' + h('credits'), h('license').replace('MIT', link('MIT', '../LICENSE')).replace('(https://lucide.dev)', '(https://lucide.dev) (ISC)'),
    copy.rights,
  ].join('\n\n') + '\n';
}

export function discovery(code, homeSections, docSections, repo) {
  const lang = languages[code];
  const copy = lang.llms;
  const home = site + route(code);
  const docs = site + route(code, true);
  const heading = id => docSections.get(id).replace(/<(lg-[a-z-]+)>/g, '`$1`');
  // Toast is documented under the toast() helper rather than an element tag.
  const components = [...docSections]
    .filter(([id, name]) => id === 'toast' || /<lg-[a-z-]+>/.test(name))
    .map(([id]) => [id, heading(id) + (id === 'toast' ? ' · `lg-toast`' : '')]);
  const sections = [
    ['install', heading('install')],
    ['react', heading('react')],
    ['vue', heading('vue')],
    ['backdrops', copy.backdrops],
    ['theming', heading('theming')],
    ...components,
    ['optics', heading('optics')],
    ['api', heading('api') + ' · createGlass'],
    ['map-options', 'createGlass · mapWidth, mapHeight, mapRadius, mapScale'],
    ['render-lens-map', 'renderLensMap(options, scale, encoding)'],
    ['webgl', 'WebGL · createGlassRenderer'],
    ['support', heading('support')],
    ['a11y', heading('a11y')],
    ['skill', heading('skill') + ' · liquid-glass-web'],
  ];
  return [
    '# Liquid Glass for the Web', '', '> ' + copy.summary, '',
    copy.usage, '', copy.fallback, '',
    '```html',
    `<script type="module" src="${site}/lib/components.min.js?v=contours-20"></script>`,
    '<lg-switch checked>Wi-Fi</lg-switch>',
    '```',
    '', '## ' + copy.docs, '',
    '- ' + link(lang.home, home), '- ' + link(lang.docs, docs), '- ' + link(copy.playground, home + '#playground'),
    '- ' + link(homeSections.get('components'), home + '#components'),
    '- ' + link(homeSections.get('how'), home + '#how'),
    ...sections.map(([id, title]) => '- ' + link(title, docs + '#' + id)),
    '- ' + link('components.min.js', site + '/lib/components.min.js?v=contours-20'),
    '- ' + link('TypeScript · components.d.ts', site + '/lib/components.d.ts'),
    '- ' + link('GitHub', repo), '- ' + link('MIT', repo + '/blob/main/LICENSE'),
    '', '## ' + copy.languages, '',
    ...entries.map(([id, entry]) => '- ' + link(entry.name, site + route(id) + 'llms.txt')), '',
  ].join('\n');
}
