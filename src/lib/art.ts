/*
  Deterministic abstract artwork, built from the shape of the site itself.

  An index page seen from far enough away that the words dissolve into rules:
  left-aligned rows in groups, a few longer title rows, short note rows under
  them, and marks on the right column. Same vocabulary as every list on the
  site, at a scale where it reads as texture.

  Geometry only, so the same field can be drawn as inline SVG on the page (where
  it must follow the theme) and rasterised into a social card.

  Seeded by a string, so a given post always gets the same field: the artwork is
  stable across builds and no files need to be tracked to keep it that way.
*/

export type Tone = 'title' | 'note' | 'accent';

export interface Rule {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: Tone;
}

export interface Field {
  width: number;
  height: number;
  rules: Rule[];
}

export interface FieldOptions {
  width: number;
  height: number;
  /** Space each side. */
  margin?: number;
  /** Height of one rule. */
  weight?: number;
  /** Rows to draw. Groups are packed to fill the height. */
  rows?: number;
  /** Draw the right-hand metadata marks. */
  meta?: boolean;
}

/* xmur3 + mulberry32: small, fast, and stable across Node versions — which is
   the only property that matters here. */
function seeded(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i += 1) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = (h ^= h >>> 16) >>> 0;

  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function ruledField(seed: string, options: FieldOptions): Field {
  const { width, height, margin = width * 0.08, weight = 2, rows = 9, meta = true } = options;

  const random = seeded(seed);
  const pick = (min: number, max: number) => min + random() * (max - min);

  const column = width - margin * 2;
  /* The right column is a true edge, as it is everywhere else on the site. */
  const metaX = width - margin - column * 0.08;

  const rules: Rule[] = [];

  /* Rows are laid out first as a sequence of kinds, then distributed down the
     height, so the field always fills its box whatever the group sizes are. */
  const kinds: Tone[] = [];
  while (kinds.length < rows) {
    kinds.push('title');
    const notes = Math.round(pick(1, 3.99));
    for (let i = 0; i < notes && kinds.length < rows; i += 1) kinds.push('note');
  }

  /* One or two rules carry the accent, never the first — a coloured top row
     reads as a heading rather than as part of the texture. */
  const accents = new Set<number>();
  const accentCount = random() < 0.45 ? 2 : 1;
  for (let i = 0; i < accentCount; i += 1) {
    accents.add(Math.floor(pick(1, kinds.length)));
  }

  const step = height / (rows + 1);

  kinds.forEach((kind, index) => {
    const y = step * (index + 1) - weight / 2;
    const isTitle = kind === 'title';
    const w = isTitle ? column * pick(0.46, 0.86) : column * pick(0.22, 0.58);
    const x = margin + (isTitle ? 0 : column * 0.04);

    rules.push({
      x,
      y,
      w,
      h: isTitle ? weight : Math.max(1, weight * 0.6),
      tone: accents.has(index) ? 'accent' : kind,
    });

    /* A mark on the right column, on title rows only — the same rhythm as a
       date sitting opposite a row title. */
    if (meta && isTitle && random() < 0.8) {
      rules.push({
        x: metaX,
        y,
        w: column * pick(0.04, 0.08),
        h: Math.max(1, weight * 0.6),
        tone: 'note',
      });
    }
  });

  return { width, height, rules };
}
