// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Canonical URLs, the sitemap and OG tags are all built from this.
  site: 'https://minhnguyen.dev',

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

  // Astro's built-in `prefetch` is off on purpose: enabling it injects a
  // runtime into every page including /cv, which ships zero JS. Base.astro
  // does hover prefetching instead. Links opt in with `data-astro-prefetch`.

  integrations: [
    mdx(),
    icon(),
    // Locales are passed so the sitemap emits hreflang alternates for each
    // en/vi pair. Without them the /vi/ tree reads as duplicate content.
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', vi: 'vi' } },
      filter: (page) => !page.includes('/404'),
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
