import maplibregl, {
  type ExpressionSpecification,
  type LayerSpecification,
  type StyleSpecification,
} from 'maplibre-gl';
import names from '../data/map-names.json';
import relief from '../images/relief.avif?url';
import type { Lang } from '../i18n/ui';
import { waterShapes, type Ring } from './map';
import { NORTH, SOUTH, unproject, WORLD } from './projection';

/**
 * Zoomed out further than this, the map is drawn from the site's own small files,
 * because the service's tiles of a whole continent weigh megabytes.
 */
const TILES_FROM = 6;

const PLACE_FONT = ['Literata', 'serif'];
const DETAIL_FONT = ['Be Vietnam Pro', 'sans-serif'];

/** The Paracel and Spratly Islands, whose names in the data take sides between claimants. */
const DISPUTED: ExpressionSpecification = [
  'within',
  {
    type: 'Polygon',
    coordinates: [
      [
        [110.5, 7],
        [116.9, 7],
        [116.9, 12],
        [118.5, 12],
        [118.5, 17.6],
        [110.5, 17.6],
        [110.5, 7],
      ],
    ],
  },
];

/** The site's own names for those islands, the same in both languages. */
const ISLANDS: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    { name: 'Quần đảo Hoàng Sa', coordinates: [112, 16.5] },
    { name: 'Quần đảo Trường Sa', coordinates: [114, 10] },
  ].map(({ name, coordinates }) => ({
    type: 'Feature',
    properties: { name },
    geometry: { type: 'Point', coordinates },
  })),
};

/** Zoom levels and values in turn, blended in between. */
const byZoom = (...stops: number[]): ExpressionSpecification => [
  'interpolate',
  ['exponential', 1.5],
  ['zoom'],
  ...stops,
];

const oneOf = (field: string, ...values: string[]): ExpressionSpecification => [
  'in',
  ['get', field],
  ['literal', values],
];

export interface Point {
  x: number;
  y: number;
}

function mapStyle(lang: Lang, pins: Point[], water: GeoJSON.MultiPolygon): StyleSpecification {
  const tokens = getComputedStyle(document.documentElement);
  const colour = (name: string) => tokens.getPropertyValue(`--map-${name}`).trim();
  const dark = document.documentElement.dataset.theme === 'dark';

  const ownName = (given: ExpressionSpecification): ExpressionSpecification => [
    'match',
    given,
    'South China Sea',
    'East Sea',
    given,
  ];
  const tileName = ownName([
    'coalesce',
    ['get', `name:${lang}`],
    ['get', 'name:latin'],
    ['get', 'name'],
  ]);
  const listName = ownName(['get', lang]);

  const fill = (
    id: string,
    layer: string,
    token: string,
    filter?: ExpressionSpecification
  ): LayerSpecification => ({
    id,
    type: 'fill',
    source: 'map',
    'source-layer': layer,
    ...(filter && { filter }),
    paint: { 'fill-color': colour(token) },
  });

  const line = (
    id: string,
    layer: string,
    token: string,
    width: ExpressionSpecification,
    filter: ExpressionSpecification,
    minzoom = 0
  ): LayerSpecification => ({
    id,
    type: 'line',
    source: 'map',
    'source-layer': layer,
    minzoom,
    filter,
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': colour(token), 'line-width': width },
  });

  /** Names from a layer of the tiles, or from the site's own list when `layer` is null. */
  const label = (
    id: string,
    layer: string | null,
    size: ExpressionSpecification,
    { filter, minzoom = 0, maxzoom = 24, token = 'label', font = PLACE_FONT, along = false, spacing = 0 }: {
      filter?: ExpressionSpecification;
      minzoom?: number;
      maxzoom?: number;
      token?: string;
      font?: string[];
      along?: boolean;
      spacing?: number;
    }
  ): LayerSpecification => ({
    id,
    type: 'symbol',
    ...(layer ? { source: 'map', 'source-layer': layer } : { source: 'names' }),
    minzoom,
    maxzoom: layer ? maxzoom : TILES_FROM,
    filter: ['all', filter ?? true, token === 'sea-label' || ['!', DISPUTED]],
    layout: {
      'text-field': layer ? tileName : listName,
      'text-font': font,
      'text-size': size,
      'text-letter-spacing': spacing,
      'text-max-width': 8,
      'text-padding': 6,
      ...(token === 'sea-label' && { 'text-variable-anchor': ['center', 'top', 'left'] }),
      'symbol-placement': along ? 'line' : 'point',
      'symbol-sort-key': ['coalesce', ['get', 'rank'], 99],
    },
    paint: {
      'text-color': colour(token),
      'text-halo-color': colour(token === 'sea-label' ? 'sea' : 'halo'),
      'text-halo-width': 1.4,
      'text-halo-blur': 0.6,
    },
  });

  const main = oneOf('class', 'motorway', 'trunk', 'primary');
  const street = oneOf('class', 'secondary', 'tertiary', 'minor');
  const path = oneOf('class', 'service', 'track', 'path');

  return {
    version: 8,
    sources: {
      map: {
        type: 'vector',
        url: 'https://tiles.openfreemap.org/planet',
        minzoom: TILES_FROM,
      },
      names: { type: 'geojson', data: names as GeoJSON.FeatureCollection },
      islands: { type: 'geojson', data: ISLANDS },
      water: { type: 'geojson', data: water },
      pins: {
        type: 'geojson',
        data: {
          type: 'MultiPoint',
          coordinates: pins.map(({ x, y }) => unproject(x, y)),
        },
      },
      relief: {
        type: 'image',
        url: new URL(relief, location.href).href,
        coordinates: [
          unproject(0, NORTH),
          unproject(WORLD, NORTH),
          unproject(WORLD, SOUTH),
          unproject(0, SOUTH),
        ],
      },
    },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': colour('land') } },
      {
        id: 'relief',
        type: 'raster',
        source: 'relief',
        paint: {
          'raster-opacity': ['interpolate', ['linear'], ['zoom'], 4.5, dark ? 0.7 : 1, 7, 0],
          'raster-saturation': dark ? -0.45 : 0,
          'raster-brightness-max': dark ? 0.42 : 1,
        },
      },
      {
        id: 'far-water',
        type: 'fill',
        source: 'water',
        maxzoom: TILES_FROM,
        paint: { 'fill-color': colour('sea') },
      },
      {
        id: 'wood',
        type: 'fill',
        source: 'map',
        'source-layer': 'landcover',
        minzoom: 7,
        filter: oneOf('class', 'wood', 'grass', 'wetland'),
        paint: {
          'fill-color': colour('wood'),
          'fill-opacity': ['interpolate', ['linear'], ['zoom'], 7, 0, 10, 0.8],
        },
      },
      fill('sand', 'landcover', 'sand', oneOf('class', 'sand')),
      fill('town', 'landuse', 'town', oneOf('class', 'residential', 'suburb', 'neighbourhood')),
      fill('park', 'landuse', 'wood', oneOf('class', 'cemetery', 'pitch', 'park')),
      fill('water', 'water', 'sea', ['!=', ['get', 'brunnel'], 'tunnel']),
      line('river', 'waterway', 'sea', byZoom(8, 0.6, 14, 3), ['!=', ['get', 'brunnel'], 'tunnel'], 7),
      { ...fill('building', 'building', 'building'), minzoom: 14 } as LayerSpecification,
      line('path', 'transportation', 'road', byZoom(14, 0.6, 18, 4), path, 14),
      line('street-edge', 'transportation', 'road-edge', byZoom(11, 0.8, 14, 3.4, 18, 17), street, 12),
      line('main-edge', 'transportation', 'road-edge', byZoom(7, 0.9, 12, 4, 18, 25), main, 7),
      line('street', 'transportation', 'road', byZoom(11, 0.4, 14, 2.2, 18, 15), street, 11),
      line('main', 'transportation', 'road', byZoom(7, 0.3, 12, 2.6, 18, 22), main, 9),
      {
        id: 'border',
        type: 'line',
        source: 'map',
        'source-layer': 'boundary',
        filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
        paint: {
          'line-color': colour('border'),
          'line-width': byZoom(TILES_FROM, 0.8, 8, 1.6),
          'line-dasharray': [4, 2],
        },
      },
      label('road-name', 'transportation_name', byZoom(13, 11, 18, 14), {
        minzoom: 13,
        token: 'detail',
        font: DETAIL_FONT,
        along: true,
      }),
      label('spot', 'poi', byZoom(14, 11, 18, 13), {
        minzoom: 14,
        filter: ['<=', ['get', 'rank'], 12],
        token: 'detail',
        font: DETAIL_FONT,
      }),
      label('peak', 'mountain_peak', byZoom(9, 11, 14, 13), {
        minzoom: 9,
        filter: ['==', ['get', 'rank'], 1],
        token: 'detail',
        font: DETAIL_FONT,
      }),
      label('far-sea', null, byZoom(1, 11, 6, 16), {
        filter: oneOf('kind', 'sea'),
        token: 'sea-label',
        spacing: 0.12,
      }),
      label('far-city', null, byZoom(3, 11, 6, 15), {
        minzoom: 3,
        filter: [
          'all',
          oneOf('kind', 'city'),
          ['<=', ['get', 'rank'], ['step', ['zoom'], 2, 4, 3, 4.6, 9]],
        ],
      }),
      label('far-country', null, byZoom(1, 11, 6, 19), {
        filter: oneOf('kind', 'country'),
        spacing: 0.06,
      }),
      label('sea-name', 'water_name', byZoom(1, 11, 6, 16), {
        filter: oneOf('class', 'ocean', 'sea', 'bay', 'lake'),
        token: 'sea-label',
        spacing: 0.12,
      }),
      label('village', 'place', byZoom(9, 11, 14, 15), {
        minzoom: 9,
        filter: oneOf('class', 'village', 'hamlet', 'suburb', 'quarter', 'neighbourhood', 'island'),
        token: 'detail',
        font: DETAIL_FONT,
      }),
      label('town-name', 'place', byZoom(7, 12, 14, 19), {
        minzoom: 7,
        filter: oneOf('class', 'town'),
      }),
      label('city', 'place', byZoom(3, 11, 12, 22), {
        filter: oneOf('class', 'city'),
      }),
      label('country', 'place', byZoom(1, 11, 6, 19), {
        maxzoom: 8,
        filter: oneOf('class', 'country'),
        spacing: 0.06,
      }),
      {
        id: 'island-group',
        type: 'symbol',
        source: 'islands',
        minzoom: 3,
        layout: {
          'text-field': ['get', 'name'],
          'text-font': PLACE_FONT,
          'text-size': byZoom(3, 12, 8, 18),
          'text-max-width': 6,
        },
        paint: {
          'text-color': colour('label'),
          'text-halo-color': colour('halo'),
          'text-halo-width': 1.4,
          'text-halo-blur': 0.6,
        },
      },
      /* Unseen letters the size of a pin, so no name is placed half under one. */
      {
        id: 'pin-room',
        type: 'symbol',
        source: 'pins',
        layout: {
          'text-field': Array(4).fill('MMMMMM').join('\n'),
          'text-font': DETAIL_FONT,
          'text-size': 18,
          'text-offset': [0, -1],
          'text-allow-overlap': true,
        },
        paint: { 'text-opacity': 0 },
      },
    ],
  };
}

export interface Camera {
  center: [lng: number, lat: number];
  zoom: number;
}

/**
 * Starts the real map in `container` and calls `onReady` once it can be shown,
 * which is never when the map service cannot be reached.
 */
export async function openMap(
  container: HTMLElement,
  lang: Lang,
  pins: Point[],
  rings: Ring[],
  camera: Camera,
  onReady: () => void
) {
  /* Labels are drawn on a canvas, which does not wait for a web font by itself. */
  await Promise.all(
    [PLACE_FONT, DETAIL_FONT].map(([family]) => document.fonts.load(`16px "${family}"`, 'aếơ'))
  );
  const water: GeoJSON.MultiPolygon = {
    type: 'MultiPolygon',
    coordinates: waterShapes(rings).map((shape) =>
      shape.map((ring) => [...ring, ring[0]].map(([x, y]) => unproject(x, y)))
    ),
  };
  const map = new maplibregl.Map({
    container,
    style: mapStyle(lang, pins, water),
    ...camera,
    interactive: false,
    attributionControl: false,
    renderWorldCopies: false,
    trackResize: false,
  });
  /* `load` also fires when the service failed, and close views would then be blank. */
  let reached = true;
  map.on('error', (event) => {
    if ('sourceId' in event && event.sourceId === 'map') reached = false;
  });
  map.once('load', () => {
    if (reached) onReady();
  });
  const theme = new MutationObserver(() => map.setStyle(mapStyle(lang, pins, water)));
  theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return {
    move: (to: Camera) => map.jumpTo(to),
    resize: () => map.resize(),
    close() {
      theme.disconnect();
      map.remove();
    },
  };
}
