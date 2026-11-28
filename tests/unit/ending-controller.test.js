import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import {
  createEndingController, endingKey, STORAGE_PREFIX, STEP_DELAYS_MS, MIN_READ_MS, AFTER_TERMINAL_MS, HUD_OUT_MS, COCKPIT_OUT_MS, SAFETY_MARGIN_MS,
} from '../../js/cinematic/ending_controller.js';
import { ENDINGS, endingCinematic, safeAssetUrl } from '../../js/cinematic/manifest.js';
import { ENDINGS as COPY, getEnding } from '../../js/content/endings.js';
import { AMBIENT_PRESETS, ENDING_AMBIENT_PRESETS, EFFECT_TYPES, PULSE_COLOURS, PARTICLE_KINDS, presetFor } from '../../js/cinematic/ambient_presets.js';
import { makeDocument, allNodes, FakeNode } from './fake-dom.js';

const flush = async () => { for (let i = 0; i < 12; i += 1) await Promise.resolve(); await new Promise((r) => setImmediate(r)); };
const CODES = COPY.map((e) => e.code);

function harness(over = {}) {
  const log = [];
  const timers = [];
  const state = { now: 1000 };
  const store = over.store ?? new Map();
  const storage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, v) };
  const video = {
    t: 0, tickFn: null, evFn: null, shown: false, vol: null, playArgs: [], unloads: 0,
    preload() { log.push('video.preload'); },
    play(u, o) { this.playArgs.push([u, o]); return over.play ? over.play(u, o, this) : Promise.resolve(); },
    timeMs() { return this.t; },
    pause() { log.push('video.pause'); },
    show() { this.shown = true; log.push('video.show'); },
    hide() { this.shown = false; log.push('video.hide'); },
    unload() { this.unloads += 1; },
    setVolume(v) { this.vol = v; },
    setMuted() {},
    onEvent(fn) { this.evFn = fn; return () => { this.evFn = null; }; },
    tick(fn) { this.tickFn = fn; return () => { this.tickFn = null; }; },
  };
  const scene = { shown: [], showDestination(env) { log.push('scene.show'); this.shown.push(env.image); return over.showDestination ? over.showDestination(env) : Promise.resolve(); } };
  const phases = [];
  const steps = [];
  const loaded = [];
  const audioStops = { n: 0 };
  const flags = { reduced: Boolean(over.reduced), hidden: Boolean(over.hidden), stage: over.stage ?? true };
  const c = createEndingController({
    video: over.noVideo ? null : video, scene, storage,
    loadImage: (url) => { loaded.push(url); log.push('image.load'); return over.loadImage ? over.loadImage(url) : Promise.resolve({}); },
    audio: over.audio ?? { muted: () => false, canUnmute: () => true, volume: () => 0.8, stop: () => { audioStops.n += 1; } },
    setTimeout: (fn, ms) => { const t = { fn, at: state.now + ms, live: true }; timers.push(t); return t; },
    clearTimeout: (t) => { if (t) t.live = false; },
    now: () => state.now,
    reducedMotion: () => flags.reduced,
    hidden: () => flags.hidden,
    canStart: () => flags.stage,
    onPhase: (p, info) => { phases.push(p); log.push(`phase:${p}`); if (info?.instant) log.push('instant'); },
    onStep: (n) => steps.push([n, state.now]),
  });
  const advance = async (ms) => {
    const target = state.now + ms;
    for (;;) {
      const due = timers.filter((x) => x.live && x.at <= target).sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      due.live = false;
      state.now = Math.max(state.now, due.at);
      due.fn();
      await flush();
    }
    state.now = target;
    await flush();
  };
  return { c, video, scene, phases, steps, loaded, log, advance, store, audioStops, flags, state };
}
const input = (over = {}) => ({ roomId: 'r1', final: true, code: 'starlight_synchrony', terminalDone: true, ...over });
const READ = MIN_READ_MS + 50;
// Reveal seen, terminal done, reading beat passed: the cinematic starts.
async function startIt(h, code = 'starlight_synchrony') {
  h.c.observe(input({ code }));
  await h.advance(READ);
  h.c.observe(input({ code }));
  await h.advance(HUD_OUT_MS + COCKPIT_OUT_MS + 10);
}

test('resolution: no cinematic before the reveal is done, before a known code arrives, or for an unknown code', async () => {
  const h = harness();
  h.c.observe(input({ final: false }));
  h.c.observe(input({ terminalDone: false }));
  await h.advance(60000);
  assert.equal(h.c.phase(), 'idle');
  h.c.observe(input({ terminalDone: false })); // still reading the transmission
  await h.advance(60000);
  assert.equal(h.video.playArgs.length, 0);
  for (const bad of [null, undefined, '', 'nope', 'Starlight Synchrony', '__proto__', 'constructor', 5]) {
    const g = harness();
    g.c.observe(input({ code: bad }));
    await g.advance(60000);
    g.c.observe(input({ code: bad }));
    assert.equal(g.c.phase(), 'idle', String(bad));
    assert.equal(g.video.playArgs.length, 0);
    assert.equal(g.c.playedKeys().length, 0);
  }
});

test('race: Mission 5 revealed before ending_code arrives, then the code arrives', async () => {
  const h = harness();
  h.c.observe(input({ code: null }));
  await h.advance(20000);
  assert.equal(h.c.phase(), 'idle');
  h.c.observe(input({ code: 'glorious_detour' }));
  await h.advance(AFTER_TERMINAL_MS + 20);
  h.c.observe(input({ code: 'glorious_detour' }));
  await h.advance(HUD_OUT_MS + COCKPIT_OUT_MS + 10);
  assert.equal(h.c.phase(), 'playing');
  assert.equal(h.video.playArgs[0][0], safeAssetUrl(ENDINGS.glorious_detour.src));
});

test('starts only after the reading beat: MIN_READ_MS after the reveal and AFTER_TERMINAL_MS after the transmission', async () => {
  const h = harness();
  h.c.observe(input({ terminalDone: false }));
  await h.advance(MIN_READ_MS * 3); // a long transmission
  h.c.observe(input()); // it just finished
  await h.advance(AFTER_TERMINAL_MS - 100);
  assert.equal(h.c.phase(), 'idle');
  await h.advance(200); // timer fires by itself, no new render needed
  assert.equal(h.c.phase(), 'hud-out');
  const g = harness();
  g.c.observe(input()); // no terminal at all
  await g.advance(MIN_READ_MS - 100);
  assert.equal(g.c.phase(), 'idle');
  await g.advance(200);
  assert.equal(g.c.phase(), 'hud-out');
});

test('sequence for each ending: hud-out, cockpit-out, loading, playing, settling, resting; only the selected video is loaded', async () => {
  for (const code of CODES) {
    const h = harness();
    await startIt(h, code);
    assert.equal(h.video.playArgs.length, 1);
    assert.equal(h.video.playArgs[0][0], safeAssetUrl(endingCinematic(code).src));
    assert.equal(h.video.playArgs[0][0].includes(encodeURIComponent('Ending Animations')), true);
    h.video.t = ENDINGS[code].endTimeMs;
    h.video.tickFn(h.video.t);
    await h.advance(50);
    assert.deepEqual(h.phases, ['hud-out', 'cockpit-out', 'loading', 'playing', 'settling', 'resting']);
    // the resting image is decoded first, then swapped in, then the video goes
    const i = (s) => h.log.indexOf(s);
    assert.ok(i('image.load') < i('scene.show') && i('scene.show') < h.log.lastIndexOf('video.hide'));
    assert.deepEqual(h.loaded, [safeAssetUrl(ENDINGS[code].restingImage)]);
    assert.deepEqual(h.scene.shown, [ENDINGS[code].restingImage]);
    assert.equal(h.store.get(`${STORAGE_PREFIX}${endingKey('r1', code)}`), '1');
    assert.ok(h.audioStops.n >= 1);
  }
});

test('presentation reveals in order: title, destination, text, journal button, with staggered delays', async () => {
  const h = harness();
  await startIt(h);
  h.video.tickFn(ENDINGS.starlight_synchrony.endTimeMs);
  await h.advance(10);
  const t0 = h.steps.find(([n]) => n === 1)[1];
  await h.advance(STEP_DELAYS_MS[3] + 50);
  assert.deepEqual(h.steps.map(([n]) => n), [1, 2, 3, 4]);
  h.steps.forEach(([n, at], i) => assert.ok(at - t0 >= STEP_DELAYS_MS[i] - 1 && at - t0 <= STEP_DELAYS_MS[i] + 60, `step ${n}`));
});

test('plays once: re-renders, Realtime nudges and a new controller (refresh) never restart it', async () => {
  const h = harness();
  await startIt(h);
  for (let i = 0; i < 5; i += 1) h.c.observe(input());
  await h.advance(100);
  assert.equal(h.video.playArgs.length, 1);
  h.video.tickFn(ENDINGS.starlight_synchrony.endTimeMs);
  await h.advance(5000);
  for (let i = 0; i < 5; i += 1) h.c.observe(input());
  await h.advance(5000);
  assert.equal(h.video.playArgs.length, 1);
  assert.equal(h.c.phase(), 'resting');
  // refresh: a fresh controller with the same storage goes straight to the resting presentation
  const g = harness({ store: h.store });
  g.c.observe(input());
  await g.advance(10);
  assert.equal(g.video.playArgs.length, 0);
  assert.equal(g.c.phase(), 'resting');
  assert.equal(g.c.step(), 4);
  assert.ok(g.log.includes('instant'));
  assert.deepEqual(g.scene.shown, [ENDINGS.starlight_synchrony.restingImage]);
  // another room or another ending is a different key
  const k = harness({ store: h.store });
  k.c.observe(input({ roomId: 'r2' }));
  await k.advance(READ);
  assert.equal(k.c.phase(), 'hud-out');
});

test('journal open and return does not replay: interrupt while playing, then the resting presentation stays', async () => {
  const h = harness();
  await startIt(h);
  assert.equal(h.c.phase(), 'playing');
  h.c.interrupt(); // the stage left the screen
  await h.advance(10);
  assert.equal(h.c.phase(), 'resting');
  h.c.observe(input()); // stage is back
  await h.advance(5000);
  assert.equal(h.c.phase(), 'resting');
  assert.equal(h.video.playArgs.length, 1);
  assert.equal(h.c.step(), 4);
});

test('skip is local: it jumps to the resting presentation with the normal stagger and touches nothing else', async () => {
  const a = harness();
  const b = harness();
  await startIt(a);
  await startIt(b);
  a.c.skip();
  await a.advance(10);
  assert.equal(a.c.phase(), 'resting');
  assert.ok(!a.log.includes('instant'));
  assert.equal(b.c.phase(), 'playing', 'the other client keeps playing');
  assert.equal(a.store === b.store, false);
});

test('reduced motion: no video at all, resting frame and the whole presentation at once', async () => {
  const h = harness({ reduced: true });
  h.c.observe(input());
  await h.advance(READ);
  assert.equal(h.video.playArgs.length, 0);
  assert.equal(h.c.phase(), 'resting');
  assert.equal(h.c.step(), 4);
  assert.ok(h.log.includes('instant'));
  assert.deepEqual(h.scene.shown, [ENDINGS.starlight_synchrony.restingImage]);
});

test('failures fall back to the resting image: play rejected, error event, stalled, timeout, bad file', async () => {
  const rejected = harness({ play: () => Promise.reject(new Error('blocked')) });
  await startIt(rejected);
  assert.equal(rejected.c.phase(), 'resting');
  const errored = harness();
  await startIt(errored);
  errored.video.evFn('error');
  await errored.advance(50);
  assert.equal(errored.c.phase(), 'resting');
  const stalled = harness();
  await startIt(stalled);
  stalled.video.evFn('stalled');
  await stalled.advance(3100);
  assert.equal(stalled.c.phase(), 'resting');
  const hung = harness({ play: () => new Promise(() => {}) }); // never starts
  await startIt(hung);
  await hung.advance(ENDINGS.starlight_synchrony.durationMs + SAFETY_MARGIN_MS + 100);
  assert.equal(hung.c.phase(), 'resting');
  const slowSwap = harness({ showDestination: () => new Promise(() => {}) }); // image never swaps in
  await startIt(slowSwap);
  slowSwap.video.tickFn(ENDINGS.starlight_synchrony.endTimeMs);
  await slowSwap.advance(3100);
  assert.equal(slowSwap.c.phase(), 'resting');
  for (const h of [rejected, errored, stalled, hung, slowSwap]) assert.equal(h.video.shown, false);
});

test('unmuted autoplay blocked retries muted; muted preference never asks for sound', async () => {
  let calls = 0;
  const h = harness({ play: (u, o) => { calls += 1; return o.muted ? Promise.resolve() : Promise.reject(new Error('NotAllowed')); } });
  await startIt(h);
  assert.deepEqual(h.video.playArgs.map(([, o]) => o.muted), [false, true]);
  assert.equal(h.c.phase(), 'playing');
  assert.equal(calls, 2);
  const m = harness({ audio: { muted: () => true, canUnmute: () => true, volume: () => 1, stop() {} } });
  await startIt(m);
  assert.deepEqual(m.video.playArgs.map(([, o]) => o.muted), [true]);
});

test('hidden tab: waits to start, and a running cinematic jumps to the resting presentation', async () => {
  const h = harness({ hidden: true });
  h.c.observe(input());
  await h.advance(READ);
  assert.equal(h.c.phase(), 'idle');
  h.flags.hidden = false;
  h.c.visibilityChanged(false);
  await h.advance(10);
  assert.equal(h.c.phase(), 'hud-out');
  await h.advance(HUD_OUT_MS + COCKPIT_OUT_MS + 10);
  h.flags.hidden = true;
  h.c.visibilityChanged(true);
  await h.advance(10);
  assert.equal(h.c.phase(), 'resting');
  assert.equal(h.c.step(), 4);
});

test('does not start while the mission stage is off screen (journal or log open)', async () => {
  const h = harness({ stage: false });
  h.c.observe(input());
  await h.advance(READ);
  assert.equal(h.c.phase(), 'idle');
  h.flags.stage = true;
  h.c.observe(input());
  assert.equal(h.c.phase(), 'hud-out');
});

test('leaving the room resets the controller without touching the stored key', async () => {
  const h = harness();
  await startIt(h);
  h.c.reset();
  assert.equal(h.c.phase(), 'idle');
  assert.equal(h.video.shown, false);
  assert.equal(h.store.size, 1);
});

test('property: the only video ever played is the one the server code maps to, once', async () => {
  await fc.assert(fc.asyncProperty(fc.constantFrom(...CODES), fc.integer({ min: 1, max: 6 }), async (code, rerenders) => {
    const h = harness();
    h.c.observe(input({ code }));
    await h.advance(READ);
    for (let i = 0; i < rerenders; i += 1) h.c.observe(input({ code }));
    await h.advance(HUD_OUT_MS + COCKPIT_OUT_MS + 10);
    assert.deepEqual(h.video.playArgs.map(([u]) => u), [safeAssetUrl(ENDINGS[code].src)]);
  }), { numRuns: 20 });
});

// ---- ending presets and exact copy ----------------------------------------------------------------------------------------------
test('every ending has a resting-ambience preset: known types, regions inside the frame, subtle alpha, a core effect', () => {
  assert.deepEqual(Object.keys(ENDING_AMBIENT_PRESETS).sort(), CODES.map((c) => `ending-${c}`).sort());
  for (const code of CODES) {
    const id = ENDINGS[code].ambientPreset;
    assert.equal(id, `ending-${code}`);
    const p = presetFor(id);
    assert.ok(p && p.effects.length > 0 && p.effects.some((e) => e.level === 'core'));
    for (const e of p.effects) {
      assert.ok(EFFECT_TYPES.includes(e.type), e.type);
      const r = e.region;
      assert.ok(r.x >= 0 && r.y >= 0 && r.w > 0 && r.h > 0 && r.x + r.w <= 1.0001 && r.y + r.h <= 1.0001, `${id} ${e.type}`);
      assert.ok((e.alpha ?? 0.1) <= 0.34);
      if (e.type === 'pulse') assert.ok(PULSE_COLOURS.includes(e.colour));
      if (e.type === 'particles') assert.ok(PARTICLE_KINDS.includes(e.kind));
    }
  }
  assert.equal(Object.keys(AMBIENT_PRESETS).length, 5, 'mission presets unchanged');
});

test('the presentation strings come from getEnding, unaltered, for all four endings', async () => {
  const doc = makeDocument();
  doc.body = new FakeNode('body'); doc.body.ownerDocument = doc;
  doc.hidden = false;
  doc.addEventListener = () => {}; doc.removeEventListener = () => {};
  FakeNode.prototype.removeEventListener ??= function removeEventListener() {};
  globalThis.document = doc;
  const { createEndingUi } = await import('../../js/cinematic/ending_ui.js');
  for (const code of CODES) {
    const root = new FakeNode('div'); root.ownerDocument = doc;
    const slot = new FakeNode('video'); slot.ownerDocument = doc;
    const shell = { root, getVideoSlot: () => slot, setMode() {}, setEnvironment: () => Promise.resolve('image'), image: null };
    const win = {
      setTimeout: (fn, ms) => setTimeout(fn, ms), clearTimeout: (id) => clearTimeout(id), requestAnimationFrame: (fn) => fn(),
      matchMedia: () => ({ matches: true }), Image: undefined, performance: { now: () => clock },
    };
    let clock = 0;
    const store = new Map();
    const ui = createEndingUi({ shell, doc, win, storage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }, onJournal() {} });
    ui.setStaged(true);
    ui.controller.observe(input({ code }));
    clock = MIN_READ_MS + 200;
    ui.controller.observe(input({ code }));
    await flush();
    const copy = getEnding(code);
    const byId = (id) => allNodes(ui.overlay).find((n) => n.getAttribute('id') === id);
    assert.equal(byId('ending-heading').textContent, copy.title);
    assert.equal(byId('ending-destination').textContent, `Destination: ${copy.destination}`);
    assert.equal(byId('ending-text').textContent, copy.text);
    assert.ok(byId('journal-offer'), 'one #journal-offer while the ending owns the view');
    assert.equal(allNodes(ui.overlay).filter((n) => n.getAttribute('id') === 'journal-offer').length, 1);
    assert.equal(byId('ending-copy').getAttribute('aria-live'), 'polite');
    assert.equal(doc.activeElement, byId('ending-heading'), 'focus moves to the ending heading');
    assert.equal(byId('skip-ending'), undefined);
    for (const n of allNodes(ui.overlay)) assert.equal(n.getAttribute('style'), null);
    ui.destroy();
  }
});

test('source hygiene: no innerHTML, inline style or client-side ending computation in the new files', () => {
  for (const f of ['js/cinematic/ending_controller.js', 'js/cinematic/ending_ui.js', 'css/ending.css']) {
    const src = readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|\.style\.|service_role/, f);
    assert.doesNotMatch(src, /computeEnding/, f);
  }
  const main = readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');
  assert.doesNotMatch(main, /computeEnding/);
  const css = readFileSync(new URL('../../css/ending.css', import.meta.url), 'utf8');
  assert.match(css, /\.ending-card[^{]*\{[^}]*pointer-events:\s*none/s);
  assert.match(readFileSync(new URL('../../index.html', import.meta.url), 'utf8'), /media-src 'self';/);
});
