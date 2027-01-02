// The build is offline. Only the scheduled job (or an explicit local refresh)
// reads GitHub. A deployment can reapply the server's snapshot with --cached.
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { languages, route } from './languages.mjs';

const api = 'https://api.github.com/repos/gentpan/liquidglass';

export function formatStars(count) {
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid GitHub star count');
  return count.toLocaleString('en-US', {
    notation: count >= 1000 ? 'compact' : 'standard', maximumFractionDigits: 1,
  });
}

function render(html, count, text, file) {
  const label = /(<a class="btn-github [^>]* aria-label="GitHub · [^"\d]*)\d+(?=[^"]*")/g;
  const badge = /<span data-stars>[^<]*<\/span>/g;
  if (html.match(label)?.length !== 1 || html.match(badge)?.length !== 1) {
    throw new Error('Unexpected GitHub header in ' + file);
  }
  return html.replace(label, (_, prefix) => prefix + count)
    .replace(badge, '<span data-stars>' + text + '</span>');
}

export async function refreshStars(root, snapshot, { cached = false, request = fetch } = {}) {
  const saved = await readFile(snapshot, 'utf8').catch(error => {
    if (error.code !== 'ENOENT' || cached) throw error;
  });
  let count;
  if (cached) {
    count = JSON.parse(saved).count;
  } else {
    const response = await request(api, {
      headers: { 'User-Agent': 'liquidglass.dev-stars', Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error('GitHub returned HTTP ' + response.status);
    count = (await response.json()).stargazers_count;
  }
  const text = formatStars(count);

  // Validate every locale before replacing any page. Never edit a served
  // file in place, and leave its Last-Modified untouched on quiet days.
  const changes = [];
  for (const code of Object.keys(languages)) {
    for (const docs of [false, true]) {
      const file = join(root, route(code, docs), 'index.html');
      const before = await readFile(file, 'utf8');
      const after = render(before, count, text, file);
      if (after !== before) changes.push({ file, before, after });
    }
  }
  const pages = changes.length;
  const next = JSON.stringify({ count }) + '\n';
  if (!cached && saved !== next) changes.push({ file: snapshot, before: saved, after: next });

  const staged = [];
  try {
    for (const change of changes) {
      const tmp = change.file + '.' + process.pid + '.tmp';
      await writeFile(tmp, change.after, { flag: 'wx', mode: 0o644 });
      staged.push({ ...change, tmp });
    }
    for (const { file, before, tmp } of staged) {
      if (before !== undefined && await readFile(file, 'utf8') !== before) {
        throw new Error('File changed during star refresh: ' + file);
      }
      await rename(tmp, file);
    }
  } finally {
    await Promise.all(staged.map(({ tmp }) => rm(tmp, { force: true })));
  }
  return { count, pages };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const snapshot = join(process.env.STATE_DIRECTORY || 'scripts', 'stars.json');
  const { count, pages } = await refreshStars(process.cwd(), snapshot, { cached: process.argv.includes('--cached') });
  console.log('GitHub stars:', count, 'Pages updated:', pages);
}
