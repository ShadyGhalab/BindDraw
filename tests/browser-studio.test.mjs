import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
const read = path => readFileSync(path, 'utf8');
test('studio script parses and preserves original prompt indexes', () => {
  const script = read('public/mini-demo.js');
  assert.doesNotThrow(() => new Script(script));
  assert.ok(script.includes("'Draw a sleepy cat','Draw a little rocket','Draw a happy flower','Draw a puppy with floppy ears','Draw a castle on a hill','Draw a fish with a crown'"));
  assert.ok(script.includes('Math.floor(now.getTime()/86400000)%6'));
  for (const token of ['redoHistory.push(record)', 'redoHistory.pop()', 'record.end={...p}', 'history.length=redoHistory.length=0', 'window.confirm(', 'canvas.toBlob', 'image/png', 'sharePanel.append', 'directionGroup.addEventListener', 'Surprise me']) assert.ok(script.includes(token), token);
});
test('homepage game links and studio guide target real rendered anchors', () => {
  const home = read('dist/index.html');
  const features = read('dist/features/index.html');
  const guide = read('dist/play-guide/index.html');
  for (const id of ['guess-what-i-drew', 'copycat', 'speed-draw', 'daily-challenge']) {
    assert.ok(home.includes('/features/#game-' + id), id);
    assert.ok(features.includes('id="game-' + id + '"'), id);
  }
  assert.ok(guide.includes('id="browser-studio"'));
  assert.ok(guide.includes('/features/?players=solo#mode-explorer'));
  assert.ok(features.includes('data-copy-filter'));
});
test('public release marker matches build output', () => {
  assert.deepEqual(JSON.parse(read('dist/website-release.json')), JSON.parse(read('public/website-release.json')));
});
