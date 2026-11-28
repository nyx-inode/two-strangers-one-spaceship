// PROP-02 living world: pure data and maths for the ambient effects and the journey camera. No DOM, never throws.
// Coordinates are in the 1881x836 master. The art frame (css/elysium_art.css .elys-wf-frame) reproduces the base image's
// object-fit: cover placement, so percentages of the frame are percentages of the master. A unit test keeps the CSS in sync.
export const MASTER_W = 1881;
export const MASTER_H = 836;
/** Waterfall strips measured on the master (x, y = top-left; w, h = size in master px). Cliffs and trees around them never move. */
export const WATERFALLS = Object.freeze([
  Object.freeze({ id: 1, x: 1298, y: 470, w: 34, h: 110, seconds: 3.4 }),
  Object.freeze({ id: 2, x: 1175, y: 500, w: 46, h: 72, seconds: 4.1 }),
  Object.freeze({ id: 3, x: 1128, y: 510, w: 38, h: 44, seconds: 3.8 }),
  Object.freeze({ id: 4, x: 1440, y: 450, w: 36, h: 96, seconds: 3.6 }),
  Object.freeze({ id: 5, x: 1485, y: 450, w: 16, h: 82, seconds: 4.4 }),
]);
const pct = (n, total) => Math.round((n / total) * 10000) / 100;
/** Frame-relative box in percent for a waterfall. */
export function waterfallBox(w) {
  return { left: pct(w.x, MASTER_W), top: pct(w.y, MASTER_H), width: pct(w.w, MASTER_W), height: pct(w.h, MASTER_H) };
}
/**
 * Camera viewpoint per mission (resting state). x is a lateral offset in percent, s a scale factor (>= 1 so the artwork
 * never shows an empty edge). Each layer applies its own multipliers (kx, ks) in css/elysium_art.css for the depth illusion.
 * The values grow with the mission so every journey moves "deeper", and alternate sides for a gentle weave between trees.
 */
export const VIEWPOINTS = Object.freeze({
  1: Object.freeze({ x: 0, s: 1 }),
  2: Object.freeze({ x: -1.2, s: 1.05 }),
  3: Object.freeze({ x: 1.4, s: 1.1 }),
  4: Object.freeze({ x: -1.6, s: 1.15 }),
  5: Object.freeze({ x: 1.2, s: 1.2 }),
});
/** Per-layer camera multipliers. Larger means nearer to the glass. Base scale stays at least 1 and covers every drift. */
export const CAMERA_LAYERS = Object.freeze({
  base: Object.freeze({ kx: 0.35, ks: 0.5 }),
  mist: Object.freeze({ kx: 0.8, ks: 1 }),
  glow: Object.freeze({ kx: 1, ks: 1.2 }),
  foreground: Object.freeze({ kx: 2, ks: 1.8 }),
});
/** Journey length in ms. css/elysium_art.css and css/scenes.css use the same 6.2s (a unit test checks both). */
export const JOURNEY_MS = 6200;
/** Longest time the HUD stays tucked away while waiting for the server to confirm the advance. */
export const DEPART_TIMEOUT_MS = 8000;
export const viewpointFor = (mission) => VIEWPOINTS[Number.isInteger(mission) && mission >= 1 && mission <= 5 ? mission : 1];
/** Smallest allowed scale that hides the lateral drift for a layer: (scale - 1) / 2 must cover |x * kx| in percent. */
export function driftIsCovered(layer) {
  return Object.values(VIEWPOINTS).every((v) => {
    const scale = 1 + (v.s - 1) * layer.ks;
    return scale >= 1 && ((scale - 1) / 2) * 100 >= Math.abs(v.x * layer.kx) - 1e-9;
  });
}
// ---- Planet (A3) ---------------------------------------------------------------------------------------------------
// The planet in the master is a flattened disc with the ring crossing in front and clouds overlapping it. It cannot be
// rotated convincingly without an isolated sphere + ring + cloud-band asset (documented in PROJECT_RECORD). So A3 is a
// restrained ambient effect over the planet region only: a very slow luminosity and atmospheric breathe, not a spin.
export const PLANET_BOX = Object.freeze({ left: 78.15, top: 6.58, width: 15.95, height: 32.3 });

// ---- Drifting bioluminescent spores -------------------------------------------------------------------------------
export const SPORE_HUES = Object.freeze(['cyan', 'teal', 'violet']);
export const SPORE_COLORS = Object.freeze({ cyan: '#2de2d0', teal: '#14a89a', violet: '#a98bff' });
export const SPORE_COUNTS = Object.freeze({ low: { far: 9, near: 1 }, medium: { far: 18, near: 3 }, high: { far: 26, near: 4 } });
export const sporeCounts = (tier) => (Object.hasOwn(SPORE_COUNTS, tier) ? SPORE_COUNTS[tier] : SPORE_COUNTS.medium);
function rng(seed) {
  let a = (Number.isFinite(seed) ? Math.trunc(seed) : 1) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function spawn(r, near, anywhere = true) {
  const x = anywhere ? r() : 0.5 + (r() - 0.5) * 0.3;
  const y = anywhere ? 0.08 + r() * 0.86 : 0.55 + (r() - 0.5) * 0.25;
  return {
    x, y, near,
    vx: (r() - 0.5) * (near ? 0.012 : 0.02), // fraction of the width per second
    vy: (r() - 0.62) * (near ? 0.01 : 0.016), // mostly upward
    radius: near ? 5 + r() * 4 : 1.1 + r() * 2.2, // px at 1x
    hue: SPORE_HUES[Math.floor(r() * SPORE_HUES.length)],
    phase: r() * Math.PI * 2, // twinkle phase
    rate: 0.15 + r() * 0.45, // twinkle speed in rad/s
    sway: 0.002 + r() * 0.006,
    swayRate: 0.2 + r() * 0.5,
    peak: near ? 0.28 + r() * 0.18 : 0.35 + r() * 0.5,
    depth: near ? 1 : 0.2 + r() * 0.5, // how fast it streams past during a flight
  };
}
/** Deterministic spore list. Same seed and tier, same list. */
export function createSpores(seed, tier) {
  const r = rng(seed);
  const c = sporeCounts(tier);
  return [
    ...Array.from({ length: c.far }, () => spawn(r, false)),
    ...Array.from({ length: c.near }, () => spawn(r, true)),
  ];
}
const wrap = (v) => ((v % 1) + 1) % 1;
/**
 * Advance every spore by dt seconds (mutates). `t` is the running time in seconds. `flight` is 0 (still) to 1 (cruising):
 * spores then stream outward from the vanishing point, nearer ones faster, and respawn near it. Returns the list.
 */
export function stepSpores(spores, dt, t, flight = 0, random = Math.random) {
  const d = Math.min(Math.max(Number.isFinite(dt) ? dt : 0, 0), 0.1);
  for (let i = 0; i < spores.length; i += 1) {
    const p = spores[i];
    p.x += (p.vx + Math.sin(t * p.swayRate + p.phase) * p.sway) * d;
    p.y += (p.vy + Math.cos(t * p.swayRate * 0.7 + p.phase) * p.sway * 0.5) * d;
    if (flight > 0) {
      const k = flight * p.depth * 0.22 * d;
      p.x += (p.x - 0.5) * k * 2.2;
      p.y += (p.y - 0.55) * k * 2.2;
      if (p.x < -0.05 || p.x > 1.05 || p.y < -0.05 || p.y > 1.05) Object.assign(p, spawn(random, p.near, false), { phase: p.phase });
    } else {
      p.x = wrap(p.x);
      p.y = p.y < -0.04 ? 1.02 : p.y > 1.04 ? -0.02 : p.y;
    }
  }
  return spores;
}
/** Opacity 0..1 for one spore: a slow twinkle that never reaches full synchronisation, faded near the edges. */
export function sporeAlpha(p, t) {
  const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * p.rate + p.phase));
  const edge = Math.min(1, p.x * 8, (1 - p.x) * 8, p.y * 8, (1 - p.y) * 8);
  return Math.max(0, Math.min(1, p.peak * twinkle * Math.max(0, edge)));
}
