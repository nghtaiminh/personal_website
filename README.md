# Personal Website

Astro, static output, bilingual (en / vi). All content is placeholder.

```sh
npm install
npm run dev       # localhost:4321
npm run build     # -> dist/
npm run preview   # serve dist/
npm run og        # regenerate social cards
npx astro check   # typecheck
```

Node 22.12 or newer.

```
src/
  pages/       routes; /vi/ mirrors the English tree
  layouts/     Base, CVLayout (/cv only), Article
  components/  UI
  content/     projects, posts, series, demos
  data/        site.ts, cv.yaml
  lib/         content queries, CV parsing, artwork
  styles/      tokens.css is the design system
  i18n/ui.ts   UI strings
```

Pushes to `main` deploy to Cloudflare Pages, which builds from Git. GitHub
Actions typechecks in parallel (`.github/workflows/ci.yml`).

Working on this repo: see [AGENTS.md](./AGENTS.md).
