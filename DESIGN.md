# Design

**No visual system is committed.** The site is running on a deliberately
undesigned neutral base while a direction is chosen.

This file is short on purpose. A style reference that describes a look which is
not in the code is worse than no reference at all — it sends the next person,
or the next session, to build against something that no longer exists.

## What is in the code right now

| File | Holds |
|---|---|
| `src/styles/tokens.css` | Neutral values — greys, one link blue, a linear scale |
| `src/styles/components.css` | Structural minimums only: layout, no character |
| `src/components/layout/` | `Container`, `Section`, `PageHeader`, `Grid`, `Stack` |

Token *names* are stable and are the seam a new direction lands on. Nothing
outside `tokens.css` defines a colour, size, or z-index, so committing a
direction means rewriting values, not hunting through components.

**Be Vietnam Pro** is the only shipped face. It is not a style choice: correct
Vietnamese diacritics are a hard requirement in `PRODUCT.md`, and this face is
drawn for them.

## Constraints any direction must satisfy

Carried over from `PRODUCT.md` and unaffected by how the site looks:

- Bilingual en / vi, with real Vietnamese diacritic rendering
- `/cv` ships zero JavaScript and prints to one clean column
- No PDF committed; the print stylesheet produces it
- Writing stays unlinked until three finished English posts exist
- Navigation is exactly four items
- Contact is `mailto`, never a form
- LCP < 2.0s, CLS < 0.05, < 50KB JS on content pages
- All text clears WCAG AA in both themes; tap targets ≥ 24px

## Two directions already spent

Archived, not deleted. Do not re-derive either.

| Direction | Why it ended |
|---|---|
| **Instrument** — cool graphite, hairline borders, amber signal, mono for metadata | Handsome and well-argued, but read as having nobody behind it. Scored 21/32. Full spec at `.impeccable/removed/DESIGN.instrument.md` |
| **Cut** — layered papercut, unmixed colour, depth only from overlap | Too decorative for the subject. The form was wrong for the content regardless of execution. Code at `.impeccable/removed/cut-world/` |

The brief as it stands: **writing-led, simple with sophisticated touches,
quietly excellent, not decorative.**
