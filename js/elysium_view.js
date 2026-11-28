// Pure geometry for the ELYSIUM window view (SD-09 Phase 5C). No DOM, never throws, deterministic for a given seed.
// css/elysium.css colours the shapes by class; js/art/elysium_art.js turns these plain objects into SVG via svg().
//
// Layer / depth contract (for later pan or parallax; none is built yet):
//   * Every layer has a unique numeric `depth` in 0..1: 0 is the furthest (sky), 1 is the nearest. Layers are returned
//     sorted by depth, which is also their paint order. A future pan moves each layer by (depth * pan distance).
//   * All shapes share one coordinate space: viewBox 0 0 VIEW_W VIEW_H, anchored at the bottom edge.
//   * The layers sit in a `.viewport-world` wrapper whose width may later exceed the viewport (panorama).
//   * There is no hotspot layer. Everything here is decoration.
export const VIEW_W = 480;
export const VIEW_H = 120;
export const ELYSIUM_SEED = 20240611;
export const HUES = Object.freeze(['cyan', 'teal', 'magenta', 'violet']);
/** Colours used by css/elysium.css (a unit test keeps the two in sync). */
export const ELYSIUM_PALETTE = Object.freeze({
  cyan: '#2de2d0', teal: '#14a89a', magenta: '#ff4fd8', violet: '#a98bff', deep: '#070a24',
});

// Node budget per device tier (js/scene/capability.js deviceTier). Low reduces particles, mist and flora.
export const TIER_COUNTS = Object.freeze({
  low: { stars: 12, rocks: 2, trees: { far: 6, mid: 4, near: 3 }, glows: { far: 2, mid: 3, near: 2 }, vines: 3, spores: 8, mist: 1, shafts: 2 },
  medium: { stars: 22, rocks: 3, trees: { far: 9, mid: 6, near: 4 }, glows: { far: 3, mid: 5, near: 3 }, vines: 6, spores: 16, mist: 2, shafts: 3 },
  high: { stars: 32, rocks: 4, trees: { far: 12, mid: 8, near: 5 }, glows: { far: 4, mid: 7, near: 4 }, vines: 9, spores: 26, mist: 3, shafts: 3 },
});

/** Counts for a tier name. Any unknown value gives the medium budget. */
export function countsForTier(tier) {
  return Object.hasOwn(TIER_COUNTS, tier) ? TIER_COUNTS[tier] : TIER_COUNTS.medium;
}

/** Small seeded generator (mulberry32). Same seed, same sequence. Non-numeric seeds fall back to 1. */
export function seededRandom(seed) {
  let a = Number.isFinite(seed) ? (Math.trunc(seed) >>> 0) : 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => (Number.isFinite(n) ? Math.round(n * 10) / 10 : 0);
const clampInt = (n, lo, hi) => Math.min(hi, Math.max(lo, Number.isInteger(n) ? n : lo));

function trunk(x, base, top, w0, w1, lean) {
  const mid = base - (base - top) * 0.5;
  return `M${f(x - w0)} ${f(base)} Q${f(x + lean - w1)} ${f(mid)} ${f(x - w1)} ${f(top)} L${f(x + w1)} ${f(top)} `
    + `Q${f(x + lean + w1)} ${f(mid)} ${f(x + w0)} ${f(base)} Z`;
}

function leaf(x, top, dir, len) {
  return `M${f(x)} ${f(top)} Q${f(x + dir * len * 0.5)} ${f(top - len * 0.5)} ${f(x + dir * len)} ${f(top + len * 0.35)} `
    + `Q${f(x + dir * len * 0.5)} ${f(top - len * 0.1)} ${f(x)} ${f(top + 2.2)} Z`;
}

function dome(x, top, r) {
  return `M${f(x - r)} ${f(top)} Q${f(x - r)} ${f(top - r * 0.9)} ${f(x)} ${f(top - r * 0.9)} `
    + `Q${f(x + r)} ${f(top - r * 0.9)} ${f(x + r)} ${f(top)} Q${f(x)} ${f(top + r * 0.25)} ${f(x - r)} ${f(top)} Z`;
}

function ground(rng, base, amp) {
  let d = `M0 ${VIEW_H + 4} L0 ${f(base)}`;
  for (let x = 60; x <= VIEW_W + 60; x += 60) {
    const y = base + (rng() - 0.5) * amp;
    d += ` Q${x - 30} ${f(base + (rng() - 0.5) * amp * 2)} ${Math.min(x, VIEW_W)} ${f(y)}`;
    if (x >= VIEW_W) break;
  }
  return `${d} L${VIEW_W} ${VIEW_H + 4} Z`;
}

/**
 * One forest silhouette layer: tall spire trees, mushroom canopies and fronds on rolling ground.
 * Returns { d (silhouette path), vines (stroke path), glows [{cx, cy, r, hue}] }.
 */
export function forestShapes(seed, { count, baseY, minH, maxH, glows, vines }) {
  const rng = seededRandom(seed);
  const n = clampInt(count, 0, 40);
  const parts = [ground(rng, baseY, 5)];
  const candidates = [];
  const anchors = [];
  for (let i = 0; i < n; i += 1) {
    const x = ((i + 0.5 + (rng() - 0.5) * 0.7) / n) * VIEW_W;
    const h = minH + rng() * (maxH - minH);
    const top = baseY - h;
    const pick = rng();
    const lean = (rng() - 0.5) * h * 0.25;
    if (pick < 0.45) { // spire tree with drooping fronds and an upright spike
      parts.push(trunk(x, baseY + 2, top, 2.2 + h * 0.04, 0.9 + h * 0.012, lean));
      const len = 10 + h * 0.28;
      for (const dir of [-1, -0.45, 0.45, 1]) parts.push(leaf(x, top, dir, len * (0.8 + rng() * 0.4)));
      parts.push(`M${f(x - 1.5)} ${f(top + 1)} L${f(x)} ${f(top - len * 0.6)} L${f(x + 1.5)} ${f(top + 1)} Z`);
      candidates.push({ cx: x - len, cy: top + len * 0.35 }, { cx: x + len, cy: top + len * 0.35 });
      anchors.push({ x: x - len * 0.8, y: top + len * 0.3 }, { x: x + len * 0.8, y: top + len * 0.3 });
    } else if (pick < 0.8) { // mushroom canopy
      const r = 6 + h * 0.22;
      parts.push(trunk(x, baseY + 2, top, 1.8 + h * 0.03, 1.2, lean * 0.5));
      parts.push(dome(x, top, r));
      candidates.push({ cx: x, cy: top + 1.5 });
      anchors.push({ x: x - r * 0.8, y: top + 2 }, { x: x + r * 0.8, y: top + 2 });
    } else { // curved frond palm
      parts.push(trunk(x, baseY + 2, top, 2 + h * 0.03, 1, lean * 1.6));
      const len = 9 + h * 0.3;
      for (const dir of [-1, -0.5, 0.5, 1]) parts.push(leaf(x + lean * 0.6, top, dir, len * (0.8 + rng() * 0.4)));
      parts.push(`M${f(x + lean * 0.6 - 1.4)} ${f(top + 1)} L${f(x + lean * 0.6)} ${f(top - len * 0.7)} L${f(x + lean * 0.6 + 1.4)} ${f(top + 1)} Z`);
      candidates.push({ cx: x + lean * 0.6 + len, cy: top + len * 0.35 });
      anchors.push({ x: x + lean * 0.6 - len * 0.7, y: top + len * 0.3 });
    }
  }
  const shapes = [];
  const g = clampInt(glows, 0, candidates.length);
  for (let k = 0; k < g; k += 1) {
    const c = candidates[Math.floor((k * candidates.length) / g)];
    shapes.push({ cx: f(c.cx), cy: f(c.cy), r: f(1.4 + rng() * 1.4), hue: HUES[(k + Math.floor(seed)) % HUES.length] });
  }
  let vineD = '';
  const v = clampInt(vines, 0, anchors.length);
  for (let k = 0; k < v; k += 1) {
    const a = anchors[Math.floor((k * anchors.length) / v)];
    const len = 8 + rng() * 14;
    const dx = (rng() - 0.5) * 6;
    vineD += `${vineD ? ' ' : ''}M${f(a.x)} ${f(a.y)} Q${f(a.x + dx)} ${f(a.y + len * 0.5)} ${f(a.x)} ${f(a.y + len)}`;
  }
  return { d: parts.join(' '), vines: vineD, glows: shapes };
}

/** Distant floating rock islands and one stone arch. Returns [{ id, d }]. */
export function rockShapes(seed, count) {
  const rng = seededRandom(seed);
  const out = [];
  const n = clampInt(count, 0, 6);
  for (let i = 0; i < n; i += 1) {
    const cx = ((i + 0.5 + (rng() - 0.5) * 0.5) / n) * VIEW_W;
    const cy = 44 + rng() * 20;
    const w = 12 + rng() * 14;
    out.push({
      id: `rock-${i}`,
      d: `M${f(cx - w)} ${f(cy)} Q${f(cx)} ${f(cy - w * 0.14)} ${f(cx + w)} ${f(cy)} `
        + `Q${f(cx + w * 0.55)} ${f(cy + w * 0.35)} ${f(cx + w * 0.12)} ${f(cy + w * 0.95)} `
        + `Q${f(cx - w * 0.1)} ${f(cy + w * 0.55)} ${f(cx - w)} ${f(cy)} Z`,
    });
  }
  const ax = 250 + rng() * 60;
  const yb = 86;
  out.push({
    id: 'arch',
    d: `M${f(ax - 40)} ${yb} Q${f(ax - 40)} ${yb - 46} ${f(ax)} ${yb - 46} Q${f(ax + 40)} ${yb - 46} ${f(ax + 40)} ${yb} `
      + `L${f(ax + 27)} ${yb} Q${f(ax + 27)} ${yb - 30} ${f(ax)} ${yb - 30} Q${f(ax - 27)} ${yb - 30} ${f(ax - 27)} ${yb} Z`,
  });
  return out;
}

/** Sky contents: stars, a ringed giant and two moons. */
export function skyShapes(seed, starCount) {
  const rng = seededRandom(seed);
  const stars = [];
  for (let i = 0; i < clampInt(starCount, 0, 60); i += 1) {
    stars.push({ cx: f(rng() * VIEW_W), cy: f(rng() * 80), r: f(0.4 + rng() * 0.8) });
  }
  return {
    stars,
    giant: { cx: 96, cy: 58, r: 14, ringRx: 28, ringRy: 5.5, rotate: -16 },
    moons: [{ cx: 372, cy: 50, r: 8 }, { cx: 336, cy: 66, r: 4 }],
  };
}

/** Floating spores in two groups (each group gets its own CSS drift). Returns [[{cx, cy, r}], [...]]. */
export function sporeGroups(seed, count) {
  const rng = seededRandom(seed);
  const n = clampInt(count, 0, 60);
  const groups = [[], []];
  for (let i = 0; i < n; i += 1) {
    groups[i % 2].push({ cx: f(rng() * VIEW_W), cy: f(28 + rng() * (VIEW_H - 32)), r: f(0.5 + rng() * 0.9) });
  }
  return groups;
}

/** Soft light shafts falling through the canopy. Returns [{ points }]. */
export function shaftShapes(seed, count) {
  const rng = seededRandom(seed);
  const out = [];
  for (let i = 0; i < clampInt(count, 0, 6); i += 1) {
    const x0 = 40 + rng() * 380;
    const w = 8 + rng() * 8;
    const skew = 20 + rng() * 30;
    const spread = 24 + rng() * 26;
    out.push({ points: `${f(x0)},0 ${f(x0 + w)},0 ${f(x0 + w + skew + spread)},${VIEW_H} ${f(x0 + skew)},${VIEW_H}` });
  }
  return out;
}

/** Layer ids from furthest to nearest. */
export const ELYSIUM_LAYER_IDS = Object.freeze([
  'sky', 'rocks', 'forest-far', 'mist-far', 'forest-mid', 'shafts', 'spores', 'forest-near', 'mist-near',
]);
const DEPTHS = Object.freeze({
  sky: 0, rocks: 0.1, 'forest-far': 0.25, 'mist-far': 0.35, 'forest-mid': 0.5, shafts: 0.6, spores: 0.7,
  'forest-near': 0.85, 'mist-near': 0.92,
});

/** All ELYSIUM layers for a device tier, sorted by depth. Plain data; the same inputs give equal output. */
export function elysiumLayers(tier, seed = ELYSIUM_SEED) {
  const c = countsForTier(tier);
  const s = Number.isFinite(seed) ? Math.trunc(seed) : ELYSIUM_SEED;
  const forest = (id, offset, opts, pulse) => ({
    id, depth: DEPTHS[id], kind: 'forest', pulse, ...forestShapes(s + offset, opts),
  });
  return [
    { id: 'sky', depth: DEPTHS.sky, kind: 'sky', ...skyShapes(s + 1, c.stars) },
    { id: 'rocks', depth: DEPTHS.rocks, kind: 'rocks', rocks: rockShapes(s + 2, c.rocks) },
    forest('forest-far', 3, { count: c.trees.far, baseY: 100, minH: 30, maxH: 56, glows: c.glows.far, vines: 0 }, false),
    { id: 'mist-far', depth: DEPTHS['mist-far'], kind: 'mist', bands: c.mist },
    forest('forest-mid', 4, { count: c.trees.mid, baseY: 108, minH: 44, maxH: 78, glows: c.glows.mid, vines: Math.ceil(c.vines / 2) }, true),
    { id: 'shafts', depth: DEPTHS.shafts, kind: 'shafts', shafts: shaftShapes(s + 5, c.shafts) },
    { id: 'spores', depth: DEPTHS.spores, kind: 'spores', groups: sporeGroups(s + 6, c.spores) },
    forest('forest-near', 7, { count: c.trees.near, baseY: 118, minH: 58, maxH: 100, glows: c.glows.near, vines: Math.floor(c.vines / 2) }, true),
    { id: 'mist-near', depth: DEPTHS['mist-near'], kind: 'mist', bands: c.mist },
  ];
}
