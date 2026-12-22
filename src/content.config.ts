import { defineCollection, type SchemaContext } from "astro:content";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";
import { buildCvEntries, cvSchema } from "./lib/cv";

/*
  Collections and their schemas. An invalid field fails the build.

  The five types differ in how they change over time:

    projects  living   shows today's state
    posts     frozen   dated, never revised after publishing
    series    both     living index, frozen parts
    notes     frozen   a few lines, read on the page of the day they belong to
    demos     living   small apps that are the artifact

  Language also differs. projects and demos are always bilingual, so language
  comes from the folder and there is no field to forget. posts, series and
  notes are bilingual only when a translation is written, so they carry `lang` and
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

const place = z.object({
  name: z.string(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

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

/** Fields shared by everything that appears in the journal. */
const dated = (image: SchemaContext["image"]) => ({
  date: z.coerce.date(),
  lang: z.enum(LANGS).default("en"),
  /* Id of the entry this translates. Drives the language switcher. */
  translationOf: z.string().optional(),
  draft: z.boolean().default(false),
  /* Calendar thumbnail and article banner. Falls back to the month's scene. */
  cover: image().optional(),
  place: place.optional(),
});

const posts = defineCollection({
  loader: mdxIn("posts"),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      tags: z.array(z.string()).nonempty(),
      /* The topic the journal's list filters by. */
      cluster: z.string(),
      ...dated(image),
    }),
});

const series = defineCollection({
  loader: mdxIn("series"),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      /* seriesId + part generate prev/next and the parts list, so a reader who
         lands on part 4 can see parts 1–3 exist. */
      seriesId: z.string(),
      seriesTitle: z.string(),
      part: z.number().int().positive(),
      tags: z.array(z.string()).nonempty(),
      cluster: z.string(),
      ...dated(image),
    }),
});

const notes = defineCollection({
  loader: mdxIn("notes"),
  schema: ({ image }) =>
    z.object({
      /* Falls back to the opening words. */
      title: z.string().optional(),
      tags: z.array(z.string()).default([]),
      cluster: z.string().optional(),
      ...dated(image),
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

export const collections = { projects, posts, series, notes, demos, cv };
