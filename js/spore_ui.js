// Thin DOM controller for the drifting spore canvas (PROP-02). One shared animation loop for every mounted spore canvas.
// It stops when no canvas is connected, when the page is hidden, and under prefers-reduced-motion. Draws at about 30 fps
// from three small pre-rendered glow sprites, so each frame is a clear plus a few dozen drawImage calls.
import { createSpores, stepSpores, sporeAlpha, SPORE_COLORS, SPORE_HUES } from './elysium_fx.js';
import { deviceTier } from './scene/capability.js';
const FRAME_MS = 33;
const MAX_W = 960;
const players = new WeakMap(); // canvas -> { spores, ctx, w, h, flight }
const clock = () => (globalThis.performance?.now ? globalThis.performance.now() : Date.now());
let sprites = null;
let rafId = null;
let last = 0;
let lastDraw = 0;
let t = 0;
let bound = false;
export const sporeStats = { frames: 0, loops: 0, canvases: 0 };
function makeSprites(doc) {
  const out = {};
  for (const hue of SPORE_HUES) {
    const c = doc.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    if (!g) return null;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.18, SPORE_COLORS[hue]);
    grad.addColorStop(0.5, `${SPORE_COLORS[hue]}55`);
    grad.addColorStop(1, `${SPORE_COLORS[hue]}00`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    out[hue] = c;
  }
  return out;
}
const reduced = (win) => Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
function connectedCanvases(doc) {
  return Array.from(doc.getElementsByClassName('elys-spore-canvas')).filter((c) => c.isConnected);
}
function size(canvas) {
  const w = canvas.parentNode?.clientWidth || canvas.clientWidth || 0;
  const h = canvas.parentNode?.clientHeight || canvas.clientHeight || 0;
  if (!(w > 0 && h > 0)) return false;
  const scale = Math.min(1, MAX_W / w);
  const bw = Math.max(64, Math.round(w * scale));
  const bh = Math.max(64, Math.round(h * scale));
  const p = players.get(canvas);
  if (p && p.w === bw && p.h === bh) return true;
  canvas.width = bw; canvas.height = bh;
  if (p) { p.w = bw; p.h = bh; }
  return true;
}
// Exterior scenes (data-rich) get the densest field the device can afford; low-tier devices keep their small count.
function sporeTier(canvas) {
  const tier = deviceTier();
  return canvas.getAttribute?.('data-rich') === 'true' && tier !== 'low' ? 'high' : tier;
}
function playerFor(canvas, doc) {
  let p = players.get(canvas);
  if (!p) {
    const ctx = canvas.getContext?.('2d');
    if (!ctx) return null;
    p = { ctx, spores: createSpores(20240611 + players.size, sporeTier(canvas)), w: 0, h: 0, flight: 0 };
    players.set(canvas, p);
  }
  if (!sprites) sprites = makeSprites(doc);
  return sprites ? p : null;
}
function frame(win, doc, now) {
  rafId = null;
  const canvases = connectedCanvases(doc);
  sporeStats.canvases = canvases.length;
  if (!canvases.length || doc.hidden || reduced(win)) return; // loop ends; the next request restarts it
  const dt = last ? (now - last) / 1000 : 0;
  last = now;
  t += dt;
  if (now - lastDraw >= FRAME_MS) {
    lastDraw = now;
    sporeStats.frames += 1;
    for (const canvas of canvases) {
      if (!size(canvas)) continue;
      const p = playerFor(canvas, doc);
      if (!p) continue;
      const stage = canvas.closest?.('.mission-stage');
      const target = stage?.getAttribute('data-journey') === 'flying' ? 1 : 0;
      p.flight += (target - p.flight) * Math.min(1, dt * 1.6);
      stepSpores(p.spores, Math.max(dt, FRAME_MS / 1000), t, p.flight < 0.02 ? 0 : p.flight);
      const { ctx } = p;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const unit = canvas.width / 1000;
      for (const s of p.spores) {
        const a = sporeAlpha(s, t);
        if (a < 0.01) continue;
        const d = s.radius * 4 * Math.max(0.6, unit) * (s.near ? 1 : 1) * (1 + p.flight * s.depth * 0.6);
        ctx.globalAlpha = a;
        ctx.drawImage(sprites[s.hue], s.x * canvas.width - d / 2, s.y * canvas.height - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    }
  }
  rafId = win.requestAnimationFrame((n) => frame(win, doc, n));
}
function clearAll(doc) {
  for (const canvas of connectedCanvases(doc)) {
    const p = players.get(canvas);
    if (p) p.ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}
/** Start (or keep) the one shared spore loop. Safe to call on every render. */
export function requestSpores(win = globalThis.window, doc = globalThis.document) {
  if (!win || !doc || typeof win.requestAnimationFrame !== 'function' || typeof doc.getElementsByClassName !== 'function') return;
  if (!bound) {
    bound = true;
    doc.addEventListener?.('visibilitychange', () => {
      if (doc.hidden) { if (rafId !== null) win.cancelAnimationFrame?.(rafId); rafId = null; } else requestSpores(win, doc);
    });
    win.matchMedia?.('(prefers-reduced-motion: reduce)')?.addEventListener?.('change', () => {
      if (reduced(win)) { if (rafId !== null) win.cancelAnimationFrame?.(rafId); rafId = null; clearAll(doc); } else requestSpores(win, doc);
    });
  }
  if (rafId !== null || doc.hidden || reduced(win)) return;
  last = 0;
  sporeStats.loops += 1;
  rafId = win.requestAnimationFrame((now) => frame(win, doc, now || clock()));
}
