import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { readFileSync } from 'node:fs';
import { createTravelController, fadeGain, travelKey, STORAGE_PREFIX, SAFETY_MARGIN_MS, DEPART_TIMEOUT_MS } from '../../js/cinematic/travel_controller.js';
import { transitionInto, environmentFor, safeAssetUrl } from '../../js/cinematic/manifest.js';

const flush = async () => { for (let i = 0; i < 12; i += 1) await Promise.resolve(); await new Promise((r) => setImmediate(r)); };

function harness(over = {}) {
  const log = [];
  const timers = [];
  let nowMs = 0;
  const store = new Map();
  const storage = over.storage ?? { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, v) };
  const video = {
    t: 0, tickFn: null, evFn: null, shown: false, paused: false, vol: null, playArgs: [], preloads: [], unloads: 0,
    preload(u) { this.preloads.push(u); },
    play(u, o) { this.playArgs.push([u, o]); return over.play ? over.play(u, o, this) : Promise.resolve(); },
    timeMs() { return this.t; },
    pause() { this.paused = true; log.push('video.pause'); },
    show() { this.shown = true; log.push('video.show'); },
    hide() { this.shown = false; log.push('video.hide'); },
    unload() { this.unloads += 1; },
    setVolume(v) { this.vol = v; },
    setMuted() {},
    onEvent(fn) { this.evFn = fn; return () => { this.evFn = null; }; },
    tick(fn) { this.tickFn = fn; return () => { this.tickFn = null; }; },
  };
  const scene = {
    shown: [],
    showDestination(env) { log.push('scene.show'); this.shown.push(env.image); return over.showDestination ? over.showDestination(env) : Promise.resolve(); },
  };
  const phases = [];
  const loaded = [];
  const audioStops = { n: 0 };
  const c = createTravelController({
    video, scene, storage,
    loadImage: (url) => { loaded.push(url); log.push('image.load'); return over.loadImage ? over.loadImage(url) : Promise.resolve({}); },
    audio: over.audio ?? { muted: () => false, canUnmute: () => true, volume: () => 0.8, stop: () => { audioStops.n += 1; } },
    setTimeout: (fn, ms) => { const t = { fn, at: nowMs + ms, live: true }; timers.push(t); return t; },
    clearTimeout: (t) => { if (t) t.live = false; },
    reducedMotion: over.reducedMotion ?? (() => false),
    hidden: over.hidden ?? (() => false),
    onPhase: (p) => phases.push(p),
    ...(over.deps ?? {}),
  });
  const advance = (ms) => {
    nowMs += ms;
    for (const t of timers.filter((x) => x.live && x.at <= nowMs)) { t.live = false; t.fn(); }
  };
  return { c, video, scene, phases, loaded, log, advance, store, audioStops, timers };
}
const live = async (h, room = 'r1', from = 1, to = 2) => {
  h.c.observe(room, from);
  h.c.observe(room, to);
  await flush();
};
const reachEnd = (h, endMs) => { h.video.t = endMs; h.video.tickFn(endMs); };

test('triggers only on an observed live increment, with the video for that transition and the key stored', async () => {
  for (const [from, to] of [[1, 2], [2, 3], [3, 4], [4, 5]]) {
    const h = harness();
    h.c.observe('r1', from);
    assert.equal(h.c.phase(), 'idle');
    h.c.observe('r1', to);
    await flush();
    const tr = transitionInto('elysium', to);
    assert.equal(h.video.playArgs.length, 1);
    assert.equal(h.video.playArgs[0][0], safeAssetUrl(tr.src));
    assert.equal(h.c.phase(), 'playing');
    assert.equal(h.store.get(`${STORAGE_PREFIX}${travelKey('r1', 'elysium', from, to)}`), '1');
  }
});

test('no playback on initial load, refresh, reconnect, late join, repeated render, stale snapshot or the same key twice', async () => {
  const h = harness();
  h.c.observe('r1', 3); // first snapshot: baseline only, destination frame is shown by the shell
  h.c.observe('r1', 3);
  h.c.observe('r1', 3);
  await flush();
  assert.equal(h.video.playArgs.length, 0);
  assert.equal(h.c.phase(), 'idle');
  h.c.observe('r1', 4);
  await flush();
  assert.equal(h.video.playArgs.length, 1);
  h.c.skip();
  await flush();
  h.c.observe('r1', 4); h.c.observe('r1', 4); h.c.observe('r1', 3); h.c.observe('r1', 4); // repeats and a stale snapshot
  await flush();
  assert.equal(h.video.playArgs.length, 1, 'duplicate Realtime snapshots never replay');
  // a skipped jump (late reconnect seeing 4 -> 5 after missing 4) with the key already stored does not play
  const again = harness({ storage: { getItem: (k) => (k.endsWith(travelKey('r1', 'elysium', 1, 2)) ? '1' : null), setItem() {} } });
  again.c.observe('r1', 1); again.c.observe('r1', 2);
  await flush();
  assert.equal(again.video.playArgs.length, 0, 'same-tab refresh mid-video: key restored from sessionStorage');
  // another room starts with a fresh baseline
  h.c.observe('r2', 2);
  await flush();
  assert.equal(h.video.playArgs.length, 1);
});

test('a fresh controller (page reload) over the same storage shows the destination without replay', async () => {
  const h = harness();
  await live(h);
  assert.equal(h.video.playArgs.length, 1);
  const reloaded = harness({ storage: { getItem: (k) => h.store.get(k) ?? null, setItem() {} } });
  reloaded.c.observe('r1', 2); // baseline = destination
  await flush();
  assert.equal(reloaded.video.playArgs.length, 0);
  assert.equal(reloaded.c.phase(), 'idle');
});

test('a jump of more than one mission and unknown transitions do not play', async () => {
  const h = harness();
  h.c.observe('r1', 1); h.c.observe('r1', 3);
  await flush();
  assert.equal(h.video.playArgs.length, 0);
  const g = harness({ deps: { transitionInto: () => null } });
  await live(g);
  assert.equal(g.video.playArgs.length, 0);
});

test('stops at endTimeMs, decodes the image before the swap, keeps the video visible until the swap, then HUD returns', async () => {
  const h = harness();
  await live(h);
  const tr = transitionInto('elysium', 2);
  assert.deepEqual(h.phases, ['loading', 'playing']);
  assert.equal(h.video.shown, true);
  reachEnd(h, tr.endTimeMs - 50);
  assert.equal(h.c.phase(), 'playing', 'not before endTimeMs');
  reachEnd(h, tr.endTimeMs);
  await flush();
  const order = h.log.filter((x) => ['image.load', 'video.pause', 'scene.show', 'video.hide'].includes(x));
  assert.deepEqual(order, ['image.load', 'video.pause', 'scene.show', 'video.hide']);
  assert.deepEqual(h.scene.shown, [environmentFor('elysium', 2).image]);
  assert.deepEqual(h.loaded, [safeAssetUrl(environmentFor('elysium', 2).image)]);
  assert.equal(h.c.phase(), 'idle');
  assert.deepEqual(h.phases, ['loading', 'playing', 'settling', 'idle']);
  assert.equal(h.video.unloads >= 1, true);
});

test('video stays shown while the image swap is pending', async () => {
  let release;
  const h = harness({ showDestination: () => new Promise((r) => { release = r; }) });
  await live(h);
  reachEnd(h, 7875);
  await flush();
  assert.equal(h.c.phase(), 'settling');
  assert.equal(h.video.shown, true);
  release();
  await flush();
  assert.equal(h.video.shown, false);
  assert.equal(h.c.phase(), 'idle');
});

test('play() rejection, error event, timeout and stall all fall back to the destination and end idle', async () => {
  const rej = harness({ play: () => Promise.reject(new Error('NotAllowedError')) });
  await live(rej);
  assert.equal(rej.c.phase(), 'idle');
  assert.deepEqual(rej.scene.shown, [environmentFor('elysium', 2).image]);
  assert.equal(rej.phases.at(-1), 'idle');

  const err = harness();
  await live(err);
  err.video.evFn('error');
  await flush();
  assert.equal(err.c.phase(), 'idle');
  assert.equal(err.scene.shown.length, 1);

  const never = harness({ play: () => new Promise(() => {}) });
  await live(never);
  assert.equal(never.c.phase(), 'loading');
  never.advance(transitionInto('elysium', 2).durationMs + SAFETY_MARGIN_MS + 1);
  await flush();
  assert.equal(never.c.phase(), 'idle');
  assert.equal(never.scene.shown.length, 1);

  const stall = harness();
  await live(stall);
  stall.video.evFn('stalled');
  stall.advance(3100);
  await flush();
  assert.equal(stall.c.phase(), 'idle');

  const recover = harness();
  await live(recover);
  recover.video.evFn('stalled');
  recover.video.tickFn(500);
  recover.advance(3100);
  await flush();
  assert.equal(recover.c.phase(), 'playing', 'progress clears the stall watchdog');
});

test('HUD fade-in (return to idle) happens even when the scene swap throws or never resolves', async () => {
  const boom = harness({ showDestination: () => Promise.reject(new Error('x')) });
  await live(boom);
  reachEnd(boom, 7875);
  await flush();
  assert.equal(boom.c.phase(), 'idle');
  const hang = harness({ showDestination: () => new Promise(() => {}), loadImage: () => new Promise(() => {}) });
  await live(hang);
  reachEnd(hang, 7875);
  await flush();
  assert.equal(hang.c.phase(), 'settling');
  hang.advance(3100);
  await flush();
  assert.equal(hang.c.phase(), 'idle');
});

test('skip is local: it settles this controller only and leaves another room controller untouched', async () => {
  const a = harness();
  const b = harness();
  await live(a);
  await live(b);
  a.c.skip();
  await flush();
  assert.equal(a.c.phase(), 'idle');
  assert.equal(b.c.phase(), 'playing');
  assert.equal(a.scene.shown.length, 1);
  assert.equal(a.video.vol, 0);
});

test('reduced motion and a hidden tab never play the video and never hide the HUD', async () => {
  const rm = harness({ reducedMotion: () => true });
  await live(rm);
  assert.equal(rm.video.playArgs.length, 0);
  assert.deepEqual(rm.phases, []);
  rm.c.depart('r1');
  assert.equal(rm.c.phase(), 'idle');
  const hid = harness({ hidden: () => true });
  await live(hid);
  assert.equal(hid.video.playArgs.length, 0);
  assert.equal(hid.c.phase(), 'idle');
  const mid = harness();
  await live(mid);
  mid.c.visibilityChanged(true);
  await flush();
  assert.equal(mid.c.phase(), 'idle', 'hidden during travel jumps to the destination');
  assert.equal(mid.scene.shown.length, 1);
});

test('depart fades the HUD out, is cancelled on failure, times out, and hands over to the video on confirmation', async () => {
  const h = harness();
  h.c.observe('r1', 1);
  h.c.depart('r1');
  assert.equal(h.c.phase(), 'out');
  h.c.cancelDepart();
  assert.equal(h.c.phase(), 'idle');
  h.c.depart('r1');
  h.advance(DEPART_TIMEOUT_MS + 1);
  assert.equal(h.c.phase(), 'idle');
  h.c.depart('r1');
  h.c.observe('r1', 2);
  await flush();
  assert.equal(h.c.phase(), 'playing');
  assert.deepEqual(h.phases.slice(-3), ['out', 'loading', 'playing']);
});

test('preloads only the NEXT transition, only after a reveal, once', async () => {
  const h = harness();
  h.c.observe('r1', 2);
  assert.equal(h.c.prepareNext('r1', 2, false), null);
  assert.equal(h.video.preloads.length, 0);
  const url = h.c.prepareNext('r1', 2, true);
  assert.equal(url, safeAssetUrl(transitionInto('elysium', 3).src));
  h.c.prepareNext('r1', 2, true);
  assert.deepEqual(h.video.preloads, [url]);
  assert.equal(h.c.prepareNext('r1', 5, true), null, 'no transition after the last mission');
  const rm = harness({ reducedMotion: () => true });
  rm.c.observe('r1', 1);
  assert.equal(rm.c.prepareNext('r1', 1, true), null);
});

test('sound: unmuted only when the preference allows it and a gesture happened; rejection falls back to muted; volume fades', async () => {
  const on = harness();
  await live(on);
  assert.equal(on.video.playArgs[0][1].muted, false);
  on.video.tickFn(0);
  assert.equal(on.video.vol, 0);
  on.video.tickFn(150);
  assert.ok(Math.abs(on.video.vol - 0.5 * 0.8) < 1e-9);
  on.video.tickFn(3000);
  assert.ok(Math.abs(on.video.vol - 0.8) < 1e-9, 'master volume respected');
  on.video.tickFn(7875 - 150);
  assert.ok(on.video.vol < 0.8 && on.video.vol > 0);

  const muted = harness({ audio: { muted: () => true, canUnmute: () => true, volume: () => 1, stop() {} } });
  await live(muted);
  assert.equal(muted.video.playArgs[0][1].muted, true);
  muted.video.tickFn(3000);
  assert.equal(muted.video.vol, 0, 'muted preference: video stays silent');

  const noGesture = harness({ audio: { muted: () => false, canUnmute: () => false, volume: () => 1, stop() {} } });
  await live(noGesture);
  assert.equal(noGesture.video.playArgs[0][1].muted, true);

  let calls = 0;
  const blocked = harness({ play: (u, o) => (++calls === 1 ? Promise.reject(new Error('blocked')) : Promise.resolve()) });
  await live(blocked);
  assert.deepEqual(blocked.video.playArgs.map((a) => a[1].muted), [false, true]);
  assert.equal(blocked.c.phase(), 'playing', 'played muted instead of not at all');
  assert.ok(blocked.audioStops.n >= 1, 'ambient terminal sounds stopped');
});

test('property: fadeGain stays within 0..1 and is 0 at both ends', () => {
  fc.assert(fc.property(fc.integer({ min: 0, max: 8000 }), (t) => {
    const g = fadeGain(t, 7875);
    return g >= 0 && g <= 1;
  }), { seed: 1103, numRuns: 200 });
  assert.equal(fadeGain(0, 7875), 0);
  assert.equal(fadeGain(7875, 7875), 0);
  assert.equal(fadeGain(4000, 7875), 1);
});

test('property: any sequence of observed mission numbers plays each key at most once and never on the first snapshot', async () => {
  await fc.assert(fc.asyncProperty(fc.array(fc.integer({ min: 1, max: 5 }), { minLength: 1, maxLength: 30 }), async (seq) => {
    const h = harness();
    for (const n of seq) { h.c.observe('r', n); await flush(); if (h.c.isBusy()) { h.c.skip(); await flush(); } }
    const keys = h.video.playArgs.map((a) => a[0]);
    return new Set(keys).size === keys.length && (seq.length === 1 ? keys.length === 0 : true);
  }), { seed: 1103, numRuns: 40 });
});

test('index.html CSP gets media-src self and nothing else changed; no inline style or innerHTML in the new modules', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
  const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)[1];
  assert.match(csp, /media-src 'self';/);
  assert.doesNotMatch(csp, /media-src[^;]*blob:/);
  assert.match(csp, /^default-src 'none'; script-src 'self' https:\/\/cdn\.jsdelivr\.net 'sha256-[^']+'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; media-src 'self'; connect-src /);
  for (const f of ['travel_controller.js', 'travel_ui.js']) {
    const src = readFileSync(new URL(`../../js/cinematic/${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /innerHTML|insertAdjacentHTML|\.style\.|setAttribute\('style'/);
  }
});
