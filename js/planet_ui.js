// Canvas painter and loop for the rotating planet (js/planet_sphere.js). One shared requestAnimationFrame loop, about 20 fps,
// paused when the tab is hidden, a single still frame under prefers-reduced-motion. If an image fails to load, the canvas stays
// empty and the plate's own painted planet remains visible. No network calls other than the two same-origin images.
import { PLATE, PLANET, rotationAt, buildSphereMap, textureCoord, foregroundAlpha, sphereSize } from './planet_sphere.js';
import { deviceTier } from './scene/capability.js';
const FRAME_MS = 50;
const states = new WeakMap(); // canvas -> state
let rafId = null;
let bound = false;
let startTime = 0;
let lastDraw = 0;
export const planetStats = { frames: 0, loops: 0, canvases: 0 };
const reduced = (win) => Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
const connected = (doc) => Array.from(doc.getElementsByClassName('scene-planet-canvas')).filter((c) => c.isConnected);
function loadImage(win, src) {
  return new Promise((resolve) => {
    const img = new win.Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
function pixels(doc, img, w, h) {
  const c = doc.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);
  return { canvas: c, data: ctx.getImageData(0, 0, w, h) };
}
/** Find the sphere's disc in the source sprite from its alpha channel: { cx, cy, r } in sprite px. */
function findDisc(data) {
  const { width: w, height: h, data: d } = data;
  let minX = w, maxX = -1, minY = h, maxY = -1;
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    if (d[(y * w + x) * 4 + 3] > 200) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  if (maxX < 0) return { cx: w / 2, cy: h / 2, r: Math.min(w, h) / 2 };
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, r: Math.min(maxX - minX, maxY - minY) / 2 };
}
async function setup(canvas, win, doc) {
  const st = { ready: false, failed: false };
  states.set(canvas, st);
  const [plate, sphere] = await Promise.all([loadImage(win, canvas.getAttribute('data-plate')), loadImage(win, canvas.getAttribute('data-sphere'))]);
  if (!plate || !sphere) { st.failed = true; globalThis.console?.warn?.("planet images failed", Boolean(plate), Boolean(sphere)); return; }
  try {
    const n = sphereSize(deviceTier());
    const map = buildSphereMap(n);
    const src = pixels(doc, sphere, sphere.naturalWidth, sphere.naturalHeight);
    const disc = findDisc(src.data);
    // Low-frequency luminance of the source, used to flatten its baked lighting so only the fixed light shades the sphere.
    const G = 24;
    const low = pixels(doc, sphere, G, G).data.data;
    let mean = 0, count = 0;
    for (let i = 0; i < G * G; i += 1) if (low[i * 4 + 3] > 128) { mean += 0.3 * low[i * 4] + 0.59 * low[i * 4 + 1] + 0.11 * low[i * 4 + 2]; count += 1; }
    mean = count ? mean / count : 128;
    // Foreground (ring crossing and clouds) copied from the plate at the same size as the sphere canvas.
    const R = PLANET.r + PLANET.pad;
    const x0 = PLANET.cx - R;
    const y0 = PLANET.cy - R;
    const p = pixels(doc, plate, plate.naturalWidth, plate.naturalHeight);
    const sx = plate.naturalWidth / PLATE.w;
    const sy = plate.naturalHeight / PLATE.h;
    const fg = doc.createElement('canvas');
    fg.width = n; fg.height = n;
    const fctx = fg.getContext('2d');
    const fimg = fctx.createImageData(n, n);
    for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) {
      const k = j * n + i;
      if (map.alpha[k] <= 0) continue;
      const px = x0 + ((i + 0.5) / n) * 2 * R;
      const py = y0 + ((j + 0.5) / n) * 2 * R;
      const ix = Math.min(plate.naturalWidth - 1, Math.max(0, Math.floor(px * sx)));
      const iy = Math.min(plate.naturalHeight - 1, Math.max(0, Math.floor(py * sy)));
      const o = (iy * plate.naturalWidth + ix) * 4;
      const lum = 0.3 * p.data.data[o] + 0.59 * p.data.data[o + 1] + 0.11 * p.data.data[o + 2];
      const a = foregroundAlpha(px, py, lum);
      fimg.data[k * 4] = p.data.data[o]; fimg.data[k * 4 + 1] = p.data.data[o + 1]; fimg.data[k * 4 + 2] = p.data.data[o + 2];
      fimg.data[k * 4 + 3] = Math.round(255 * a);
    }
    fctx.putImageData(fimg, 0, 0);
    canvas.width = n; canvas.height = n;
    Object.assign(st, { ctx: canvas.getContext('2d'), n, map, src: src.data, disc, low, mean, fg, out: canvas.getContext('2d').createImageData(n, n), G, ready: true });
  } catch (error) { st.failed = true; globalThis.console?.warn?.("planet setup failed", error?.message); }
}
// Bilinear sample of the G x G low-frequency luminance grid (continuous, so the flattening gain has no visible blocks).
function lowAt(st, tx, ty) {
  const G = st.G;
  const fx = Math.min(G - 1.001, Math.max(0, tx * G - 0.5));
  const fy = Math.min(G - 1.001, Math.max(0, ty * G - 0.5));
  const x0 = Math.floor(fx), y0 = Math.floor(fy);
  const dx = fx - x0, dy = fy - y0;
  const lum = (gx, gy) => { const o = (gy * G + gx) * 4; const al = st.low[o + 3]; return al > 20 ? 0.3 * st.low[o] + 0.59 * st.low[o + 1] + 0.11 * st.low[o + 2] : st.mean; };
  return lum(x0, y0) * (1 - dx) * (1 - dy) + lum(x0 + 1, y0) * dx * (1 - dy) + lum(x0, y0 + 1) * (1 - dx) * dy + lum(x0 + 1, y0 + 1) * dx * dy;
}
function paint(st, seconds) {
  const { map, n, src, disc, out } = st;
  const rot = rotationAt(seconds);
  const sw = src.width;
  const sh = src.height;
  const s = src.data;
  const o = out.data;
  const reach = disc.r * 0.93;
  for (let k = 0; k < n * n; k += 1) {
    const a = map.alpha[k];
    if (a <= 0) { o[k * 4 + 3] = 0; continue; }
    const t = textureCoord(map.lonOff[k], rot, map.sinLat[k], map.cosLat[k]);
    const fx = disc.cx + t.x * reach;
    const fy = disc.cy + t.y * reach;
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const dx = fx - x0, dy = fy - y0;
    const i00 = (Math.min(sh - 1, Math.max(0, y0)) * sw + Math.min(sw - 1, Math.max(0, x0))) * 4;
    const i10 = (Math.min(sh - 1, Math.max(0, y0)) * sw + Math.min(sw - 1, Math.max(0, x0 + 1))) * 4;
    const i01 = (Math.min(sh - 1, Math.max(0, y0 + 1)) * sw + Math.min(sw - 1, Math.max(0, x0))) * 4;
    const i11 = (Math.min(sh - 1, Math.max(0, y0 + 1)) * sw + Math.min(sw - 1, Math.max(0, x0 + 1))) * 4;
    const w00 = (1 - dx) * (1 - dy), w10 = dx * (1 - dy), w01 = (1 - dx) * dy, w11 = dx * dy;
    const r = s[i00] * w00 + s[i10] * w10 + s[i01] * w01 + s[i11] * w11;
    const g = s[i00 + 1] * w00 + s[i10 + 1] * w10 + s[i01 + 1] * w01 + s[i11 + 1] * w11;
    const b = s[i00 + 2] * w00 + s[i10 + 2] * w10 + s[i01 + 2] * w01 + s[i11 + 2] * w11;
    const lum = 0.3 * r + 0.59 * g + 0.11 * b;
    const base = lowAt(st, (fx - (disc.cx - disc.r)) / (2 * disc.r), (fy - (disc.cy - disc.r)) / (2 * disc.r));
    const gain = Math.min(1.7, Math.max(0.85, st.mean / Math.max(40, base)));
    const shade = map.shade[k] * gain;
    const rim = map.rim[k] * 255;
    o[k * 4] = Math.min(255, r * shade + rim * 0.55);
    o[k * 4 + 1] = Math.min(255, g * shade + rim * 0.5);
    o[k * 4 + 2] = Math.min(255, b * shade + rim * 0.95);
    o[k * 4 + 3] = Math.round(255 * a);
    void lum;
  }
  st.ctx.putImageData(out, 0, 0);
  st.ctx.drawImage(st.fg, 0, 0);
}
// Start loading a canvas once it is attached to the document. A reduced-motion visitor gets one still frame and no loop.
function ensure(win, doc, canvas) {
  if (states.has(canvas)) return;
  setup(canvas, win, doc).then(() => {
    const st = states.get(canvas);
    if (st?.ready && reduced(win)) paint(st, 0);
  });
}
function frame(win, doc, now) {
  rafId = null;
  const canvases = connected(doc);
  planetStats.canvases = canvases.length;
  for (const canvas of canvases) ensure(win, doc, canvas);
  if (!canvases.length || doc.hidden || reduced(win)) return;
  if (!startTime) startTime = now;
  if (now - lastDraw >= FRAME_MS) {
    lastDraw = now;
    planetStats.frames += 1;
    for (const canvas of canvases) {
      const st = states.get(canvas);
      if (st?.ready) paint(st, (now - startTime) / 1000);
    }
  }
  rafId = win.requestAnimationFrame((t) => frame(win, doc, t));
}
/** Start (or keep) the shared planet loop and initialise any new planet canvas. Safe to call on every render. */
export function requestPlanet(win = globalThis.window, doc = globalThis.document) {
  if (!win || !doc || typeof win.requestAnimationFrame !== 'function' || typeof doc.getElementsByClassName !== 'function') return;
  for (const canvas of connected(doc)) ensure(win, doc, canvas);
  if (!bound) {
    bound = true;
    doc.addEventListener?.('visibilitychange', () => {
      if (doc.hidden) { if (rafId !== null) win.cancelAnimationFrame?.(rafId); rafId = null; } else requestPlanet(win, doc);
    });
  }
  if (rafId !== null || doc.hidden || reduced(win)) return;
  planetStats.loops += 1;
  rafId = win.requestAnimationFrame((now) => frame(win, doc, now));
}
