// Name, email and links, in one place. The nav, footer, CV, OG tags and
// JSON-LD all read from here.

import type { Lang } from '../i18n/ui';

export interface SocialLink {
  label: string;
  url: string;
  /** astro-icon name. */
  icon: string;
  /** Also printed on the CV. */
  onCv?: boolean;
}

export const site = {
  name: 'Minh Nguyen',
  email: 'hello@minhnguyen.dev',
  url: 'https://minhnguyen.dev',

  location: {
    en: 'Ho Chi Minh City, Vietnam',
    vi: 'Thành phố Hồ Chí Minh, Việt Nam',
  } satisfies Record<Lang, string>,

  socials: [
    { label: 'GitHub', url: 'https://github.com/minhnguyen', icon: 'simple-icons:github', onCv: true },
    {
      label: 'LinkedIn',
      url: 'https://linkedin.com/in/minhnguyen',
      icon: 'simple-icons:linkedin',
      onCv: true,
    },
  ] satisfies SocialLink[],

  // Cloudflare Web Analytics token. Empty disables the beacon.
  analyticsToken: '',

  // Shared social card. `npm run og` draws it from the August painting.
  ogImage: '/og.jpg',

  // Must match --surface in tokens.css. A meta tag cannot read a CSS variable.
  themeColor: {
    light: 'hsl(204 38% 96%)',
    dark: 'hsl(209 44% 8%)',
  },
} as const;

export const locationFor = (lang: Lang) => site.location[lang];

export const cvSocials = site.socials.filter((link) => link.onCv);
