// Draws src/data/coastline.json from Natural Earth's land outline (public domain).
//   npm pack world-atlas@2 && tar xzf world-atlas-*.tgz
//   node --experimental-strip-types scripts/coastline.mjs package/land-50m.json
import { readFileSync, writeFileSync } from 'node:fs';
import { project, WORLD_HEIGHT } from '../src/lib/projection.ts';

const TOLERANCE = 0.8;

const topology = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const { scale, translate } = topology.transform;

const arcs = topology.arcs.map((arc) => {
  let x = 0;
  let y = 0;
  return arc.map(([dx, dy]) => {
    x += dx;
    y += dy;
    return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
  });
});

const toRing = (indices) =>
  indices.flatMap((index, i) => {
    const arc = index < 0 ? [...arcs[~index]].reverse() : arcs[index];
    return i ? arc.slice(1) : arc;
  });

/**
 * A coast that crosses 180° jumps to the far side of the map. Its points are
 * made continuous past the edge, and a second copy covers the other side.
 */
function unwrap(ring) {
  let turn = 0;
  const points = ring.map(([lng, lat], i) => {
    const step = i ? lng - ring[i - 1][0] : 0;
    if (Math.abs(step) > 180) turn -= Math.sign(step) * 360;
    return [lng + turn, lat];
  });
  const shifted = (by) => points.map(([lng, lat]) => [lng + by, lat]);
  return [
    points,
    ...(points.some(([lng]) => lng > 180) ? [shifted(-360)] : []),
    ...(points.some(([lng]) => lng < -180) ? [shifted(360)] : []),
  ];
}

/** Douglas-Peucker, without recursion because some coasts run to thousands of points. */
function simplify(points) {
  const keep = new Set([0, points.length - 1]);
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [from, to] = stack.pop();
    const [ax, ay] = points[from];
    const [bx, by] = points[to];
    const length = Math.hypot(bx - ax, by - ay);
    let far = 0;
    let at = 0;
    for (let i = from + 1; i < to; i++) {
      const [px, py] = points[i];
      const gap = length
        ? Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / length
        : Math.hypot(px - ax, py - ay);
      if (gap > far) [far, at] = [gap, i];
    }
    if (far > TOLERANCE) {
      keep.add(at);
      stack.push([from, at], [at, to]);
    }
  }
  return points.filter((_, i) => keep.has(i));
}

const toPath = (ring) => {
  const points = simplify(ring.map(([lng, lat]) => project(lng, Math.max(lat, -85)))).map((point) =>
    point.map(Math.round)
  );
  let [x, y] = points[0];
  const start = `M${x} ${y}l`;
  const steps = [];
  for (const [nx, ny] of points.slice(1, -1)) {
    if (nx === x && ny === y) continue;
    steps.push(`${nx - x} ${ny - y}`);
    [x, y] = [nx, ny];
  }
  return steps.length > 1 ? `${start}${steps.join(' ').replace(/ -/g, '-')}z` : '';
};

const path = topology.objects.land.geometries
  .flatMap((shape) => (shape.type === 'Polygon' ? [shape.arcs] : shape.arcs))
  .flat()
  .map(toRing)
  .filter((ring) => ring.some(([, lat]) => project(0, Math.max(lat, -85))[1] < WORLD_HEIGHT))
  .flatMap(unwrap)
  .map(toPath)
  .join('');

writeFileSync('src/data/coastline.json', `${JSON.stringify({ path })}\n`);
console.log(`${Math.round(path.length / 1024)} KB`);
