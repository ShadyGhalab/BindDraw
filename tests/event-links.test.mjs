import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

// Test the rendered pages, including Astro's serialized constants and inline script.
const id = 'tournament_392cb274d1a905160509e3071dbcc2044eb35911762d839c2c6489735106d7be';
function page(path, search = '') {
  const html = readFileSync(new URL('../dist/events/' + path + '/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m => m[1].includes('const eventSlug'))[1];
  const links = {};
  const location = { origin: 'https://blinddraw.ink', search, replace: url => links.redirect = url };
  const document = { getElementById: key => ({ setAttribute: (_, url) => links[key] = new URL(url) }) };
  vm.runInNewContext(script, { URL, URLSearchParams, window: { location, setTimeout() {} }, document });
  return { html, links };
}

test('evergreen tournament page and legacy links avoid stale event names', () => {
  const { html, links } = page('tournament', '?tournament_id=other');
  assert.doesNotMatch(html, /Creative Canvas Cup|creative-canvas-cup/);
  assert.equal(links['open-app-link'].searchParams.get('tournament_id'), 'other');
  const query = '?tournament_id=' + id + '&event_id=1234';
  assert.equal(page('tournament', query).links.redirect, '/events/tournament/' + id + '/' + query);
});

test('Artistry Arena preserves the specific tournament on open and install', () => {
  const { html, links } = page('tournament/' + id, '?event_id=1234');
  assert.match(html, /og:title" content="Artistry Arena/);
  assert.match(html, /artistry-arena\.jpg/);
  assert.equal(links['open-app-link'].searchParams.get('tournament_id'), id);
  const install = links['get-app-link'].searchParams;
  assert.equal(install.get('deep_link_sub1'), 'tournament');
  assert.equal(install.get('deep_link_sub2'), '1234');
  assert.equal(install.get('deep_link_sub3'), id);
  assert.equal(install.get('af_dp'), links['open-app-link'].href);
});

test('Four Strokes opens its Free Draw event on open and install', () => {
  const { html, links } = page('four-strokes-2027');
  assert.match(html, /og:title" content="2027 in Four Strokes/);
  assert.match(html, /four-strokes-2027\.jpg/);
  assert.equal(links['open-app-link'].href, 'invisibleink://events/four-strokes-2027?source=app_store_event');
  assert.equal(links['get-app-link'].searchParams.get('deep_link_sub1'), 'four-strokes-2027');
});
