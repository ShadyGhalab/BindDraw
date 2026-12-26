# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## Android and web match invitations

This repository is the public website for `https://blinddraw.ink`. GitHub Pages publishes Astro's `dist/` only when you manually run the publishing workflow on `main`.

- `public/.well-known/assetlinks.json` must contain the Play app-signing SHA-256 fingerprints for `com.tendonlife.invisibleink`. Keep it synchronized with the Invisible-Ink app repository; do not publish upload or shared debug certificates.
- `public/match/index.html` and `public/match/invite.js` serve six-character online invitations from iPhone, Android and the web. On phones with the app these links open it (both `apple-app-site-association` copies allow six-character codes; iPhones re-read that file about once a week or when the app updates), so the page is the fallback and offers "Open the app" itself. Existing `/match/<mode>?code=...` links route six-character codes to that landing page, preserving the existing four-digit iOS Game Center flow.
- The browser fallback uses the default Firebase Hosting web game, `https://blind-draw-c6ee2.web.app`. That app must be deployed separately from the marketing site.
- The deployment checks both association files and the invitation landing files in the build output. Check the public URL after deployment: `curl -i https://blinddraw.ink/.well-known/assetlinks.json`.

## Android beta pages (redirects)

The Android beta ended when Invisible Ink went to production on Google Play (2026-12-12). `https://blinddraw.ink/beta/` and its 21 language pages (`/beta/de/` and so on) stay online for links that were already shared, and send visitors straight to the Play listing, in the page's language where Play has it. They are written by `node scripts/generate-beta-redirects.mjs`; `tests/beta-redirect.test.mjs` checks them and that nothing on the site links to `/beta/`. The store screenshots in `public/beta/store/` are kept in case anything outside the site shows them.

## Local-only validation and manual publishing

No repository-defined CI runs automatically on pushes or pull requests. Run `npm ci`, `npm run build`, and `node --test tests/*.test.mjs` locally. For deliberate publishing, open Actions → Publish Invisible Ink manually → Run workflow on `main`. The publishing workflow keeps the required association and invitation file checks. Manual hosted publishing can still consume Actions minutes. Hosting and DNS are unchanged.
