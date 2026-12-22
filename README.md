# Personal Website

Astro, static output, bilingual (en / vi). All content is placeholder.

```sh
npm install
npm run dev       # localhost:4321
npm run build     # -> dist/
npm run preview   # serve dist/
npm run og        # redraw the shared social card
npx astro check   # typecheck
```

Node 22.23.4 or newer.

```
src/
  pages/       routes; /vi/ mirrors the English tree
  layouts/     Base, CVLayout (/cv only), Article
  components/  UI
  content/     projects, posts, series, notes, demos
  data/        site.ts, cv.yaml, scenes.ts (monthly paintings)
  lib/         journal, content queries, CV parsing
  styles/      tokens.css is the design system
  i18n/ui.ts   UI strings
```

The homepage is the journal, open at the current month: a calendar of everything dated, with day, month,
year, all-years, list and map views under `/journal`. To put an entry on the map, give it a `place`
with a `name`, `lat` and `lng`.

## Add an entry

A post is `src/content/posts/<id>.mdx`. A note, for a few lines, is
`src/content/notes/<id>.mdx` and needs only a date:

```yaml
date: 2026-08-08
title: Optional             # otherwise the opening words
tags: [travel]              # labels in the list view
cluster: Vietnam            # topic in the list view
cover: ../../images/covers/beach.jpg
place: { name: Đà Nẵng, lat: 16.05, lng: 108.2 }
```

Without a `cover`, the thumbnail is a detail of that month's painting. To change
the paintings, see [docs/scene-prompts.md](./docs/scene-prompts.md).

Pushes to `main` deploy to Cloudflare Pages, which builds from Git. GitHub
Actions typechecks in parallel (`.github/workflows/ci.yml`).

Working on this repo: see [AGENTS.md](./AGENTS.md).
