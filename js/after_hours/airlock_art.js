// AIRLOCK vector motifs (SD-12, task 12.4). Built only with svg() from js/svg.js (allow-listed tags and attributes).
// Every motif is decorative (aria-hidden); the same information is always present as text next to it.
// Colours come from CSS classes in css/after_hours.css, never from inline styles.
import { svg } from '../svg.js';
import { BREATH_TICKS, PRESSURE_MAX, RING_TICKS, breathTicks, pressureTicks } from './quarters_view.js';

const base = (extra = {}) => ({ 'aria-hidden': 'true', focusable: 'false', ...extra });
const round = (n) => Math.round(n * 100) / 100;

function tick(cx, cy, inner, outer, angle, cls, doc) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return svg('line', {
    x1: round(cx + cos * inner), y1: round(cy + sin * inner), x2: round(cx + cos * outer), y2: round(cy + sin * outer), class: cls,
    'stroke-linecap': 'round',
  }, [], doc);
}

/** Half-round gauge with ten ticks. Lit ticks are filled by class; this is a quiet readout, not a score. */
export function pressureGauge(pressure, doc = globalThis.document) {
  const lit = pressureTicks(pressure);
  const ticks = [];
  for (let i = 0; i < PRESSURE_MAX; i += 1) {
    const angle = Math.PI + (i / (PRESSURE_MAX - 1)) * Math.PI;
    ticks.push(tick(60, 62, 40, 52, angle, i < lit ? 'q-gauge-tick is-lit' : 'q-gauge-tick', doc));
  }
  return svg('svg', base({ viewBox: '0 0 120 70', class: 'q-gauge' }), [
    svg('path', { d: 'M20 62 A40 40 0 0 1 100 62', class: 'q-gauge-track', fill: 'none', 'stroke-linecap': 'round' }, [], doc),
    ...ticks,
    svg('circle', { cx: 60, cy: 62, r: 3, class: 'q-gauge-hub' }, [], doc),
  ], doc);
}

/** The Depressurise beat: a ring of ticks that fade in one after another (opacity only, delays set in CSS). */
export function pressureRing(doc = globalThis.document) {
  const ticks = [];
  for (let i = 0; i < RING_TICKS; i += 1) {
    ticks.push(tick(60, 60, 44, 54, (i / RING_TICKS) * Math.PI * 2 - Math.PI / 2, 'q-ring-tick', doc));
  }
  return svg('svg', base({ viewBox: '0 0 120 120', class: 'q-ring' }), [
    svg('circle', { cx: 60, cy: 60, r: 36, class: 'q-ring-core' }, [], doc),
    svg('circle', { cx: 60, cy: 60, r: 36, class: 'q-ring-rim', fill: 'none' }, [], doc),
    ...ticks,
  ], doc);
}

/** Hold Breath: a quiet countdown ring. Spent ticks dim; the number sits in the middle. */
export function breathRing(holdBreath, doc = globalThis.document) {
  const lit = breathTicks(holdBreath);
  const ticks = [];
  for (let i = 0; i < BREATH_TICKS; i += 1) {
    ticks.push(tick(60, 60, 44, 54, (i / BREATH_TICKS) * Math.PI * 2 - Math.PI / 2, i < lit ? 'q-breath-tick is-lit' : 'q-breath-tick', doc));
  }
  const remaining = Number.isFinite(holdBreath?.remaining) ? String(holdBreath.remaining) : '';
  return svg('svg', base({ viewBox: '0 0 120 120', class: 'q-breath' }), [
    ...ticks,
    svg('text', { x: 60, y: 69, 'text-anchor': 'middle', 'font-size': 26, class: 'q-breath-count' }, [remaining], doc),
  ], doc);
}

/** The sealed case for a Black Box round. `state` is 'sealed' (default), 'open' or 'pending'. */
export function blackBoxCase(state = 'sealed', doc = globalThis.document) {
  const open = state === 'open';
  return svg('svg', base({ viewBox: '0 0 120 84', class: `q-case q-case-${open ? 'open' : state === 'pending' ? 'pending' : 'sealed'}` }), [
    svg('defs', {}, [
      svg('radialGradient', { id: 'q-case-glow', cx: 0.5, cy: 0.5, r: 0.5 }, [
        svg('stop', { offset: 0, 'stop-color': '#f0b25a', 'stop-opacity': 0.75 }, [], doc),
        svg('stop', { offset: 1, 'stop-color': '#f0b25a', 'stop-opacity': 0 }, [], doc),
      ], doc),
    ], doc),
    open ? svg('ellipse', { cx: 60, cy: 40, rx: 50, ry: 26, fill: 'url(#q-case-glow)', class: 'q-case-glow' }, [], doc) : null,
    svg('rect', { x: 18, y: 38, width: 84, height: 36, rx: 6, class: 'q-case-body' }, [], doc),
    svg('rect', { x: 18, y: 26, width: 84, height: 14, rx: 5, class: 'q-case-lid', transform: open ? 'rotate(-14 18 40) translate(0 -12)' : null }, [], doc),
    svg('circle', { cx: 60, cy: 40, r: 4, class: 'q-case-latch', transform: open ? 'translate(0 8)' : null }, [], doc),
    svg('line', { x1: 30, y1: 58, x2: 90, y2: 58, class: 'q-case-seam', 'stroke-linecap': 'round' }, [], doc),
  ].filter(Boolean), doc);
}

/** A small hatch sigil for headings and the hub card: two rings and a bar. */
export function hatchSigil(doc = globalThis.document) {
  return svg('svg', base({ viewBox: '0 0 48 48', class: 'q-sigil' }), [
    svg('circle', { cx: 24, cy: 24, r: 20, class: 'q-sigil-ring', fill: 'none' }, [], doc),
    svg('circle', { cx: 24, cy: 24, r: 12, class: 'q-sigil-ring', fill: 'none' }, [], doc),
    svg('line', { x1: 10, y1: 24, x2: 38, y2: 24, class: 'q-sigil-bar', 'stroke-linecap': 'round' }, [], doc),
  ], doc);
}
