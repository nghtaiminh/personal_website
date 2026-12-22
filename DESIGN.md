# Design

**Painted year.** A calm painting opens every main page and changes with the
month. White sheets rest on it and carry the journal. The paintings bring the
colour; the interface stays pale, blue and quiet around them.

The brief: artistic, calm, personal, and easy to use. Two things would make it
wrong: looking plain or generic, and feeling like an app.

## Where it lives

| File | Holds |
|---|---|
| `src/styles/tokens.css` | Every colour, size, space and duration, for light, dark and print |
| `src/data/scenes.ts` | Twelve paintings, their crop and their credit |
| `src/components/Scene.astro` | The painting, the veil over it, and the page title |
| `src/components/journal/` | The six journal views and their toolbar |

## Colour

| Role | Token | Use |
|---|---|---|
| Overcast sky | `--surface` | Page ground |
| Sheet | `--surface-raised` | Calendar, cards, fields |
| Deep water | `--text` | Ink |
| Sea | `--accent` | Links, days with entries, anything you can act on |
| Sunlit cliff | `--mark` | Where you are, and what the pointer is on. Nothing else |
| Veil | `--scene-veil` | Between a painting and white text |

Dark is the same water at night: deep blue, never black.

White text on a painting always has the veil behind it. The veil is dark enough
to pass 4.5:1 over a pure white picture, so any image can be dropped in. On a
phone a clear band of painting is kept between the menu and the title.

## Type

**Literata** for names, titles and reading. Regular weight at large sizes; it gets
its presence from scale. **Be Vietnam Pro** for the interface: navigation,
counts, dates, filters. Both ship a real Vietnamese subset.

## Layout

- Two widths: 84rem for the journal and projects, 44–52rem for articles and the CV.
- The sheet rises 3rem over the foot of the painting.
- An article opens with its own cover, or its month's painting, and the title on
  it. Projects share one sheet; they are not boxed cards.
- An entry without a cover shows an enlarged detail of its month's painting,
  picked from a fixed grid so neighbours look different.
- On a day, posts lead with a large picture and title; notes sit smaller below.
- In the month view a week without entries stays short, so the page is mostly
  made of days something was written.
- On a phone a day is a small picture with its number, and titles are listed
  under the calendar.

## Counts

Every period shows how much it holds, including zero. All years share one bar
scale, so a tall month means the same thing throughout.

## Motion

Between journal pages the menu, banner and toolbar hold still. Only the sheet's
contents fade, and the painting crossfades when the month changes, once the next
one has loaded. The step arrows sit ahead of the title so they never shift.

One authored moment: an entry's picture travels from the calendar into the
article. Everything else is feedback on hover and focus.

## Icons

Lucide, one meaning each, in the accent colour beside muted text. Every fact has
one: date, kind, reading time, topic, place, label. `Fact.astro` sets them, and
`KIND_ICON` in `lib/journal.ts` names the kinds.

## List filters

Topics are pictures on a wall; choosing one drains the colour from the rest.
Reading time is a small clock face, filled by length. Labels, type, year and
place are pills. Every choice carries its live count, and one that would lead
nowhere is dimmed.

## Map

A painted relief of real mountains and deserts, with real names in the site's own
faces and the reader's language. Closer in, the relief fades to paper and roads,
towns, beaches and woods appear in the site's colours. Until the map has loaded,
and whenever it cannot, an old sea chart stands in its place, its land a window
onto June's painting. The pins are the entries' own pictures. Pins too close to tell apart share one until the map is nearer. The list
beside it holds the same places, so nothing depends on using the map.

## Directions already spent

Do not re-derive these.

| Direction | Why it ended |
|---|---|
| **Instrument**: cool graphite, amber signal, mono metadata | Read as having nobody behind it. Spec in `.impeccable/removed/DESIGN.instrument.md` |
| **Cut**: layered papercut, unmixed colour | Too decorative for the subject. Code in `.impeccable/removed/cut-world/` |
| **Index**: a ruled list of rows, no pictures | Plain, and gave the journal no centre |
| Tide almanac, numeral poster, tabbed board, lit house, folded sheet | Rejected as sketches: graphic, not artistic |
