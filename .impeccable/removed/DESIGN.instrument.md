# Instrument — Style Reference

> engineer's instrument panel on cool graphite

**Theme:** light + dark (equal citizens), plus print as a third theme

Cool graphite surfaces, hairline borders, and one amber accent. Mono for
anything that is data, so metadata reads as a different class of information
from prose.

One rule shapes the rest: **amber marks and underlines, it never sets text.** At
body size it fails contrast on the light surface, so links are ink with an amber
underline.

Elevation comes from borders and surface contrast, not shadow. Shadow is only
for things that float.

The signature element is the **status badge**, a small mono chip. It only ever
shows real state.

---

## Colors

Stored as HSL in `src/styles/tokens.css`; hex shown is approximate. Every value has a dark-theme counterpart under the same name — themes change values, never names.

| Name | Light | Dark | Role |
|------|-------|------|------|
| Surface | `hsl(210 20% 98%)` ≈ `#F9FAFC` | `hsl(213 24% 9%)` ≈ `#111820` | Page canvas. The cool cast is signature — never substitute pure white or a warm cream |
| Surface Raised | `hsl(0 0% 100%)` `#FFFFFF` | `hsl(213 20% 13%)` ≈ `#1A222B` | Panels and cards — the one step above the canvas |
| Surface Sunken | `hsl(210 22% 95%)` ≈ `#EEF1F5` | `hsl(214 26% 6%)` ≈ `#0B1016` | Panel header strips, field blocks, inset wells |
| Surface Inset | `hsl(212 20% 91%)` ≈ `#E3E8EF` | `hsl(213 18% 17%)` ≈ `#242D38` | Deepest recess; rarely needed |
| Ink | `hsl(213 30% 11%)` ≈ `#131A24` | `hsl(210 20% 93%)` ≈ `#E9ECF0` | Primary text and headings |
| Muted | `hsl(213 12% 40%)` ≈ `#5A6672` | `hsl(212 13% 66%)` ≈ `#9AA4B0` | Body copy at secondary emphasis, summaries |
| Subtle | `hsl(213 10% 44%)` ≈ `#656F7B` | `hsl(212 11% 54%)` ≈ `#7D8997` | Mono labels, dates, tertiary meta. Set by contrast, not taste — it clears 4.5:1 on every surface it lands on |
| Line | `hsl(213 20% 88%)` ≈ `#DBE1E9` | `hsl(213 16% 21%)` ≈ `#2D343D` | Hairline borders — the primary separation device |
| Line Strong | `hsl(213 16% 72%)` ≈ `#AAB5C2` | `hsl(213 14% 36%)` ≈ `#4F5966` | Hover borders and emphasis rules |
| Line Control | `hsl(213 16% 56%)` ≈ `#7D8DA1` | `hsl(213 14% 45%)` ≈ `#637183` | **Controls only.** A control's fill matches the page, so its border is the only thing identifying it — that needs 3:1, unlike hairlines that merely separate |
| **Amber** (accent) | `hsl(38 92% 47%)` ≈ `#E69A09` | `hsl(41 96% 60%)` ≈ `#FBC337` | The only chromatic accent. Marks, rules, underlines, badges, the header square. **Never text** |
| Amber Text | `hsl(28 78% 35%)` ≈ `#9F4D14` | `hsl(41 90% 66%)` ≈ `#F7C95B` | Contrast-safe variant for the rare case the accent must carry small type (hover states) |
| Amber Subtle | `hsl(41 95% 93%)` ≈ `#FEF3DC` | `hsl(38 40% 16%)` ≈ `#3A2E19` | Badge and callout backgrounds |
| Status OK | `hsl(158 68% 27%)` ≈ `#16744F` | `hsl(158 55% 62%)` ≈ `#68D3A5` | Shipped, maintained |
| Status Active | `hsl(38 92% 31%)` ≈ `#986206` | `hsl(41 92% 62%)` ≈ `#F7C443` | Refactoring, in progress |
| Status Blocked | `hsl(4 66% 45%)` ≈ `#BF3A2E` | `hsl(6 78% 68%)` ≈ `#F0796C` | The 404, and anything genuinely stopped |
| Status Idle | `hsl(213 10% 43%)` ≈ `#636D79` | `hsl(212 12% 60%)` ≈ `#8B939E` | Archived, neutral grouping |
| Code | `hsl(210 24% 96%)` ≈ `#F1F4F8` | `hsl(214 22% 12%)` ≈ `#171E26` | Code block and inline code fill |

**Print** is a third theme: all colour flattens to black on white, because amber prints as muddy grey on a mono printer. Defined once in the `@media print` block of `tokens.css`.

---

## Typography

### Be Vietnam Pro — headings, body, and the lede
A grotesque designed for Vietnamese, which is why it was chosen over a serif: stacked diacritics (`ệ ữ ằ ợ ễ`) are drawn as first-class glyphs rather than composed. Weight 400 for body, 600 for headings — no other weights ship. It has a true italic, not a slanted roman.

- **Substitute:** Inter, IBM Plex Sans, or any grotesque with a verified `vietnamese` subset
- **Weights:** 400, 400 italic, 600
- **Line height:** 1.14 (headings) → 1.62 (body) → 1.75 (long-form prose)
- **Letter spacing:** −0.015em on headings; 0 on body

### JetBrains Mono — labels, status, dates, metadata, code
Everything that is *data* rather than prose. This is what gives the interface its instrument character: a reader can tell at a glance whether they are looking at writing or at a reading. Set uppercase at 11px with 0.14em tracking for labels.

- **Substitute:** IBM Plex Mono, Space Mono
- **Weights:** variable 100–800, used at 400
- **Letter spacing:** 0.14em for uppercase labels, 0.04em for badges

**Vietnamese coverage is a hard requirement.** Both families ship an explicit `vietnamese` unicode range as a separate file. Omit it and diacritics silently fall back to a system face on `/vi/` pages.

### Type Scale

1.2 ratio off a ~16.5px base. Display steps are fluid; small steps are fixed so labels stay stable across viewports.

| Role | Token | Size | Use |
|------|-------|------|-----|
| label | `--size-2xs` | 11px | Mono uppercase labels, badges, meta |
| caption | `--size-xs` | 12px | Fine print |
| small | `--size-sm` | 13.5px | Card summaries, secondary copy |
| body | `--size-base` | 16 → 17.5px (fluid) | Prose |
| lead | `--size-lg` | 19px | Page intros, card titles |
| subheading | `--size-xl` | 23px | Section titles, article h2 |
| heading-sm | `--size-2xl` | 27 → 32px (fluid) | — |
| heading | `--size-3xl` | 33 → 43px (fluid) | Page titles |
| display | `--size-4xl` | 40 → 61px (fluid) | Homepage lede only |

---

## Spacing & Layout

**Base rhythm:** geometric, ratio 1.5 — steps stay distinguishable at large sizes where a linear 4px scale blurs together.

**Density:** comfortable

| Token | Value | |
|---|---|---|
| `--space-3xs` … `--space-3xl` | 4 · 8 · 12 · 16 · 24 · 36 · 54 · 81 · 121px | Nine steps |
| `--width-prose` | 704px | Articles, the CV |
| `--width-page` | 1136px | Indexes and grids |
| `--width-wide` | 1344px | Full-bleed |
| `--gutter` | 16 → 54px (fluid) | Side padding, grows with viewport |
| `--section-gap` | 36 → 81px (fluid) | Between page bands |
| `--header-gap` | 24 → 54px (fluid) | Page title → first section (deliberately tighter) |
| `--measure` / `--measure-narrow` | 68ch / 54ch | Reading widths |

### Breakpoints

`40rem` (640) · `48rem` (768) · `64rem` (1024) · `80rem` (1280). Grids are one column below 48rem — two cards of body text at 640px are narrower than a comfortable measure.

### Border Radius

| Token | Value | Use |
|---|---|---|
| `--radius-xs` | 2px | The header square mark |
| `--radius-sm` | 4px | Focus ring, chips |
| `--radius-md` | 6px | Controls, code blocks, inset wells |
| `--radius-lg` | 10px | Panels and cards |
| `--radius-full` | 999px | Badges only |

### Borders

Every label, badge and control clears WCAG AA in both themes; the values above are measured minimums, not preferences.

`--border-hairline` 1px (everything) · `--border-thick` 2px (focus ring, current nav item) · `--border-marker` 3px (the amber rule under the lede, callout edges, link hover underline).

---

## CSS Classes

Shared classes live in **`src/styles/components.css`**, imported after Tailwind so they sit in its `components` layer. Anything used in more than one place belongs here; one-off layout stays in a component's scoped `<style>`. Modifiers use `--` suffixes, state uses `is-` prefixes.

| Class | Purpose |
|---|---|
| `.label` | Mono uppercase micro-label. The workhorse: eyebrows, stack lists, dates, field names, footer |
| `.intro` | Large muted paragraph under a page title, capped at `--measure-narrow` |
| `.lede` | Page thesis — adds the 3px amber rule beneath. **Once per page at most** |
| `.link` | Ink text with an amber underline that thickens on hover |
| `.icon-link` | Icon beside text; icon fixed at `--icon-sm`, inherits colour, min height `--tap-min` (24px) |
| `.control` | Bordered control — buttons, back links. Min height `--control-md` (36px), border `--border-control` for 3:1 |
| `.control--icon` | Square variant for an icon alone |
| `.panel` | Bordered box on raised surface, `--radius-lg` |
| `.panel.is-interactive` | Adds hover border + `--shadow-md`, for panels that are one big link |
| `.panel-head` | Mono header strip on sunken surface with a hairline rule beneath |
| `.panel-body` | Padded flex column body |
| `.badge` | Status chip base — mono, uppercase, pill |
| `.badge-dot` | The colour dot inside a badge |
| `.badge--ok` / `--active` / `--blocked` / `--idle` | The four tones |
| `.entry-list` | Divided list of links, hairline rules top and bottom |
| `.entry` | A row inside it; its content translates right on hover (transform, not padding), goes two-column above 40rem |
| `.entry-title` | The title within a row; turns amber-text on row hover |
| `.fields` | Mono key/value block on a sunken surface (the 404 detail readout) |
| `.field` | One key/value row |

Utilities come from Tailwind mapped onto the same tokens (`bg-surface`, `text-muted`, `border-line`, `px-gutter`, `mt-section`). Layout is composed from `src/components/layout/` — `Container`, `Section`, `PageHeader`, `Grid`, `Stack` — and `Container` is the only place widths and gutters are ever set.

---

## Components

### Header
Hairline bottom border, no shadow. An 11px amber square mark beside the wordmark — the extension-badge motif at its smallest — which rotates 45° on hover. Nav links are mono uppercase 11px at `--text-subtle`; the current page is ink with a 2px amber underline. Exactly four items, and the language switch is never one of them.

### Panel / Project Card
Raised surface, 1px line border, 10px radius. Header strip carries the **stack** in mono (metadata) and the **status badge** right-aligned; the body carries the title, summary, and links. The whole panel is clickable via a stretched pseudo-element, but only the title takes focus — a card with five tab stops is a keyboard hazard, not an affordance. Hover raises the border and adds the only shadow in the system.

### Status Badge
Pill, mono uppercase 11px, a 6px dot in the tone colour, tinted background at ~20% border. The dot carries the colour and the text carries the meaning, so it reads correctly in print and without colour vision.

### Entry Row
Full-width link in a hairline-divided list. Title in ink, summary in muted, date in mono right-aligned above 40rem. Rows shift 8px right on hover, like a row being selected in a tool. **Not a card** — the writing index is a reference library, not a gallery.

### Lede
Display type at `--size-4xl`, capped at 16ch (set on the heading itself, since `ch` resolves against the element's own font size), with a 3px amber rule beneath. The single loudest element on the site.

### Control / Button
36px minimum height, hairline border, 6px radius, raised surface. Muted by default, ink on hover with a stronger border. There is no filled button — nothing on a personal site needs that much insistence.

### 404 Notice
A panel titled `tab guard` with a `blocked` badge, a mono field readout (`reason: no_such_route`), and a back link. It settles into place once on load. On topic rather than decorative: the site is about a popup blocker, so the error page speaks the same vocabulary as the work.

### CV
Single column of real text, mono section rules, links underlined rather than coloured so they survive the print theme. Ships **zero JavaScript** — it uses its own layout with no router, no theme toggle, no islands.

### Contact
A panel on `/about`, and the only place on the site that asks for a reply. The address is set in mono at `--size-md` with the standard amber underline — an address is data, and sizing it up makes it the point of the panel rather than a footnote. Profile links sit beneath it as small icon-links. No form: routing mail through a third party is a privacy surface and an outage waiting to happen, in exchange for saving one click.

### Footer
Copyright in mono on the left; contact, feed, and language on the right. Icon-only links at `--icon-md`, subtle by default and ink on hover, with the label as the accessible name — the footer is scanned rather than read. The RSS icon appears only once the writing gate opens.

### Social Card
`public/og.png`, 1200×630, generated by `npm run og`. The homepage hero at poster scale: badge mark, mono eyebrow, the thesis in display type, the amber rule. Drawn from `tokens.css` and the site's own woff files so the card cannot drift from the theme or the typeface.

---

## Do's and Don'ts

### Do
- Use `.label` for anything that is metadata — the mono/prose split is the core typographic gesture
- Underline links in amber rather than colouring them; use `--accent-text` only where the accent must carry small type
- Separate surfaces with 1px `--border` and surface contrast
- Give status badges only real state: a project status, a series part, a blocked route
- Set all colours, sizes, and z-indexes from tokens — add a token before you add a value
- Let `Container` own every page width and gutter
- Keep headings at weight 600 and body at 400 — the two shipped weights

### Don't
- Never set text in amber at body size — it fails contrast on the light surface
- Never use pure white or a warm cream as the canvas — the cool cast is the signature
- Never add a shadow to a resting panel; shadow means "floating", and it stops meaning that if everything has one
- Never use a badge decoratively — one ornamental badge devalues every real one
- Never write `mx-auto max-w-… px-…` by hand; that is how pages end up double-wrapped
- Never introduce a second accent hue — the four status colours are semantic, not a palette to design with
- Never ship a font without its `vietnamese` range; the failure is silent
- Never put whimsy on `/cv` — that page has one job

---

## Elevation

Four steps, and three of them are restraint:

- **Flat** — the default. Borders and surface contrast do the work
- `--shadow-sm` — barely-there ambient lift, rarely used
- `--shadow-md` — hover state on interactive panels only
- `--shadow-lg` — reserved; nothing currently uses it

---

## Surfaces

- **Surface** — the page canvas, cool near-white
- **Surface Raised** — panels and cards, one step up
- **Surface Sunken** — panel header strips and field blocks, one step *down*, which is what makes a panel read as an instrument rather than a card
- **Surface Inset** — deepest recess, rarely needed

---

## Motion

`--duration-fast` 120ms (colour, border) · `--duration-base` 220ms (opacity, transform) · `--duration-slow` 420ms (the theme wipe). Easing is `--ease-out` `cubic-bezier(0.22, 0.85, 0.24, 1)`.

Everything animated is built on these tokens or on view transitions, so a single `prefers-reduced-motion` block cancels the entire site — including autoplay video loops, which need a paired JavaScript guard because CSS cannot pause a playing `<video>`.

The one orchestrated moment is the **theme wipe**: the incoming theme floods in as a circle from the click point, using View Transitions in ~15 lines of CSS and no animation library.

---

## Imagery

Almost none, on purpose. The interface communicates through typography,
borders and badges.

Where media appears it is a short silent MP4/WebM loop with `preload="none"` and
a poster frame — never a GIF. The avatar is the only illustration; it swaps
variant in dark mode. No stock photography, no gradients, no blur.

---

*Tokens: `src/styles/tokens.css` · Classes: `src/styles/components.css` · Layout: `src/components/layout/` · Identity: `src/data/site.ts`. Update this file when any of those change.*
