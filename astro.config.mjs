import { defineConfig } from 'astro/config';

// SITE and BASE can be overridden if the page moves to another host or a sub-path.
const site = process.env.SITE ?? 'https://versalo.useragent057.com';
const base = process.env.BASE ?? '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: {
    // One HTML file, no render-blocking stylesheet request.
    inlineStylesheets: 'always',
  },
});
