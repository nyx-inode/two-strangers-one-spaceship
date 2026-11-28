// Decorative bridge art built only through svg(): the window frame (lintel, sill, struts) and a small nav hologram.
// Both are aria-hidden. Colours come from CSS classes in css/bridge.css.
import { svg } from '../svg.js';

const W = 320;
const H = 120;

/** Curved lintel, sill and slanted struts drawn over the viewport. Pure decoration; no pointer or focus behaviour. */
export function buildBridgeFrame(doc = globalThis.document) {
  const s = (tag, attrs, children = []) => svg(tag, attrs, children, doc);
  const struts = [66, 128, 192, 254].map((x, i) => {
    const lean = i < 2 ? 10 : -10;
    return s('path', { class: 'bridge-strut', d: `M${x} 6 L${x + lean} ${H - 6} L${x + lean + 5} ${H - 6} L${x + 5} 6 Z` });
  });
  return s('svg', {
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: 'xMidYMid slice',
    'aria-hidden': 'true',
    focusable: 'false',
    class: 'bridge-frame-art',
  }, [
    ...struts,
    s('path', { class: 'bridge-lintel', d: `M0 0 H${W} V12 Q${W / 2} 30 0 12 Z` }),
    s('path', { class: 'bridge-sill', d: `M0 ${H} V${H - 12} Q${W / 2} ${H - 22} ${W} ${H - 12} V${H} Z` }),
    s('path', { class: 'bridge-lintel-edge', d: `M0 12 Q${W / 2} 30 ${W} 12`, fill: 'none', 'stroke-width': 1.5 }),
  ]);
}

/** Small holographic star-map and compass ring. The outer ring group is rotated slowly by CSS. */
export function buildNavHologram(doc = globalThis.document) {
  const s = (tag, attrs, children = []) => svg(tag, attrs, children, doc);
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    const r1 = i % 3 === 0 ? 24 : 27;
    return s('line', {
      class: 'nav-tick',
      x1: (32 + Math.sin(a) * r1).toFixed(2), y1: (32 - Math.cos(a) * r1).toFixed(2),
      x2: (32 + Math.sin(a) * 30).toFixed(2), y2: (32 - Math.cos(a) * 30).toFixed(2),
      'stroke-width': 1.5, 'stroke-linecap': 'round',
    });
  });
  return s('svg', {
    viewBox: '0 0 64 64', 'aria-hidden': 'true', focusable: 'false', class: 'nav-hologram-art',
  }, [
    s('g', { class: 'nav-ring' }, [
      s('circle', { class: 'nav-circle', cx: 32, cy: 32, r: 30, fill: 'none', 'stroke-width': 1.5 }),
      ...ticks,
    ]),
    s('circle', { class: 'nav-circle nav-inner', cx: 32, cy: 32, r: 17, fill: 'none', 'stroke-width': 1 }),
    s('path', { class: 'nav-needle', d: 'M32 14 L35 32 L32 50 L29 32 Z' }),
    s('circle', { class: 'nav-dot', cx: 22, cy: 24, r: 1.6 }),
    s('circle', { class: 'nav-dot', cx: 43, cy: 38, r: 1.3 }),
    s('circle', { class: 'nav-dot', cx: 40, cy: 21, r: 1.1 }),
  ]);
}
