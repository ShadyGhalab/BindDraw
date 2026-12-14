import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { betaLocales, playListing, redirectPages, redirectURL } from '../scripts/generate-beta-redirects.mjs';

const read = path => readFileSync(path, 'utf8');

test('every old beta page is published as a redirect to the Google Play listing', () => {
  const pages = redirectPages();
  assert.equal(Object.keys(pages).length, 1 + Object.keys(betaLocales).length);
  for (const [file, html] of Object.entries(pages)) {
    const built = file.replace(/^public\//, 'dist/');
    assert.equal(read(file), html, file + ' is out of date: run node scripts/generate-beta-redirects.mjs');
    assert.equal(read(built), html, built);
    assert.match(html, /<meta name="robots" content="noindex">/);
    assert.match(html, /<meta http-equiv="refresh" content="0; url=https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.tendonlife\.invisibleink/);
    assert.match(html, /location\.replace\("https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.tendonlife\.invisibleink/);
    assert.ok(html.includes(`<link rel="canonical" href="${playListing}">`));
  }
});

test('each language page opens Play in that language', () => {
  assert.equal(new URL(redirectURL(null)).searchParams.get('hl'), null);
  for (const [folder, hl] of Object.entries(betaLocales)) {
    const url = new URL(redirectURL(hl));
    assert.equal(url.hostname, 'play.google.com');
    assert.equal(url.searchParams.get('id'), 'com.tendonlife.invisibleink');
    assert.equal(url.searchParams.get('hl'), hl, folder);
    assert.equal(url.searchParams.get('referrer'), 'utm_source=blinddraw.ink&utm_medium=website&utm_campaign=beta-redirect');
    assert.ok(read(`dist/beta/${folder}/index.html`).includes(`&amp;hl=${hl}&amp;`), folder);
  }
  assert.equal(betaLocales['zh-Hans'], 'zh-CN');
  assert.equal(betaLocales['zh-Hant'], 'zh-TW');
});

test('the beta portal is gone and nothing on the site links to it', () => {
  for (const file of ['beta.css', 'community.css', 'funnel.css', 'funnel.js', 'locale.js', 'invite-qr.svg']) assert.ok(!existsSync(join('dist/beta', file)), file);
  const html = readdirSync('dist', { recursive: true }).filter(file => file.endsWith('.html') && !file.startsWith('beta'));
  for (const file of html) assert.doesNotMatch(read(join('dist', file)), /href="(https:\/\/blinddraw\.ink)?\/beta\//, file);
  assert.doesNotMatch(read('dist/sitemap.xml'), /\/beta\//);
});
