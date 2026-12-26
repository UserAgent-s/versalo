import { defineConfig } from '@playwright/test';

// BASE_URL lets the same suite run against the live page:
//   BASE_URL=https://useragent-s.github.io/versalo/ npm run test:live
// `npm test` builds the site and starts `astro preview` itself (see package.json).
const liveUrl = process.env.BASE_URL;
const localUrl = 'http://localhost:4321/versalo/';

export default defineConfig({
  testDir: 'tests',
  reporter: 'list',
  use: {
    baseURL: liveUrl ?? localUrl,
    // Locally reuse the installed Chrome; CI downloads Chromium.
    channel: process.env.CI ? undefined : 'chrome',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  },
});
