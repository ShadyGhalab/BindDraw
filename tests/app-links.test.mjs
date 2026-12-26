import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const association = JSON.parse(read('../public/.well-known/assetlinks.json'));
const appleAssociations = ['../public/apple-app-site-association', '../public/.well-known/apple-app-site-association'].map(read);
const landing = read('../public/match/invite.js');
const html = read('../public/match/index.html');
const legacy = read('../src/pages/match/[mode].astro');
const modes = ['guess', 'guesslive', 'copycat', 'copycatlive', 'speeddraw', 'speeddrawlive', 'blindrelay', 'collab'];

function render(search, userAgent = 'Mozilla/5.0 (Linux; Android 15; Pixel 9)', maxTouchPoints = 5) {
  const ids = ['title', 'message', 'code', 'actions', 'app', 'browser', 'app-store', 'play-store'];
  // As in the page: the actions wait hidden, its links don't.
  const nodes = Object.fromEntries(ids.map((id) => [id, { hidden: id === 'actions' }]));
  nodes.actions.prepend = (node) => { nodes.actions.first = node; };
  vm.runInNewContext(landing, { window: { location: { search } }, navigator: { userAgent, maxTouchPoints }, document: { getElementById: (id) => nodes[id] }, URLSearchParams });
  return nodes;
}

test('Android association has the correct package, relation and valid signing fingerprints', () => {
  assert.equal(association.length, 1);
  assert.deepEqual(association[0].relation, ['delegate_permission/common.handle_all_urls']);
  assert.equal(association[0].target.namespace, 'android_app');
  assert.equal(association[0].target.package_name, 'com.tendonlife.invisibleink');
  const fingerprints = association[0].target.sha256_cert_fingerprints;
  assert.ok(fingerprints.length >= 2);
  // Play signs with a v3.0 signer (Android 16 and below) and a v3.2 hybrid (Android 17+), and sideloaded builds carry
  // the EAS upload key: every one must be listed or App Links don't verify on those phones.
  for (const required of [
    '03:BC:41:34:94:C1:F1:F6:2B:0C:1E:26:65:6A:99:FF:66:BB:53:6C:B4:ED:E8:8C:3E:B1:E5:07:D2:71:25:76',
    'D5:33:9E:F9:BD:59:85:98:B8:CF:95:6F:C5:D8:C0:4D:80:FC:CD:B4:39:C2:44:62:B6:86:86:2C:C3:D0:16:DC',
    'FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C',
  ]) assert.ok(fingerprints.includes(required), required);
  assert.equal(new Set(fingerprints).size, fingerprints.length);
  for (const fingerprint of fingerprints) assert.match(fingerprint, /^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/);
});

test('all eight modes provide native and browser links with the original code', () => {
  for (const mode of modes) {
    assert.ok(legacy.includes("{ params: { mode: '" + mode + "' } }"));
    const nodes = render('?mode=' + mode + '&code=7y4jdp');
    assert.equal(nodes.actions.hidden, false);
    assert.equal(nodes.code.textContent, '7Y4JDP');
    assert.equal(nodes.app.href, 'invisibleink://match/' + mode + '?code=7Y4JDP');
    assert.equal(nodes.browser.href, 'https://play.blinddraw.ink/match/' + mode + '?code=7Y4JDP');
  }
  assert.ok(html.includes('src="/match/invite.js"'));
  // Android is on Google Play (production since 2026-12-12), so invitations offer the public listing.
  assert.ok(html.includes('href="https://play.google.com/store/apps/details?id=com.tendonlife.invisibleink"'));
  assert.ok(html.includes('href="https://apps.apple.com/app/id6758377109"'));
  assert.ok(!html.includes('href="/beta/"'));
});

const iPhone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X)';
const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15';

test('an iPhone or iPad gets the app first, then the browser game and the App Store', () => {
  // An iPad's Safari says it is a Mac; only the touch screen tells them apart.
  for (const nodes of [render('?mode=guesslive&code=3NCN76', iPhone), render('?mode=guesslive&code=3NCN76', mac, 5)]) {
    assert.equal(nodes.app.hidden, false);
    assert.equal(nodes.app.href, 'invisibleink://match/guesslive?code=3NCN76');
    assert.equal(nodes.actions.first, nodes.app);
    assert.equal(nodes.app.className, 'primary');
    assert.equal(nodes.browser.className, '');
    assert.equal(nodes.browser.href, 'https://play.blinddraw.ink/match/guesslive?code=3NCN76');
    assert.equal(nodes['app-store'].hidden, false);
    assert.equal(nodes['play-store'].hidden, true);
  }
});

test('Android keeps the browser game first, and a computer gets no app link', () => {
  const android = render('?mode=guess&code=7Y4JDP');
  assert.equal(android.app.hidden, false);
  assert.equal(android.actions.first, undefined);
  assert.equal(android['app-store'].hidden, true);
  assert.equal(android['play-store'].hidden, false);
  const computer = render('?mode=guess&code=7Y4JDP', mac, 0);
  assert.equal(computer.app.hidden, true);
  assert.equal(computer['app-store'].hidden, false);
  assert.equal(computer['play-store'].hidden, false);
});

test('the iPhone app\'s "blindRelay" spelling opens Blind Relay', () => {
  const nodes = render('?mode=blindRelay&code=3NCN76', iPhone);
  assert.equal(nodes.title.textContent, 'You were invited to Blind Relay');
  assert.equal(nodes.app.href, 'invisibleink://match/blindrelay?code=3NCN76');
  assert.equal(nodes.browser.href, 'https://play.blinddraw.ink/match/blindrelay?code=3NCN76');
});

test('iPhone app links open 4-digit party codes and 6-character online codes', () => {
  assert.equal(appleAssociations[0], appleAssociations[1]);
  const { components } = JSON.parse(appleAssociations[0]).applinks.details[0];
  const match = components.filter((c) => c['/'] === '/match/*');
  assert.deepEqual(match.map((c) => c['?']), [{ code: '????' }, { code: '??????' }]);
});

test('legacy links keep four-digit iOS invitations and redirect six-character online invitations', () => {
  const code = legacy.match(/<script define:vars=\{\{[^\n]+\}\}>\s*([\s\S]*?)<\/script>/)?.[1];
  assert.ok(code);
  for (const raw of ['7Y4JDP', '4821']) {
    const redirects = [];
    vm.runInNewContext(code, {
      mode: 'speeddraw', appStoreURL: 'https://apps.apple.com/app/id6758377109', appsFlyerOneLinkURL: '',
      URL, URLSearchParams,
      window: { location: { search: '?code=' + raw, origin: 'https://blinddraw.ink', replace: (url) => redirects.push(url) } },
      document: { getElementById: () => null },
    });
    assert.deepEqual(redirects, raw === '4821' ? [] : ['/match/?mode=speeddraw&code=7Y4JDP']);
  }
});

test('invalid and injected query values cannot produce arbitrary destinations', () => {
  for (const query of ['?mode=__proto__&code=7Y4JDP', '?mode=speeddraw&code=1234', '?mode=https://evil.example&code=7Y4JDP']) {
    assert.equal(render(query).actions.hidden, true);
  }
  assert.equal(render('?mode=speeddraw&code=7Y4JDP&next=https://evil.example').browser.href, 'https://play.blinddraw.ink/match/speeddraw?code=7Y4JDP');
});

test('the App Clip is associated with the site and offered on every invite page', () => {
  for (const file of appleAssociations) {
    assert.deepEqual(JSON.parse(file).appclips, { apps: ['EZKTHB6PL9.TendonLife.Invisible-Ink.Clip'] });
  }
  const banner = 'app-id=6758377109, app-clip-bundle-id=TendonLife.Invisible-Ink.Clip, app-clip-display=card';
  // Messages reads the page without running scripts, so the card's tag has to be in the HTML itself.
  assert.ok(html.includes(`<meta name="apple-itunes-app" content="${banner}">`));
  assert.ok(legacy.includes('noindex appClip>'));
  const layout = read('../src/layouts/BaseLayout.astro');
  assert.ok(layout.includes(`appClip ? "${banner}" : "app-id=6758377109"`));
});
