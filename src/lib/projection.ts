export const WORLD = 10000;

const RADIUS = WORLD / (2 * Math.PI);

/** Web Mercator, in map units from the top left corner, so a drawing here lines up with map tiles. */
export function project(lng: number, lat: number): [x: number, y: number] {
  const rise = Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  return [((lng + 180) / 360) * WORLD, WORLD / 2 - rise * RADIUS];
}

export function unproject(x: number, y: number): [lng: number, lat: number] {
  const rise = (WORLD / 2 - y) / RADIUS;
  return [(x / WORLD) * 360 - 180, (Math.atan(Math.exp(rise)) * 360) / Math.PI - 90];
}

/** From the top of Greenland to below Cape Horn. */
export const NORTH = Math.round(project(0, 83.7)[1]);
export const SOUTH = Math.round(project(0, -57)[1]);
