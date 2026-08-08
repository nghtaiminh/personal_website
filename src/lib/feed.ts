import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, getSeriesParts } from './content';
import { site } from '../data/site';
import { localePath, ui, type Lang } from '../i18n/ui';

/*
  One feed per language, built by the two routes in src/pages.

  Posts and series parts are merged into a single stream, newest first: from a
  reader's side both are "a new thing to read", and the split between them is a
  content-modelling detail that should not force anyone to subscribe twice.

  Projects are not here. They are living documents that get edited, and edits
  would resurface them in every reader's client as if they were new.
*/

/** Builds the feed for one language. Both /rss.xml routes call this. */
export async function feedFor(lang: Lang, context: APIContext) {
  const [posts, seriesParts] = await Promise.all([getPosts(lang), getSeriesParts(lang)]);

  const items = [...posts, ...seriesParts]
    .map((entry) => ({
      title: entry.data.title,
      description: entry.data.summary,
      pubDate: entry.data.date,
      link: localePath(`/writing/${entry.id}`, lang),
    }))
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: `${site.name} — ${ui[lang]['writing.title']}`,
    description: ui[lang]['writing.intro'],
    /* context.site comes from `site` in astro.config.mjs. RSS links must be
       absolute, so a missing domain is a build error rather than a feed full
       of broken relative URLs. */
    site: context.site!,
    items,
    customData: `<language>${lang === 'vi' ? 'vi-VN' : 'en-GB'}</language>`,
  });
}
