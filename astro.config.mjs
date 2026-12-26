import { defineConfig } from 'astro/config';

// SITE and BASE can be overridden in CI if the page moves to another host.
const site = process.env.SITE ?? 'https://useragent-s.github.io';
const base = process.env.BASE ?? '/versalo';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: {
    // One HTML file, no render-blocking stylesheet request.
    inlineStylesheets: 'always',
  },
});
