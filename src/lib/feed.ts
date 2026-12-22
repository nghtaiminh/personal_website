import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getJournal } from './journal';
import { localeOf } from './text';
import { site } from '../data/site';
import { ui, type Lang } from '../i18n/ui';

/* Projects are left out: they are edited over time, and an edit would resurface
   them in every reader's client as new. */
export async function feedFor(lang: Lang, context: APIContext) {
  const items = (await getJournal(lang)).map((entry) => ({
    title: entry.title,
    description: entry.summary,
    pubDate: entry.date,
    link: entry.href,
  }));

  return rss({
    title: `${site.name} — ${ui[lang]['nav.journal']}`,
    description: ui[lang]['home.intro'],
    /* context.site comes from `site` in astro.config.mjs. RSS links must be
       absolute, so a missing domain is a build error rather than a feed full
       of broken relative URLs. */
    site: context.site!,
    items,
    customData: `<language>${localeOf(lang)}</language>`,
  });
}
