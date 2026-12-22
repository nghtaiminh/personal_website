export const WORLD = 10000;

const RADIUS = WORLD / (2 * Math.PI);
const TOP = 83.7;
const BOTTOM = -57;

const rise = (lat: number) => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * ((lat * Math.PI) / 180)));

/**
 * Miller cylindrical, in map units from the top left corner. North stays up
 * everywhere, so a close view of any coast looks right.
 */
export function project(lng: number, lat: number): [x: number, y: number] {
  return [((lng + 180) / 360) * WORLD, (rise(TOP) - rise(lat)) * RADIUS];
}

export const WORLD_HEIGHT = Math.round(project(0, BOTTOM)[1]);
