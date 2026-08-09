# AGENTS.md

Instructions for coding agents working in this repo. Structure and commands are in
[README.md](./README.md); the visual system is in [DESIGN.md](./DESIGN.md). This
file covers what is easy to break and how to check you did not break it.

## Commands

```sh
npm install
npm run dev       # localhost:4321
npm run build     # -> dist/
npm run preview   # serve dist/ on 4321
npx astro check   # typecheck; must be 0 errors, 0 warnings, 0 hints
```

Astro 7.1.6, static output, Node 22.12+. Tailwind v4 through `@tailwindcss/vite`.

Windows host: the shell is Git Bash or PowerShell, not `cmd`. `pkill -f "astro
preview"` before restarting the preview server, or the port stays bound.

## Verify visually, not just by building

Build gates catch broken code. They do not catch CSS that is syntactically valid
and inert. Three separate bugs shipped here that looked right in the source and
were wrong in the browser: a `display` rule that defeated a closed `<dialog>`, a
scoped selector that never matched its element, and a grid row span that pushed
the page content down by the height of the sidebar.

After any layout or styling change, open the page and measure it. After a
rebuild, **bust the browser cache** — a stale stylesheet made a fixed bug look
broken for two rounds here.

## Traps specific to this codebase

**Tailwind owns some class and token names.** `max-w-prose` (65ch) and
`.contents` (`display: contents`) are built-in utilities and will silently
override same-named custom ones. The prose width token is therefore
`--container-post` / `max-w-post`, and the table of contents is `.toc`. Check any
new shared class name against Tailwind's utilities first.

**Cascade layers.** Tailwind's utilities layer beats `@layer components`. The
`.post` three-column frame in `components.css` sits outside every layer for that
reason — moving it into the layer lets `max-w-post` cap the frame. Unlayered CSS
outranks both.

**Astro style scoping does not cross components.** A parent's `data-astro-cid-*`
is not applied to a child component's root element, so a scoped selector in the
parent will never match something rendered by `<Container>` or `<Prose>`. Use
`:global()` or move the rule into `components.css`.

**Astro scoping also changes specificity.** It appends `[data-astro-cid-*]` to
*every* compound in a selector, so each compound is worth one extra class. A
state rule like `.toc a[aria-current]` (two compounds → 0,4,1) therefore loses to
a structural rule like `.toc .top > a` (three compounds → 0,5,1), even though the
source reads as a tie. Count compounds, not source specificity, and name the
structural part explicitly in state rules rather than reaching for a short
selector. This has silently defeated the contents-rail markers twice. The only
reliable check is reading the emitted CSS in `dist/_astro/`.

**Astro 7 replaced remark.** `remark-reading-time` and `rehype-autolink-headings`
recipes do not apply. Reading time is computed from `entry.body` in
`lib/content.ts`; heading anchors are added by a script in `Prose.astro`.

**`/cv` ships zero JavaScript.** It uses `CVLayout` — no `ClientRouter`, no theme
toggle, no islands. `Head.astro` is shared with it, so anything script-bearing
added there breaks the guarantee. Verify against the build, not the source:

```sh
node -e "const h=require('fs').readFileSync('dist/cv/index.html','utf8');console.log(/<script[^>]+src=/.test(h))"   # expect false
```

The inline theme resolver and the JSON-LD block are expected; neither is a
request.

**Widths come from `Container` only.** Nothing else writes `mx-auto max-w-… px-…`.

**Colours come from tokens only.** No literal colour outside `tokens.css`. The
one exception is `themeColor` in `data/site.ts`, because a `<meta>` tag cannot
read a CSS variable.

```sh
grep -rE "#[0-9a-fA-F]{3,6}\b|rgb\(|hsl\(" src/components src/layouts src/pages --include=*.astro | grep -v currentColor
```

**Vietnamese is not English set differently.** Stacked tone marks need their own
leading and size. `--size-read-vi` / `--leading-read-vi` are swapped in by
`:lang(vi)` in `global.css`. Do not collapse them into one compromise value.

**`Callout` takes `note`, `warning` or `stale`** — `warn` is not one of them. MDX
props are not typechecked, so a typo used to reach astro-icon as `undefined` and
fail the build for the whole site with an unrelated error. There is now a
fallback to `note`, which means a typo renders the wrong callout silently rather
than failing. Check the kind by eye.

## Accessibility floor

- Text contrast 4.5:1, non-text 3:1.
- Tap targets 24×24 minimum, except links inline in a sentence. Measure the
  computed box: some targets here are enlarged by an invisible `::after`, which
  `getBoundingClientRect()` on the anchor does not include.
- No horizontal page overflow at 390px. Wide code and tables scroll inside their
  own box; inline `<code>` needs `overflow-wrap: anywhere` because a long
  identifier cannot break.
- Everything animated is built on the `--duration-*` tokens or view transitions,
  so the single `prefers-reduced-motion` block in `global.css` covers it. A
  playing `<video>` is the exception — CSS cannot pause one, so `VideoLoop.astro`
  reads the same query.

## Content

All content is placeholder — lorem text, invented projects, a fictional CV. Keep
it that way unless asked otherwise; if you add a post, add lorem.

Frontmatter is validated by `src/content.config.ts` and an invalid field fails
the build. `projects` and `demos` take language from their folder (`en/`, `vi/`);
`posts` and `series` carry a `lang` field.

Drafts render in dev and are dropped from builds. `series` and `demos` are empty,
so the build prints two "collection is empty" warnings — expected.

## Comments

Comments record what the code cannot say: a browser quirk, an ordering
constraint, a measurement behind a specific number. They do not restate the code,
and they do not narrate the conversation that produced them — no "the user asked
for", no design essays, no changelog. Keep them short. If a comment would not
help someone six months from now, delete it instead of writing it.

## Git

Commit messages end with the message. No `Co-Authored-By` trailer, no generated-
with footer.

## Deploy

Cloudflare Pages builds from Git. A push to `main` triggers `npm run build` and
publishes `dist/`; the build settings live in the Cloudflare dashboard, not here.

`.github/workflows/ci.yml` runs `astro check` and `astro build` in parallel with
that. It deploys nothing — it exists because Cloudflare does not typecheck, so
without it a type error only appears after merge.

Node comes from `.nvmrc`. Both Cloudflare and CI read it, so bumping that one
file keeps them in step.

Two things bite here:

- **Never install `@astrojs/cloudflare`.** This site is `output: 'static'` and
  needs no adapter. Cloudflare's *Workers* "Import a repository" flow injects one
  automatically and the build then fails inside adapter code. Use the *Pages*
  "Connect to Git" flow, which only runs the build command.
- `public/_headers` is Cloudflare's cache and security header format. It is
  copied into `dist/` verbatim and only takes effect once deployed, so a mistake
  in it is invisible locally.

## Known stale

- `DESIGN.md` says no visual system is committed. One is — see `tokens.css`.
- `PRODUCT.md` Principle 2 ("never advertise what does not exist") describes a
  "Writing is hidden until three posts exist" gate that was removed; the section
  always shows.
- `PRODUCT.md` lists the domain as undecided. `minhnguyen.dev` is still a
  placeholder and must agree between `astro.config.mjs` and `src/data/site.ts`.
