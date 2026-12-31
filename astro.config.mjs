// @ts-check
import { rename, rm } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

/** Saves /he/404/index.html as /he/404.html, where the host looks for it (same for /en/). */
const notFoundPages = {
  name: 'not-found-pages',
  hooks: {
    /** @param {{ dir: URL }} options */
    'astro:build:done': async ({ dir }) => {
      for (const lang of ['he', 'en']) {
        await rename(new URL(`${lang}/404/index.html`, dir), new URL(`${lang}/404.html`, dir));
        await rm(new URL(`${lang}/404/`, dir), { recursive: true });
      }
    },
  },
};

// SITE_URL / BASE_PATH can be overridden at build time (see README → Deploying).
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.com',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [notFoundPages],
});
