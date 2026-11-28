// Thin DOM controller that paints the ELYSIUM canvases once per size (task 9.3 corrective). The art modules only build empty
// canvases; this module sizes and paints the ones that are mounted. mount() keeps the old canvas node (and its bitmap) across
// re-renders, so repeated render calls end in a cheap size check and no repaint. No animation loop, nothing per frame.
import { buildPlan, paintBudget, PAINT_LAYERS, CANVAS_LAYER_IDS } from './elysium_flora.js';
import { paintAll } from './art/elysium_painter.js';
import { paintCockpit } from './art/cockpit_painter.js';
import { deviceTier } from './scene/capability.js';

/** Last measurements, for diagnostics and tests. */
export const paintStats = { worlds: 0, cockpits: 0, worldMs: 0, cockpitMs: 0, width: 0, height: 0, tier: '', error: null };
const painted = new WeakMap(); // world or cockpit canvas -> { w, h, tier }
const RESIZE_THRESHOLD = 0.08;
const clockNow = () => (globalThis.performance?.now ? globalThis.performance.now() : Date.now());

const kids = (node) => Array.from(node.childNodes ?? []);
function layerCanvases(world) {
  const out = {};
  for (const layer of kids(world)) {
    for (const child of kids(layer)) {
      if (child.tagName === 'CANVAS' && child.getAttribute('data-layer')) out[child.getAttribute('data-layer')] = child;
    }
  }
  return out;
}
const changed = (prev, w, h, tier) => !prev || prev.tier !== tier
  || Math.abs(w - prev.w) / prev.w > RESIZE_THRESHOLD || Math.abs(h - prev.h) / prev.h > RESIZE_THRESHOLD;

/**
 * Paint a mounted painted world if it has not been painted at this size. Returns true when it painted.
 * opts: { width, height } CSS size of the window (default: world's parent), dpr, tier, now, createCanvas.
 */
export function ensurePainted(world, opts = {}) {
  const parent = world.parentNode;
  const cssW = opts.width ?? parent?.clientWidth ?? 0;
  const cssH = opts.height ?? parent?.clientHeight ?? 0;
  if (!(cssW > 0 && cssH > 0)) return false;
  const tier = opts.tier ?? deviceTier();
  if (!changed(painted.get(world), cssW, cssH, tier)) return false;
  const budget = paintBudget(tier);
  const scale = Math.min(Math.max(opts.dpr ?? 1, 1), 1.5);
  const wide = cssW * 1.08;
  const cap = Math.min(1, budget.maxW / (wide * scale));
  const W = Math.max(64, Math.round(wide * scale * cap));
  const H = Math.max(64, Math.round(cssH * scale * cap));
  const doc = world.ownerDocument ?? globalThis.document;
  const createCanvas = opts.createCanvas ?? ((w, h) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; return c; });
  const canvases = layerCanvases(world);
  const targets = {};
  try {
    for (const layer of PAINT_LAYERS) {
      const cv = canvases[layer.id];
      if (!cv || !CANVAS_LAYER_IDS.includes(layer.id)) continue;
      cv.width = Math.round(W * layer.res);
      cv.height = Math.round(H * layer.res);
      targets[layer.id] = { ctx: cv.getContext('2d') };
    }
    const plan = buildPlan(tier, W, H);
    const result = paintAll(targets, plan, { now: opts.now ?? clockNow, createCanvas, leaves: budget.leaves });
    painted.set(world, { w: cssW, h: cssH, tier });
    Object.assign(paintStats, { worlds: paintStats.worlds + 1, worldMs: result.ms, width: W, height: H, tier, error: null });
    return true;
  } catch (error) {
    painted.set(world, { w: cssW, h: cssH, tier });
    paintStats.error = String(error?.message ?? error);
    return false;
  }
}

/** Paint the cockpit canvas to the size of its window. Returns true when it painted. */
export function ensureCockpitPainted(canvas, opts = {}) {
  const parent = canvas.parentNode;
  const cssW = opts.width ?? parent?.clientWidth ?? 0;
  const cssH = opts.height ?? parent?.clientHeight ?? 0;
  if (!(cssW > 0 && cssH > 0)) return false;
  const tier = opts.tier ?? deviceTier();
  if (!changed(painted.get(canvas), cssW, cssH, tier)) return false;
  const scale = Math.min(Math.max(opts.dpr ?? 1, 1), 1.5);
  const cap = Math.min(1, paintBudget(tier).maxW / (cssW * scale));
  const W = Math.max(64, Math.round(cssW * scale * cap));
  const H = Math.max(64, Math.round(cssH * scale * cap));
  try {
    canvas.width = W;
    canvas.height = H;
    const start = (opts.now ?? clockNow)();
    paintCockpit(canvas.getContext('2d'), W, H);
    painted.set(canvas, { w: cssW, h: cssH, tier });
    Object.assign(paintStats, { cockpits: paintStats.cockpits + 1, cockpitMs: (opts.now ?? clockNow)() - start });
    return true;
  } catch (error) {
    painted.set(canvas, { w: cssW, h: cssH, tier });
    paintStats.error = String(error?.message ?? error);
    return false;
  }
}

function paintMounted(doc, win) {
  const dpr = win.devicePixelRatio || 1;
  for (const world of Array.from(doc.getElementsByClassName('viewport-world'))) {
    if (world.getAttribute('data-paint') === 'canvas' && world.isConnected) ensurePainted(world, { dpr });
  }
  for (const cv of Array.from(doc.getElementsByClassName('bridge-cockpit'))) {
    if (cv.isConnected) ensureCockpitPainted(cv, { dpr });
  }
}

let scheduled = false;
let resizeTimer;
let resizeBound = false;

/** Ask for the mounted canvases to be painted on the next animation frame. Safe to call on every render. */
export function requestElysiumPaint(win = globalThis.window, doc = globalThis.document) {
  if (!win || !doc || typeof win.requestAnimationFrame !== 'function' || typeof doc.getElementsByClassName !== 'function') return;
  if (!resizeBound) {
    resizeBound = true;
    win.addEventListener?.('resize', () => {
      win.clearTimeout(resizeTimer);
      resizeTimer = win.setTimeout(() => requestElysiumPaint(win, doc), 200);
    }, { passive: true });
  }
  if (scheduled) return;
  scheduled = true;
  win.requestAnimationFrame(() => {
    scheduled = false;
    try { paintMounted(doc, win); } catch (error) { paintStats.error = String(error?.message ?? error); }
  });
}
