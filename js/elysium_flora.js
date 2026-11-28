// Pure plan for the painted ELYSIUM view (task 9.3 corrective). No DOM, no canvas, never throws, deterministic per seed.
// js/art/elysium_painter.js turns this plan into pixels. Coordinates are canvas pixels of a W x H bitmap.
// Horizontal sizes use one unit `u` (so a tall phone viewport does not get giant trees); vertical positions are fractions of H
// so the crowns stay in the top third that remains visible above the HUD.
//
// Layer / depth contract (same rules as elysium_view.js): unique `depth` in 0..1, furthest first, shared coordinate space.
import { seededRandom, ELYSIUM_SEED } from './elysium_view.js';

/** Painted layers, furthest first. `res` is the bitmap scale (soft layers use less memory). `haze` is atmospheric perspective. */
export const PAINT_LAYERS = Object.freeze([
  { id: 'sky', depth: 0, res: 1, haze: 1 },
  { id: 'ridges', depth: 0.1, res: 1, haze: 0.85 },
  { id: 'giants', depth: 0.2, res: 1, haze: 0.6 },
  { id: 'mist-far', depth: 0.3, res: 0.5, haze: 0 },
  { id: 'canopy', depth: 0.45, res: 1, haze: 0.3 },
  { id: 'glow-a', depth: 0.52, res: 0.5, haze: 0 },
  { id: 'glow-b', depth: 0.56, res: 0.5, haze: 0 },
  { id: 'glow-c', depth: 0.6, res: 0.5, haze: 0 },
  { id: 'spores', depth: 0.7, res: 1, haze: 0 },
  { id: 'trunks', depth: 0.85, res: 1, haze: 0.05 },
  { id: 'fronds', depth: 0.9, res: 1, haze: 0 },
  { id: 'mist-near', depth: 0.95, res: 0.5, haze: 0 },
]);
export const PAINT_LAYER_IDS = Object.freeze(PAINT_LAYERS.map((l) => l.id));
/** Layers the painter draws on a canvas (spores stay as light SVG dots). */
export const CANVAS_LAYER_IDS = Object.freeze(PAINT_LAYER_IDS.filter((id) => id !== 'spores'));

export const PAINT_BUDGET = Object.freeze({
  low: { maxW: 640, giants: 3, trees: 4, levels: 4, leaves: 5, fronds: 5, glows: 8, puffs: 12, stars: 60, clouds: 14, bark: 30 },
  medium: { maxW: 1100, giants: 4, trees: 6, levels: 5, leaves: 7, fronds: 7, glows: 14, puffs: 24, stars: 110, clouds: 26, bark: 60 },
  high: { maxW: 1400, giants: 5, trees: 8, levels: 5, leaves: 8, fronds: 9, glows: 18, puffs: 34, stars: 150, clouds: 36, bark: 90 },
});
export function paintBudget(tier) {
  return Object.hasOwn(PAINT_BUDGET, tier) ? PAINT_BUDGET[tier] : PAINT_BUDGET.medium;
}

const f1 = (n) => (Number.isFinite(n) ? Math.round(n * 10) / 10 : 0);
const num = (n, fallback) => (Number.isFinite(n) && n > 0 ? n : fallback);

function hash2(ix, iy, seed) {
  let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iy | 0, 668265263) ^ Math.imul(seed | 0, 1103515245);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth 2-D value noise in 0..1 (deterministic per seed). */
export function valueNoise(seed = 1) {
  const s = Number.isFinite(seed) ? Math.trunc(seed) : 1;
  const fade = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = fade(x - ix);
    const fy = fade(y - iy);
    const a = hash2(ix, iy, s);
    const b = hash2(ix + 1, iy, s);
    const c = hash2(ix, iy + 1, s);
    const d = hash2(ix + 1, iy + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}

/** Fractal sum of value noise, normalised to 0..1. */
export function fbm(noise, x, y, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    sum += amp * noise(x * freq, y * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

/**
 * Recursive branching with taper, curvature and jitter.
 * o: { x, y, angle (radians, -PI/2 is up), len, width, levels, curve, jitter, branchChance, spread, taper }.
 * Returns { segments: [{ x0, y0, cx, cy, x1, y1, w0, w1, level, angle }], tips: [{ x, y, angle, level }] }.
 */
export function growTree(rng, o) {
  const segments = [];
  const tips = [];
  const levels = Math.min(7, Math.max(1, Math.trunc(num(o.levels, 4))));
  const grow = (x, y, angle, len, w, level) => {
    const bend = (rng() - 0.5) * o.curve;
    const endAngle = angle + bend;
    const cx = x + Math.cos(angle + bend * 0.2) * len * 0.55;
    const cy = y + Math.sin(angle + bend * 0.2) * len * 0.55;
    const x1 = x + Math.cos(endAngle) * len;
    const y1 = y + Math.sin(endAngle) * len;
    const w1 = w * (o.taper ?? 0.68) * (0.9 + rng() * 0.2);
    segments.push({ x0: f1(x), y0: f1(y), cx: f1(cx), cy: f1(cy), x1: f1(x1), y1: f1(y1), w0: f1(w * 100) / 100, w1: f1(w1 * 100) / 100, level, angle: endAngle });
    if (level >= levels) {
      tips.push({ x: f1(x1), y: f1(y1), angle: endAngle, level });
      return;
    }
    const next = len * (0.68 + rng() * 0.14);
    grow(x1, y1, endAngle + (rng() - 0.5) * o.jitter, next, w1, level + 1);
    if (rng() < (o.branchChance ?? 0.85)) {
      const side = rng() < 0.5 ? -1 : 1;
      grow(x1, y1, endAngle + side * (o.spread * (0.55 + rng() * 0.7)), next * (0.7 + rng() * 0.25), w1 * 0.8, level + 1);
    }
    if (level >= 2 && rng() < 0.35) {
      grow(x1, y1, endAngle - side0(rng) * o.spread * (0.4 + rng() * 0.5), next * 0.6, w1 * 0.6, level + 2 > levels ? levels : level + 2);
    }
  };
  grow(o.x, o.y, o.angle, o.len, o.width, 0);
  return { segments, tips };
}
const side0 = (rng) => (rng() < 0.5 ? -1 : 1);

/** One pinnate frond: a curving spine with paired leaflets that shorten toward the tip. */
export function frondShape(rng, o) {
  const pairs = Math.min(16, Math.max(2, Math.trunc(num(o.pairs, 8))));
  const spine = [];
  const leaflets = [];
  let x = o.x;
  let y = o.y;
  const step = o.len / 14;
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const a = o.angle + o.curl * t ** 1.6;
    spine.push({ x: f1(x), y: f1(y), a });
    x += Math.cos(a) * step;
    y += Math.sin(a) * step;
  }
  for (let k = 0; k < pairs; k += 1) {
    const t = 0.12 + (0.86 * k) / pairs;
    const p = spine[Math.min(14, Math.round(t * 14))];
    const size = o.len * 0.26 * Math.sin(Math.PI * (0.2 + 0.75 * (1 - t))) ** 0.9 * (0.85 + rng() * 0.3);
    for (const side of [-1, 1]) {
      leaflets.push({ x: p.x, y: p.y, a: p.a + side * (0.95 + rng() * 0.4) + o.curl * 0.1, len: f1(size), w: f1(size * 0.22) });
    }
  }
  return { spine, leaflets };
}

/** Compact string that identifies the shape of a tree, used to prove that trees are not copies of each other. */
export function pathSignature(tree) {
  return tree.segments.map((s) => `${Math.round(s.x1)},${Math.round(s.y1)}`).join('|');
}

/** Everything the painter needs for one viewport size. Plain data; same inputs give equal output. */
export function buildPlan(tier, width, height, seed = ELYSIUM_SEED) {
  const b = paintBudget(tier);
  const W = num(width, 960);
  const H = num(height, 540);
  const s = Number.isFinite(seed) ? Math.trunc(seed) : ELYSIUM_SEED;
  const rng = seededRandom(s);
  const u = Math.min(H, W * 1.3);
  const aspect = Math.min(2.2, Math.max(0.4, W / H));
  const across = (n, jit = 0.6) => Array.from({ length: n }, (_, i) => ((i + 0.5 + (rng() - 0.5) * jit) / n) * W * 1.06 - W * 0.03);
  const countFor = (n) => Math.max(2, Math.round(n * Math.min(1, aspect / 1.6) ** 0.7 * (aspect > 1.6 ? aspect / 1.6 : 1)));

  const sun = { x: W * 0.17, y: H * 0.64 };
  const sky = {
    sun,
    stars: Array.from({ length: b.stars }, () => ({ x: f1(rng() * W), y: f1(rng() * H * 0.5 ** 1.2), r: f1(0.4 + rng() ** 3 * 1.5), a: f1(0.35 + rng() * 0.6) })),
    planet: { x: W * (aspect < 1 ? 0.7 : 0.7), y: H * 0.2, r: u * 0.085, ringRx: u * 0.2, ringRy: u * 0.052, tilt: -0.28 },
    moons: [{ x: W * (aspect < 1 ? 0.25 : 0.4), y: H * 0.13, r: u * 0.032 }, { x: W * (aspect < 1 ? 0.12 : 0.47), y: H * 0.255, r: u * 0.016 }],
    clouds: Array.from({ length: b.clouds }, () => ({
      x: f1(rng() * W), y: f1(H * (0.1 + rng() * 0.5)), rx: f1(u * (0.1 + rng() * 0.3)), ry: f1(u * (0.01 + rng() * 0.022)), a: f1(0.08 + rng() * 0.16), warm: rng(),
    })),
  };
  const ridges = [0.57, 0.605, 0.645].map((base, i) => ({ baseY: H * base, amp: H * (0.05 + 0.02 * i), freq: 2.2 + i * 1.3, seed: s + 40 + i, haze: 0.9 - i * 0.12 }));
  const islands = [
    { x: W * 0.62, y: H * 0.37, w: u * 0.12, h: u * 0.08 },
    { x: W * 0.9, y: H * 0.29, w: u * 0.07, h: u * 0.05 },
    { x: W * 0.3, y: H * 0.42, w: u * 0.05, h: u * 0.035 },
  ].slice(0, aspect < 1 ? 2 : 3).map((it, i) => ({ ...it, seed: s + 60 + i }));

  const giants = across(countFor(b.giants), 0.5).map((x, i) => {
    const crownY = H * (0.17 + rng() * 0.15);
    return {
      x: f1(x), baseY: H * 0.7, topY: crownY, trunkW: f1(u * (0.032 + rng() * 0.02)), seed: s + 100 + i,
      crown: { cx: f1(x + (rng() - 0.5) * u * 0.05), cy: f1(crownY), rx: f1(u * (0.19 + rng() * 0.12)), ry: f1(H * (0.05 + rng() * 0.035)) },
      blobs: Array.from({ length: 13 }, () => ({ a: rng() * Math.PI * 2, d: rng() ** 0.7, r: 0.5 + rng() * 0.6, k: rng() })),
    };
  });

  const variants = ['teal', 'teal', 'violet', 'rose', 'teal', 'violet'];
  const trees = across(countFor(b.trees), 0.8).map((x, i) => {
    const baseY = H * (0.79 + rng() * 0.07);
    const topY = H * (0.36 + rng() * 0.2);
    const height = baseY - topY;
    const lean = (rng() - 0.5) * 0.35;
    const tree = growTree(rng, {
      x, y: baseY, angle: -Math.PI / 2 + lean, len: height * (0.36 + rng() * 0.1), width: u * (0.014 + rng() * 0.012),
      levels: b.levels, curve: 0.55, jitter: 0.5, spread: 0.55 + rng() * 0.35, branchChance: 0.8 + rng() * 0.15,
    });
    const fronds = tree.tips.filter(() => rng() < 0.3).map((t) => frondShape(rng, { x: t.x, y: t.y, angle: t.angle + (rng() - 0.5) * 0.8, len: u * (0.06 + rng() * 0.05), curl: (rng() < 0.5 ? -1 : 1) * (0.8 + rng() * 0.9), pairs: 7 }));
    return { x: f1(x), baseY, topY, variant: variants[i % variants.length], tree, fronds, seed: s + 200 + i, crown: { x: f1(x), y: f1(topY + height * 0.1), r: f1(Math.max(u * 0.12, height * 0.4)) } };
  });

  const trunks = [-1, 1].map((side, i) => {
    const x = side < 0 ? W * 0.035 : W * 0.965;
    const w = u * (side < 0 ? 0.1 : 0.085);
    const limbs = growTree(rng, {
      x: x - side * w * 0.2, y: H * 0.34, angle: -Math.PI / 2 - side * (0.6 + rng() * 0.3), len: u * 0.2, width: w * 0.28,
      levels: 3, curve: 0.5, jitter: 0.5, spread: 0.7, branchChance: 0.9,
    });
    return { side, x: f1(x), w: f1(w), limbs, seed: s + 300 + i, topY: -H * 0.05, baseY: H * 1.04, vines: Array.from({ length: 5 }, () => ({ x: f1(x - side * w * (0.4 + rng() * 1.6)), y: f1(H * (0.05 + rng() * 0.2)), len: f1(H * (0.12 + rng() * 0.28)), sway: f1((rng() - 0.5) * u * 0.03) })) };
  });

  const fronds = [];
  const frondCount = b.fronds;
  for (let i = 0; i < frondCount; i += 1) {
    const edge = i % 2 === 0 ? 0 : 1;
    const fx = edge ? W * (0.7 + rng() * 0.32) : W * (-0.02 + rng() * 0.32);
    fronds.push({ ...frondShape(rng, { x: fx, y: H * 1.02, angle: -Math.PI / 2 + (edge ? -1 : 1) * (0.1 + rng() * 0.6), len: u * (0.24 + rng() * 0.25), curl: (edge ? 1 : -1) * (0.7 + rng() * 0.9), pairs: 9 }), seed: s + 400 + i });
  }
  for (let i = 0; i < 3; i += 1) {
    const edge = i % 2;
    fronds.push({ ...frondShape(rng, { x: edge ? W * 1.01 : W * -0.01, y: -H * 0.02, angle: Math.PI / 2 + (edge ? 0.5 : -0.5) + (rng() - 0.5) * 0.3, len: u * (0.18 + rng() * 0.12), curl: (edge ? -1 : 1) * (0.5 + rng() * 0.6), pairs: 8 }), seed: s + 450 + i });
  }

  const glows = [];
  const tips = trees.flatMap((t) => t.tree.tips);
  for (let k = 0; k < b.glows; k += 1) {
    const ground = k % 4 === 3;
    const tip = tips[Math.floor(rng() * tips.length)] ?? { x: W / 2, y: H * 0.5 };
    glows.push({
      x: f1(ground ? rng() * W : tip.x), y: f1(ground ? H * (0.84 + rng() * 0.12) : tip.y),
      hue: ['cyan', 'teal', 'magenta', 'violet'][k % 4 === 2 ? 2 : k % 3 === 1 ? 3 : k % 2], group: k % 3, n: 3 + Math.floor(rng() * 5), spread: f1(u * (0.012 + rng() * 0.02)), seed: s + 500 + k,
    });
  }
  const puffs = (n, y0, y1, big) => Array.from({ length: n }, () => ({ x: f1(rng() * W * 1.1 - W * 0.05), y: f1(H * (y0 + rng() * (y1 - y0))), rx: f1(u * big * (0.6 + rng() * 0.8)), ry: f1(u * big * (0.08 + rng() * 0.1)), a: f1(0.05 + rng() * 0.1) }));
  const shafts = Array.from({ length: 3 }, () => ({ x: f1(W * (0.15 + rng() * 0.7)), w: f1(u * (0.02 + rng() * 0.03)), skew: f1(u * (0.1 + rng() * 0.15)), a: f1(0.05 + rng() * 0.06) }));

  return { tier: Object.hasOwn(PAINT_BUDGET, tier) ? tier : 'medium', W, H, u, seed: s, sky, ridges, islands, giants, trees, trunks, fronds, glows, mistFar: puffs(b.puffs, 0.5, 0.72, 0.34), mistNear: puffs(Math.ceil(b.puffs * 0.6), 0.84, 1.0, 0.4), shafts, barkLines: b.bark };
}
