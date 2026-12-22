import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { sceneFor } from '../data/scenes';
import { localePath, useTranslations, type Lang } from '../i18n/ui';
import { isPublished, readingMinutes } from './content';
import { project } from './projection';
import { fold, localeOf, pad } from './text';

type Source = CollectionEntry<'posts'> | CollectionEntry<'series'> | CollectionEntry<'notes'>;

export type EntryKind = 'post' | 'series' | 'note';

export interface JournalEntry {
  id: string;
  kind: EntryKind;
  lang: Lang;
  title: string;
  /** The title is only the opening words, so a list should not show both. */
  untitled: boolean;
  summary: string;
  date: Date;
  year: number;
  /** 1–12. */
  month: number;
  day: number;
  href: string;
  minutes: number;
  tags: string[];
  topic?: string;
  place?: string;
  thumb: ImageMetadata;
  /** Set when the picture is a detail of the month's painting: where to zoom. */
  detail?: string;
  source: Source;
}

export const KIND_ICON: Record<EntryKind, string> = {
  post: 'lucide:file-text',
  series: 'lucide:library',
  note: 'lucide:feather',
};

const KIND = { posts: 'post', series: 'series', notes: 'note' } as const;

/** Path of a journal view: all years, one year, one month or one day. */
export function journalPath(lang: Lang, year?: number, month?: number, day?: number): string {
  const parts = ['/journal'];
  if (year) parts.push(String(year));
  if (month) parts.push(pad(month));
  if (day) parts.push(pad(day));
  return localePath(parts.join('/'), lang);
}

function plainText(body = ''): string {
  return body
    .replace(/^import .*$/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#*_>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function clip(text: string, length: number): string {
  if (text.length <= length) return text;
  return `${text.slice(0, text.lastIndexOf(' ', length)).replace(/[,.;:]$/, '')}…`;
}

/** A stable number per id, so an entry keeps the same crop on every build. */
function hash(id: string): number {
  let value = 7;
  for (const char of id) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return value;
}

/** A point on a 5 by 3 grid, so two details are either the same or clearly apart. */
function detailOf(id: string): string {
  const value = hash(id);
  return `${(value % 5) * 25}% ${(Math.floor(value / 5) % 3) * 50}%`;
}

function toEntry(source: Source, viewLang: Lang): JournalEntry {
  const { data } = source;
  const kind = KIND[source.collection];
  const text = plainText(source.body);

  /* Frontmatter dates are bare days, which parse as midnight UTC. Reading them
     in local time would move an entry to the day before west of Greenwich. */
  const year = data.date.getUTCFullYear();
  const month = data.date.getUTCMonth() + 1;
  const day = data.date.getUTCDate();

  return {
    id: source.id,
    kind,
    lang: data.lang,
    untitled: !data.title,
    title: data.title ?? clip(text, 48),
    summary: 'summary' in data ? data.summary : clip(text, 150),
    date: data.date,
    year,
    month,
    day,
    href:
      kind === 'note'
        ? `${journalPath(viewLang, year, month, day)}#${source.id}`
        : localePath(`/writing/${source.id}`, data.lang),
    minutes: readingMinutes(source.body),
    tags: data.tags,
    topic: data.cluster,
    place: data.place?.name,
    thumb: data.cover ?? sceneFor(month).image,
    detail: data.cover ? undefined : detailOf(source.id),
    source,
  };
}

/**
 * Everything dated, newest first: entries written in `lang`, plus entries that
 * exist only in the other language, so neither calendar hides a day.
 */
export async function getJournal(lang: Lang): Promise<JournalEntry[]> {
  const [posts, series, notes] = await Promise.all([
    getCollection('posts'),
    getCollection('series'),
    getCollection('notes'),
  ]);
  const all: Source[] = [...posts, ...series, ...notes].filter(isPublished);
  const own = all.filter((entry) => entry.data.lang === lang);

  const translated = new Set(own.map((entry) => entry.data.translationOf));
  const ownIds = new Set(own.map((entry) => entry.id));
  const untranslated = all.filter(
    ({ id, data }) =>
      data.lang !== lang &&
      !translated.has(id) &&
      !(data.translationOf && ownIds.has(data.translationOf))
  );

  return [...own, ...untranslated]
    .map((entry) => toEntry(entry, lang))
    .sort(
      (a, b) =>
        b.date.getTime() - a.date.getTime() ||
        Number(a.kind === 'note') - Number(b.kind === 'note') ||
        a.id.localeCompare(b.id)
    );
}

export interface Period {
  year: number;
  month: number;
  day: number;
}

/** Matches whatever falls in a period. The parts it leaves out match anything. */
export const inPeriod =
  ({ year, month, day }: Partial<Period>) =>
  (item: Partial<Period>) =>
    (!year || item.year === year) && (!month || item.month === month) && (!day || item.day === day);

export const inYear = (entries: JournalEntry[], year: number) =>
  entries.filter(inPeriod({ year }));

export const inMonth = (entries: JournalEntry[], year: number, month: number) =>
  entries.filter(inPeriod({ year, month }));

/** Entry counts for January to December. */
export const monthCounts = (entries: JournalEntry[], year: number): number[] =>
  Array.from({ length: 12 }, (_, i) => inMonth(entries, year, i + 1).length);

/** This year back to the oldest entry's, quiet years included. */
export function yearsOf(entries: JournalEntry[]): number[] {
  const current = new Date().getFullYear();
  const newest = Math.max(current, entries[0]?.year ?? current);
  const oldest = entries.at(-1)?.year ?? current;
  return Array.from({ length: newest - oldest + 1 }, (_, i) => newest - i);
}

/** Every month of every year on record, oldest first, so today always has a page. */
export function monthsOf(entries: JournalEntry[]): { year: number; month: number }[] {
  return yearsOf(entries)
    .reverse()
    .flatMap((year) => Array.from({ length: 12 }, (_, i) => ({ year, month: i + 1 })));
}

/** Days that hold at least one entry, oldest first. */
export function daysOf(entries: JournalEntry[]): Period[] {
  const days = new Map<number, Period>();
  for (const { date, year, month, day } of entries) days.set(date.getTime(), { year, month, day });
  return [...days.entries()].sort(([a], [b]) => a - b).map(([, period]) => period);
}

export const yearPaths = async (lang: Lang) =>
  yearsOf(await getJournal(lang)).map((year) => ({
    params: { year: String(year) },
    props: { year },
  }));

export const monthPaths = async (lang: Lang) =>
  monthsOf(await getJournal(lang)).map(({ year, month }) => ({
    params: { year: String(year), month: pad(month) },
    props: { year, month },
  }));

export const dayPaths = async (lang: Lang) =>
  daysOf(await getJournal(lang)).map(({ year, month, day }) => ({
    params: { year: String(year), month: pad(month), day: pad(day) },
    props: { year, month, day },
  }));

/** Entries grouped by day, keeping their order. */
export function groupByDay(entries: JournalEntry[]): Map<number, JournalEntry[]> {
  const groups = new Map<number, JournalEntry[]>();
  for (const entry of entries) {
    const key = entry.date.getTime();
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }
  return groups;
}

interface Place {
  slug: string;
  name: string;
  x: number;
  y: number;
  /** Newest first. */
  entries: JournalEntry[];
}

const placeSlug = (name: string) =>
  `place-${fold(name).replace(/[^\p{L}\p{N}]+/gu, '-')}`;

/** The map, opened at a place when one is named. */
export const mapPath = (lang: Lang, place?: string) =>
  `${localePath('/journal/map', lang)}${place ? `#${placeSlug(place)}` : ''}`;

/** The list, filtered by one label. */
export const labelPath = (lang: Lang, label: string) =>
  `${localePath('/journal/list', lang)}?label=${encodeURIComponent(label)}`;

/** Places by name, the latest visited first. The newest entry sets the spot. */
export function placesOf(entries: JournalEntry[]): Place[] {
  const places = new Map<string, Place>();
  for (const entry of entries) {
    const place = entry.source.data.place;
    if (!place) continue;
    const slug = placeSlug(place.name);
    const known = places.get(slug);
    if (known) {
      known.entries.push(entry);
      continue;
    }
    const [x, y] = project(place.lng, place.lat);
    places.set(slug, { slug, name: place.name, x, y, entries: [entry] });
  }
  return [...places.values()];
}

export const entryCount = (n: number, lang: Lang) =>
  useTranslations(lang)(n === 1 ? 'journal.entry' : 'journal.entries', { n });

export function monthName(month: number, lang: Lang, style: 'long' | 'short' = 'long'): string {
  if (lang === 'vi') return style === 'long' ? `Tháng ${month}` : `T${month}`;
  return new Intl.DateTimeFormat('en-GB', { month: style, timeZone: 'UTC' })
    .format(new Date(Date.UTC(2024, month - 1, 1)))
    .slice(0, style === 'short' ? 3 : undefined);
}

export function dayName(date: Date, lang: Lang, withYear = true): string {
  return new Intl.DateTimeFormat(localeOf(lang), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: withYear ? 'numeric' : undefined,
    timeZone: 'UTC',
  }).format(date);
}

export const shortDate = (date: Date, lang: Lang) =>
  new Intl.DateTimeFormat(localeOf(lang), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
