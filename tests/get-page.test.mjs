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

/** A JPEG's pixel size, from its first start-of-frame marker. */
function jpegSize(path) {
  const bytes = readFileSync(path);
  for (let i = 2; i < bytes.length - 9; ) {
    const marker = bytes[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: bytes.readUInt16BE(i + 7), height: bytes.readUInt16BE(i + 5) };
    i += 2 + bytes.readUInt16BE(i + 2);
  }
  throw new Error(path + ' has no frame header');
}

test('the share card states its real size and says what it shows, so social apps preview it on the first share', () => {
  const page = read('dist/get/index.html');
  const { width, height } = jpegSize('dist/get/share-card.jpg');
  assert.equal(width, 1200);
  assert.equal(height, 630);
  assert.match(page, new RegExp(`<meta property="og:image:width" content="${width}"`));
  assert.match(page, new RegExp(`<meta property="og:image:height" content="${height}"`));
  assert.match(page, /<meta property="og:image:alt" content="Invisible Ink: Draw in the dark\. Reveal the mess\.[^"]+"/);
  assert.match(page, /<meta name="twitter:image:alt" content="Invisible Ink: Draw in the dark\. Reveal the mess\.[^"]+"/);
  // Pages without a stated size leave the tags out rather than guess.
  assert.doesNotMatch(read('dist/index.html'), /og:image:(width|height|alt)/);
});
