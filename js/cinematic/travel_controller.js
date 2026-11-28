// SD-11 Phase 3: mission transition video lifecycle. Pure (no DOM): the video element, the scene shell, image loading, audio
// preference, timers, storage and the clock are all injected, so it is tested without a browser. It never calls the API and
// never changes room state; a failed or skipped transition can only reveal the destination frame sooner, never block progression.
//
// A transition starts only when observe() sees the committed mission number go from N to N+1 for a room it already had a
// baseline for. The first snapshot after load, a reconnect, a late join, a stale snapshot, a repeated render or a Realtime nudge
// only set or keep the baseline. The key `${roomId}:${season}:${from}->${to}` is remembered in memory and in sessionStorage.
//
// Phases: 'idle' | 'out' (local player pressed Continue: HUD fades out, server not yet confirmed) | 'loading' (HUD hidden, video
// not yet showing) | 'playing' (video running, engine vibration on the cockpit) | 'settling' (video stopped on its last frame, waiting for the destination
// image to be decoded and swapped in). Leaving 'settling' always returns to 'idle', which fades the HUD back in.
import { transitionInto as defaultTransitionInto, environmentFor as defaultEnvironmentFor, safeAssetUrl } from './manifest.js';

export const PHASES = Object.freeze(['idle', 'out', 'loading', 'playing', 'settling']);
export const DEPART_TIMEOUT_MS = 8000;
export const SAFETY_MARGIN_MS = 4000;   // video duration + this = overall cap per transition
export const STALL_MS = 3000;           // time without progress (after a stalled/waiting event) before falling back
export const SETTLE_WAIT_MS = 3000;     // longest wait for the destination image to be swapped in
export const AUDIO_FADE_MS = 300;
export const STORAGE_PREFIX = 'tsos.travel.v1:';

const noop = () => {};

export function travelKey(roomId, season, from, to) {
  return `${roomId}:${season}:${from}->${to}`;
}

/** Volume (0..1, before the master volume) for a given playback time: linear fade in and out over AUDIO_FADE_MS. */
export function fadeGain(timeMs, endMs, fadeMs = AUDIO_FADE_MS) {
  if (!Number.isFinite(timeMs) || !Number.isFinite(endMs) || endMs <= 0) return 0;
  const up = Math.min(1, Math.max(0, timeMs) / fadeMs);
  const down = Math.min(1, Math.max(0, endMs - timeMs) / fadeMs);
  return Math.min(up, down);
}

/**
 * deps:
 *   season, transitionInto(season, n), environmentFor(season, n)       manifest lookups (defaults from manifest.js)
 *   video  { preload(url), play(url, {muted}) -> Promise, timeMs(), pause(), show(), hide(), unload(), setVolume(v), setMuted(b),
 *            onEvent(fn) -> off, tick(fn) -> cancel }                    video adapter
 *   scene  { showDestination(env) -> Promise }                          swaps in the decoded destination image
 *   loadImage(url) -> Promise                                           preload + decode
 *   audio  { muted(), canUnmute(), volume(), stop() }                   user preference and gesture state
 *   setTimeout, clearTimeout, storage, reducedMotion(), hidden(), onPhase(phase, info)
 */
export function createTravelController(deps = {}) {
  const season = deps.season ?? 'elysium';
  const transitionInto = deps.transitionInto ?? defaultTransitionInto;
  const environmentFor = deps.environmentFor ?? defaultEnvironmentFor;
  const video = deps.video;
  const scene = deps.scene;
  const loadImage = deps.loadImage ?? (() => Promise.resolve(null));
  const audio = deps.audio ?? { muted: () => true, canUnmute: () => false, volume: () => 1, stop: noop };
  const setT = deps.setTimeout ?? globalThis.setTimeout.bind(globalThis);
  const clearT = deps.clearTimeout ?? globalThis.clearTimeout.bind(globalThis);
  const reducedMotion = deps.reducedMotion ?? (() => false);
  const hidden = deps.hidden ?? (() => false);
  const onPhase = deps.onPhase ?? noop;
  const storage = deps.storage ?? null;

  const played = new Set();
  let roomId = null;
  let seen = null;
  let phase = 'idle';
  let run = null; // { id, key, tr, env, to, timers, offs, ended }
  let runId = 0;
  let departTimer = null;
  let preloadedUrl = null;

  const stored = (key) => { try { return storage?.getItem(STORAGE_PREFIX + key) === '1'; } catch { return false; } };
  const remember = (key) => {
    played.add(key);
    try { storage?.setItem(STORAGE_PREFIX + key, '1'); } catch { /* storage may be blocked */ }
  };
  const setPhase = (next, info = {}) => {
    if (phase === next) return;
    phase = next;
    try { onPhase(next, info); } catch { /* presentation only */ }
  };
  const clearDepart = () => { if (departTimer !== null) { clearT(departTimer); departTimer = null; } };
  const safe = (fn) => { try { return fn(); } catch { return undefined; } };

  function clearRun(r) {
    if (!r) return;
    for (const t of r.timers) clearT(t);
    r.timers.length = 0;
    for (const off of r.offs) safe(off);
    r.offs.length = 0;
  }

  // Always ends in idle, so the HUD fades back in whatever happened.
  function finish(r) {
    if (run !== r) return;
    clearRun(r);
    run = null;
    safe(() => video.hide());
    safe(() => video.unload());
    preloadedUrl = null;
    setPhase('idle', { reason: r.reason });
  }

  // Stop the video on its last shown frame, wait for the destination image to be decoded, swap it in, then finish.
  // The video stays visible until the swap has completed, so there is never a black or empty frame.
  async function settle(r, reason) {
    if (run !== r || r.settling) return;
    r.settling = true;
    r.reason = reason;
    for (const t of r.timers) clearT(t);
    r.timers.length = 0;
    for (const off of r.offs) safe(off);
    r.offs.length = 0;
    safe(() => video.setVolume(0));
    safe(() => video.pause());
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
    } catch { /* fall through: progression never waits on art */ }
    if (waitTimer !== null) clearT(waitTimer);
    finish(r);
  }

  function startVideo(r) {
    const url = safeAssetUrl(r.tr.src);
    if (!url) { settle(r, 'bad-url'); return; }
    const wantSound = !safe(() => audio.muted()) && Boolean(safe(() => audio.canUnmute()));
    let started = false;
    const begin = () => {
      if (run !== r || r.settling) return;
      started = true;
      safe(() => video.setVolume(0));
      safe(() => video.show());
      setPhase('playing', { from: r.from, to: r.to, withSound: r.withSound });
      let lastT = -1;
      const stopTick = video.tick((timeMs) => {
        if (run !== r || r.settling) return;
        if (timeMs > lastT) {
          lastT = timeMs;
          if (r.stallTimer) { clearT(r.stallTimer); r.stallTimer = null; }
        }
        if (r.withSound) {
          const master = Number(safe(() => audio.volume()));
          safe(() => video.setVolume(fadeGain(timeMs, r.tr.endTimeMs) * (Number.isFinite(master) ? master : 1)));
        }
        if (timeMs >= r.tr.endTimeMs) settle(r, 'ended');
      });
      r.offs.push(stopTick);
    };
    const attempt = (muted) => {
      r.withSound = !muted;
      return Promise.resolve().then(() => video.play(url, { muted }));
    };
    const first = attempt(!wantSound);
    first.catch((err) => (wantSound ? attempt(true) : Promise.reject(err))) // unmuted autoplay blocked: play muted instead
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

  function start(from, to) {
    const key = travelKey(roomId, season, from, to);
    if (played.has(key) || stored(key)) { setPhase('idle'); return; }
    remember(key);
    const tr = transitionInto(season, to);
    const env = environmentFor(season, to);
    if (!tr || !env || to !== from + 1 || reducedMotion() || hidden() || !video) { clearDepart(); setPhase('idle', { reason: 'no-video' }); return; }
    clearDepart();
    runId += 1;
    const r = { id: runId, key, from, to, tr, env, timers: [], offs: [], settling: false, reason: null, withSound: false, stallTimer: null };
    run = r;
    // Decode the destination while the video plays.
    const url = safeAssetUrl(env.image);
    r.imageReady = url ? Promise.resolve().then(() => loadImage(url)).catch(noop) : Promise.resolve();
    r.timers.push(setT(() => settle(r, 'timeout'), tr.durationMs + SAFETY_MARGIN_MS));
    safe(() => audio.stop?.()); // no other sound overlaps the travel ambience (the terminal ticks are the only audio in the app)
    setPhase('loading', { from, to });
    startVideo(r);
  }

  return {
    phase: () => phase,
    isBusy: () => phase !== 'idle',
    from: () => run?.from ?? null,
    to: () => run?.to ?? null,
    playedKeys: () => Array.from(played),

    /** Feed the committed mission number. Safe on every render, duplicate Realtime snapshot and stale snapshot. */
    observe(room, mission) {
      if (!Number.isInteger(mission) || mission < 1) return phase;
      if (room !== roomId) {
        if (run) { const r = run; r.reason = 'room-change'; finish(r); }
        clearDepart();
        roomId = room; seen = mission; setPhase('idle');
        return phase;
      }
      if (seen === null) { seen = mission; return phase; }
      if (mission <= seen) return phase; // same, or stale: never lower the high-water mark
      const from = seen;
      seen = mission;
      if (run) { const r = run; r.reason = 'superseded'; finish(r); }
      start(from, mission);
      return phase;
    },
    /** The local player pressed Continue: fade the HUD out until the server confirms (or the timeout passes). */
    depart(room) {
      if (reducedMotion() || room !== roomId || phase !== 'idle') return;
      setPhase('out');
      clearDepart();
      departTimer = setT(() => { departTimer = null; if (phase === 'out') setPhase('idle', { reason: 'depart-timeout' }); }, DEPART_TIMEOUT_MS);
    },
    /** The advance request failed. */
    cancelDepart() { if (phase === 'out') { clearDepart(); setPhase('idle', { reason: 'cancelled' }); } },
    /** Skip: local only. Jump to the destination frame. */
    skip() { if (run && !run.settling) settle(run, 'skipped'); },
    /** Hidden tab during travel: pause and jump to the destination (documented choice: no resume). */
    visibilityChanged(isHidden) {
      if (isHidden && run && !run.settling) settle(run, 'hidden');
    },
    /**
     * After a mission reveal is on screen, warm the NEXT transition only. Any other time nothing is preloaded.
     * Returns the preloaded url or null.
     */
    prepareNext(room, mission, revealed) {
      if (!revealed || reducedMotion() || hidden() || room !== roomId || !Number.isInteger(mission) || run) return null;
      const tr = transitionInto(season, mission + 1);
      const url = tr ? safeAssetUrl(tr.src) : null;
      if (!url) return null;
      if (preloadedUrl !== url) { preloadedUrl = url; safe(() => video.preload(url)); }
      return url;
    },
    reset() {
      if (run) { const r = run; r.reason = 'reset'; finish(r); }
      clearDepart();
      roomId = null; seen = null; preloadedUrl = null;
      setPhase('idle');
    },
  };
}
