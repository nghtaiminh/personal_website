import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui';

/** Drafts show in dev, never in a build. */
export const isPublished = (entry: { data: { draft?: boolean } }) =>
  import.meta.env.PROD ? entry.data.draft !== true : true;

const byNewest = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.getTime() - a.data.date.getTime();

/* ------------------------------------------------------------------ writing */

async function getPosts(lang: Lang): Promise<CollectionEntry<'posts'>[]> {
  const posts = await getCollection('posts');
  return posts.filter(isPublished).filter((post) => post.data.lang === lang).sort(byNewest);
}

export async function getSeriesParts(lang: Lang): Promise<CollectionEntry<'series'>[]> {
  const parts = await getCollection('series');
  return parts
    .filter(isPublished)
    .filter((part) => part.data.lang === lang)
    .sort((a, b) => a.data.part - b.data.part);
}

/** Ordered parts of one series. */
export async function getSeries(seriesId: string, lang: Lang) {
  const parts = await getSeriesParts(lang);
  return parts.filter((part) => part.data.seriesId === seriesId);
}

/** One page per series, with its parts in order. */
export async function seriesPaths(lang: Lang) {
  const parts = await getSeriesParts(lang);
  const ids = [...new Set(parts.map((part) => part.data.seriesId))];
  return ids.map((id) => ({
    params: { id },
    props: { parts: parts.filter((part) => part.data.seriesId === id) },
  }));
}

/* --------------------------------------------------------------------- work */

// projects and demos live in per-language folders, so ids look like
// "en/dolor-sit-amet".

export const langFromId = (id: string): Lang => (id.startsWith('vi/') ? 'vi' : 'en');

export const slugFromId = (id: string): string => id.replace(/^(en|vi)\//, '');

const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) =>
  a.data.order - b.data.order;

export async function getProjects(lang: Lang): Promise<CollectionEntry<'projects'>[]> {
  const projects = await getCollection('projects');
  return projects.filter((project) => langFromId(project.id) === lang).sort(byOrder);
}

export async function getDemos(lang: Lang): Promise<CollectionEntry<'demos'>[]> {
  const demos = await getCollection('demos');
  return demos.filter((demo) => langFromId(demo.id) === lang).sort(byOrder);
}

/** Slugs that exist in `lang`. Used to decide if a language switch shows. */
export async function getTranslatedWorkSlugs(lang: Lang): Promise<Set<string>> {
  const [projects, demos] = await Promise.all([getCollection('projects'), getCollection('demos')]);
  return new Set(
    [...projects, ...demos]
      .filter((entry) => langFromId(entry.id) === lang)
      .map((entry) => slugFromId(entry.id))
  );
}

/** Minutes to read, from the raw markdown body. Code samples do not count. */
export function readingMinutes(body: string | undefined): number {
  if (!body) return 1;

  const prose = body
    .replace(/^---[\s\S]*?---/, '')
    .replace(/^import .*$/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_>`[\]()]/g, ' ');

  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/**
 * Posts related to this one, best match first. Shared tags rank above a shared
 * cluster, since a tag is cross-cutting and says something the cluster does not.
 */
export async function getRelated(
  entry: CollectionEntry<'posts'>,
  lang: Lang,
  limit = 3
): Promise<CollectionEntry<'posts'>[]> {
  const posts = (await getPosts(lang)).filter((post) => post.id !== entry.id);
  const tags = new Set(entry.data.tags);

  return posts
    .map((post) => {
      const shared = post.data.tags.filter((tag) => tags.has(tag)).length;
      const sameCluster = post.data.cluster === entry.data.cluster ? 1 : 0;
      return { post, score: shared * 10 + sameCluster };
    })
    .filter((candidate) => candidate.score > 0)
    .sort((a, b) => b.score - a.score || b.post.data.date.getTime() - a.post.data.date.getTime())
    .slice(0, limit)
    .map((candidate) => candidate.post);
}
