import type { ImageMetadata } from 'astro';

import january from '../images/scenes/01.jpg';
import february from '../images/scenes/02.jpg';
import march from '../images/scenes/03.jpg';
import april from '../images/scenes/04.jpg';
import may from '../images/scenes/05.jpg';
import june from '../images/scenes/06.jpg';
import july from '../images/scenes/07.jpg';
import august from '../images/scenes/08.jpg';
import september from '../images/scenes/09.jpg';
import october from '../images/scenes/10.jpg';
import november from '../images/scenes/11.jpg';
import december from '../images/scenes/12.jpg';

interface Scene {
  image: ImageMetadata;
  /** CSS object-position: the part of the picture a wide crop must keep. */
  focus: string;
}

/**
 * One painting per month, January first. To swap one, overwrite its file in
 * src/images/scenes/ and update `focus` here. All CC0, from the Cleveland
 * Museum of Art.
 */
const scenes: readonly Scene[] = [
  { image: january, focus: '50% 45%' },
  { image: february, focus: '50% 35%' },
  { image: march, focus: '50% 55%' },
  { image: april, focus: '50% 50%' },
  { image: may, focus: '50% 40%' },
  { image: june, focus: '50% 30%' },
  { image: july, focus: '50% 55%' },
  { image: august, focus: '50% 38%' },
  { image: september, focus: '50% 55%' },
  { image: october, focus: '50% 55%' },
  { image: november, focus: '50% 50%' },
  { image: december, focus: '50% 45%' },
];

/** Fills the land on the map: June, which has no horizon to give it away. */
export const MAP_SCENE = 6;

/** `month` is 1–12. */
export const sceneFor = (month: number): Scene => scenes[month - 1];
