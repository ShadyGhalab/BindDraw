import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = path => readFileSync(path, 'utf8');
test('the first-round guide is linked, discoverable and rendered', () => {
  const home = read('dist/index.html');
  const features = read('dist/features/index.html');
  const guide = read('dist/play-guide/index.html');
  assert.match(home, /href="\/play-guide\/"/);
  assert.match(features, /href="\/play-guide\/"/);
  assert.match(read('dist/sitemap.xml'), /https:\/\/blinddraw\.ink\/play-guide\//);
  for (const id of ['first-round', 'prompt-deck', 'drawing-tips', 'platforms']) assert.match(guide, new RegExp('id="' + id + '"'));
  assert.equal((guide.match(/data-guide-prompt(?=[\s>=])/g) || []).length, 12);
});
test('all 17 game cards and legacy group anchors remain available without scripts', () => {
  const features = read('dist/features/index.html');
  assert.equal((features.match(/data-mode-card(?=[\s>=])/g) || []).length, 17);
  for (const id of ['party','solo','arcade','create']) assert.match(features, new RegExp('id="' + id + '"'));
  assert.match(features, /id="mode-search"/);
  assert.match(features, /aria-live="polite"/);
  assert.doesNotMatch(features, /7 Reveal Styles/);
});
test('guide artwork is drawn from existing checked-in assets', () => {
  for (const file of ['guess-game.png','android/online.png','copycat.png','free-draw.png']) assert.ok(existsSync('dist/images/' + file));
});
