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

  // Social card. Run `npm run og` after changing the name or headline.
  ogImage: '/og.png',
  ogHeadline: 'Browser extensions that get out of the way.',

  // Must match --surface in tokens.css. A meta tag cannot read a CSS variable.
  themeColor: {
    light: 'hsl(210 20% 98%)',
    dark: 'hsl(213 24% 9%)',
  },
} as const;

export const locationFor = (lang: Lang) => site.location[lang];

export const cvSocials = site.socials.filter((link) => link.onCv);
