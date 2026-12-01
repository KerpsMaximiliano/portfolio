import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE_URL } from './src/config';
import { CONTENT_DATE } from './src/lib/build-date';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  // OUT_DIR builds elsewhere (e.g. dist-next) without touching a dist/ being served; see scripts/out-dir.mjs.
  outDir: process.env.OUT_DIR || './dist',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // Small page styles inline, the shared stylesheet cached. Inlining all of it
    // painted earlier but moved the first layout after first paint, which
    // raised Total Blocking Time on the home page (measured, Lighthouse mobile).
    inlineStylesheets: 'auto',
  },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      // No i18n option: it only pairs pages with identical slugs (/ and /en/),
      // while every page already declares its exact hreflang alternates in its
      // <head>. lastmod (the last commit's date) is what search engines still read.
      // Error pages and generated images are not documents to index.
      filter: (page) => !/\/404\/?$/.test(page) && !page.includes('/og/') && !page.endsWith('.json'),
      lastmod: new Date(CONTENT_DATE),
    }),
  ],
});
