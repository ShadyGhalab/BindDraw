// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://blinddraw.ink',
  redirects: {
    // Short link to share: opens the all-platforms download page.
    '/download': '/get/',
  },
});
