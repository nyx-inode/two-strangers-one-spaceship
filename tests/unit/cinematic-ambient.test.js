import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { readFileSync } from 'node:fs';
import { makeDocument, allNodes } from './fake-dom.js';

const doc = makeDocument();
doc.body = doc.createElement('body');
doc.hidden = false;
doc.addEventListener = () => {};
doc.removeEventListener = () => {};
globalThis.document = doc;
const math = await import('../../js/cinematic/ambient_math.js');
const { AMBIENT_PRESETS, PRESET_IDS, EFFECT_TYPES, PARTICLE_KINDS, PULSE_COLOURS, presetFor } = await import('../../js/cinematic/ambient_presets.js');
const { createAmbient, planEffects } = await import('../../js/cinematic/ambient.js');
const { createSceneShell } = await import('../../js/cinematic/scene_shell.js');
const { createTravelUi } = await import('../../js/cinematic/travel_ui.js');
const { environmentFor } = await import('../../js/cinematic/manifest.js');
const { dashboardLights } = await import('../../js/cinematic/cockpit.js');

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);

// ---- region mapping -----------------------------------------------------------------------------------------------------------
test('cover transform matches object-fit: cover with the shared focus point', () => {
  // 16:9 image in a 1440x900 box: height-bound, 1600x900 drawn, centred horizontally.
  const t = math.coverTransform(1280, 720, 1440, 900);
  near(t.scale, 1.25); near(t.w, 1600); near(t.h, 900); near(t.x, -80); near(t.y, 0);
  // Portrait phone: height-bound, a narrow slice of a wide image
  const p = math.coverTransform(1920, 1080, 390, 844);
  near(p.h, 844); near(p.w, 1920 * (844 / 1080)); near(p.x, (390 - p.w) * 0.5);
  // Wider than the image: width-bound, vertical offset uses the 56% focus
  const w = math.coverTransform(1920, 1080, 2000, 800);
  near(w.w, 2000); near(w.y, (800 - w.h) * 0.56);
  assert.equal(math.coverTransform(0, 1, 1, 1), null);
});
test('the focus constant equals --shell-focus in css/shell.css', () => {
  const css = readFileSync(new URL('../../css/shell.css', import.meta.url), 'utf8');
  const m = css.match(/--shell-focus:\s*([\d.]+)%\s+([\d.]+)%/);
  assert.ok(m);
  near(Number(m[1]) / 100, math.FOCUS.x); near(Number(m[2]) / 100, math.FOCUS.y);
  assert.match(css, /object-fit:\s*cover;\s*\n\s*object-position:\s*var\(--shell-focus\)/);
});
test('region to screen: image corners and centre land on the cover rectangle at several aspect ratios', () => {
  for (const [bw, bh] of [[1440, 900], [390, 844], [768, 1024], [2560, 1080], [320, 568]]) {
    const t = math.coverTransform(1920, 1080, bw, bh);
    const full = math.regionToScreen({ x: 0, y: 0, w: 1, h: 1 }, 1920, 1080, bw, bh);
    near(full.x, t.x); near(full.y, t.y); near(full.w, t.w); near(full.h, t.h);
    const mid = math.regionToScreen({ x: 0.5, y: 0.5, w: 0, h: 0 }, 1920, 1080, bw, bh);
    near(mid.x, t.x + t.w / 2); near(mid.y, t.y + t.h / 2);
  }
});
test('region to screen round-trips for any box and region', () => {
  fc.assert(fc.property(
    fc.integer({ min: 200, max: 3000 }), fc.integer({ min: 200, max: 3000 }),
    fc.double({ min: 0, max: 0.9, noNaN: true }), fc.double({ min: 0, max: 0.9, noNaN: true }),
    fc.double({ min: 0.01, max: 0.5, noNaN: true }), fc.double({ min: 0.01, max: 0.5, noNaN: true }),
    (bw, bh, x, y, w, h) => {
      const r = { x, y, w, h };
      const back = math.screenToRegion(math.regionToScreen(r, 1920, 1080, bw, bh), 1920, 1080, bw, bh);
      return Math.abs(back.x - x) < 1e-9 && Math.abs(back.y - y) < 1e-9 && Math.abs(back.w - w) < 1e-9 && Math.abs(back.h - h) < 1e-9;
    },
  ));
});
test('a region keeps its place on the picture after a resize (same image fraction)', () => {
  const r = { x: 0.4, y: 0.3, w: 0.05, h: 0.2 };
  const a = math.regionToScreen(r, 1280, 720, 1440, 900);
  const b = math.regionToScreen(r, 1280, 720, 720, 450); // half size, same aspect ratio: everything halves
  near(b.x, a.x / 2, 1e-6); near(b.y, a.y / 2, 1e-6); near(b.w, a.w / 2, 1e-6);
});

// ---- presets ------------------------------------------------------------------------------------------------------------------
test('every ELYSIUM mission has a valid preset: known types, regions inside the frame, at least one core effect', () => {
  assert.deepEqual([...PRESET_IDS].sort(), ['elysium-1', 'elysium-2', 'elysium-3', 'elysium-4', 'elysium-5']);
  for (let n = 1; n <= 5; n += 1) {
    const env = environmentFor('elysium', n);
    assert.equal(env.ambientPreset, `elysium-${n}`);
    const p = presetFor(env.ambientPreset);
    assert.ok(p && p.effects.length > 0);
    assert.ok(p.effects.some((e) => e.level === 'core'));
    for (const e of p.effects) {
      assert.ok(EFFECT_TYPES.includes(e.type), e.type);
      assert.ok(['core', 'extra'].includes(e.level));
      const { x, y, w, h } = e.region;
      assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 1 + 1e-9 && y + h <= 1 + 1e-9, `${p.id} ${e.type} ${JSON.stringify(e.region)}`);
      if (e.type === 'particles') assert.ok(PARTICLE_KINDS.includes(e.kind));
      if (e.type === 'pulse') assert.ok(PULSE_COLOURS.includes(e.colour));
      if (e.alpha !== undefined) assert.ok(e.alpha > 0 && e.alpha <= 0.3, 'effects stay subtle');
    }
  }
  assert.equal(presetFor('nope'), null);
  assert.equal(presetFor('__proto__'), null);
});

// ---- plan: determinism and tier scaling -----------------------------------------------------------------------------------------
test('plans are deterministic per preset and tier, and differ between scenes', () => {
  for (const id of PRESET_IDS) {
    assert.deepEqual(planEffects(AMBIENT_PRESETS[id], 'high'), planEffects(AMBIENT_PRESETS[id], 'high'));
  }
  assert.notDeepEqual(planEffects(AMBIENT_PRESETS['elysium-1'], 'high'), planEffects(AMBIENT_PRESETS['elysium-2'], 'high'));
  const a = math.seededRandom(7); const b = math.seededRandom(7);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
  assert.equal(math.flyerSchedule(5, 600).length > 0, true);
  assert.deepEqual(math.flyerSchedule(5, 600), math.flyerSchedule(5, 600));
});
test('tier scaling: low has fewer effects and items, counts and canvas stay inside bounds', () => {
  for (const id of PRESET_IDS) {
    const count = (tier) => planEffects(AMBIENT_PRESETS[id], tier).reduce((s, e) => s + e.items.length, 0);
    const effects = (tier) => planEffects(AMBIENT_PRESETS[id], tier).length;
    assert.ok(effects('low') <= effects('medium') && effects('medium') <= effects('high'));
    assert.ok(effects('low') < effects('high'), `${id}: low drops the extras`);
    assert.ok(count('low') <= count('medium') && count('medium') <= count('high'));
  }
  fc.assert(fc.property(fc.integer({ min: 1, max: 60 }), fc.constantFrom('low', 'medium', 'high'), (n, tier) => {
    const c = math.scaledCount(n, tier);
    return c >= 1 && c <= n;
  }));
  assert.equal(math.scaledCount(0, 'high'), 0);
  assert.equal(math.ambientBudget('weird'), math.BUDGETS.medium);
  for (const tier of math.TIERS) {
    for (const dpr of [1, 2, 3]) {
      const s = math.canvasSize(2560, 1440, dpr, tier);
      assert.ok(s.w <= math.MAX_CANVAS_W + 1, `${tier} ${dpr} ${s.w}`);
    }
  }
  const small = math.canvasSize(390, 844, 3, 'high');
  assert.ok(small.w <= Math.round(390 * 1.5) + 1, 'DPR capped at 1.5');
  assert.ok(math.BUDGETS.low.res < math.BUDGETS.high.res && math.BUDGETS.low.fps <= math.BUDGETS.high.fps);
});
test('cockpit amplitude settles to a stable low level and never drops below the floor', () => {
  assert.equal(math.settleFactor(0), 1);
  fc.assert(fc.property(fc.double({ min: 0, max: 1000, noNaN: true }), (s) => math.settleFactor(s) >= 0.35 - 1e-12 && math.settleFactor(s) <= 1));
  near(math.settleFactor(1000), 0.35, 1e-6);
  assert.ok(math.settleFactor(3) > math.settleFactor(9));
});
test('dashboard lights sit inside the canvas, below the windshield opening, at several aspect ratios', () => {
  for (const [w, h] of [[960, 600], [390, 844], [768, 1024]]) {
    const lights = dashboardLights(w, h);
    assert.ok(lights.length >= 20);
    for (const l of lights) {
      assert.ok(l.x > 0 && l.x < w && l.y > h * 0.6 && l.y < h, `${l.kind} ${l.x},${l.y}`);
      assert.ok(['amber', 'cyan'].includes(l.colour));
    }
    const strip = lights.filter((l) => l.kind === 'strip');
    assert.equal(strip.length, 7);
    near(strip[0].x, w * 0.4);
  }
});

// ---- controller: stubs for canvas/ctx/raf -----------------------------------------------------------------------------------
function stubCtx(counter) {
  const target = { createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }) };
  return new Proxy(target, {
    get: (t, k) => (k in t ? t[k] : (k === 'drawImage' ? (...a) => { counter.draws += 1; counter.last = a; } : () => {})),
    set: () => true,
  });
}
function stubCanvas(counter) { const c = { width: 0, height: 0 }; const ctx = stubCtx(counter); c.getContext = () => ctx; return c; }
function makeAmbient(over = {}) {
  const counter = { draws: 0 };
  const queue = [];
  const attrs = new Map();
  const host = { clientWidth: 1440, clientHeight: 900, setAttribute: (k, v) => attrs.set(k, v), getAttribute: (k) => attrs.get(k) ?? null };
  const fakeDoc = { hidden: false, addEventListener() {}, removeEventListener() {}, createElement: () => stubCanvas(counter) };
  const win = { devicePixelRatio: 1, addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout, matchMedia: () => null, navigator: {} };
  const canvas = stubCanvas(counter);
  const fxCanvas = stubCanvas(counter);
  const ambient = createAmbient({
    doc: over.doc ?? fakeDoc, win, canvas, fxCanvas, host, tier: over.tier ?? 'high', reducedMotion: over.reducedMotion ?? (() => false),
    raf: (fn) => { queue.push(fn); return queue.length; }, caf: () => { queue.length = 0; },
    createCanvas: () => stubCanvas(counter),
  });
  const run = (frames, step = 40) => { let now = 1000; for (let i = 0; i < frames; i += 1) { const fn = queue.shift(); if (!fn) break; now += step; fn(now); } };
  return { ambient, counter, queue, host, attrs, fakeDoc, run, canvas, fxCanvas };
}
test('running: draws scene effects and cockpit lights from one loop, reports data-ambient', () => {
  const h = makeAmbient();
  h.ambient.setPreset('elysium-2', { width: 1280, height: 720 });
  assert.ok(h.ambient.effectCount() > 5);
  h.ambient.setActive(true);
  assert.equal(h.ambient.isRunning(), true);
  h.run(6);
  assert.ok(h.counter.draws > 20);
  assert.equal(h.attrs.get('data-ambient'), 'on');
  assert.ok(h.ambient.stats.frames >= 3);
  assert.equal(h.ambient.stats.loops, 1, 'one loop');
  h.ambient.setActive(true); // repeated calls never start a second loop
  assert.equal(h.ambient.stats.loops, 1);
});
test('reduced motion: no loop and nothing is drawn', () => {
  const h = makeAmbient({ reducedMotion: () => true });
  h.ambient.setPreset('elysium-1', { width: 1280, height: 720 });
  h.ambient.setActive(true);
  assert.equal(h.ambient.isRunning(), false);
  assert.equal(h.queue.length, 0);
  assert.equal(h.counter.draws, 0);
});
test('hidden tab stops the loop; showing it again restarts one loop', () => {
  const h = makeAmbient();
  h.ambient.setPreset('elysium-3', { width: 1920, height: 1080 });
  h.ambient.setActive(true);
  h.run(2);
  h.fakeDoc.hidden = true;
  h.run(1); // the pending frame sees the hidden tab and ends the loop
  assert.equal(h.ambient.isRunning(), false);
  const before = h.counter.draws;
  h.run(5);
  assert.equal(h.counter.draws, before);
  h.fakeDoc.hidden = false;
  h.ambient.setActive(false); h.ambient.setActive(true);
  assert.equal(h.ambient.isRunning(), true);
});
test('suspended (travel video) clears scene effects, advances no scene clock, keeps one loop; resume continues', () => {
  const h = makeAmbient();
  h.ambient.setPreset('elysium-2', { width: 1280, height: 720 });
  h.ambient.setActive(true);
  h.run(3);
  h.ambient.setSuspended(true);
  assert.equal(h.attrs.get('data-ambient'), 'off');
  const loops = h.ambient.stats.loops;
  h.run(4);
  assert.equal(h.ambient.stats.loops, loops);
  h.ambient.setSuspended(false);
  h.run(2);
  assert.equal(h.attrs.get('data-ambient'), 'on');
});
test('low tier runs fewer effects than high', () => {
  const low = makeAmbient({ tier: 'low' }); const high = makeAmbient({ tier: 'high' });
  low.ambient.setPreset('elysium-4', { width: 1920, height: 1080 });
  high.ambient.setPreset('elysium-4', { width: 1920, height: 1080 });
  assert.ok(low.ambient.effectCount() < high.ambient.effectCount());
});

// ---- never attaches to the HUD, and starts only after the destination swap -------------------------------------------------
test('ambient canvases live only inside the decorative shell layers, never in #app, HUD or mission nodes', () => {
  const shell = createSceneShell({ doc, win: null, loadImage: () => Promise.resolve({}), sample: () => null, requestSpores() {} });
  assert.equal(shell.ambientCanvas.parentNode, shell.layers.animation);
  assert.equal(shell.fxCanvas.parentNode, shell.layers.dashboard);
  for (const n of allNodes(shell.root)) {
    assert.equal(n.getAttribute('style'), null);
    const cls = n.getAttribute('class') ?? '';
    assert.ok(!/stage-hud|mission-|card/.test(cls), cls);
  }
  for (const c of [shell.ambientCanvas, shell.fxCanvas]) assert.equal(c.getAttribute('aria-hidden'), 'true');
  const css = readFileSync(new URL('../../css/shell.css', import.meta.url), 'utf8');
  assert.match(css, /\.shell-layer\s*\{[^}]*pointer-events:\s*none/s);
  assert.match(css, /\.shell-ambient-canvas,\s*\.shell-dash-fx\s*\{[^}]*pointer-events:\s*none/s);
});
test('ambient code does not use innerHTML, inline style or service keys', () => {
  for (const f of ['ambient.js', 'ambient_math.js', 'ambient_presets.js']) {
    const src = readFileSync(new URL(`../../js/cinematic/${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|service_role|\.style\./);
  }
});
test('start-after-swap: scene ambience is suspended through the video, receives the destination preset at the swap, resumes after', async () => {
  const log = [];
  const fake = {
    setPreset: (id) => log.push(`preset:${id}`),
    setSuspended: (on) => log.push(`suspend:${on}`),
    setActive() {}, destroy() {},
  };
  const shell = createSceneShell({ doc, win: null, loadImage: () => Promise.resolve({}), sample: () => null, requestSpores() {} });
  shell.setAmbient(fake);
  await shell.setEnvironment(environmentFor('elysium', 1));
  log.length = 0;
  const timers = new Set();
  const win = {
    setTimeout: (fn, ms) => { const id = setTimeout(fn, ms); timers.add(id); return id; },
    clearTimeout: (id) => clearTimeout(id),
    setInterval: () => 0, clearInterval() {},
    requestAnimationFrame: (fn) => setImmediate(fn),
    navigator: {},
  };
  const store = new Map();
  const ui = createTravelUi({
    shell, doc, win, audio: null, ambient: fake,
    storage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
  });
  // the video element in the fake DOM has no play(): the controller must still end in idle with the destination shown
  ui.controller.observe('r1', 1);
  ui.controller.observe('r1', 2);
  for (let i = 0; i < 40 && ui.controller.phase() !== 'idle'; i += 1) await new Promise((r) => setImmediate(r));
  await new Promise((r) => setImmediate(r));
  assert.equal(ui.controller.phase(), 'idle');
  const iSuspend = log.indexOf('suspend:true');
  const iPreset = log.indexOf('preset:elysium-2');
  const iResume = log.lastIndexOf('suspend:false');
  assert.ok(iSuspend >= 0 && iPreset > iSuspend && iResume > iPreset, log.join(' > '));
});
// ---- SD-11 11.6 polish ------------------------------------------------------------------------------------------------------------
test('11.6: portrait instruments are larger and lower than landscape ones and stay inside the canvas', async () => {
  const { instrumentLayout, PORTRAIT_INSTRUMENT_SCALE } = await import('../../js/cinematic/cockpit.js');
  const land = instrumentLayout(1440, 900);
  assert.equal(land.k, 1);
  for (const [w, h] of [[390, 844], [320, 568]]) {
    const p = instrumentLayout(w, h);
    assert.equal(p.k, PORTRAIT_INSTRUMENT_SCALE);
    assert.ok(p.k > 1 && p.y / h > land.y / 900 && p.y < h);
    const gauge = dashboardLights(w, h).find((l) => l.kind === 'gauge');
    assert.ok(gauge.y + gauge.r * 0.5 <= h && gauge.x - gauge.r * 0.5 >= 0, `${w}x${h}`);
  }
});
test('11.6: a focused Skip button that hides hands focus to #app instead of dropping it to <body>', async () => {
  const shell = createSceneShell({ doc, win: null, loadImage: () => Promise.resolve({}), sample: () => null, requestSpores() {} });
  await shell.setEnvironment(environmentFor('elysium', 1));
  const app = doc.createElement('main');
  app.setAttribute('id', 'app');
  doc.body.appendChild(app);
  if (!doc.roots.includes(doc.body)) doc.roots.push(doc.body);
  const win = {
    setTimeout: (fn, ms) => setTimeout(fn, ms), clearTimeout: (id) => clearTimeout(id),
    setInterval: () => 0, clearInterval() {}, requestAnimationFrame: (fn) => setImmediate(fn), navigator: {},
  };
  const store = new Map();
  const ui = createTravelUi({ shell, doc, win, audio: null, storage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } });
  ui.controller.observe('r-focus', 1);
  ui.controller.observe('r-focus', 2);
  // earlier tests in this file created their own travel UI; take this UI's button (the last one appended)
  const skip = [...doc.body.childNodes].filter((n) => n.getAttribute?.('id') === 'skip-travel').pop();
  assert.ok(skip, 'skip button exists');
  skip.focus();
  assert.equal(doc.activeElement, skip);
  ui.controller.skip();
  for (let i = 0; i < 40 && ui.controller.phase() !== 'idle'; i += 1) await new Promise((r) => setImmediate(r));
  assert.equal(ui.controller.phase(), 'idle');
  assert.equal(skip.getAttribute('hidden'), '');
  assert.equal(doc.activeElement, app);
});
