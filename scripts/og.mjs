/*
  Generates one social card per route into public/og/.

  Run after adding or renaming a post:

    node scripts/og.mjs

  Cards are abstract — the same ruled field the site draws on the homepage and
  the writing index, seeded by the route so each one is stable and distinct.
  There is no text on them: librsvg ignores an embedded woff2 and falls back to
  a system face, and a card set in the wrong font is worse than one set in none.
  og:title carries the words in every client that renders a card.

  Head.astro falls back to site.ogImage when a card is missing, so forgetting to
  run this degrades to the shared card rather than breaking a preview.
*/
import sharp from 'sharp';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { ruledField } from '../src/lib/art.ts';

const WIDTH = 1200;
const HEIGHT = 630;
const MARGIN = 84;

/* Light values from tokens.css. A card is rendered once and shown on someone
   else's background, so it does not follow the theme. */
const SURFACE = '#fcfcfa';
const INK = '#1a1c1f';
const ACCENT = '#1b4b3d';

const TONE = {
  title: { fill: INK, opacity: 0.2 },
  note: { fill: INK, opacity: 0.11 },
  accent: { fill: ACCENT, opacity: 0.85 },
};

/** The nav mark: three rows of an index, ragged the way a real list is. */
function mark(x, y, unit) {
  const rows = [1, 0.64, 0.86];
  return rows
    .map(
      (w, i) =>
        `<rect x="${x}" y="${y + i * unit * 0.4}" width="${unit * w}" height="${unit * 0.14}" rx="${unit * 0.07}" fill="${INK}" opacity="0.85"/>`
    )
    .join('');
}

function card(seed) {
  const field = ruledField(seed, {
    width: WIDTH - MARGIN * 2,
    height: HEIGHT - MARGIN * 2 - 90,
    margin: 0,
    rows: 11,
    weight: 5,
  });

  const rules = field.rules
    .map((rule) => {
      const tone = TONE[rule.tone];
      return `<rect x="${(rule.x + MARGIN).toFixed(1)}" y="${(rule.y + MARGIN).toFixed(1)}" width="${rule.w.toFixed(1)}" height="${rule.h.toFixed(1)}" rx="${(rule.h / 2).toFixed(1)}" fill="${tone.fill}" opacity="${tone.opacity}"/>`;
    })
    .join('');

  const baseline = HEIGHT - MARGIN - 46;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
<rect width="${WIDTH}" height="${HEIGHT}" fill="${SURFACE}"/>
${rules}
<rect x="${MARGIN}" y="${baseline}" width="${WIDTH - MARGIN * 2}" height="1" fill="${INK}" opacity="0.16"/>
${mark(MARGIN, baseline + 24, 34)}
</svg>`;
}

/* Route -> file name, matching ogPathFor() in Head.astro. */
const nameFor = (path) => path.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';

const postIds = readdirSync('src/content/posts')
  .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))
  .map((file) => file.replace(/\.mdx?$/, ''));

const projectIds = readdirSync('src/content/projects/en')
  .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))
  .map((file) => file.replace(/\.mdx?$/, ''));

const routes = ['/', '/writing', '/projects', '/cv', '/about'];
for (const id of postIds) routes.push(`/writing/${id}`);
for (const id of projectIds) routes.push(`/projects/${id}`);
for (const route of [...routes]) routes.push(route === '/' ? '/vi' : `/vi${route}`);

mkdirSync('public/og', { recursive: true });

let written = 0;
for (const route of routes) {
  const name = nameFor(route);
  const svg = card(name);
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  writeFileSync(`public/og/${name}.png`, png);
  written += 1;
}

console.log(`${written} cards -> public/og/`);
