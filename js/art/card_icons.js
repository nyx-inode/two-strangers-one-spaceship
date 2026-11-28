// 20 small decision-card illustrations (viewBox 48x48), built only through the strict svg() helper.
// Idle motion is a CSS class (see css/cards.css); the per-icon phase offset is a CSS custom property set via
// style.setProperty, never an inline style attribute. Decorative: aria-hidden, not focusable.
import { svg } from '../svg.js';

const INK = '#1b1440';
const C = {
  red: '#ff5a4d', yel: '#ffd34d', org: '#ff9a3d', teal: '#2de2d0', blu: '#3da9ff', pur: '#a98bff',
  pink: '#ff7ad9', cream: '#fff3d6', gry: '#c9d2ee', brn: '#b8743a', cookie: '#e8a85c', night: '#2a2358',
};

// Shape helpers bound to a document. Every shape gets the shared rounded ink outline unless overridden.
function kit(doc) {
  const sh = (tag, attrs) => svg(tag, { stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...attrs }, [], doc);
  return {
    c: (cx, cy, r, fill, x) => sh('circle', { cx, cy, r, fill, ...x }),
    e: (cx, cy, rx, ry, fill, x) => sh('ellipse', { cx, cy, rx, ry, fill, ...x }),
    r: (x, y, width, height, rx, fill, o) => sh('rect', { x, y, width, height, rx, fill, ...o }),
    p: (d, fill, x) => sh('path', { d, fill, ...x }),
    g: (poly, fill, x) => sh('polygon', { points: poly, fill, ...x }),
    l: (x1, y1, x2, y2, x) => sh('line', { x1, y1, x2, y2, ...x }),
    // Outlined thick stroke: dark under-stroke, coloured stroke on top.
    o: (d, color, w = 4) => [
      svg('path', { d, fill: 'none', stroke: INK, 'stroke-width': w + 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [], doc),
      svg('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [], doc),
    ],
    group: (transform, kids) => svg('g', { transform }, kids, doc),
  };
}

const NOSTROKE = { stroke: 'none' };
const SPARK = (cx, cy, s) => `${cx} ${cy - s} ${cx + s / 3} ${cy - s / 3} ${cx + s} ${cy} ${cx + s / 3} ${cy + s / 3} ${cx} ${cy + s} ${cx - s / 3} ${cy + s / 3} ${cx - s} ${cy} ${cx - s / 3} ${cy - s / 3}`;

// Each entry: motion class and a drawing function (kit) => nodes.
const ICONS = {
  // Mission 1: first contact
  button: ['bob', (k) => [
    k.r(7, 34, 34, 8, 3, C.gry), k.r(12, 28, 24, 8, 3, '#8e98c4'),
    k.p('M12 28 C12 12 36 12 36 28 Z', C.red), k.l(18, 22, 22, 18, { stroke: '#fff', 'stroke-width': 3 }),
  ]],
  'ship-eye': ['wiggle', (k) => [
    k.l(24, 11, 24, 5), k.c(24, 4, 2.5, C.yel), k.r(6, 10, 36, 28, 10, C.pur),
    k.c(24, 24, 9, C.cream), k.c(24, 24, 4, INK, NOSTROKE), k.c(26, 22, 1.4, '#fff', NOSTROKE),
  ]],
  joysticks: ['sway', (k) => [
    k.l(16, 32, 16, 17), k.l(32, 32, 32, 17), k.r(5, 31, 38, 11, 4, C.blu),
    k.c(16, 14, 5, C.red), k.c(32, 14, 5, C.yel), k.l(21, 37, 27, 37),
  ]],
  biscuit: ['pulse', (k) => [
    k.p('M24 8 A16 16 0 1 0 40 24 A5 5 0 0 1 36 17 A5 5 0 0 1 31 12 A5 5 0 0 1 24 8 Z', C.cookie),
    k.c(19, 20, 2, C.brn, NOSTROKE), k.c(27, 28, 2, C.brn, NOSTROKE), k.c(16, 30, 2, C.brn, NOSTROKE),
    k.c(30, 20, 2, C.brn, NOSTROKE), k.c(22, 34, 1.6, C.brn, NOSTROKE),
  ]],
  // Mission 2: lost in translation
  tophat: ['tilt', (k) => [
    k.e(24, 36, 19, 5, C.night), k.r(14, 9, 20, 27, 3, C.night), k.r(14, 28, 20, 5, 0, C.red),
    k.g(SPARK(39, 12, 6), C.yel),
  ]],
  polaroid: ['sway', (k) => [
    k.r(7, 6, 34, 36, 3, C.cream), k.r(11, 10, 26, 22, 2, '#5b4ddd'), k.c(24, 21, 7, C.cookie),
    k.c(22, 19, 1.2, C.brn, NOSTROKE), k.c(26, 23, 1.2, C.brn, NOSTROKE), k.l(14, 37, 30, 37),
  ]],
  hand: ['wiggle', (k) => [
    k.r(19, 5, 8, 24, 4, '#ffcf9e'), k.r(14, 24, 22, 17, 7, '#ffcf9e'), k.e(13, 32, 4, 6, '#ffcf9e'),
    k.l(27, 30, 27, 36), k.l(32, 29, 32, 35), k.g(SPARK(39, 9, 6), C.yel),
  ]],
  reverse: ['float', (k) => [
    k.p('M15 30 A9 9 0 0 1 33 30 Z', C.teal), k.e(24, 32, 18, 7, C.pur),
    k.c(14, 33, 1.5, C.yel, NOSTROKE), k.c(24, 36, 1.5, C.yel, NOSTROKE), k.c(34, 33, 1.5, C.yel, NOSTROKE),
    ...k.o('M17 6 L10 11 L17 16', C.org, 3), ...k.o('M29 6 L22 11 L29 16', C.org, 3),
  ]],
  // Mission 3: the great space heist
  vent: ['bob', (k) => [
    k.r(6, 8, 36, 32, 5, C.gry), k.l(10, 13, 38, 13), k.l(10, 36, 38, 36),
    k.c(17, 22, 5, 'none'), k.c(31, 22, 5, 'none'), k.l(22, 22, 26, 22),
    k.p('M15 32 Q24 26 33 32 Q24 35 15 32 Z', INK),
  ]],
  key: ['tilt', (k) => [
    k.group('rotate(-30 24 24)', [
      k.c(11, 24, 9, C.yel), k.c(11, 24, 3, C.night, NOSTROKE), k.r(19, 21.5, 23, 5, 2, C.yel),
      k.r(33, 26, 4, 6, 1, C.yel), k.r(39, 26, 3, 4, 1, C.yel),
    ]),
    k.g(SPARK(40, 10, 6), C.cream),
  ]],
  disco: ['pulse', (k) => [
    k.l(24, 3, 24, 13), k.c(24, 26, 13, C.gry), k.e(24, 26, 5, 13, 'none'), k.l(11, 26, 37, 26),
    k.g(SPARK(8, 12, 5), C.yel), k.g(SPARK(41, 15, 4), C.pink),
    k.e(14, 43, 9, 3.5, '#fff', { opacity: 0.7, stroke: 'none' }), k.e(33, 43, 11, 3.5, '#fff', { opacity: 0.7, stroke: 'none' }),
  ]],
  car: ['bob', (k) => [
    k.p('M4 34 L4 28 Q4 25 8 24 L14 24 L18 15 L33 15 L38 24 L42 25 Q45 26 45 29 L45 34 Z', C.org),
    k.p('M19 18 L16 24 L24 24 L24 18 Z', '#bfe6ff'), k.p('M27 18 L27 24 L36 24 L31 18 Z', '#bfe6ff'),
    k.c(14, 35, 5, INK), k.c(35, 35, 5, INK), k.c(14, 35, 2, C.gry, NOSTROKE), k.c(35, 35, 2, C.gry, NOSTROKE),
  ]],
  // Mission 4: the memory nebula
  bowl: ['pulse', (k) => [
    k.p('M12 20 Q15 8 18 20 Q21 8 24 20 Q27 8 30 20 Q33 8 36 20', 'none', { stroke: C.yel, 'stroke-width': 4 }),
    k.p('M6 21 L42 21 Q40 40 24 40 Q8 40 6 21 Z', C.red), k.l(14, 28, 34, 28, { stroke: C.cream }),
    k.p('M19 7 Q16 4 19 1', 'none'), k.p('M29 7 Q26 4 29 1', 'none'), k.g(SPARK(40, 9, 5), C.yel),
  ]],
  comet: ['float', (k) => [
    k.g('4 44 22 22 34 32', C.blu, { opacity: 0.7 }), k.c(32, 22, 10, '#8fd3ff'),
    k.c(29, 20, 1.8, INK, NOSTROKE), k.c(35, 20, 1.8, INK, NOSTROKE), k.p('M29 25 Q32 28 35 25', 'none'),
    k.g(SPARK(9, 10, 5), C.yel),
  ]],
  anchor: ['sway', (k) => [
    ...k.o('M24 14 L24 38', C.teal), ...k.o('M17 20 L31 20', C.teal), ...k.o('M9 29 Q10 41 24 41 Q38 41 39 29', C.teal),
    k.c(24, 9, 5, 'none', { stroke: INK, 'stroke-width': 5 }), k.c(24, 9, 5, 'none', { stroke: C.teal, 'stroke-width': 2.5 }),
  ]],
  window: ['pulse', (k) => [
    k.c(24, 22, 19, '#8a93b8'), k.c(24, 22, 14, '#1b1a5a'), k.c(31, 26, 6, C.pink, { opacity: 0.5, stroke: 'none' }),
    k.g(SPARK(19, 17, 4), C.yel), k.c(30, 14, 1.2, '#fff', NOSTROKE), k.c(15, 28, 1.2, '#fff', NOSTROKE),
    k.r(10, 36, 28, 8, 4, C.org),
  ]],
  // Mission 5: destination unknown
  beacon: ['pulse', (k) => [
    k.g('24 3 29 19 45 24 29 29 24 45 19 29 3 24 19 19', C.yel), k.c(24, 24, 4, C.cream, NOSTROKE),
  ]],
  gavel: ['wiggle', (k) => [
    k.r(24, 38, 20, 6, 2, C.pur), k.c(9, 39, 5, C.teal),
    k.group('rotate(-35 24 24)', [k.r(17, 22, 6, 22, 3, '#e0a060'), k.r(8, 8, 24, 14, 3, C.brn)]),
  ]],
  detour: ['bob', (k) => [
    ...k.o('M8 40 C8 28 22 30 24 22 C26 14 38 16 40 12', C.cream, 4),
    k.c(8, 40, 3.5, C.teal), k.l(40, 4, 40, 15), k.g('40 4 47 7 40 10', C.red),
  ]],
  'grin-planet': ['tilt', (k) => [
    k.c(24, 28, 16, C.org), k.c(15, 36, 2.4, C.brn, NOSTROKE), k.c(34, 36, 2, C.brn, NOSTROKE),
    k.c(18, 24, 2.5, INK, NOSTROKE), k.l(28, 24, 34, 24), k.p('M14 30 Q24 41 34 30 Z', C.cream),
    k.g('18 14 24 2 30 14', C.red), k.c(24, 2, 2, C.yel),
  ]],
};

export const ICON_IDS = Object.freeze(Object.keys(ICONS));
export const hasIcon = (id) => typeof id === 'string' && Object.hasOwn(ICONS, id);
export const motionFor = (id) => (hasIcon(id) ? ICONS[id][0] : null);

/** Stable phase offset in seconds (negative delay, 0 to -2.9s) derived from the icon id. */
export function phaseOffset(id) {
  let sum = 0;
  for (const ch of String(id)) sum += ch.charCodeAt(0);
  return `${-(sum % 30) / 10}s`;
}

/**
 * Builds one icon, or null for an unknown id. `slot` keeps the root id unique when the same icon shows twice
 * (for example both players chose it); the id also stops mount() from patching a different icon's style in place.
 */
export function buildIcon(id, slot = 'x', doc = globalThis.document) {
  if (!hasIcon(id)) return null;
  const [motion, draw] = ICONS[id];
  const root = svg('svg', {
    viewBox: '0 0 48 48', id: `art-${slot}-${id}`, class: `card-icon idle-${motion}`,
    'aria-hidden': 'true', focusable: 'false',
  }, draw(kit(doc)), doc);
  root.style?.setProperty('--idle-delay', phaseOffset(id));
  return root;
}
