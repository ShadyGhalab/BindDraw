import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(path, 'utf8');
test('game night page is linked and all game links resolve to catalog cards', () => {
  const page = read('dist/game-night/index.html');
  const features = read('dist/features/index.html');
  assert.match(read('dist/index.html'), /href="\/game-night\//);
  assert.match(read('dist/play-guide/index.html'), /href="\/game-night\//);
  assert.match(read('dist/sitemap.xml'), /https:\/\/blinddraw\.ink\/game-night\//);
  for (const id of ['one-phone', 'online', 'solo']) assert.match(page, new RegExp('data-plan="' + id + '"'));
  const links = [...page.matchAll(/href="\/features\/#(game-[a-z-]+)"/g)];
  assert.equal(links.length, 9);
  for (const [, id] of links) assert.ok(features.includes('id="' + id + '"'), id);
  assert.equal((features.match(/data-mode-card(?=[\s>=])/g) || []).length, 17);
  assert.equal((features.match(/data-mode-context="/g) || []).length, 17);
  assert.match(features, /id="mode-context"/);
});
test('release fingerprint is available for public verification', () => {
  assert.deepEqual(JSON.parse(read('dist/website-release.json')), JSON.parse(read('public/website-release.json')));
});
