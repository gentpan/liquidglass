import { languages, route } from './languages.mjs';

const elements = {
  switch: 'checkbox', slider: 'range', segmented: 'radios', button: 'press', panel: 'card',
  navbar: 'current', menubar: 'menus', toast: 'notify', dock: 'dock', lens: 'wrap',
};
const site = 'https://liquidglass.dev';
const entries = Object.entries(languages);
const markdown = html => html.replaceAll(/<\/?code>/g, '`').replaceAll('&lt;', '<').replaceAll('&gt;', '>')
  .replaceAll('&amp;', '&').replaceAll(/<a href="([^"]+)">([^<]+)<\/a>/g, '[$2]($1)');
const text = (strings, name) => markdown(strings['docs.' + name]);
const link = (title, url) => `[${title}](${url})`;

export function guide(code, messages, repo) {
  const lang = languages[code];
  const home = site + route(code);
  const docs = site + route(code, true);
  const h = key => text(messages, key);
  const picker = entries.map(([id, entry]) => id === code ? `**${entry.name}**` :
    link(entry.name, id === 'en' ? '../README.md' : id + '.md')).join(' · ');
  const components = Object.entries(elements).map(([tag, key]) => {
    const element = {menubar: '`lg-menubar` + `lg-menu`', toast: '`lg-toast` / `toast()`'}[tag] ?? '`lg-' + tag + '`';
    return '- ' + link(element, docs + '#' + tag) + ' — ' + h(key);
  });
  return [
    '# Liquid Glass for the Web', picker, lang.intro,
    [link(messages['nav.home'], home), link(messages['nav.playground'], home + '#playground'), link(h('docs'), docs), link(h('api'), docs + '#api')].join(' · '),
    `[![${lang.alt}](../images/alpine-social.jpg)](${home})`,
    '## ' + h('install'), h('load'),
    `\`\`\`html
<script type="module" src="${site}/lib/components.min.js"></script>
<lg-switch checked>Wi-Fi</lg-switch>
<lg-slider value="40" label="${messages.ui.labels.Volume}"></lg-slider>
\`\`\``,
    '## ' + h('images'), h('source'),
    `\`\`\`html
<div data-lg-backdrop="img" style="position:relative;padding:2rem">
  <img src="photo.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
  <lg-navbar>
    <a href="/" aria-current="page">${messages['nav.home']}</a>
    <a href="/docs/">${h('docs')}</a>
  </lg-navbar>
</div>
\`\`\``,
    '## ' + h('components'), components.join('\n'),
    '## ' + h('api'), h('create'),
    `\`\`\`js
import { createGlass } from '${site}/lib/liquid-glass.js'

const target = document.querySelector('[data-lg-backdrop]')
const lens = createGlass(target, { x: 24, y: 12, width: 120, height: 72, radius: 36 })
lens.update({ x: 96 })
target.addEventListener('dblclick', () => lens.destroy(), { once: true })
\`\`\``,
    [link(h('optics'), docs + '#optics'), link(h('theme'), docs + '#theming'), link('WebGL', docs + '#webgl'), link('TypeScript', repo + '/tree/main/lib')].join(' · '),
    '## ' + h('support'), lang.support, h('limit'),
    '## ' + h('skill'), h('agent'),
    '```sh\ncurl -fsSL https://liquidglass.dev/install-skill.sh | sh\n```',
    '## ' + h('credits'), messages['footer.note'], '[MIT](../LICENSE) · [Lucide](https://lucide.dev) · [Aave Labs](https://aave.com/design/building-glass-for-the-web)',
  ].join('\n\n') + '\n';
}

export function discovery(code, messages, repo) {
  const lang = languages[code];
  const home = site + route(code);
  const docs = site + route(code, true);
  const english = code === 'en';
  const resources = [['install', 'Installation'], ['backdrops', 'Image backdrops'], ['optics', 'Lens parameters'],
    ['api', 'JavaScript API'], ['webgl', 'WebGL'], ['support', 'Browser support'], ['skill', 'Agent skill']];
  const sections = resources.map(([id, title]) => {
    const key = {backdrops: 'images', webgl: null}[id];
    return '- ' + link(english || key === null ? title : text(messages, key || id), docs + '#' + id);
  });
  return [
    '# Liquid Glass for the Web', '', '> ' + lang.intro, '',
    lang.support,
    '', '## ' + (english ? 'Documentation' : text(messages, 'docs')), '',
    '- ' + link(lang.home, home), '- ' + link(lang.docs, docs), '- ' + link(english ? 'Playground' : messages['nav.playground'], home + '#playground'),
    ...sections, '- ' + link('components.min.js', site + '/lib/components.min.js'),
    '- ' + link('GitHub', repo), '- ' + link('MIT', repo + '/blob/main/LICENSE'),
    '', '## ' + (english ? 'Languages' : messages.ui.language), '',
    ...entries.map(([id, entry]) => '- ' + link(entry.name, site + route(id) + 'llms.txt')), '',
  ].join('\n');
}
