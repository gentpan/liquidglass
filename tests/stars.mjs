import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { languages, route } from '../scripts/languages.mjs';
import { refreshStars } from '../scripts/stars.mjs';

const root = await mkdtemp(join(tmpdir(), 'lg-stars-'));
const cache = join(root, 'stars.json');
const pages = new Map();
const read = file => readFile(file, 'utf8');
const refresh = (value, status = 200) => refreshStars(root, cache, {
  request: async url => {
    assert.equal(url, 'https://api.github.com/repos/gentpan/liquidglass');
    return Response.json({ stargazers_count: value }, { status });
  },
});

try {
  for (const code of Object.keys(languages)) {
    for (const docs of [false, true]) {
      const path = route(code, docs).slice(1) + 'index.html';
      const file = join(root, path);
      const original = await read(path);
      const initial = original.match(/aria-label="GitHub · [^"\d]*(\d+)/)[1];
      const expected = (value, text) => original
        .replace(/aria-label="GitHub · [^"]+"/, label => label.replace(initial, String(value)))
        .replace(/<span data-stars>[^<]+<\/span>/, '<span data-stars>' + text + '</span>');
      pages.set(file, expected);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, original);
    }
  }
  async function verify(value, text) {
    assert.equal(JSON.parse(await read(cache)).count, value);
    for (const [file, expected] of pages) assert.equal(await read(file), expected(value, text), file);
  }
  await refresh(1234);
  await verify(1234, '1.2K');
  const home = join(root, 'index.html');
  const time = (await stat(home)).mtimeMs;
  assert.equal((await refresh(1234)).pages, 0);
  assert.equal((await stat(home)).mtimeMs, time);

  for (const value of [null, -1, 12.5, '88', Number.MAX_SAFE_INTEGER + 1, undefined]) {
    await assert.rejects(refresh(value), /Invalid GitHub/);
  }
  await assert.rejects(refresh(0, 403), /HTTP 403/);
  await assert.rejects(refreshStars(root, cache, { request: async () => { throw Error('offline'); } }), /offline/);
  await verify(1234, '1.2K');

  // A bad final template must leave all earlier pages and the cache intact.
  const last = [...pages.keys()].at(-1);
  await writeFile(last, '<html></html>');
  await assert.rejects(refresh(27), /Unexpected GitHub header/);
  await writeFile(last, pages.get(last)(1234, '1.2K'));
  await verify(1234, '1.2K');

  await writeFile(home, pages.get(home)(10, '10'));
  const result = await refreshStars(root, cache, { cached: true, request: () => assert.fail('network') });
  assert.equal(result.pages, 1);
  await verify(1234, '1.2K');
  await refresh(0);
  await verify(0, '0');
  console.log('ok   daily star snapshot, localized labels, unchanged pages, decreases, failed refresh and redeploy');
} finally {
  await rm(root, { recursive: true, force: true });
}
