// SD-11 Phase 5: ending cinematic lifecycle. Pure (no DOM): video, scene, image loading, audio preference, timers, storage and the
// clock are injected, so it is tested without a browser. It never calls the API and never changes room state; a failed or skipped
// cinematic can only reveal the resting presentation sooner.
//
// Resolution: the ending is ONLY the server's rooms.ending_code, handed to observe() as `code` and looked up with endingCinematic().
// Nothing here computes or infers an ending. An unknown or missing code does nothing (no cinematic) until a known one arrives.
//
// Start condition: the Mission 5 reveal is on screen (`final`), the code is known and the Ships AI terminal transmission has finished
// or been skipped (`terminalDone`), plus a short reading beat: at least MIN_READ_MS after the reveal was first seen and
// AFTER_TERMINAL_MS after the terminal finished. A reveal without a terminal waits only MIN_READ_MS.
//
// Once: the key `${roomId}:ending:${code}` is remembered in memory and in storage (localStorage in the browser) when the cinematic
// starts. Any later observe (re-render, Realtime update, refresh, returning from the journal) with a remembered key goes straight to
// the resting presentation. One client's state never touches the other's.
//
// Phases: 'idle' | 'hud-out' (mission HUD fades) | 'cockpit-out' (cockpit, glass, dashboard and scene ambience fade, dark tint rises)
// | 'loading' (external view, video starting) | 'playing' | 'settling' (video stopped on its last frame, resting image decoded and
// swapped in) | 'resting' (presentation). The presentation reveals in steps: 1 title, 2 destination, 3 text, 4 journal button.
import { endingCinematic as defaultEndingCinematic, safeAssetUrl } from './manifest.js';
import { fadeGain } from './travel_controller.js';

export const PHASES = Object.freeze(['idle', 'hud-out', 'cockpit-out', 'loading', 'playing', 'settling', 'resting']);
export const HUD_OUT_MS = 500;
export const COCKPIT_OUT_MS = 900;
export const SAFETY_MARGIN_MS = 4000;
export const STALL_MS = 3000;
export const SETTLE_WAIT_MS = 3000;
export const MIN_READ_MS = 4000;
export const AFTER_TERMINAL_MS = 1500;
/** Delay after the resting frame is shown before step 1..4 (title, destination, text, journal button). */
export const STEP_DELAYS_MS = Object.freeze([0, 700, 1400, 2200]);
export const STORAGE_PREFIX = 'tsos.ending.v1:';

const noop = () => {};

export const endingKey = (roomId, code) => `${roomId}:ending:${code}`;

export function createEndingController(deps = {}) {
  const lookup = deps.endingCinematic ?? defaultEndingCinematic;
  const video = deps.video;
  const scene = deps.scene;
  const loadImage = deps.loadImage ?? (() => Promise.resolve(null));
  const audio = deps.audio ?? { muted: () => true, canUnmute: () => false, volume: () => 1, stop: noop };
  const setT = deps.setTimeout ?? globalThis.setTimeout.bind(globalThis);
  const clearT = deps.clearTimeout ?? globalThis.clearTimeout.bind(globalThis);
  const now = deps.now ?? (() => Date.now());
  const storage = deps.storage ?? null;
  const reducedMotion = deps.reducedMotion ?? (() => false);
  const hidden = deps.hidden ?? (() => false);
  const canStart = deps.canStart ?? (() => true); // the mission stage must be on screen
  const onPhase = deps.onPhase ?? noop;
  const onStep = deps.onStep ?? noop;

  const played = new Set();
  let roomId = null;
  let phase = 'idle';
  let step = 0;
  let current = null; // { code, entry, key } once an ending owns the view
  let run = null;
  let runId = 0;
  let startTimer = null;
  let stepTimers = [];
  let firstFinalAt = null;
  let doneAt = null;
  let lastInput = null;

  const safe = (fn) => { try { return fn(); } catch { return undefined; } };
  const stored = (key) => { try { return storage?.getItem(STORAGE_PREFIX + key) === '1'; } catch { return false; } };
  const remember = (key) => {
    played.add(key);
    try { storage?.setItem(STORAGE_PREFIX + key, '1'); } catch { /* storage may be blocked */ }
  };
  const setPhase = (next, info = {}) => {
    if (phase === next) return;
    phase = next;
    safe(() => onPhase(next, { ...info, code: current?.code ?? null }));
  };
  const setStep = (n) => { if (step !== n) { step = n; safe(() => onStep(n)); } };
  const clearStart = () => { if (startTimer !== null) { clearT(startTimer); startTimer = null; } };
  const clearSteps = () => { stepTimers.forEach((t) => clearT(t)); stepTimers = []; };

  function clearRun(r) {
    if (!r) return;
    for (const t of r.timers) clearT(t);
    r.timers.length = 0;
    for (const off of r.offs) safe(off);
    r.offs.length = 0;
  }

  function teardown() {
    clearStart();
    clearSteps();
    if (run) { const r = run; run = null; clearRun(r); safe(() => video?.hide()); safe(() => video?.unload()); safe(() => audio.stop?.()); }
    current = null;
    setStep(0);
    setPhase('idle');
  }

  function showPresentation(instant) {
    clearSteps();
    if (instant) { setStep(4); return; }
    STEP_DELAYS_MS.forEach((delay, i) => {
      if (delay === 0) setStep(1);
      else stepTimers.push(setT(() => setStep(i + 1), delay));
    });
  }

  function toResting(r, instant) {
    if (run !== r) return;
    clearRun(r);
    run = null;
    safe(() => video?.hide());
    safe(() => video?.unload());
    setPhase('resting', { instant, reason: r.reason });
    showPresentation(instant);
  }

  // Stop on the last shown frame, decode and swap in the resting image, then present. Always ends in 'resting'.
  async function settle(r, reason, instant = false) {
    if (run !== r || r.settling) return;
    r.settling = true;
    r.reason = reason;
    clearRun(r);
    safe(() => video?.setVolume(0));
    safe(() => video?.pause());
    safe(() => audio.stop?.());
    setPhase('settling', { reason });
    let waitTimer = null;
    const cap = new Promise((resolve) => { waitTimer = setT(resolve, SETTLE_WAIT_MS); });
    try {
      const swap = (async () => {
        await Promise.resolve(r.imageReady).catch(noop); // decoded copy first, so the swap below is a cache hit
        await scene.showDestination(r.env);
      })();
      await Promise.race([swap.catch(noop), cap]);
    } catch { /* progression never waits on art */ }
    if (waitTimer !== null) clearT(waitTimer);
    toResting(r, instant);
  }

  function startVideo(r) {
    const url = safeAssetUrl(r.entry.src);
    if (!url) { settle(r, 'bad-url'); return; }
    const wantSound = !safe(() => audio.muted()) && Boolean(safe(() => audio.canUnmute()));
    let started = false;
    const begin = () => {
      if (run !== r || r.settling) return;
      started = true;
      safe(() => video.setVolume(0));
      safe(() => video.show());
      setPhase('playing', { withSound: r.withSound });
      let lastT = -1;
      const stopTick = video.tick((timeMs) => {
        if (run !== r || r.settling) return;
        if (timeMs > lastT) {
          lastT = timeMs;
          if (r.stallTimer) { clearT(r.stallTimer); r.stallTimer = null; }
        }
        if (r.withSound) {
          const master = Number(safe(() => audio.volume()));
          safe(() => video.setVolume(fadeGain(timeMs, r.entry.endTimeMs) * (Number.isFinite(master) ? master : 1)));
        }
        if (timeMs >= r.entry.endTimeMs) settle(r, 'ended');
      });
      r.offs.push(stopTick);
    };
    const attempt = (muted) => {
      r.withSound = !muted;
      return Promise.resolve().then(() => video.play(url, { muted }));
    };
    attempt(!wantSound)
      .catch((err) => (wantSound ? attempt(true) : Promise.reject(err))) // unmuted autoplay blocked: play muted instead
      .then(() => begin(), () => settle(r, 'play-failed'));
    r.offs.push(video.onEvent((type) => {
      if (run !== r || r.settling) return;
      if (type === 'ended') settle(r, 'ended');
      else if (type === 'error') settle(r, 'error');
      else if ((type === 'stalled' || type === 'waiting') && started && !r.stallTimer) {
        r.stallTimer = setT(() => { r.stallTimer = null; if (run === r && !r.settling) settle(r, 'stalled'); }, STALL_MS);
        r.timers.push(r.stallTimer);
      } else if (type === 'playing' || type === 'timeupdate') {
        if (r.stallTimer) { clearT(r.stallTimer); r.stallTimer = null; }
      }
    }));
  }

  function makeRun(entry, key, env) {
    runId += 1;
    const r = { id: runId, key, entry, env, timers: [], offs: [], settling: false, reason: null, withSound: false, stallTimer: null };
    run = r;
    const url = safeAssetUrl(entry.restingImage);
    r.imageReady = url ? Promise.resolve().then(() => loadImage(url)).catch(noop) : Promise.resolve();
    return r;
  }
  const envFor = (entry) => ({
    image: entry.restingImage, size: entry.size, ambientPreset: entry.ambientPreset ?? null,
    fallback: { image: entry.restingImage, painterId: 'elysium' },
  });

  // Straight to the resting presentation (remembered key, reduced motion, no video support).
  function direct(entry, key, reason) {
    const r = makeRun(entry, key, envFor(entry));
    settle(r, reason, true);
  }

  function begin(entry, key) {
    remember(key);
    if (reducedMotion() || !video) { direct(entry, key, reducedMotion() ? 'reduced-motion' : 'no-video'); return; }
    const r = makeRun(entry, key, envFor(entry));
    safe(() => audio.stop?.()); // travel and terminal sounds never overlap the ending footage
    r.timers.push(setT(() => settle(r, 'timeout'), HUD_OUT_MS + COCKPIT_OUT_MS + entry.durationMs + SAFETY_MARGIN_MS));
    setPhase('hud-out');
    r.timers.push(setT(() => {
      if (run !== r || r.settling) return;
      setPhase('cockpit-out');
      r.timers.push(setT(() => {
        if (run !== r || r.settling) return;
        setPhase('loading');
        startVideo(r);
      }, COCKPIT_OUT_MS));
    }, HUD_OUT_MS));
  }

  function observe(input = {}) {
    lastInput = input;
    const { roomId: room, final, code, terminalDone } = input;
    if (room !== roomId) { teardown(); roomId = room ?? null; firstFinalAt = null; doneAt = null; }
    if (!room || !final) {
      if (phase !== 'idle') teardown();
      clearStart();
      firstFinalAt = null; doneAt = null;
      return phase;
    }
    if (firstFinalAt === null) firstFinalAt = now(); // the reveal counts as seen even before the code arrives
    const entry = lookup(code);
    if (!entry) return phase; // unknown or not yet arrived: keep the existing status text, no cinematic
    if (phase !== 'idle') return phase; // once: the ending in progress owns the view
    const key = endingKey(room, code);
    current = { code, entry, key };
    if (played.has(key) || stored(key)) { clearStart(); direct(entry, key, 'remembered'); return phase; }
    current = null;
    if (!terminalDone) { doneAt = null; clearStart(); return phase; }
    if (doneAt === null) doneAt = now();
    if (hidden() || !canStart()) { clearStart(); return phase; } // starts when the tab is visible and the stage is on screen again
    const wait = Math.max(firstFinalAt + MIN_READ_MS, doneAt + AFTER_TERMINAL_MS) - now();
    if (wait > 0) {
      if (startTimer === null) startTimer = setT(() => { startTimer = null; if (lastInput) observe(lastInput); }, wait);
      return phase;
    }
    clearStart();
    current = { code, entry, key };
    begin(entry, key);
    return phase;
  }

  return {
    observe,
    phase: () => phase,
    step: () => step,
    /** True while an ending owns the view (anything except idle). */
    active: () => phase !== 'idle',
    /** True while the cinematic itself is running (not idle, not resting). */
    isBusy: () => phase !== 'idle' && phase !== 'resting',
    current: () => current,
    playedKeys: () => Array.from(played),
    /** Local skip: jump to the resting presentation. Nothing is sent anywhere. */
    skip() { if (run && !run.settling) settle(run, 'skipped', false); },
    /** The mission stage left the screen mid-cinematic (journal, log): stop and show the resting state when it returns. */
    interrupt() { if (run && !run.settling) settle(run, 'interrupted', true); },
    visibilityChanged(isHidden) {
      if (isHidden) { if (run && !run.settling) settle(run, 'hidden', true); return; }
      if (lastInput) observe(lastInput);
    },
    reset() { teardown(); roomId = null; firstFinalAt = null; doneAt = null; lastInput = null; },
  };
}
