/*
  Draws the shared social card, public/og.jpg, from the August painting:
  `npm run og`. Articles with a cover use that instead.

  No text on the card: librsvg cannot load the site's woff2 faces, and og:title
  carries the words wherever a card is shown.
*/
import sharp from 'sharp';

await sharp('src/images/scenes/08.jpg')
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/og.jpg');

console.log('public/og.jpg');
