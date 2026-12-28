import { readFile, writeFile } from 'node:fs/promises';
import { build, transform } from 'esbuild';

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const repo = pkg.repository.url.replace(/^git\+|\.git$/g, '');
const source = await readFile('lib/components.js', 'utf8');
const output = 'lib/components.min.js';

// JS minification leaves the embedded stylesheet untouched. Only transform a static literal.
const literal = source.match(/const CSS = `([^`\\]*)`;/);
if (!literal || literal[1].includes('${')) throw new Error('Expected a static CSS template in components.js');
const css = await transform(literal[1], { loader: 'css', minifyWhitespace: true });
const { outputFiles } = await build({
  stdin: {
    contents: source.replace(literal[0], () => `const CSS = ${JSON.stringify(css.code.trim())};`),
    sourcefile: 'components.js',
    resolveDir: 'lib',
  },
  bundle: true,
  format: 'esm',
  minify: true,
  target: 'es2021',
  banner: { js: `/*! Liquid Glass v${pkg.version} | ${repo} | MIT | Toast icons by Lucide (ISC) */` },
  write: false,
});

const code = outputFiles[0].text;
if (process.argv.includes('--check')) {
  if (code !== await readFile(output, 'utf8')) throw new Error(`${output} is stale. Run npm run build.`);
} else {
  await writeFile(output, code);
  console.log(`${output} (${Buffer.byteLength(code)} bytes)`);
}

// The standalone favicon cannot inherit CSS variables from the page.
const styles = await readFile('assets/site.css', 'utf8');
const action = styles.match(/--action:\s*(#[\da-f]{6});/i)?.[1];
const icon = await readFile('assets/favicon.svg', 'utf8');
const iconColor = /(<svg\b[^>]*\scolor=")#[\da-f]{6}"/i;
if (!action || !iconColor.test(icon)) throw new Error('Missing homepage action color or SVG logo color.');
const branded = icon.replace(iconColor, `$1${action}"`);
if (branded !== icon) {
  if (process.argv.includes('--check')) throw new Error('Logo color is stale. Run npm run build.');
  await writeFile('assets/favicon.svg', branded);
}

// Keep the static pages usable without JavaScript. Edit the two shared fragments in scripts/partials.
const header = await readFile('scripts/partials/header.html', 'utf8');
const footer = await readFile('scripts/partials/footer.html', 'utf8');
for (const path of ['index.html', 'docs/index.html']) {
  const docs = path === 'docs/index.html';
  const html = await readFile(path, 'utf8');
  let page = html;
  for (const [name, fragment] of Object.entries({ header, footer })) {
    const start = `<!-- shared ${name} -->`;
    const end = `<!-- /shared ${name} -->`;
    const from = page.indexOf(start);
    const to = page.indexOf(end);
    if (from < 0 || to < from) throw new Error(`Missing shared ${name} markers in ${path}`);
    const content = fragment
      .replaceAll('{{root}}', docs ? '../' : '')
      .replaceAll('{{docs}}', docs ? './' : 'docs/')
      .replaceAll('{{current}}', docs ? ' aria-current="page"' : '');
    page = page.slice(0, from + start.length) + '\n' + content + page.slice(to);
  }
  if (page === html) continue;
  if (process.argv.includes('--check')) throw new Error(`Shared layout in ${path} is stale. Run npm run build.`);
  await writeFile(path, page);
}
