import { discovery, guide } from './guides.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { parse, parseFragment } from 'parse5';
import { languages, route } from './languages.mjs';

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
  'Save changes': 'fx.save', 'Slide to confirm': 'fx.slide', 'Bottom sheet': 'fx.sheetTitle', Popover: 'fx.popTitle',
  Home: 'nav.home', Docs: 'nav.docs', Day: 'demo.Day', Week: 'demo.Week', Month: 'demo.Month',
  Continue: 'demo.Continue', 'Not now': 'demo.Notnow', Details: 'demo.Details',
  Shanghai: 'demo.Shanghai', 'Cloudy · 24°': 'demo.Cloudy24',
  Overview: 'demo.Overview', Specs: 'demo.Specs', Buy: 'demo.Buy',
  File: 'demo.File', Edit: 'demo.Edit', 'New Window': 'demo.NewWindow', 'Open…': 'demo.Open', Close: 'demo.Close',
  'Saved to Photos': 'example.saved', 'New message': 'example.message',
};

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
      if (name !== 'label' && name !== 'aria-label') continue;
      const attr = loc.attrs[name];
      edits.push([attr.startOffset, attr.endOffset, `${name}="${escape(lookup(value))}"`]);
    }
    if (node.nodeName === '#text') {
      const value = node.value.trim();
      if (value && !['Liquid Glass', 'Glass', 'Wi-Fi', '…'].includes(value)) {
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
      let label = labels[attrs[name]];
      if (name === 'label' && attrs['data-trigger']) label = messages[attrs['data-trigger']];
      if (name === 'aria-label' && attrs.id === 'pg-share') label = messages.ui.share;
      if (label) attr(name, label);
    }
    for (const [name, key] of Object.entries({ 'pending-label': 'pending', 'success-label': 'done', 'error-label': 'retry', 'handle-label': 'resize' })) {
      if (attrs[name]) attr(name, messages['fx.' + key]);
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
          .replaceAll('{{stars}}', '59')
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
