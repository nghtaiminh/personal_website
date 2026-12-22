import coastline from '../data/coastline.json?url';
import { toLang } from '../i18n/ui';
import {
  clampView,
  CLOSEST_DRAWN,
  CLOSEST_TILES,
  fitView,
  landPath,
  parseCoastline,
  viewBox,
  type View,
} from './map';
import { unproject, WORLD } from './projection';

/** Pins nearer than this, in px, share one pin until the map is closer. */
const CROWDED = 72;
/** A town and the country around it. */
const NEARBY = 60;
/** Width of the whole world at zoom 0, in px. */
const TILE = 512;
const FLIGHT = 900;
const REST = 140;
/** Longer than the fade between two pages. */
const ARRIVAL = 700;

const ease = (t: number) => 1 - (1 - t) ** 3;

function start(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const canvas = stage.querySelector<HTMLElement>('[data-tiles]')!;
  const svg = stage.querySelector('svg')!;
  const painting = svg.querySelector('image')!;
  const land = svg.querySelector('[data-land]')!;
  const pins = [...stage.querySelectorAll<HTMLAnchorElement>('[data-pin]')].map((element) => ({
    element,
    more: element.querySelector<HTMLElement>('[data-more]')!,
    details: root.querySelector<HTMLDetailsElement>(element.hash)!,
    x: Number(element.dataset.x),
    y: Number(element.dataset.y),
    crowd: [] as { x: number; y: number }[],
  }));
  type Pin = (typeof pins)[number];

  const [zoomIn, zoomOut, all] = ['in', 'out', 'all'].map(
    (name) => stage.querySelector<HTMLButtonElement>(`[data-zoom=${name}]`)!
  );

  let width = stage.clientWidth;
  let aspect = width / stage.clientHeight;
  let view = fitView(pins, aspect);
  let active: Pin | undefined;
  let frame = 0;
  let rest = 0;
  let tiles: Awaited<ReturnType<typeof import('./map-tiles').openMap>> | undefined;
  let live = false;
  let rings: ReturnType<typeof parseCoastline> | undefined;

  const closest = () => (live ? CLOSEST_TILES : CLOSEST_DRAWN);
  const clamp = (next: View) => clampView(next, aspect, closest());
  const camera = () => ({
    center: unproject(view.x, view.y),
    zoom: Math.log2((WORLD * width) / (TILE * view.w)),
  });


  /** The shallows are slow to draw, so CSS leaves them out until the map rests. */
  function moving(pause = REST) {
    stage.toggleAttribute('data-moving', true);
    clearTimeout(rest);
    rest = window.setTimeout(() => stage.removeAttribute('data-moving'), pause);
  }

  function draw() {
    const box = viewBox(view, aspect);
    const scale = width / view.w;
    tiles?.move(camera());
    if (!live) {
      svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.width} ${box.height}`);
      for (const [name, value] of Object.entries(box)) painting.setAttribute(name, String(value));
      if (rings) land.setAttribute('d', landPath(rings, box, 1 / scale));
    }

    const leaders: Pin[] = [];
    /* The chosen place goes first, so a crowded map never folds it into another. */
    for (const pin of [...pins].sort((a, b) => Number(b === active) - Number(a === active))) {
      const leader = leaders.find(
        (other) => Math.hypot(other.x - pin.x, other.y - pin.y) * scale < CROWDED
      );
      pin.crowd = [pin];
      if (leader) leader.crowd.push(pin);
      else leaders.push(pin);
    }
    for (const pin of pins) {
      const left = (pin.x - box.x) / box.width;
      const top = (pin.y - box.y) / box.height;
      pin.element.style.left = `${left * 100}%`;
      pin.element.style.top = `${top * 100}%`;
      pin.element.hidden =
        !leaders.includes(pin) || left < 0 || left > 1 || top < 0 || top > 1;
      pin.more.textContent = pin.crowd.length > 1 ? `+${pin.crowd.length - 1}` : '';
      pin.element.toggleAttribute('data-active', pin === active);
    }
    zoomIn.disabled = view.w <= clamp({ ...view, w: 0 }).w;
    zoomOut.disabled = view.w >= clamp({ ...view, w: Infinity }).w;
  }

  function show(next: View) {
    cancelAnimationFrame(frame);
    view = clamp(next);
    moving();
    draw();
  }

  function fly(next: View) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return show(next);
    cancelAnimationFrame(frame);
    const from = view;
    const to = clamp(next);
    const began = performance.now();
    const step = (now: number) => {
      const t = ease(Math.min(1, Math.max(0, (now - began) / FLIGHT)));
      const w = from.w * (to.w / from.w) ** t;
      /* Tied to the width, so the target stays on course while the map zooms. */
      const along = Math.abs(to.w / from.w - 1) < 0.01 ? t : (w - from.w) / (to.w - from.w);
      view = { x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along, w };
      moving();
      draw();
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  /** The view `from` zoomed, with the map point under the pointer staying put. */
  function zoomed(from: View, factor: number, clientX: number, clientY: number): View {
    const { left, top } = stage.getBoundingClientRect();
    const { w } = clamp({ ...from, w: from.w * factor });
    const dx = ((clientX - left) / width - 0.5) * (from.w - w);
    const dy = (((clientY - top) * aspect) / width - 0.5) * ((from.w - w) / aspect);
    return { x: from.x + dx, y: from.y + dy, w };
  }

  function select(pin: Pin | undefined) {
    if (pin === active) return;
    active = pin;
    if (!pin) return draw();
    history.replaceState(history.state, '', pin.element.hash);
    fly({ x: pin.x, y: pin.y, w: Math.min(view.w, NEARBY) });
  }

  zoomIn.addEventListener('click', () => fly({ ...view, w: view.w * 0.5 }));
  zoomOut.addEventListener('click', () => fly({ ...view, w: view.w * 2 }));
  all.addEventListener('click', () => fly(fitView(pins, aspect)));

  for (const pin of pins) {
    pin.element.addEventListener('click', (event) => {
      event.preventDefault();
      const apart = fitView(pin.crowd, aspect, closest());
      if (pin.crowd.length > 1 && apart.w < view.w * 0.9) return fly(apart);
      pin.details.open = true;
      select(pin);
      pin.details.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    pin.details.addEventListener('toggle', () => {
      if (pin.details.open) select(pin);
      else if (pin === active) select(undefined);
    });
  }

  const touches = new Map<number, { x: number; y: number }>();
  const spread = () => {
    const [a, b] = [...touches.values()];
    return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  const middle = () => {
    const points = [...touches.values()];
    return {
      x: points.reduce((sum, { x }) => sum + x, 0) / points.length,
      y: points.reduce((sum, { y }) => sum + y, 0) / points.length,
    };
  };

  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || (event.target as Element).closest('a, button')) return;
    cancelAnimationFrame(frame);
    stage.setPointerCapture(event.pointerId);
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    stage.toggleAttribute('data-dragging', true);
  });

  stage.addEventListener('pointermove', (event) => {
    if (!touches.has(event.pointerId)) return;
    const [before, gap] = [middle(), spread()];
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = middle();
    const scale = view.w / width;
    const moved = {
      ...view,
      x: view.x - (after.x - before.x) * scale,
      y: view.y - (after.y - before.y) * scale,
    };
    show(gap ? zoomed(moved, gap / spread(), after.x, after.y) : moved);
  });

  const release = (event: PointerEvent) => {
    touches.delete(event.pointerId);
    stage.toggleAttribute('data-dragging', touches.size > 0);
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  /* A bare wheel scrolls the page. A trackpad pinch arrives as ctrl + wheel. */
  stage.addEventListener(
    'wheel',
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const delta = Math.max(-60, Math.min(60, event.deltaY));
      show(zoomed(view, Math.exp(delta * 0.008), event.clientX, event.clientY));
    },
    { passive: false }
  );

  stage.addEventListener('dblclick', (event) => {
    if ((event.target as Element).closest('a, button')) return;
    fly(zoomed(view, 0.5, event.clientX, event.clientY));
  });

  new ResizeObserver(() => {
    if (!stage.clientHeight) return;
    if (stage.clientWidth === width && stage.clientWidth / stage.clientHeight === aspect) return;
    width = stage.clientWidth;
    aspect = width / stage.clientHeight;
    tiles?.resize();
    show(view);
  }).observe(stage);

  const linked = pins.find(({ element }) => element.hash === location.hash);
  if (linked) {
    linked.details.open = true;
    active = linked;
    view = clamp({ x: linked.x, y: linked.y, w: NEARBY });
  }
  moving(ARRIVAL);
  draw();

  const first = view;
  function goLive() {
    live = true;
    stage.toggleAttribute('data-live', true);
    if (linked && view === first) fly({ ...view, w: NEARBY });
    else draw();
  }

  let left = false;
  document.addEventListener(
    'astro:before-swap',
    () => {
      left = true;
      tiles?.close();
    },
    { once: true }
  );

  async function load() {
    const library = import('./map-tiles');
    const { path } = await (await fetch(coastline)).json();
    /* The page's own land covers only the first view. */
    rings = parseCoastline(path);
    draw();
    const { openMap } = await library;
    const lang = toLang(document.documentElement.lang);
    const map = await openMap(canvas, lang, pins, rings, camera(), goLive);
    if (left) return map.close();
    tiles = map;
    draw();
  }
  /* Without WebGL or a connection this fails, and the drawing stays in use. */
  load().catch(() => {});
}

export function bindMap() {
  const bind = () => {
    const root = document.querySelector<HTMLElement>('[data-map]:not([data-bound])');
    if (!root) return;
    root.toggleAttribute('data-bound', true);
    start(root);
  };
  bind();
  document.addEventListener('astro:page-load', bind);
}
