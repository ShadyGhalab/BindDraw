# Search Console indexing follow-up — December 4, 2026

Search Console (December 3) reported *Page with redirect* and *Alternative page with proper canonical tag* for blinddraw.ink.

- The eight `match/*` invitation pages, five `events/*` pages and `daily-challenge/` are app deep-link landings with near-identical copy, reached through `?code=`, `?event_id=` and `?dc_*` links. They now use `noindex, follow` through a `noindex` prop on `BaseLayout`, like `/match/`. They stay crawlable and were already outside the sitemap.
- The web fallbacks built for `match/[mode]` and `daily-challenge` lacked a trailing slash, so every shared invite started with a 301. They now use `/match/<mode>/` and `/daily-challenge/`.
- The 21 localized beta pages are indexable and in the `/beta/` hreflang cluster, so they were added to `sitemap.xml`.
- Static beta and challenge-idea pages used the 883 KB app icon as their header logo and favicon. They now use `images/app-icon-192.png` (35 KB); the beta generator emits the same path.

Benign by design (no change needed): `http://` → `https://` and `www.` → apex redirects, directory URLs without a trailing slash, the extensionless alias GitHub Pages serves for `*.html` files, and query-string variants that carry a canonical.

Manual follow-up for the owner: confirm **Enforce HTTPS** is on in the repository's Pages settings, publish through the existing manual workflow, then use **Validate fix** on each reason in the Search Console page-indexing report. No traffic or ranking change is guaranteed.
