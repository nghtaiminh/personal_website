import { z } from 'astro/zod';
import { parse as parseYaml } from 'yaml';
import { cvSocials, locationFor, site } from '../data/site';

/*
  Turns src/data/cv.yaml into one CV per language.

  The YAML holds each fact once and nests only prose as { en, vi }. Resolving
  that prose to one language means the two CVs cannot disagree about a job
  title — there is only one copy of it.

  Name, email, location and links come from src/data/site.ts.

  To add a language: extend Lang in src/i18n/ui.ts, add the key to each
  localised block in cv.yaml, and add it to buildCvEntries below.
*/

/** Prose, written once per language. Never used for facts. */
const localisedText = z.object({ en: z.string(), vi: z.string() });
type LocalisedText = z.infer<typeof localisedText>;

type CvLang = 'en' | 'vi';

/** Either a plain string, or a per-language object. */
type MaybeLocalised = LocalisedText | string;

function textFor(value: MaybeLocalised, lang: CvLang): string {
  return typeof value === 'string' ? value : (value[lang] ?? value.en);
}

/* The shape of cv.yaml before language resolution. */
interface RawRole {
  company: string;
  title: string;
  start: string;
  end?: string | null;
  location?: MaybeLocalised;
  stack?: string[];
  highlights?: MaybeLocalised[];
}

interface RawProject {
  name: string;
  url?: string;
  description: MaybeLocalised;
}

interface RawEducation {
  institution: string;
  qualification: MaybeLocalised;
  start: string;
  end?: string | null;
}

interface RawSkillGroup {
  group: MaybeLocalised;
  items: string[];
}

interface RawCv {
  headline: MaybeLocalised;
  experience?: RawRole[];
  projects?: RawProject[];
  education?: RawEducation[];
  skills?: RawSkillGroup[];
}

/** A missing or malformed field fails the build. */
export const cvSchema = z.object({
  name: z.string(),
  headline: z.string(),
  location: z.string(),
  email: z.email().or(z.literal('')),
  links: z.array(z.object({ label: z.string(), url: z.url() })),
  experience: z.array(
    z.object({
      company: z.string(),
      title: z.string(),
      start: z.string(),
      /* null renders as Present / Hiện tại. */
      end: z.string().nullable(),
      location: z.string().optional(),
      stack: z.array(z.string()).default([]),
      highlights: z.array(z.string()),
    })
  ),
  projects: z
    .array(
      z.object({
        name: z.string(),
        url: z.url().optional(),
        description: z.string(),
      })
    )
    .default([]),
  education: z.array(
    z.object({
      institution: z.string(),
      qualification: z.string(),
      start: z.string(),
      end: z.string().nullable(),
    })
  ),
  skills: z.array(z.object({ group: z.string(), items: z.array(z.string()) })),
});

export type Cv = z.infer<typeof cvSchema>;

function resolveCv(raw: RawCv, lang: CvLang) {
  return {
    id: lang,
    /* Identity comes from site.ts. */
    name: site.name,
    email: site.email,
    links: cvSocials.map(({ label, url }) => ({ label, url })),
    location: locationFor(lang),
    headline: textFor(raw.headline, lang),
    experience: (raw.experience ?? []).map((role) => ({
      company: role.company,
      title: role.title,
      start: role.start,
      end: role.end ?? null,
      location: role.location ? textFor(role.location, lang) : undefined,
      stack: role.stack ?? [],
      highlights: (role.highlights ?? []).map((text) => textFor(text, lang)),
    })),
    projects: (raw.projects ?? []).map((project) => ({
      name: project.name,
      url: project.url,
      description: textFor(project.description, lang),
    })),
    education: (raw.education ?? []).map((item) => ({
      institution: item.institution,
      qualification: textFor(item.qualification, lang),
      start: item.start,
      end: item.end ?? null,
    })),
    skills: (raw.skills ?? []).map((group) => ({
      group: textFor(group.group, lang),
      items: group.items,
    })),
  };
}

/** Parser for the `cv` collection. One entry per language. */
export function buildCvEntries(fileContents: string) {
  const raw = parseYaml(fileContents) as RawCv;
  return {
    en: resolveCv(raw, 'en'),
    vi: resolveCv(raw, 'vi'),
  };
}
