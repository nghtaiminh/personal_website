// Collects the names for the zoomed-out map in src/data/map-names.json from OpenStreetMap,
// because the tiles that hold them weigh megabytes: they carry every name in every language.
//   node scripts/map-names.mjs
import { writeFileSync } from 'node:fs';
import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';

const ZOOM = 3;
const CITY_RANK = 5;

const { tiles } = await (await fetch('https://tiles.openfreemap.org/planet')).json();
const names = new Map();

function add(kind, { properties }, [lng, lat]) {
  const { name, rank = 1 } = properties;
  const en = properties['name:en'] ?? properties['name:latin'] ?? name;
  if (!en) return;
  names.set(`${kind} ${en}`, {
    type: 'Feature',
    properties: { kind, rank, en, vi: properties['name:vi'] ?? en },
    geometry: { type: 'Point', coordinates: [Number(lng.toFixed(2)), Number(lat.toFixed(2))] },
  });
}

for (let x = 0; x < 2 ** ZOOM; x++) {
  const column = Array.from({ length: 2 ** ZOOM }, async (_, y) => {
    const url = tiles[0].replace('{z}', ZOOM).replace('{x}', x).replace('{y}', y);
    const { layers } = new VectorTile(new PbfReader(await (await fetch(url)).arrayBuffer()));
    for (const layer of [layers.place, layers.water_name]) {
      for (let i = 0; i < (layer?.length ?? 0); i++) {
        const feature = layer.feature(i);
        const { class: kind, rank } = feature.properties;
        const { type, coordinates } = feature.toGeoJSON(x, y, ZOOM).geometry;
        if (type !== 'Point') continue;
        if (kind === 'country' || (kind === 'city' && rank <= CITY_RANK)) {
          add(kind, feature, coordinates);
        } else if (kind === 'ocean' || kind === 'sea') {
          add('sea', feature, coordinates);
        }
      }
    }
  });
  await Promise.all(column);
}

const features = [...names.values()].sort((a, b) => a.properties.rank - b.properties.rank);
writeFileSync('src/data/map-names.json', `${JSON.stringify({ type: 'FeatureCollection', features })}\n`);
console.log(`${features.length} names`);
