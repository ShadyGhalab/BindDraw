import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(path, 'utf8');
test('arcade and gallery pages are rendered and discoverable', () => {
  const arcade = read('dist/arcade-guide/index.html');
  const gallery = read('dist/gallery/index.html');
  const features = read('dist/features/index.html');
  const sitemap = read('dist/sitemap.xml');
  assert.equal((arcade.match(/data-tried="/g) || []).length, 7);
  assert.equal((gallery.match(/data-preview(?=[\s>=])/g) || []).length, 8);
  for (const [, id] of arcade.matchAll(/href="\/features\/#(game-[a-z-]+)"/g)) assert.ok(features.includes('id="' + id + '"'), id);
  for (const route of ['arcade-guide/', 'gallery/']) {
    assert.ok(features.includes('href="/' + route + '"'));
    assert.ok(sitemap.includes('https://blinddraw.ink/' + route));
  }
  assert.match(gallery, /srcset=/);
  assert.match(gallery, /\.webp/);
});
test('existing shared prompt indexes remain stable and new themes are available', () => {
  const js = read('dist/mini-demo.js');
  assert.ok(js.includes("'Draw a sleepy cat','Draw a little rocket','Draw a happy flower','Draw a puppy with floppy ears','Draw a castle on a hill','Draw a fish with a crown'"));
  assert.ok(js.includes('Math.floor(now.getTime()/86400000)%6'));
  assert.ok(js.includes('animals:[0,3,5,6,7,8]'));
});
test('release fingerprint', () => assert.deepEqual(JSON.parse(read('dist/website-release.json')), JSON.parse(read('public/website-release.json'))));
