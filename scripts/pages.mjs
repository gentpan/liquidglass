import { discovery, guide } from './guides.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { parse, parseFragment } from 'parse5';
import { languages, route } from './languages.mjs';
import { formatStars } from './stars.mjs';

const editions = Object.entries(languages);
const origin = 'https://liquidglass.dev';
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const url = (code, docs) => origin + route(code, docs);

// Keep the machine-readable section names in sync with the translated headings.
function sectionNames(html) {
  const names = new Map();
  const content = node => node.value ?? (node.childNodes ?? []).map(content).join('');
  function visit(node, section) {
    const id = node.attrs?.find(attr => attr.name === 'id')?.value;
    if (node.tagName === 'section') section = id;
    const anchor = node.tagName === 'h2' ? section : node.tagName === 'h3' && id;
    if (anchor) names.set(anchor, content(node).trim().replace(/\s+/g, ' '));
    for (const child of node.childNodes ?? []) visit(child, section);
  }
  visit(parse(html));
  return names;
}

function metadata(code, docs, pkg, repo, sections) {
  const lang = languages[code];
  const title = docs ? lang.docs : lang.home;
  const description = docs ? lang.summary : lang.intro;
  const keywords = 'Liquid Glass, ' + (docs ? lang.docsKeywords : lang.homeKeywords);
  const canonical = url(code, docs);
  const image = origin + '/images/alpine-social.jpg';
  const project = {
    '@type': 'SoftwareSourceCode', '@id': origin + '/#source', name: 'Liquid Glass for the Web',
    codeRepository: repo, programmingLanguage: 'JavaScript', version: pkg.version,
    license: repo + '/blob/main/LICENSE', url: url(code, false), description: lang.intro,
  };
  const schema = {
    '@context': 'https://schema.org', '@type': docs ? 'TechArticle' : 'WebPage',
    '@id': canonical + '#page', url: canonical, name: title, headline: title, description,
    inLanguage: lang.tag, image, keywords, about: project,
    hasPart: Array.from(sections, ([id, name]) => ({
      '@type': 'WebPageElement', name, url: canonical + '#' + id,
    })),
    isPartOf: { '@type': 'WebSite', name: 'Liquid Glass for the Web', url: origin + '/',
      inLanguage: editions.map(([, entry]) => entry.tag) },
    ...(docs ? {isBasedOn: url(code, false)} : {relatedLink: url(code, true)}),
  };
  const meta = (name, content) => `<meta ${name.startsWith('og:') ? 'property' : 'name'}="${name}" content="${escape(content)}">`;
  return [
    `<title>${escape(title)}</title>`, meta('description', description), meta('keywords', keywords),
    `<link rel="canonical" href="${canonical}">`,
    ...editions.map(([id, entry]) => `<link rel="alternate" hreflang="${entry.tag}" href="${url(id, docs)}">`),
    `<link rel="alternate" hreflang="x-default" href="${url('en', docs)}">`,
    meta('og:type', docs ? 'article' : 'website'), meta('og:site_name', project.name), meta('og:url', canonical),
    meta('og:locale', lang.locale), ...editions.filter(([id]) => id !== code).map(([, entry]) => meta('og:locale:alternate', entry.locale)),
    meta('og:title', title), meta('og:description', description), meta('og:image', image),
    meta('og:image:width', '1200'), meta('og:image:height', '630'), meta('og:image:alt', lang.alt),
    meta('twitter:card', 'summary_large_image'), meta('twitter:title', title), meta('twitter:description', description),
    meta('twitter:image', image), meta('twitter:image:alt', lang.alt),
    `<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`,
  ].join('\n');
}

function languageMenu(code, docs) {
  return editions.map(([id, lang]) =>
    `<a class="squircle" role="menuitemradio" aria-checked="${code === id}" tabindex="-1" data-locale="${id}" lang="${lang.tag}" hreflang="${lang.tag}" href="${route(id, docs)}">` +
    `<img class="locale__flag squircle" src="/assets/flags/${lang.flag}.svg" width="20" height="15" alt="">${lang.name}` +
    '<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg?v=alpine-1#check"/></svg></a>'
  ).join('\n            ');
}

// Only translate visible text, accessible names and the two toast messages.
// Keep identifiers, CSS, form values, shortcuts and JS event names intact.
const sampleKeys = {
  'Glass tones': 'fx.track', Angle: 'fx.angle', Undo: 'demo.Undo', Studio: 'fx.studio',
  'Mix ready': 'fx.mixReady', 'New comment': 'fx.comment', 'Take saved': 'fx.take',
  'The new mix is ready to play. Listen for the softer ending.': 'fx.mixBody',
  'Mia added a note at 0:12 about the bell melody.': 'fx.commentBody',
  'Take 03 is now in your library.': 'fx.takeBody',
  'Verification code':'fx.pin-inputTitle', 'More save options':'fx.saveOptions',
  'Save a copy':'fx.saveCopy', 'Export':'fx.exportFile',
  'Image viewer': 'fx.image-viewerTitle', 'Control centre': 'fx.control-centerTitle', 'Transform box': 'fx.transform-boxTitle',
  'Zoom in': 'fx.zoomIn', 'Zoom out': 'fx.zoomOut', 'Scale': 'fx.scale',
  'Rotate': 'fx.rotate', 'On': 'fx.on', 'Off': 'fx.off',
  Brightness: 'sc.control.display',
  'Split view': 'fx.split-viewTitle', 'Colour palette': 'fx.paletteTitle', 'Navigation stack': 'fx.nav-stackTitle',
  'Albums': 'fx.albums', 'Preview': 'fx.preview', 'Accent colour': 'fx.accentColour',
  'Black': 'fx.black', 'Graphite': 'fx.graphite', 'Silver': 'fx.silver',
  'White': 'fx.white', 'Midnight blue': 'fx.midnight', 'Indigo blue': 'fx.indigo',
  'Cobalt': 'fx.cobalt', 'Blue': 'fx.blue', 'Settings': 'fx.settings',
  'Appearance': 'fx.appearance', 'Notifications': 'fx.notifications', 'Sounds': 'fx.sounds',
  'Reminders': 'fx.reminders', 'Back': 'fx.back', 'Resize panes': 'fx.resizePanes',
  'Add a tag': 'fx.addTag', 'Move to': 'fx.moveTo', 'Selection list': 'fx.selection-listTitle', Calendar: 'fx.calendarTitle',
  'Text size': 'fx.textSize', Spotlight: 'fx.spotlightTitle', 'Start guide': 'fx.startGuide',
  'Choose this view or jump to the next one.': 'fx.tour', Library: 'fx.library',
  'Scroll to the top': 'fx.top', 'Scroll to the end': 'fx.bottom',
  'The lake reflects every peak and cloud.': 'fx.zoomText', 'Select a word': 'fx.tryZoom',
  'Reorder list': 'fx.reorder-listTitle', Move: 'fx.move', 'Page control': 'fx.page-controlTitle',
  'Command palette': 'fx.command-paletteTitle', 'Search commands': 'fx.commands',
  'Pull to refresh': 'fx.pull-refreshTitle', Refresh: 'fx.refresh', Refreshing: 'fx.refreshing', Retry: 'fx.retry',
  'Edit menu': 'fx.edit-menuTitle', Copy: 'fx.copy', 'Select all': 'fx.selectAll', Highlight: 'fx.highlight',
  'Glass bends the light at its edges.': 'fx.editText',
  'Swipe actions': 'fx.swipe-actionsTitle', Chip: 'fx.chipTitle', 'Text area': 'fx.textareaTitle',
  'Wheel picker': 'fx.pickerTitle', Archive: 'fx.archive', Remove: 'fx.remove', Reset: 'fx.reset',
  'Write a note': 'fx.note', 'Time unit': 'fx.unit', Seconds: 'fx.seconds', Minutes: 'fx.minutes', Hours: 'fx.hours',
  Counter: 'fx.counterTitle', Badge: 'fx.badgeTitle', Toolbar: 'fx.toolbarTitle', Sidebar: 'fx.sidebarTitle',
  'Speed dial': 'fx.speed-dialTitle', 'Glass group': 'fx.glass-groupTitle', 'More actions': 'fx.moreActions',
  'Toggle sidebar': 'fx.toggleSidebar', Spacing: 'fx.spacing',
  Checkbox: 'fx.checkboxTitle', 'Radio group': 'fx.radio-groupTitle', 'Range slider': 'fx.range-sliderTitle',
  'Time picker': 'fx.timepickerTitle', Tooltip: 'fx.tooltipTitle', Spinner: 'fx.spinnerTitle',
  Minimum: 'fx.minimum', Maximum: 'fx.maximum', Loading: 'fx.loading', 'File size and modification date': 'fx.viewDetails',
  'Scroll area': 'fx.scroll-areaTitle', 'Context menu': 'fx.context-menuTitle', Stepper: 'fx.stepperTitle', Progress: 'fx.progressTitle',
  Increase: 'fx.increase', Decrease: 'fx.decrease',
  'Date picker': 'fx.datepickerTitle', Carousel: 'fx.carouselTitle', Accordion: 'fx.accordionTitle',
  Previous: 'fx.prev', Next: 'fx.next',
  'Search': 'fx.searchTitle', 'Text input': 'fx.inputTitle', 'Select': 'fx.selectTitle', 'Dialog': 'fx.dialogTitle',
  'Tab bar': 'fx.tabbarTitle', 'Search components': 'fx.query', 'Clear': 'fx.clear', 'All': 'fx.all',
  'Scope': 'fx.scope', 'No results': 'fx.empty', 'Fields': 'fx.fields', 'Overlays': 'fx.overlays',
  'Project name': 'fx.project', 'Rename': 'fx.rename', 'Mountain': 'fx.mountain', 'City': 'fx.city',
  'Sea': 'fx.sea', 'Action button': 'fx.actionTitle', 'Sheet': 'fx.sheetTitle', 'Save': 'fx.save',
  'Save changes': 'fx.save', 'Slide to confirm': 'fx.slide', 'Bottom sheet': 'fx.sheetTitle', Popover: 'fx.popTitle',
  Home: 'nav.home', Docs: 'nav.docs', Day: 'demo.Day', Week: 'demo.Week', Month: 'demo.Month',
  Continue: 'demo.Continue', 'Not now': 'demo.Notnow', Details: 'demo.Details',
  Shanghai: 'demo.Shanghai', 'Cloudy · 24°': 'demo.Cloudy24',
  Overview: 'demo.Overview', Specs: 'demo.Specs', Buy: 'demo.Buy',
  File: 'demo.File', Edit: 'demo.Edit', 'New Window': 'demo.NewWindow', 'Open…': 'demo.Open', Close: 'demo.Close',
  'Saved to Photos': 'example.saved', 'New message': 'example.message',
};

const exampleLabels = [
  'placeholder', 'data-title', 'back-label', 'data-scope', 'scope-label', 'empty-label',
  'all-label', 'clear-label', 'previous-label', 'next-label', 'increase-label', 'decrease-label',
  'start-label', 'end-label', 'expand-label', 'collapse-label', 'remove-label', 'close-label',
  'zoom-in-label', 'zoom-out-label', 'reset-label', 'scale-label', 'rotate-label', 'on-label',
  'off-label', 'menu-label', 'data-group', 'archive-label', 'undo-label',
];

function translateSample(source, kind, messages) {
  const lookup = value => {
    const key = sampleKeys[value];
    const text = key ? messages[key] : messages.ui.labels[value === 'Time range' ? 'Range' : value];
    if (!text) throw new Error('Missing example translation for ' + value);
    return text;
  };
  if (kind === 'js') {
    return source.replace(/\btoast\('([^']+)'/g, (_, message) =>
      'toast(' + JSON.stringify(lookup(message)).replaceAll('<', '\\u003c'));
  }
  if (kind !== 'html') return source;

  const edits = [];
  function visit(node) {
    if (node.tagName === 'script' || node.tagName === 'style') return;
    const loc = node.sourceCodeLocation;
    for (const { name, value } of node.attrs ?? []) {
      if ((name === 'alt' && !sampleKeys[value]) || value === 'Wi-Fi') continue;
      if (!['alt', 'label', 'aria-label', ...exampleLabels, 'handle-label', 'pending-label', 'error-label'].includes(name)) continue;
      const attr = loc.attrs[name];
      edits.push([attr.startOffset, attr.endOffset, `${name}="${escape(lookup(value))}"`]);
    }
    if (node.nodeName === '#text') {
      const value = node.value.trim();
      if (value && !['Liquid Glass', 'Glass', 'Wi-Fi', '…', '↑', '↓', '−', '+', '20'].includes(value)) {
        const text = node.value.replace(value, () => escape(lookup(value)));
        edits.push([loc.startOffset, loc.endOffset, text]);
      }
    }
    for (const child of node.childNodes ?? []) visit(child);
  }
  visit(parseFragment(source, { sourceCodeLocationInfo: true }));
  return replaceRanges(source, edits);
}

function replaceRanges(source, edits) {
  for (const [from, to, text] of edits.sort((a, b) => b[0] - a[0])) {
    source = source.slice(0, from) + text + source.slice(to);
  }
  return source;
}


function translate(html, code, messages) {
  const edits = [];
  const lang = languages[code];
  const labels = {
    ...messages.ui.labels,
    [languages.en.alt]: lang.alt,
    [languages.en.playgroundAlt]: lang.playgroundAlt,
    [languages.en.lensAlt]: lang.lensAlt,
  };
  function visit(node) {
    const attrs = Object.fromEntries((node.attrs ?? []).map(({name, value}) => [name, value]));
    const loc = node.sourceCodeLocation;
    if (node.tagName === 'script' && attrs['data-code']) {
      const start = loc.startTag.endOffset;
      const end = loc.endTag.startOffset;
      edits.push([start, end, translateSample(html.slice(start, end), attrs['data-code'], messages)]);
      return;
    }
    function attr(name, value) {
      const {startOffset, endOffset} = loc.attrs[name];
      edits.push([startOffset, endOffset, `${name}="${escape(value)}"`]);
    }
    for (const name of ['aria-label', 'label', 'alt']) {
      let label = labels[attrs[name] === 'Time range' ? 'Range' : attrs[name]] ?? messages[sampleKeys[attrs[name]]];
      if (name === 'label' && attrs['data-trigger']) label = messages[attrs['data-trigger']];
      if (name === 'aria-label' && attrs.id === 'pg-share') label = messages.ui.share;
      if (label) attr(name, label);
    }
    for (const [name, key] of Object.entries({ 'pending-label': 'pending', 'success-label': 'done', 'error-label': 'retry', 'handle-label': 'resize' })) {
      if (attrs[name]) attr(name, messages[sampleKeys[attrs[name]]] ?? messages['fx.' + key]);
    }
    for (const name of exampleLabels) {
      const translated = messages[sampleKeys[attrs[name]]] ?? (name === 'data-title' && labels[attrs[name]]);
      if (translated) attr(name, translated);
    }
    if (attrs.srcset) attr('srcset', attrs.srcset.replaceAll(/(^|,\s*)(?:\.\.\/)?images\//g, '$1/images/'));
    if (attrs.class === 'brand') attr('href', route(code));
    // The static lens controls share their labels with the live playground.
    if (node.tagName === 'label') {
      const param = node.parentNode.attrs.find(attr => attr.name === 'data-prop')?.value;
      if (param) {
        const text = messages.ui.params[param];
        if (!text) throw new Error(`Missing parameter label: ${code}/${param}`);
        edits.push([loc.startTag.endOffset, loc.endTag.startOffset, escape(text)]);
      }
    }
    const key = attrs['data-i18n'];
    if (key) {
      if (!messages[key] || !loc.endTag) throw new Error(`Invalid translation: ${code}/${key}`);
      edits.push([loc.startTag.endOffset, loc.endTag.startOffset, messages[key]]);
      return;
    }
    for (const child of node.childNodes ?? []) visit(child);
  }
  visit(parse(html, {sourceCodeLocationInfo: true}));
  html = replaceRanges(html, edits);
  // Leave document-relative links such as docs/#lens and ../#playground within this language.
  return html.replace(/(href|src)="(?:\.\.\/)?(assets|images|lib)\//g, '$1="/$2/');
}

async function output(path, text) {
  const existing = await readFile(path, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
  });
  if (existing === text) return;
  if (process.argv.includes('--check')) throw new Error(`${path} is stale. Run npm run build.`);
  await mkdir(dirname(path), {recursive: true});
  await writeFile(path, text);
}

export async function buildPages(pkg, repo) {
  const templates = await Promise.all(['header', 'footer'].map(part => readFile('scripts/partials/' + part + '.html', 'utf8')));
  const { count } = JSON.parse(await readFile('scripts/stars.json', 'utf8'));
  const starsText = formatStars(count);
  const urls = [];
  const homeSections = new Map();
  for (const docs of [false, true]) {
    const source = await readFile(docs ? 'docs/index.html' : 'index.html', 'utf8');
    for (const [code, lang] of editions) {
      const messages = code === 'en' ? {} : {
        ...(await import(`../assets/locales/${code}.js`)).default,
        ...(docs ? (await import(`../assets/locales/${code}.docs.js`)).default : {}),
      };
      let html = source.replace('<html lang="en">', `<html lang="${lang.tag}">`);
      for (const [idx, part] of ['header', 'footer'].entries()) {
        const marker = `<!-- shared ${part} -->`;
        const from = html.indexOf(marker);
        const to = html.indexOf(`<!-- /shared ${part} -->`);
        if (from < 0 || to < from) throw new Error(`Missing shared ${part} markers`);
        const content = templates[idx].replaceAll('{{root}}', docs ? '../' : '')
          .replaceAll('{{docs}}', docs ? './' : 'docs/')
          .replaceAll('{{current}}', docs ? ' aria-current="page"' : '')
          .replace('{{language}}', lang.name).replace('{{flag}}', lang.flag)
          .replaceAll('{{languageLabel}}', messages.ui?.language ?? 'Language')
          .replace('{{starsLabel}}', messages.ui?.stars ?? '{{stars}} stars')
          .replace('{{stars}}', String(count)).replace('{{starsText}}', starsText)
          .replace('{{languages}}', languageMenu(code, docs));
        html = html.slice(0, from + marker.length) + '\n' + content + html.slice(to);
      }
      if (code !== 'en') html = translate(html, code, messages);
      const sections = sectionNames(html);
      if (!docs) homeSections.set(code, sections);
      html = html.replace(/<title>[\s\S]+?(?=<meta name="theme-color")/, () => metadata(code, docs, pkg, repo, sections) + '\n');
      await output(route(code, docs).slice(1) + 'index.html', html);
      if (docs) {
        if (code !== 'en') await output('readme/' + code + '.md', guide(code, messages));
        await output(route(code).slice(1) + 'llms.txt', discovery(code, homeSections.get(code), sections, repo));
      }
      urls.push(`  <url><loc>${url(code, docs)}</loc></url>`);
    }
  }
  await output('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n');
}
