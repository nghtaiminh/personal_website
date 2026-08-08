import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/ui';

// All content queries live here, so draft rules and the writing gate are
// applied in one place instead of per page.

/** Posts needed before Writing appears in the nav. */
export const WRITING_GATE = 3;

/** Drafts show in dev, never in a build. */
const isPublished = (entry: { data: { draft?: boolean } }) =>
  import.meta.env.PROD ? entry.data.draft !== true : true;

const byNewest = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.getTime() - a.data.date.getTime();

/* ------------------------------------------------------------------ writing */

export async function getPosts(lang: Lang): Promise<CollectionEntry<'posts'>[]> {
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

/**
 * Whether Writing is linked in the nav yet.
 *
 * Counts finished English posts only. Derived from content rather than a flag,
 * so the third post opens the section on the next build.
 */
export async function isWritingPublic(): Promise<boolean> {
  const posts = await getCollection('posts');
  const finished = posts.filter((post) => post.data.draft !== true && post.data.lang === 'en');
  return finished.length >= WRITING_GATE;
}

/** Groups entries by topic cluster, largest group first. */
export function groupByCluster<T extends { data: { cluster: string } }>(entries: T[]) {
  const clusters = new Map<string, T[]>();

  for (const entry of entries) {
    const group = clusters.get(entry.data.cluster) ?? [];
    group.push(entry);
    clusters.set(entry.data.cluster, group);
  }

  return [...clusters.entries()]
    .map(([cluster, items]) => ({ cluster, items }))
    .sort((a, b) => b.items.length - a.items.length);
}

/* --------------------------------------------------------------------- work */

// projects and demos live in per-language folders, so ids look like
// "en/tab-guard". These convert between id and route slug.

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

/** Flagship projects for the homepage. */
export async function getFeaturedProjects(lang: Lang) {
  const projects = await getProjects(lang);
  return projects.filter((project) => project.data.featured);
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
