// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';
import tailwindcss from '@tailwindcss/vite';

import csp from './scripts/csp.mjs';

/* Until there is a domain, the address is the one Cloudflare Pages gives the project:
   <project>.pages.dev, without the label in front that names a single deployment. */
const pagesHost = process.env.CF_PAGES_URL?.replace(/^https?:\/\/|\/.*$/g, '')
  .split('.')
  .slice(-3)
  .join('.');

export default defineConfig({
  // The default theme's comment grey is 3:1 on its own ground.
  markdown: { shikiConfig: { theme: 'github-dark-default' } },
  // Canonical URLs, the sitemap and OG tags are all built from this.
  site: pagesHost ? `https://${pagesHost}` : 'http://localhost:4321',

  output: 'static',

  // English at /, Vietnamese at /vi/. No `fallback`: a missing Vietnamese
  // route should 404 rather than serve English under a /vi/ URL.
  i18n: {
    locales: ['en', 'vi'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: false,
    },
  },

  // Posts live under /writing, but their index is the journal's list.
  redirects: {
    '/writing': '/journal/list/',
    '/vi/writing': '/vi/journal/list/',
  },

  // Astro's built-in `prefetch` is off on purpose: enabling it injects a
  // runtime into every page including /cv, which ships zero JS. Base.astro
  // does its own prefetching instead. Links opt in with `data-astro-prefetch`.

  integrations: [
    mdx(),
    icon(),
    // Locales are passed so the sitemap emits hreflang alternates for each
    // en/vi pair. Without them the /vi/ tree reads as duplicate content.
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', vi: 'vi' } },
      filter: (page) => !page.includes('/404') && !/\/writing\/$/.test(page),
    }),
    csp(),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
