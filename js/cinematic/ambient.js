// SD-11 Phase 4: scene ambient animation. Data driven (ambient_presets.js) and aligned with the environment image through
// ambient_math.js. ONE requestAnimationFrame loop draws two small canvases: the scene effects (shell layer 2, under the glass and
// cockpit) and the cockpit light pulses (shell layer 6, over the dashboard). Everything is decorative, aria-hidden, pointer-events
// none, and never touches the HUD or mission text. No inline styles or markup strings.
//
// Loop rules: stops while the tab is hidden, under prefers-reduced-motion (no effects at all) and while the shell is inactive.
// During travel video the SCENE effects are suspended (canvas cleared, layer faded out by CSS); the cockpit lights keep running.
import { presetFor } from './ambient_presets.js';
import {
  regionToScreen, intersectsBox, seededRandom, hashSeed, ambientBudget, scaledCount, canvasSize, settleFactor, breathe, flyerSchedule,
} from './ambient_math.js';
import { dashboardLights } from './cockpit.js';
import { deviceTier } from '../scene/capability.js';

const RESIZE_MS = 200;
const COCKPIT_EVERY = 2; // cockpit lights are redrawn every 2nd scene frame (about 15 fps)
const TAU = Math.PI * 2;
const GLOW = { white: '255,255,255', mist: '214,232,246', cloud: '255,244,230', cyan: '45,226,208', teal: '20,168,154', violet: '169,139,255', blue: '90,170,255', gold: '255,214,120', amber: '255,176,90' };
const KIND_HUES = { spore: ['cyan', 'teal', 'violet'], moisture: ['white', 'mist'], mote: ['gold', 'gold', 'white'] };

/** Deterministic plan for one preset at one tier: every effect with its seeded items. Same id and tier give the same plan. */
export function planEffects(preset, tier) {
  if (!preset) return [];
  const budget = ambientBudget(tier);
  const out = [];
  preset.effects.forEach((e, index) => {
    if (e.level === 'extra' && !budget.extras) return;
    const r = seededRandom(hashSeed(`${preset.id}:${index}:${e.type}`));
    const item = { index, type: e.type, region: e.region, alpha: e.alpha ?? 0.1, opts: e, items: [] };
    const n = scaledCount(e.count ?? 0, tier);
    if (e.type === 'waterfall') {
      item.speed = 0.5 + r() * 0.15; item.items = [{ phase: r() }];
    } else if (e.type === 'spray') {
      for (let i = 0; i < n; i += 1) item.items.push({ u: 0.1 + r() * 0.8, v: 0.55 + r() * 0.4, period: 3.5 + r() * 3, phase: r(), size: 0.5 + r() * 0.5, drift: (r() - 0.5) * 0.3 });
    } else if (e.type === 'mist' || e.type === 'cloud') {
      for (let i = 0; i < n; i += 1) item.items.push({ v: 0.25 + r() * 0.5, w: 0.5 + r() * 0.4, h: 0.55 + r() * 0.4, phase: r() * TAU, speed: TAU / (e.type === 'cloud' ? 110 + r() * 80 : 70 + r() * 70), rate: 0.12 + r() * 0.12 });
    } else if (e.type === 'particles') {
      const hues = KIND_HUES[e.kind] ?? KIND_HUES.spore;
      for (let i = 0; i < n; i += 1) {
        const depth = r();
        item.items.push({ u: r(), v: r(), depth, rise: (0.012 + r() * 0.02) * (0.5 + depth), sway: 0.01 + r() * 0.03, rate: 0.3 + r() * 0.6, phase: r() * TAU, hue: hues[Math.floor(r() * hues.length)] });
      }
    } else if (e.type === 'pulse') {
      for (let i = 0; i < n; i += 1) item.items.push({ u: 0.15 + r() * 0.7, v: 0.15 + r() * 0.7, size: 0.2 + r() * 0.16, rate: TAU / (3.5 + r() * 4.5), phase: r() * TAU });
    } else if (e.type === 'rays') {
      for (let i = 0; i < n; i += 1) item.items.push({ u: (i + 0.3 + r() * 0.4) / n, w: 0.14 + r() * 0.12, rate: 0.12 + r() * 0.15, phase: r() * TAU });
    } else if (e.type === 'shimmer') {
      let guard = 0;
      while (item.items.length < n && guard < n * 20) {
        guard += 1;
        const u = r(); const v = r();
        if (((u - 0.5) / 0.5) ** 2 + ((v - 0.5) / 0.5) ** 2 > 0.9) continue; // stay inside the inscribed ellipse
        item.items.push({ u, v, len: 0.04 + r() * 0.06, rate: 0.9 + r() * 1.6, phase: r() * TAU, wander: 0.01 + r() * 0.02 });
      }
    } else if (e.type === 'flyer') {
      item.schedule = flyerSchedule(hashSeed(`${preset.id}:${index}:fly`), 3600);
    }
    out.push(item);
  });
  return out;
}

/** Fraction of a one-shot item that is visible at progress p (0..1): smooth fade in and out. */
const edge = (p) => Math.sin(Math.PI * Math.min(1, Math.max(0, p)));

/**
 * options: doc, win, canvas (scene effects), fxCanvas (cockpit lights), host (the shell root: size and data-ambient), tier,
 * reducedMotion(), raf(fn), caf(id), createCanvas().
 */
export function createAmbient(options = {}) {
  const doc = options.doc ?? globalThis.document;
  const win = options.win ?? globalThis.window;
  const canvas = options.canvas;
  const fxCanvas = options.fxCanvas;
  const host = options.host;
  const tier = options.tier ?? deviceTier({ windowRef: win, navigatorRef: win?.navigator });
  const reducedMotion = options.reducedMotion ?? (() => Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches));
  const raf = options.raf ?? ((fn) => win.requestAnimationFrame(fn));
  const caf = options.caf ?? ((id) => win.cancelAnimationFrame?.(id));
  const nowMs = options.now ?? (() => (globalThis.performance?.now ? globalThis.performance.now() : Date.now()));
  const makeCanvas = options.createCanvas ?? (() => doc.createElement('canvas'));
  const budget = ambientBudget(tier);

  let presetId = null;
  let plan = [];
  let imageSize = null;
  let active = false;
  let suspended = false;
  let destroyed = false;
  let rafId = null;
  let resizeTimer = null;
  let sceneT = 0;
  let cockpitT = 0;
  let arrivedAt = 0; // cockpit clock value when the scene last became visible (settle starts here)
  let lastNow = 0;
  let lastDraw = 0;
  let frameCount = 0;
  let size = null; // { w, h } canvas pixels
  let rects = [];
  let lights = [];
  const sprites = new Map();
  const stats = { loops: 0, frames: 0, lastMs: 0, totalMs: 0, maxMs: 0 };

  function sprite(name) {
    if (sprites.has(name)) return sprites.get(name);
    const c = makeCanvas();
    c.width = 64; c.height = 64;
    const g = c.getContext?.('2d');
    if (g) {
      const rgb = GLOW[name] ?? GLOW.white;
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, `rgba(${rgb},1)`);
      grad.addColorStop(0.35, `rgba(${rgb},0.45)`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
    }
    sprites.set(name, c);
    return c;
  }

  // Feathered mask (soft on all four sides) and scratch layers for effects that must stay inside their region.
  function featherMask(w, h) {
    const m = makeCanvas();
    m.width = w; m.height = h;
    const g = m.getContext?.('2d');
    if (!g) return m;
    const hx = g.createLinearGradient(0, 0, w, 0);
    hx.addColorStop(0, 'rgba(0,0,0,0)'); hx.addColorStop(0.3, 'rgba(0,0,0,1)'); hx.addColorStop(0.7, 'rgba(0,0,0,1)'); hx.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = hx; g.fillRect(0, 0, w, h);
    const vy = g.createLinearGradient(0, 0, 0, h);
    vy.addColorStop(0, 'rgba(0,0,0,0)'); vy.addColorStop(0.18, 'rgba(0,0,0,1)'); vy.addColorStop(0.8, 'rgba(0,0,0,1)'); vy.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = vy; g.fillRect(0, 0, w, h);
    return m;
  }
  let streakTexture = null;
  function streaks() {
    if (streakTexture) return streakTexture;
    const c = makeCanvas();
    c.width = 48; c.height = 256;
    const g = c.getContext?.('2d');
    if (g) {
      const r = seededRandom(1104);
      for (let i = 0; i < 16; i += 1) {
        const x = r() * 48; const wd = 1 + r() * 2.4;
        let y = r() * 60;
        while (y < 256) {
          const len = 18 + r() * 70;
          const a = 0.18 + r() * 0.5;
          // light and dark streaks, so the flow reads on the white water as well as on the cliff behind it
          const rgb = r() < 0.5 ? '235,248,255' : '70,105,135';
          const grad = g.createLinearGradient(0, y, 0, y + len);
          grad.addColorStop(0, `rgba(${rgb},0)`); grad.addColorStop(0.5, `rgba(${rgb},${a.toFixed(2)})`); grad.addColorStop(1, `rgba(${rgb},0)`);
          g.fillStyle = grad; g.fillRect(x, y, wd, len);
          y += len + 8 + r() * 50;
        }
      }
    }
    streakTexture = c;
    return c;
  }

  function layout() {
    rects = [];
    if (!canvas || !host) return false;
    size = canvasSize(host.clientWidth, host.clientHeight, win?.devicePixelRatio, tier);
    if (!size) return false;
    if (canvas.width !== size.w || canvas.height !== size.h) { canvas.width = size.w; canvas.height = size.h; }
    if (fxCanvas && (fxCanvas.width !== size.w || fxCanvas.height !== size.h)) { fxCanvas.width = size.w; fxCanvas.height = size.h; }
    lights = dashboardLights(size.w, size.h);
    if (imageSize) {
      rects = plan.map((e) => {
        const rect = regionToScreen(e.region, imageSize.width, imageSize.height, size.w, size.h);
        const ok = intersectsBox(rect, size.w, size.h);
        const rw = ok ? Math.max(1, Math.round(rect.w)) : 0;
        const rh = ok ? Math.max(1, Math.round(rect.h)) : 0;
        const needsLayer = ok && (e.type === 'waterfall' || e.type === 'rays');
        return { rect: ok ? rect : null, layer: needsLayer ? { scratch: makeCanvas(), mask: featherMask(rw, rh), w: rw, h: rh } : null };
      });
      for (const r of rects) if (r.layer) { r.layer.scratch.width = r.layer.w; r.layer.scratch.height = r.layer.h; }
    }
    return true;
  }

  // ---- painters (all take the scene ctx, the item rect in canvas px, the scene clock t in seconds) ----------------------------
  const px = () => size.w / 1000; // 1 unit = 1/1000 of the canvas width, to keep sizes proportional
  function drawWaterfall(ctx, e, r, t) {
    const L = r.layer;
    if (!L) return;
    const sg = L.scratch.getContext('2d');
    sg.globalCompositeOperation = 'source-over';
    sg.clearRect(0, 0, L.w, L.h);
    const off = (((t * e.speed + e.items[0].phase) % 1) + 1) % 1;
    const tex = streaks();
    sg.drawImage(tex, 0, off * L.h - L.h, L.w, L.h);
    sg.drawImage(tex, 0, off * L.h, L.w, L.h);
    // second, slower pass at a different phase breaks up the repeat
    sg.globalAlpha = 0.55;
    const off2 = (((t * e.speed * 0.63 + 0.37 + e.items[0].phase) % 1) + 1) % 1;
    sg.drawImage(tex, 0, off2 * L.h - L.h, L.w, L.h);
    sg.drawImage(tex, 0, off2 * L.h, L.w, L.h);
    sg.globalAlpha = 1;
    sg.globalCompositeOperation = 'destination-in';
    sg.drawImage(L.mask, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = Math.min(1, e.alpha * 2.6); // 11.6: was 1.6; the flow was barely visible
    ctx.drawImage(L.scratch, r.rect.x, r.rect.y, L.w, L.h);
  }
  function drawSpray(ctx, e, r, t) {
    const R = r.rect;
    ctx.globalCompositeOperation = 'screen';
    const s = sprite('white');
    for (const p of e.items) {
      const k = ((t / p.period + p.phase) % 1 + 1) % 1;
      const a = edge(k) * e.alpha;
      if (a < 0.004) continue;
      const d = Math.max(6, R.h * (0.35 + 0.5 * k) * p.size);
      ctx.globalAlpha = a;
      ctx.drawImage(s, R.x + (p.u + p.drift * k) * R.w - d / 2, R.y + (p.v - 0.45 * k) * R.h - d / 2, d, d);
    }
  }
  function drawDrift(ctx, e, r, t, name) {
    const R = r.rect;
    ctx.globalCompositeOperation = 'screen';
    const s = sprite(name);
    for (const p of e.items) {
      const w = R.w * p.w;
      const h = Math.max(8, R.h * p.h);
      const cx = R.x + R.w / 2 + Math.sin(t * p.speed + p.phase) * Math.max(0, R.w * (0.5 - p.w / 2));
      const cy = R.y + R.h * p.v;
      ctx.globalAlpha = e.alpha * (0.45 + 0.55 * breathe(t, p.rate, p.phase));
      ctx.drawImage(s, cx - w / 2, cy - h / 2, w, h);
    }
  }
  function drawParticles(ctx, e, r, t) {
    const R = r.rect;
    ctx.globalCompositeOperation = 'lighter';
    const base = px() * (e.opts.kind === 'moisture' ? 5 : 7);
    for (const p of e.items) {
      const v = ((p.v - t * p.rise) % 1 + 1) % 1;
      const u = p.u + Math.sin(t * p.rate + p.phase) * p.sway;
      const a = Math.sin(Math.PI * v) * (0.3 + 0.7 * breathe(t, p.rate * 1.7, p.phase)) * (0.35 + 0.4 * p.depth);
      if (a < 0.01) continue;
      const d = Math.max(3, base * (0.5 + p.depth));
      ctx.globalAlpha = a;
      ctx.drawImage(sprite(p.hue), R.x + u * R.w - d / 2, R.y + v * R.h - d / 2, d, d);
    }
  }
  function drawPulse(ctx, e, r, t) {
    const R = r.rect;
    ctx.globalCompositeOperation = 'lighter';
    const s = sprite(e.opts.colour ?? 'cyan');
    for (const p of e.items) {
      const rx = Math.max(6, R.w * p.size);
      const ry = Math.max(6, R.h * p.size);
      ctx.globalAlpha = e.alpha * (0.3 + 0.7 * breathe(t, p.rate, p.phase));
      ctx.drawImage(s, R.x + p.u * R.w - rx, R.y + p.v * R.h - ry, rx * 2, ry * 2);
    }
  }
  function drawRays(ctx, e, r, t) {
    const L = r.layer;
    if (!L) return;
    const sg = L.scratch.getContext('2d');
    sg.globalCompositeOperation = 'source-over';
    sg.clearRect(0, 0, L.w, L.h);
    const slant = Math.tan(e.opts.angle ?? 0);
    for (const p of e.items) {
      const a = 0.35 + 0.65 * breathe(t, p.rate, p.phase);
      const w = L.w * p.w;
      const x = L.w * p.u + Math.sin(t * p.rate * 0.5 + p.phase) * L.w * 0.04;
      sg.save();
      sg.transform(1, 0, slant, 1, -slant * L.h / 2, 0);
      const grad = sg.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      grad.addColorStop(0, 'rgba(255,246,220,0)'); grad.addColorStop(0.5, `rgba(255,246,220,${a.toFixed(3)})`); grad.addColorStop(1, 'rgba(255,246,220,0)');
      sg.fillStyle = grad;
      sg.fillRect(x - w / 2, 0, w, L.h);
      sg.restore();
    }
    sg.globalCompositeOperation = 'destination-in';
    sg.drawImage(L.mask, 0, 0);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = Math.min(1, e.alpha * 5); // the shafts are already faint in the layer; this is the overall strength
    ctx.drawImage(L.scratch, r.rect.x, r.rect.y, L.w, L.h);
  }
  function drawShimmer(ctx, e, r, t) {
    const R = r.rect;
    ctx.globalCompositeOperation = 'screen';
    const s = sprite(e.opts.colour ?? 'white'); // 11.5: golden wavelets for Glorious Detour
    for (const p of e.items) {
      const k = Math.sin(t * p.rate + p.phase);
      if (k <= 0) continue;
      const a = Math.min(0.6, e.alpha * 1.7 * k * k); // 11.6: water shimmer was barely visible in the thin strip above the console
      const w = Math.max(6, R.w * p.len);
      const h = Math.max(3, w * 0.26);
      const x = R.x + (p.u + Math.sin(t * 0.2 + p.phase) * p.wander) * R.w;
      const y = R.y + p.v * R.h;
      ctx.globalAlpha = a;
      ctx.drawImage(s, x - w / 2, y - h / 2, w, h);
    }
  }
  function drawFlyer(ctx, e, r, t) {
    const R = r.rect;
    for (const f of e.schedule) {
      if (t < f.start) break;
      const p = (t - f.start) / f.dur;
      if (p > 1) continue;
      const x = R.x + (f.dir > 0 ? p : 1 - p) * R.w;
      const y = R.y + R.h * (0.15 + 0.7 * f.y) + Math.sin(t * 0.9 + f.start) * R.h * 0.05;
      const sz = Math.max(3, size.w * 0.0065 * f.size);
      const flap = Math.sin(t * 7 + f.start);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.5 * edge(p);
      ctx.strokeStyle = 'rgb(18,22,32)';
      ctx.lineWidth = Math.max(1, sz * 0.22);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - sz, y - flap * sz * 0.2);
      ctx.quadraticCurveTo(x - sz * 0.5, y - sz * (0.45 + 0.3 * flap), x, y);
      ctx.quadraticCurveTo(x + sz * 0.5, y - sz * (0.45 + 0.3 * flap), x + sz, y - flap * sz * 0.2);
      ctx.stroke();
    }
  }
  const PAINTERS = {
    waterfall: drawWaterfall, spray: drawSpray, mist: (c, e, r, t) => drawDrift(c, e, r, t, 'mist'), cloud: (c, e, r, t) => drawDrift(c, e, r, t, 'cloud'),
    particles: drawParticles, pulse: drawPulse, rays: drawRays, shimmer: drawShimmer, flyer: drawFlyer,
  };

  function drawScene() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (suspended || !presetId) return;
    for (let i = 0; i < plan.length; i += 1) {
      const r = rects[i];
      if (!r?.rect) continue;
      PAINTERS[plan[i].type]?.(ctx, plan[i], r, sceneT);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  function drawCockpit() {
    const ctx = fxCanvas?.getContext?.('2d');
    if (!ctx || !size) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    ctx.globalCompositeOperation = 'lighter';
    const amp = settleFactor(cockpitT - arrivedAt);
    lights.forEach((l, i) => {
      const rate = 0.7 + (i % 5) * 0.37;
      const wave = breathe(cockpitT, rate, i * 1.7);
      let a; let d;
      if (l.kind === 'well') { a = 0.05 + 0.07 * wave * amp; d = l.r * 2; }
      else if (l.kind === 'gauge') { a = 0.06 + 0.08 * wave * amp; d = l.r * 2; }
      else { a = (0.12 + 0.4 * wave) * amp; d = Math.max(8, l.r * 5.5); }
      ctx.globalAlpha = a;
      ctx.drawImage(sprite(l.colour), l.x - d / 2, l.y - d / 2, d, d);
    });
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  function clearAll() {
    for (const c of [canvas, fxCanvas]) c?.getContext?.('2d')?.clearRect(0, 0, c.width, c.height);
  }
  const mark = () => host?.setAttribute?.('data-ambient', presetId && !suspended && rafId !== null ? 'on' : 'off');

  // The loop runs for the cockpit lights even while scene effects are suspended (travel).
  const canRun = () => active && !destroyed && !(doc?.hidden) && !reducedMotion() && Boolean(canvas);

  function frame(now) {
    rafId = null;
    if (!canRun()) { mark(); return; }
    const gap = 1000 / budget.fps;
    if (lastDraw && now - lastDraw < gap - 2) { rafId = raf(frame); return; }
    const dt = lastNow ? Math.min(0.1, Math.max(0, (now - lastNow) / 1000)) : 0;
    lastNow = now;
    lastDraw = now;
    const t0 = nowMs();
    if (!size && !layout()) { rafId = raf(frame); return; }
    if (!suspended) sceneT += dt;
    cockpitT += dt;
    drawScene();
    if (frameCount % COCKPIT_EVERY === 0) drawCockpit();
    frameCount += 1;
    const ms = nowMs() - t0;
    stats.frames += 1; stats.lastMs = ms; stats.totalMs += ms; stats.maxMs = Math.max(stats.maxMs, ms);
    rafId = raf(frame);
    mark();
  }
  function start() {
    if (rafId !== null || !canRun()) return;
    lastNow = 0; lastDraw = 0;
    stats.loops += 1;
    rafId = raf(frame);
  }
  function stop() {
    if (rafId !== null) { caf(rafId); rafId = null; }
  }
  function reevaluate() {
    if (destroyed) return;
    if (!active || doc?.hidden || reducedMotion() || !canvas) {
      stop();
      if (reducedMotion() || !active) clearAll();
      mark();
      return;
    }
    start();
  }
  const onVisibility = () => { if (doc?.hidden) stop(); reevaluate(); };
  const onResize = () => {
    if (!win?.setTimeout) return;
    win.clearTimeout?.(resizeTimer);
    resizeTimer = win.setTimeout(() => { resizeTimer = null; if (active) { layout(); } }, RESIZE_MS);
  };
  doc?.addEventListener?.('visibilitychange', onVisibility);
  win?.addEventListener?.('resize', onResize, { passive: true });
  const mq = win?.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onMotion = () => reevaluate();
  mq?.addEventListener?.('change', onMotion);

  return {
    tier,
    stats,
    /** Choose the scene preset (manifest ambientPreset id, or null). `size` is the environment image's { width, height }. */
    setPreset(id, imageDims) {
      if (destroyed) return false;
      const next = presetFor(id);
      const nextId = next ? next.id : null;
      if (nextId === presetId && (!imageDims || (imageSize && imageSize.width === imageDims.width && imageSize.height === imageDims.height))) return false;
      presetId = nextId;
      imageSize = imageDims && imageDims.width > 0 ? { width: imageDims.width, height: imageDims.height } : null;
      plan = planEffects(next, tier);
      sceneT = 0;
      if (!imageSize) plan = [];
      if (size || host) layout();
      canvas?.getContext?.('2d')?.clearRect(0, 0, canvas.width, canvas.height);
      mark();
      return true;
    },
    /** Shell shown / hidden (a mission stage is on screen). */
    setActive(on) {
      const next = Boolean(on);
      if (next === active) return;
      active = next;
      if (next) { layout(); arrivedAt = cockpitT; }
      reevaluate();
    },
    /** Travel video running: scene effects are cleared and stop advancing; cockpit lights keep going. Resume restarts the settle. */
    setSuspended(on) {
      const next = Boolean(on);
      if (next === suspended) return;
      suspended = next;
      if (next) canvas?.getContext?.('2d')?.clearRect(0, 0, canvas.width, canvas.height);
      else arrivedAt = cockpitT;
      mark();
    },
    isSuspended: () => suspended,
    isRunning: () => rafId !== null,
    presetId: () => presetId,
    effectCount: () => plan.length,
    plan: () => plan,
    relayout: layout,
    cockpitAmp: () => settleFactor(cockpitT - arrivedAt),
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stop();
      doc?.removeEventListener?.('visibilitychange', onVisibility);
      win?.removeEventListener?.('resize', onResize);
      mq?.removeEventListener?.('change', onMotion);
      if (resizeTimer !== null) win?.clearTimeout?.(resizeTimer);
      clearAll();
    },
  };
}
