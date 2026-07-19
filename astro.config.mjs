// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import cloudflare from '@astrojs/cloudflare';

// Demo deploy target is a Cloudflare Pages subdomain. When PHED signs off and
// hands over DNS, set SITE_URL=https://phed.com.ng — that is the only change
// needed here (redirects/headers/canonicals all derive from it or are relative).
const site = process.env.SITE_URL ?? 'https://phed-redesign.pages.dev';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  integrations: [sitemap()],

  build: {
    // Keep all CSS external so the Content-Security-Policy can stay strict
    // (style-src 'self', no 'unsafe-inline') — see public/_headers.
    inlineStylesheets: 'never',
  },

  vite: {
    plugins: [tailwindcss()],
  },

  adapter: cloudflare({
    imageService: 'compile',
  }),
});