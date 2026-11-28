// SD-11 Phase 4: pure maths for the scene ambient system (no DOM). Image-space regions (0-1 of the destination frame) are mapped to
// screen space with the SAME object-fit: cover / object-position rule the environment <img> uses (css/shell.css .shell-media), so an
// effect stays on its waterfall, vein or pool at every aspect ratio and after a resize.

/** Must equal --shell-focus in css/shell.css (a unit test compares the two). */
export const FOCUS = Object.freeze({ x: 0.5, y: 0.56 });

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** object-fit: cover placement of an iw x ih image in a bw x bh box, object-position = focus (fractions). */
export function coverTransform(iw, ih, bw, bh, focus = FOCUS) {
  if (!(iw > 0 && ih > 0 && bw > 0 && bh > 0)) return null;
  const scale = Math.max(bw / iw, bh / ih);
  const w = iw * scale;
  const h = ih * scale;
  return { scale, w, h, x: (bw - w) * focus.x, y: (bh - h) * focus.y };
}

/** Image-space region {x, y, w, h} (0-1) to a screen rectangle in the same units as the box. Null when the geometry is invalid. */
export function regionToScreen(region, iw, ih, bw, bh, focus = FOCUS) {
  const t = coverTransform(iw, ih, bw, bh, focus);
  if (!t || !region) return null;
  return { x: t.x + region.x * t.w, y: t.y + region.y * t.h, w: region.w * t.w, h: region.h * t.h };
}

/** Inverse of regionToScreen (round-trips to the original region). */
export function screenToRegion(rect, iw, ih, bw, bh, focus = FOCUS) {
  const t = coverTransform(iw, ih, bw, bh, focus);
  if (!t || !rect) return null;
  return { x: (rect.x - t.x) / t.w, y: (rect.y - t.y) / t.h, w: rect.w / t.w, h: rect.h / t.h };
}

/** True when any part of a screen rectangle is inside the box (effects fully cropped away are skipped). */
export function intersectsBox(rect, bw, bh) {
  return Boolean(rect) && rect.x < bw && rect.y < bh && rect.x + rect.w > 0 && rect.y + rect.h > 0 && rect.w > 0 && rect.h > 0;
}

/** Small deterministic PRNG (mulberry32). The same seed gives the same sequence on both players' devices. */
export function seededRandom(seed) {
  let a = (Number.isFinite(seed) ? Math.trunc(seed) : 1) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit hash of a string (preset ids, so every scene has its own seed). */
export function hashSeed(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}

export const TIERS = Object.freeze(['low', 'medium', 'high']);

/**
 * Per-tier budget. `extras` = whether effects marked level 'extra' run; `count` multiplies particle and sprite counts;
 * `res` scales the canvas resolution (on top of the DPR cap of 1.5 and MAX_CANVAS_W); `fps` is the draw rate.
 */
export const BUDGETS = Object.freeze({
  low: Object.freeze({ extras: false, count: 0.4, res: 0.5, fps: 20 }),
  medium: Object.freeze({ extras: true, count: 0.75, res: 0.75, fps: 30 }),
  high: Object.freeze({ extras: true, count: 1, res: 1, fps: 30 }),
});
export const MAX_CANVAS_W = 960;
export const DPR_CAP = 1.5;
export const ambientBudget = (tier) => (Object.hasOwn(BUDGETS, tier) ? BUDGETS[tier] : BUDGETS.medium);

/** Number of items for an effect at a tier: at least 1, never above the authored count. */
export function scaledCount(base, tier) {
  const n = Math.round(Math.max(0, Number(base) || 0) * ambientBudget(tier).count);
  return base > 0 ? clamp(n, 1, Math.ceil(base)) : 0;
}

/** Canvas pixel size for a CSS box: DPR capped at 1.5, tier resolution factor, width capped at MAX_CANVAS_W. */
export function canvasSize(cssW, cssH, dpr, tier) {
  if (!(cssW > 0 && cssH > 0)) return null;
  const scale = clamp(Number(dpr) || 1, 1, DPR_CAP) * ambientBudget(tier).res;
  const cap = Math.min(1, MAX_CANVAS_W / (cssW * scale));
  return { w: Math.max(32, Math.round(cssW * scale * cap)), h: Math.max(32, Math.round(cssH * scale * cap)) };
}

/** Cockpit ambience amplitude after arrival: starts lively and settles to a stable low level (never below `floor`). */
export function settleFactor(secondsSinceArrival, floor = 0.35, tau = 6) {
  const s = Math.max(0, Number(secondsSinceArrival) || 0);
  return floor + (1 - floor) * Math.exp(-s / tau);
}

/** 0..1 breathing value with a per-item rate and phase, so items never pulse in step. */
export const breathe = (t, rate, phase) => 0.5 + 0.5 * Math.sin(t * rate + phase);

/** Deterministic flyer schedule: crossing start times (s) and durations for one effect over `horizonSec`. */
export function flyerSchedule(seed, horizonSec, minGap = 22, maxGap = 48) {
  const r = seededRandom(seed);
  const out = [];
  let t = 6 + r() * 14;
  while (t < horizonSec) {
    const dur = 14 + r() * 8;
    out.push({ start: t, dur, y: r(), dir: r() < 0.5 ? 1 : -1, size: 0.8 + r() * 0.5 });
    t += dur + minGap + r() * (maxGap - minGap);
  }
  return out;
}
