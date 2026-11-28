// PROP-03 treasure chest and Explore Mode vector art for the five genuine treasures and current Mission 1 artefacts. Production raster
// vector fallback is used because the painted production sprites specified in docs/TREASURE_SPRITE_MANIFEST.md have not been supplied.
// Built only through js/svg.js (allow-listed), decorative (aria-hidden), no external references.
import { svg } from '../svg.js';
const stop = (offset, color, opacity = 1, doc) => svg('stop', { offset, 'stop-color': color, 'stop-opacity': opacity }, [], doc);
const radial = (id, stops, doc, attrs = {}) => svg('radialGradient', { id, cx: 0.5, cy: 0.4, r: 0.65, ...attrs }, stops.map(([o, c, a]) => stop(o, c, a ?? 1, doc)), doc);
const linear = (id, stops, doc, attrs = {}) => svg('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1, ...attrs }, stops.map(([o, c, a]) => stop(o, c, a ?? 1, doc)), doc);
const ART = {
  whispering_seed(p, doc) {
    return [
      svg('defs', {}, [radial(`${p}-g`, [[0, '#e8fff4'], [0.35, '#6fe8b8'], [1, '#0f6a6a']], doc, { cx: 0.4, cy: 0.35 })], doc),
      svg('ellipse', { cx: 50, cy: 82, rx: 24, ry: 5, fill: '#2de2d0', 'fill-opacity': 0.22 }, [], doc),
      svg('path', { d: 'M50 12 C72 34 76 62 50 84 C24 62 28 34 50 12 Z', fill: `url(#${p}-g)`, stroke: '#a8fff0', 'stroke-width': 1.5 }, [], doc),
      svg('path', { d: 'M50 22 C52 40 52 60 50 78', fill: 'none', stroke: '#0b4a55', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 0.7 }, [], doc),
      svg('path', { d: 'M38 44 C44 46 47 52 50 58 M62 44 C56 46 53 52 50 58', fill: 'none', stroke: '#0b4a55', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: 0.55 }, [], doc),
      svg('circle', { cx: 50, cy: 50, r: 36, fill: 'none', stroke: '#2de2d0', 'stroke-width': 0.8, 'stroke-opacity': 0.4 }, [], doc),
    ];
  },
  babel_pearl(p, doc) {
    return [
      svg('defs', {}, [radial(`${p}-g`, [[0, '#ffffff'], [0.45, '#d9e6ff'], [0.8, '#9a8cf0'], [1, '#4a3a9a']], doc, { cx: 0.38, cy: 0.32 })], doc),
      svg('ellipse', { cx: 50, cy: 80, rx: 26, ry: 6, fill: '#a98bff', 'fill-opacity': 0.25 }, [], doc),
      svg('path', { d: 'M22 70 C30 84 70 84 78 70', fill: 'none', stroke: '#6b5bb8', 'stroke-width': 3, 'stroke-linecap': 'round' }, [], doc),
      svg('circle', { cx: 50, cy: 46, r: 27, fill: `url(#${p}-g)`, stroke: '#cdbbff', 'stroke-width': 1 }, [], doc),
      svg('ellipse', { cx: 41, cy: 34, rx: 8, ry: 5, fill: '#ffffff', 'fill-opacity': 0.75, transform: 'rotate(-30 41 34)' }, [], doc),
      svg('path', { d: 'M30 52 C40 60 60 60 70 52', fill: 'none', stroke: '#2de2d0', 'stroke-width': 1.2, 'stroke-opacity': 0.6 }, [], doc),
    ];
  },
  starlight_compass(p, doc) {
    return [
      svg('defs', {}, [linear(`${p}-g`, [[0, '#8b93b8'], [1, '#2a2f55']], doc), radial(`${p}-f`, [[0, '#17206a'], [1, '#070a2a']], doc, { cx: 0.5, cy: 0.5 })], doc),
      svg('circle', { cx: 50, cy: 50, r: 38, fill: `url(#${p}-g)`, stroke: '#cfe8ff', 'stroke-width': 1.2 }, [], doc),
      svg('circle', { cx: 50, cy: 50, r: 30, fill: `url(#${p}-f)`, stroke: '#2de2d0', 'stroke-width': 1, 'stroke-opacity': 0.7 }, [], doc),
      svg('polygon', { points: '50,22 55,50 50,78 45,50', fill: '#ffd88a', stroke: '#fff2c8', 'stroke-width': 0.6 }, [], doc),
      svg('polygon', { points: '50,22 55,50 45,50', fill: '#ff7a8a' }, [], doc),
      svg('circle', { cx: 50, cy: 50, r: 3.2, fill: '#ffffff' }, [], doc),
      svg('path', { d: 'M50 16 L50 20 M84 50 L80 50 M50 84 L50 80 M16 50 L20 50', stroke: '#cfe8ff', 'stroke-width': 1.5, 'stroke-linecap': 'round', fill: 'none' }, [], doc),
      svg('circle', { cx: 50, cy: 50, r: 44, fill: 'none', stroke: '#a98bff', 'stroke-width': 0.8, 'stroke-opacity': 0.45 }, [], doc),
    ];
  },
  frozen_memory_shard(p, doc) {
    return [
      svg('defs', {}, [linear(`${p}-g`, [[0, '#f2fcff'], [0.5, '#7fd0ff'], [1, '#2a5fc0']], doc, { x2: 1 })], doc),
      svg('ellipse', { cx: 50, cy: 86, rx: 22, ry: 4, fill: '#7fd0ff', 'fill-opacity': 0.25 }, [], doc),
      svg('polygon', { points: '50,8 70,34 62,84 40,88 30,44', fill: `url(#${p}-g)`, stroke: '#d6f4ff', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, [], doc),
      svg('polygon', { points: '50,8 70,34 50,44', fill: '#ffffff', 'fill-opacity': 0.45 }, [], doc),
      svg('polygon', { points: '30,44 50,44 40,88', fill: '#1b3f96', 'fill-opacity': 0.35 }, [], doc),
      svg('path', { d: 'M50 44 L62 84 M50 44 L40 88', stroke: '#e9fbff', 'stroke-width': 0.8, 'stroke-opacity': 0.6, fill: 'none' }, [], doc),
      svg('circle', { cx: 52, cy: 58, r: 3, fill: '#ffe9a8', 'fill-opacity': 0.9 }, [], doc),
    ];
  },
  heart_of_the_cosmos(p, doc) {
    return [
      svg('defs', {}, [radial(`${p}-g`, [[0, '#ffffff'], [0.25, '#b8f4ff'], [0.6, '#8a6cf0'], [1, '#1a1060']], doc, { cx: 0.5, cy: 0.5, r: 0.55 })], doc),
      svg('circle', { cx: 50, cy: 50, r: 42, fill: 'none', stroke: '#2de2d0', 'stroke-width': 0.8, 'stroke-opacity': 0.45 }, [], doc),
      svg('circle', { cx: 50, cy: 50, r: 34, fill: 'none', stroke: '#a98bff', 'stroke-width': 1, 'stroke-opacity': 0.55 }, [], doc),
      svg('circle', { cx: 50, cy: 50, r: 24, fill: `url(#${p}-g)`, stroke: '#e3dcff', 'stroke-width': 1 }, [], doc),
      svg('path', { d: 'M50 10 L53 44 L50 50 L47 44 Z M90 50 L56 53 L50 50 L56 47 Z M50 90 L47 56 L50 50 L53 56 Z M10 50 L44 47 L50 50 L44 53 Z', fill: '#ffffff', 'fill-opacity': 0.75 }, [], doc),
    ];
  },
};

// Explore Mode has no supplied raster treasure sprites in assets/. These compact vector artefacts are the safe fallback: each
// has a distinct silhouette and material treatment, while all uses still pass through the strict svg() allow-list.
const SPRITE_ART = {
  cap_mushroom(p, doc) {
    return [
      svg('defs', {}, [radial(`${p}-g`, [[0, '#f6fff0'], [0.36, '#7de3c1'], [1, '#194f61']], doc, { cx: 0.34, cy: 0.22 })], doc),
      svg('path', { d: 'M18 47 C20 24 36 13 51 14 C67 14 82 27 84 47 C69 54 34 54 18 47 Z', fill: `url(#${p}-g)`, stroke: '#d4fff2', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, [], doc),
      svg('path', { d: 'M43 48 C45 61 42 76 35 87 C45 91 59 91 67 86 C59 74 57 61 59 48 Z', fill: '#b8e5d0', stroke: '#3c8e88', 'stroke-width': 1.2 }, [], doc),
      svg('path', { d: 'M31 32 C35 29 39 29 42 32 M57 25 C61 23 66 24 68 28 M51 40 C55 37 60 38 63 41', fill: 'none', stroke: '#effff5', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.82 }, [], doc),
      svg('path', { d: 'M27 49 C40 53 63 53 76 48', fill: 'none', stroke: '#2de2d0', 'stroke-width': 1.4, 'stroke-linecap': 'round' }, [], doc),
    ];
  },
  vine_bulb(p, doc) {
    return [
      svg('defs', {}, [radial(`${p}-g`, [[0, '#fff6c9'], [0.38, '#ffd36e'], [1, '#a94f65']], doc, { cx: 0.35, cy: 0.25 })], doc),
      svg('path', { d: 'M54 9 C50 23 55 28 49 38', fill: 'none', stroke: '#bce8aa', 'stroke-width': 2, 'stroke-linecap': 'round' }, [], doc),
      svg('path', { d: 'M49 32 C34 28 27 35 22 45 M51 28 C65 24 74 30 81 39', fill: 'none', stroke: '#7bb68f', 'stroke-width': 1.3, 'stroke-linecap': 'round' }, [], doc),
      svg('path', { d: 'M49 32 C34 35 27 48 31 67 C34 84 49 91 64 80 C76 71 72 51 62 40 C57 35 53 33 49 32 Z', fill: `url(#${p}-g)`, stroke: '#fff0ad', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, [], doc),
      svg('path', { d: 'M47 43 C43 54 44 67 50 77 M57 42 C61 52 61 64 56 75', fill: 'none', stroke: '#fff8c7', 'stroke-width': 1.1, 'stroke-linecap': 'round', opacity: 0.72 }, [], doc),
    ];
  },
  glow_pebble(p, doc) {
    return [
      svg('defs', {}, [linear(`${p}-g`, [[0, '#d8fff6'], [0.42, '#65c9d0'], [1, '#264f83']], doc, { x2: 1, y2: 1 })], doc),
      svg('path', { d: 'M15 63 C18 45 34 27 54 25 C71 24 86 37 84 53 C82 71 65 83 45 83 C28 83 13 76 15 63 Z', fill: `url(#${p}-g)`, stroke: '#d6fff8', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, [], doc),
      svg('path', { d: 'M24 61 C35 57 39 49 48 46 C56 43 61 35 69 35', fill: 'none', stroke: '#2de2d0', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.9 }, [], doc),
      svg('path', { d: 'M28 70 C43 76 62 72 73 61', fill: 'none', stroke: '#effffb', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0.5 }, [], doc),
    ];
  },
};

/** Distinctive vector sprite for an Explore Mode object. `scope` keeps gradient ids unique per hotspot. */
export function buildTreasureSprite(code, scope = 'explore', doc = globalThis.document) {
  const draw = ART[code] ?? SPRITE_ART[code];
  const root = svg('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true', focusable: 'false', class: `treasure-sprite treasure-sprite-${code}` }, [], doc);
  if (draw) root.append(...draw(`ts-${scope}-${code}`, doc));
  return root;
}

/** Treasure picture for the chest. `scope` keeps gradient ids unique when the same treasure is drawn twice. */
export function buildTreasureArt(code, scope = 'slot', doc = globalThis.document) {
  const draw = ART[code];
  const root = svg('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true', focusable: 'false', class: `treasure-art treasure-art-${code}` }, [], doc);
  if (draw) root.append(...draw(`ta-${scope}-${code}`, doc));
  return root;
}
/** Emblem for the chest lid: a ringed star in cyan and violet. */
export function buildChestEmblem(doc = globalThis.document) {
  return svg('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true', focusable: 'false', class: 'chest-emblem' }, [
    svg('circle', { cx: 50, cy: 50, r: 40, fill: 'none', stroke: '#2de2d0', 'stroke-width': 1.6, 'stroke-opacity': 0.8 }, [], doc),
    svg('circle', { cx: 50, cy: 50, r: 30, fill: 'none', stroke: '#a98bff', 'stroke-width': 1.2, 'stroke-opacity': 0.7 }, [], doc),
    svg('polygon', { points: '50,14 56,44 86,50 56,56 50,86 44,56 14,50 44,44', fill: '#9fe9ff', 'fill-opacity': 0.85, stroke: '#e8fbff', 'stroke-width': 0.8 }, [], doc),
    svg('circle', { cx: 50, cy: 50, r: 4.5, fill: '#ffffff' }, [], doc),
  ], doc);
}
