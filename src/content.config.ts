import { defineCollection } from "astro:content";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";
import { buildCvEntries, cvSchema } from "./lib/cv";

/*
  Collections and their schemas. An invalid field fails the build.

  The four types differ in how they change over time:

    projects  living   shows today's state
    posts     frozen   dated, never revised after publishing
    series    both     living index, frozen parts
    demos     living   small apps that are the artifact

  Language also differs. projects and demos are always bilingual, so language
  comes from the folder and there is no field to forget. posts and series are
  bilingual only when a translation is written, so they carry `lang` and
  `translationOf`.
*/

const STATUS = [
  "shipped",
  "maintained",
  "refactoring",
  "wip",
  "archived",
] as const;
const LANGS = ["en", "vi"] as const;

/* Ignores files starting with _, so folders can hold READMEs and drafts. */
const mdxIn = (folder: string) =>
  glob({ base: `./src/content/${folder}`, pattern: "**/[^_]*.{md,mdx}" });

const projects = defineCollection({
  loader: mdxIn("projects"),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    status: z.enum(STATUS),
    stack: z.array(z.string()).nonempty(),
    links: z
      .object({
        repo: z.url().optional(),
        store: z.url().optional(),
        live: z.url().optional(),
      })
      /* Without a link there is nothing backing the "I built this" claim. */
      .refine((links) => links.repo || links.store || links.live, {
        message:
          "A project needs at least one of links.repo, links.store, or links.live",
      }),
    featured: z.boolean().default(false),
    order: z.number().int().default(999),
    /* Optional silent loop shown on the Work index. */
    video: z.object({ src: z.string(), poster: z.string() }).optional(),
  }),
});

const posts = defineCollection({
  loader: mdxIn("posts"),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).nonempty(),
    lang: z.enum(LANGS).default("en"),
    /* Id of the post this translates. Drives the language switcher. */
    translationOf: z.string().optional(),
    draft: z.boolean().default(false),
    /* The Writing index groups by this instead of by date. */
    cluster: z.string(),
  }),
});

const series = defineCollection({
  loader: mdxIn("series"),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    /* seriesId + part generate prev/next and the parts list, so a reader who
       lands on part 4 can see parts 1–3 exist. */
    seriesId: z.string(),
    seriesTitle: z.string(),
    part: z.number().int().positive(),
    date: z.coerce.date(),
    tags: z.array(z.string()).nonempty(),
    lang: z.enum(LANGS).default("en"),
    translationOf: z.string().optional(),
    draft: z.boolean().default(false),
    cluster: z.string(),
  }),
});

const demos = defineCollection({
  loader: mdxIn("demos"),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    stack: z.array(z.string()).nonempty(),
    /* File in src/components/demos/, hydrated only when scrolled into view. */
    component: z.string(),
    poster: z.string().optional(),
    featured: z.boolean().default(false),
    order: z.number().int().default(999),
  }),
});

/* One entry per language, both built from the same YAML. See lib/cv.ts. */
const cv = defineCollection({
  loader: file("src/data/cv.yaml", { parser: buildCvEntries }),
  schema: cvSchema,
});

export const collections = { projects, posts, series, demos, cv };
