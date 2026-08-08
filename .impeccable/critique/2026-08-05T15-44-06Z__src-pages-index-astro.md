---
target: homepage
total_score: 21
max_score: 32
na_heuristics: 9,10
p0_count: 1
p1_count: 2
timestamp: 2026-08-05T15-44-06Z
slug: src-pages-index-astro
---
Method: dual-agent (A: af79c5baa5a0e4d81 - B: a0675cd6239ab71fb)
Target: homepage - src/pages/index.astro -> HomeBody.astro. Mode: Persuade.
Browser visualization SKIPPED: user prohibited browser automation this session. Static evidence only.

# Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Theme toggle never states current theme; state rides on icon opacity |
| 2 | Match System / Real World | 2 | Loudest element on the page is Lorem ipsum |
| 3 | User Control and Freedom | 3 | Stretched card overlay makes project titles unselectable |
| 4 | Consistency and Standards | 3 | Document hierarchy runs backwards against visual hierarchy |
| 5 | Error Prevention | 3 | Writing gate structurally prevents advertising an empty section |
| 6 | Recognition Rather Than Recall | 2 | Body never mentions the CV |
| 7 | Flexibility and Efficiency | 2 | No fast path to CV or email from the content column |
| 8 | Aesthetic and Minimalist Design | 3 | Restraint has crossed into vacancy |
| 9 | Error Recovery | n/a | No error or empty state on this surface |
| 10 | Help and Documentation | n/a | Persuade surface; nothing requires instruction |
| Total | | 21/32 | Acceptable (66%) |

# Design Specificity Verdict

System is authored; homepage is not. tokens.css/components.css are strongly argued
(surface-sunken panel-head, the mono/prose .label split). Strip tokens from HomeBody.astro
and you get the default personal-site skeleton. The site's best idea - StatusBadge, which
displays honest current state including unflattering state - is used only inside project
cards, never for the page itself.

Metaphor anchored to fiction: DESIGN.md derives everything from browser extensions/devtools;
PRODUCT.md says the extensions are fabricated. Does not survive: header mark lineage, the 404
named "tab guard", ogHeadline "Browser extensions that get out of the way."

Deterministic scan: src -> 0 findings exit 0; dist/index.html -> 0 findings exit 0.
Positive control (whole dist/) returns 6 findings exit 2, so the clean result is genuine.
Zero layout-property transitions remain; will-change absent.

Detector caught what both reviewers missed: dist/_astro CSS is 52,227 bytes and contains
bg-amber-50, text-gray-600, text-gray-900, text-zinc-400 - used in NO built HTML, generated
by Tailwind scanning .agents/skills/higgsfield-websites/references/*.md prose.

False positive discarded: Assessment B claimed footer social links lack aria-label. Verified
false - aria-label="Email"/"GitHub"/"LinkedIn" are present.

# What's Working

1. Mono/prose split is information architecture, not decoration; degrades correctly to print
   and colour-blindness; --text-subtle pinned to a measured contrast value.
2. StatusBadge makes dishonesty require an edit - fed from data, decorative use forbidden.
3. Gating architecture: isWritingPublic() read in four places that cannot disagree.

# Priority Issues

[P0] Homepage has no persuasive path. <main> has six links: two project pages, three external,
and /work. No /cv, no mailto, no contact block, no hero action. Three of four success
conditions have zero surface area. Fix: hero action row (.control "Read the CV" + email in
mono with .link) and a closing Contact band before </main>. Command: /impeccable shape

[P1] Visual hierarchy inverts. Measured h1 40-61px -> h2 11px -> h3 19px. Section heading is
1.73x smaller than its children. Only CTA is 13.5px muted, no border/underline/weight - the
quietest element in <main> on a Persuade surface. Command: /impeccable typeset

[P1] Social card advertises a product that does not exist. og:image reads "Browser extensions
that get out of the way." First impression in every share. Violates the stated credibility
tiebreaker. Command: /impeccable clarify

[P2] 52KB CSS bundle polluted by skill documentation in .agents/. Ships to every visitor,
styles nothing. Scope Tailwind source detection to src/. Command: /impeccable optimize

[P2] Screen readers hear card metadata before card identity. Article DOM order is stack ->
badge -> title. Add aria-labelledby on the article pointing at the h3. Command: /impeccable harden

# Persona Red Flags

Jordan (first-timer): largest text is lorem; card summaries lorem; the only true human fact
(Frontend Engineer, Ho Chi Minh City) is in the smallest lightest treatment on the page.

Sam (screen reader + keyboard): 15 tab stops for a three-block page; theme toggle has no
aria-pressed or current-state text; focus ring draws around inline text while the whole card
is the Enter target; focusin triggers video.play() as a side effect of navigation.

Casey (one thumb, 375px): entire first screen is placeholder; nothing actionable above the
fold; email is a 16px glyph in a 28px box 8px from three neighbours; nav links sit at exactly
--tap-min 24px with 12px separation.

# Minor Observations

- Stretched overlay blocks text selection across the whole panel.
- Hero is a div, not a sectioning element; the thesis has no landmark.
- matchMedia for reduced motion read once at bind time; OS change needs reload.
- --width-prose 704px vs --measure 68ch do not resolve equal; alignment unverified.
- analyticsToken empty: no way to learn which success condition fires.
- Console greeting is the only place speaking in the owner's voice and the only place the
  email carries an invitation.

# Questions to Consider

1. What if the status badge pointed at the person instead of the projects?
2. If PRODUCT.md refuses to rank the audiences, should the homepage's job be routing?
3. The system argues mono means data. Why does the homepage contain almost no data?
4. What is the smallest homepage that still works, and is it smaller than this one?
