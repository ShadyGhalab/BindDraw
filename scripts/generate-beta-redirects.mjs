#!/usr/bin/env node
/**
 * The Android beta ended when Invisible Ink went to production on Google Play (2026-12-12). Its old pages
 * (blinddraw.ink/beta/ and /beta/<language>/) stay reachable for links already shared (posts, QR codes, the testers'
 * Google Group) and send everyone to the Play listing, in the page's language where Play has it.
 *
 * GitHub Pages can't answer with a real redirect, so each page does it three ways: a zero-second meta refresh,
 * location.replace (keeps the old page out of the back button) and a plain link for anything that runs neither.
 *
 *   node scripts/generate-beta-redirects.mjs   # rewrites public/beta/index.html and public/beta/<language>/index.html
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const playListing = 'https://play.google.com/store/apps/details?id=com.tendonlife.invisibleink';
const referrer = 'utm_source%3Dblinddraw.ink%26utm_medium%3Dwebsite%26utm_campaign%3Dbeta-redirect';

/** The beta's languages, by their folder under /beta/, and the `hl` Google Play uses for each. */
export const betaLocales = {
  en: 'en', ar: 'ar', de: 'de', es: 'es', fr: 'fr', hi: 'hi', id: 'id', it: 'it', ja: 'ja', ko: 'ko', ms: 'ms',
  nl: 'nl', pl: 'pl', 'pt-BR': 'pt-BR', ru: 'ru', sv: 'sv', th: 'th', tr: 'tr', vi: 'vi', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW',
};

/** Where an old beta page goes: the Play listing, in `hl` when given (/beta/ itself leaves it to the visitor's Play). */
export function redirectURL(hl) {
  return `${playListing}${hl ? `&hl=${hl}` : ''}&referrer=${referrer}`;
}

const escapeAttribute = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

export function redirectPage(hl) {
  const url = redirectURL(hl);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<title>Invisible Ink is on Google Play</title>
<link rel="canonical" href="${playListing}">
<meta http-equiv="refresh" content="0; url=${escapeAttribute(url)}">
<script>location.replace(${JSON.stringify(url)});</script>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#08050f;color:#f3ecde;font:17px/1.5 system-ui,-apple-system,sans-serif;text-align:center}a{color:#e4c4ff;font-weight:700}</style>
</head>
<body>
<p>The Android beta is over: Invisible Ink is on Google Play.<br><a href="${escapeAttribute(url)}">Open Google Play</a></p>
</body>
</html>
`;
}

/** Every redirect page, keyed by its path from the repository root. */
export function redirectPages() {
  const pages = { 'public/beta/index.html': redirectPage(null) };
  for (const [folder, hl] of Object.entries(betaLocales)) pages[`public/beta/${folder}/index.html`] = redirectPage(hl);
  return pages;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  for (const [file, html] of Object.entries(redirectPages())) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), html);
  }
  console.log(`Wrote ${Object.keys(redirectPages()).length} beta redirect pages.`);
}
