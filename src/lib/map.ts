import { project, WORLD, WORLD_HEIGHT } from './projection';

/** What the map shows: its centre and width, in map units. */
export interface View {
  x: number;
  y: number;
  w: number;
}

interface Point {
  x: number;
  y: number;
}

/** Closer than this the coastline has no more detail to show. */
const CLOSEST = 350;
/** About a country and its neighbours. */
export const REGION = 1100;
/** Land drawn past each edge, as a share of the view. */
const MARGIN = 0.1;

/** Keeps the view on the world; a side the world cannot fill is centred. */
export function clampView({ x, y, w }: View, aspect: number): View {
  const width = Math.min(WORLD, Math.max(CLOSEST, w));
  const hold = (value: number, half: number, size: number) =>
    half * 2 >= size ? size / 2 : Math.min(size - half, Math.max(half, value));
  return {
    x: hold(x, width / 2, WORLD),
    y: hold(y, width / aspect / 2, WORLD_HEIGHT),
    w: width,
  };
}

/** The closest view that holds every point with room around it. */
export function fitView(points: Point[], aspect: number, atLeast = REGION): View {
  if (points.length === 0) return clampView({ x: WORLD / 2, y: 0, w: WORLD }, aspect);
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const w = Math.max(atLeast, (right - left) * 1.4, (bottom - top) * aspect * 1.7);
  return clampView({ x: (left + right) / 2, y: (top + bottom) / 2, w }, aspect);
}

export const viewBox = ({ x, y, w }: View, aspect: number) => ({
  x: x - w / 2,
  y: y - w / aspect / 2,
  width: w,
  height: w / aspect,
});

/** Meridians and parallels every 15 degrees. */
export function graticule(): string {
  const meridians = Array.from({ length: 23 }, (_, i) => `M${project(-165 + i * 15, 0)[0]} -9999V19999`);
  const parallels = [-45, -30, -15, 0, 15, 30, 45, 60, 75].map(
    (lat) => `M0 ${Math.round(project(0, lat)[1])}H${WORLD}`
  );
  return [...meridians, ...parallels].join('');
}

type Ring = [x: number, y: number][];
type Box = ReturnType<typeof viewBox>;

/** Reads the outline written by scripts/coastline.mjs, whose steps are relative. */
export function parseCoastline(path: string): Ring[] {
  return path
    .split('z')
    .filter(Boolean)
    .map((ring) => {
      const numbers = ring.match(/-?\d+/g)!.map(Number);
      const points: Ring = [];
      let [x, y] = [0, 0];
      for (let i = 0; i < numbers.length; i += 2) {
        x += numbers[i];
        y += numbers[i + 1];
        points.push([x, y]);
      }
      return points;
    });
}

/** Keeps the part of a ring on one side of a line, closing it along that line. */
function cut(ring: Ring, axis: 0 | 1, limit: number, sign: 1 | -1): Ring {
  const kept: Ring = [];
  let last = ring[ring.length - 1];
  for (const point of ring) {
    const inside = (point[axis] - limit) * sign >= 0;
    if (inside !== (last[axis] - limit) * sign >= 0) {
      const t = (limit - last[axis]) / (point[axis] - last[axis]);
      kept.push([last[0] + (point[0] - last[0]) * t, last[1] + (point[1] - last[1]) * t]);
    }
    if (inside) kept.push(point);
    last = point;
  }
  return kept;
}

/**
 * The land near the box, without steps or islands too small to see. Drawing the whole
 * world on every frame takes the browser a third of a second.
 */
export function landPath(rings: Ring[], box: Box, detail: number): string {
  const left = box.x - box.width * MARGIN;
  const right = box.x + box.width * (1 + MARGIN);
  const top = box.y - box.height * MARGIN;
  const bottom = box.y + box.height * (1 + MARGIN);
  let path = '';
  for (const ring of rings) {
    let near = cut(ring, 0, left, 1);
    if (near.length) near = cut(near, 0, right, -1);
    if (near.length) near = cut(near, 1, top, 1);
    if (near.length) near = cut(near, 1, bottom, -1);
    if (near.length < 3) continue;
    let [x, y] = near[0].map(Math.round);
    const start = `M${x} ${y}l`;
    const steps: string[] = [];
    for (const point of near) {
      const dx = Math.round(point[0]) - x;
      const dy = Math.round(point[1]) - y;
      if (Math.abs(dx) + Math.abs(dy) < Math.max(1, detail)) continue;
      steps.push(`${dx} ${dy}`);
      x += dx;
      y += dy;
    }
    if (steps.length > 1) path += `${start}${steps.join(' ')}z`;
  }
  return path;
}
