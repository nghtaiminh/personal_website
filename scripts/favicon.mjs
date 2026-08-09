/*
  Builds public/favicon.ico from the same geometry as favicon.svg.

    node scripts/favicon.mjs

  The SVG is the real favicon; this exists only for browsers and crawlers that
  request /favicon.ico regardless of what the page declares. Its fills are
  written out literally rather than reused from favicon.svg, because an ICO
  cannot respond to a colour scheme and librsvg ignores the `prefers-color-
  scheme` block in that file anyway.
*/
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const INK = '#1a1c1f';
const ACCENT = '#1b4b3d';
const SIZES = [16, 32, 48];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
<rect x="2" y="2" width="2" height="12" rx="0.5" fill="${ACCENT}"/>
<rect x="6" y="3" width="8" height="2" rx="0.5" fill="${INK}"/>
<rect x="6" y="7" width="5" height="2" rx="0.5" fill="${INK}"/>
<rect x="6" y="11" width="7" height="2" rx="0.5" fill="${INK}"/>
</svg>`;

const pngs = await Promise.all(
  SIZES.map((size) =>
    sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toBuffer()
  )
);

/* ICO: a 6-byte header, one 16-byte directory entry per size, then the PNG
   payloads. A size of 256 is encoded as 0, which is why the byte is masked. */
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(SIZES.length, 4);

let offset = 6 + SIZES.length * 16;
const entries = pngs.map((png, i) => {
  const entry = Buffer.alloc(16);
  entry.writeUInt8(SIZES[i] & 0xff, 0);
  entry.writeUInt8(SIZES[i] & 0xff, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += png.length;
  return entry;
});

writeFileSync('public/favicon.ico', Buffer.concat([header, ...entries, ...pngs]));
console.log(`favicon.ico -> ${SIZES.join(', ')}px`);
