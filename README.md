# Personal site

Astro, static output, bilingual (en / vi). Content is placeholder — names,
projects and prose are all made up.

## Commands

```sh
npm install
npm run dev       # localhost:4321
npm run build     # -> dist/
npm run preview   # serve dist/ locally
npx astro check   # typecheck
```

Node 22.12 or newer.

## Structure

```
src/
  pages/            routes. /vi/ mirrors the English tree
    index.astro     about.astro  cv.astro  404.astro
    work/           writing/     rss.xml.ts  robots.txt.ts
  layouts/
    Base.astro      shell for everything except /cv
    CVLayout.astro  /cv only. No router, no toggle, no islands
    Article.astro   one long-form page: project, post, series part, demo
  components/
    layout/         Container, Section, PageHeader, Grid, Stack
    pages/          page bodies, shared by both languages
    *.astro         Panel, StatusBadge, ProjectCard, Contact, Nav, Footer …
  content/
    projects/en|vi  posts/  series/  demos/
  data/
    site.ts         name, email, links, analytics token
    cv.yaml         roles, dates, schools
  lib/
    content.ts      all content queries
    cv.ts           cv.yaml -> one CV per language
    feed.ts         RSS
  styles/
    tokens.css      every colour, size and z-index
    components.css  shared classes
    global.css      Tailwind theme mapping and base rules
    fonts.css       @font-face, latin + vietnamese ranges
  i18n/ui.ts        UI strings, en + vi
public/
  fonts/  images/  og.png  favicon  _headers
```

## How it works

**Content** lives in four collections plus the CV. Schemas are in
`src/content.config.ts`; invalid frontmatter fails the build.

| Collection | Contains | Changes |
|---|---|---|
| `projects` | Shipped work | Living — shows today's state |
| `posts` | Essays, tutorials | Frozen — dated, never revised |
| `series` | Multi-part sets | Living index, frozen parts |
| `demos` | Small apps | Living |

`projects` and `demos` take language from the folder (`en/`, `vi/`). `posts`
and `series` carry a `lang` field, because they are bilingual only when a
translation is written.

**Writing is hidden** until three non-draft English posts exist. The routes
build and work by URL, they are just not linked. The RSS link appears at the
same point. See `isWritingPublic()` in `src/lib/content.ts`.

**Drafts** render in dev and are dropped from builds.

**`/cv` ships zero JavaScript.** It uses `CVLayout`, which has no router, no
theme toggle and no islands. Anything script-bearing added to `Head.astro`
breaks this, since Head is shared. Check after a build:

```sh
grep -o 'src="[^"]*\.js"' dist/cv/index.html   # expect nothing
```

**No PDF in the repo.** `/cv` plus the print stylesheet produces one on demand.

## Editing

Most placeholders are in one file: `src/data/site.ts` — name, email, links,
domain. The nav, footer, About page, CV, OG tags and JSON-LD all read from it.

The domain also appears in `astro.config.mjs` as `site`. The two must agree.

`public/og.png` is the social card. It is a static file; replace it directly.

## Styles

See [`DESIGN.md`](./DESIGN.md).

Three files hold the system:

| File | Holds |
|---|---|
| `src/styles/tokens.css` | Every value. Dark mode and print are token swaps |
| `src/styles/components.css` | Shared classes: `.panel`, `.badge`, `.entry`, `.label` |
| `src/components/layout/` | `Container` is the only place widths and gutters are set |

Nothing else defines a colour, size or z-index. The one exception is
`themeColor` in `site.ts`, because a `<meta>` tag cannot read a CSS variable.

## Deploying

Cloudflare Pages. Static output, no runtime.

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm ci` |
| Node version | `22` |

Push to `main` publishes. Other branches get preview URLs. `public/_headers`
carries the cache and security rules and is inert until deployed.

Analytics is Cloudflare Web Analytics: paste the token into `analyticsToken` in
`src/data/site.ts`. It renders from `Base.astro`, so it never reaches `/cv`, and
it is skipped in dev and when the token is empty.

## Known state

`series` and `demos` are empty, so the build prints two "collection is empty"
warnings. They resolve as soon as content is added.
