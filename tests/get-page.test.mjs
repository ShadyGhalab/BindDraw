import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
const read = path => readFileSync(path, 'utf8');

test('the download page links every platform, and never CrazyGames', () => {
  const page = read('dist/get/index.html');
  assert.match(page, /href="https:\/\/apps\.apple\.com\/app\/id6758377109"/);
  assert.match(page, /href="https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.tendonlife\.invisibleink[^"]*"/);
  assert.match(page, /href="https:\/\/play\.blinddraw\.ink\/"/);
  assert.match(page, /href="https:\/\/discord\.com\/discovery\/applications\/1576140849870405772"/);
  for (const id of ['iphone', 'ipad', 'mac', 'watch', 'tv', 'android', 'web', 'discord']) assert.match(page, new RegExp('data-platform="' + id + '"'));
  assert.doesNotMatch(page, /crazygames/i);
});

test('the download page carries its preview, pad, QR code and share card', () => {
  const page = read('dist/get/index.html');
  assert.match(page, /<video[^>]+src="\/get\/preview\.mp4"/);
  assert.match(page, /data-pad-canvas/);
  assert.match(page, /property="og:image" content="https:\/\/blinddraw\.ink\/get\/share-card\.jpg"/);
  assert.match(page, /name="twitter:card" content="summary_large_image"/);
  for (const file of ['preview.mp4', 'preview-poster.jpg', 'qr.svg', 'share-card.jpg']) assert.ok(existsSync('dist/get/' + file), file);
  assert.ok(statSync('dist/get/preview.mp4').size < 2_000_000, 'preview video stays small');
});

test('the download page is reachable from the nav, the footer, the sitemap and /download', () => {
  const home = read('dist/index.html');
  assert.match(home, /href="\/get\/"[^>]*class="btn btn--primary btn--sm"/);
  assert.match(home, />Get the app</);
  assert.match(read('dist/sitemap.xml'), /https:\/\/blinddraw\.ink\/get\//);
  assert.match(read('dist/download/index.html'), /\/get\//);
});
