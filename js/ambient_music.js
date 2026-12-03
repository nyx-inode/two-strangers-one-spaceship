// Luminous Grove ambient soundtrack: one playback controller per browser session (created once by main.js).
// Rules, not DOM: eligibility from the screen, fade in on start, fade out at completion, mute preference in storage.
// Playback is best effort. A refused or failed play() never throws into gameplay and never retries on its own.
// Captain and Copilot each run their own controller in their own browser. Nothing is synchronised through Supabase.
export const AMBIENT_SRC = 'assets/Audio/luminous-grove.mp3';
export const AMBIENT_VOLUME = 0.25;
export const FADE_IN_MS = 3000;
export const FADE_OUT_MS = 3000;
export const MUTE_STORAGE_KEY = 'tssos.ambientMuted';
const STEP_MS = 50;
const WAIT_GRACE_MS = 500; // silenced() never waits longer than the fade plus this grace, so a stuck fade cannot block a cinematic

export function readMuted(storage) {
  try { return storage?.getItem(MUTE_STORAGE_KEY) === '1'; } catch { return false; }
}

export function writeMuted(storage, muted) {
  try { storage?.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0'); } catch { /* private mode: the preference lasts for this page only */ }
}

/**
 * Creates the controller. Dependencies are injected so the rules can be tested without a browser.
 *   createAudio(src) -> element with play(), pause(), volume, loop, paused and addEventListener()
 *   storage          -> localStorage-like object or null
 *   setTimer/clearTimer, onChange(view) -> refreshes the toggle
 */
export function createAmbientMusic({
  createAudio, storage = null, setTimer = setTimeout, clearTimer = clearTimeout, onChange = () => {},
}) {
  let audio = null;          // created once, on the first play request
  let muted = readMuted(storage);
  let eligible = false;      // the current screen is an adventure screen that wants music
  let wantPlaying = false;   // a start has been requested and no stop, mute or completion came after it
  let phase = 'idle';        // idle | blocked (play refused) | unavailable (audio failed)
  let token = 0;             // bumped by every stop, mute or new start; stale callbacks compare against it
  let fadeTimer = null;
  let fadeTarget = null;     // volume the running fade is heading to (0 for a fade-out), or null
  let waiters = [];

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const audible = () => Boolean(audio) && !audio.paused && audio.volume > 0.001;
  const notify = () => { try { onChange(view()); } catch { /* a UI refresh must never break playback */ } };
  const releaseWaiters = () => { const w = waiters; waiters = []; w.forEach((resolve) => resolve()); };

  function clearFade() {
    if (fadeTimer !== null) clearTimer(fadeTimer);
    fadeTimer = null;
    fadeTarget = null;
  }

  function invalidate() {
    token += 1;
    clearFade();
  }

  function ensureAudio() {
    if (audio) return audio;
    audio = createAudio(AMBIENT_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audio.addEventListener?.('error', () => {
      invalidate();
      wantPlaying = false;
      phase = 'unavailable';
      try { audio.pause(); } catch { /* ignore */ }
      releaseWaiters();
      notify();
    });
    return audio;
  }

  // Linear ramp from the current volume to target. Each tick checks the token, so a stop or mute ends the fade at once.
  function fadeTo(target, ms, after) {
    clearFade();
    fadeTarget = target;
    const mine = token;
    const from = audio.volume;
    const steps = Math.max(1, Math.round(ms / STEP_MS));
    let i = 0;
    const tick = () => {
      fadeTimer = null;
      if (mine !== token || !audio) return;
      i += 1;
      audio.volume = clamp(from + (target - from) * Math.min(1, i / steps));
      if (i >= steps) { fadeTarget = null; after?.(); return; }
      fadeTimer = setTimer(tick, STEP_MS);
    };
    fadeTimer = setTimer(tick, STEP_MS);
  }

  function pauseNow() {
    clearFade();
    try { audio?.pause(); } catch { /* ignore */ }
    if (audio) audio.volume = 0;
    if (phase === 'idle' || phase === 'blocked') phase = 'idle';
    releaseWaiters();
  }

  function start({ explicit = false } = {}) {
    if (muted || phase === 'unavailable') return;
    if (phase === 'blocked' && !explicit) return; // a refused autoplay waits for the listener's own tap
    if (wantPlaying && audio && !audio.paused) return; // already playing: a repeated render must not restart the track
    invalidate();
    ensureAudio();
    wantPlaying = true;
    const mine = token;
    let request;
    try { request = audio.play(); } catch (err) { request = Promise.reject(err); }
    Promise.resolve(request).then(() => {
      if (mine !== token || !wantPlaying || muted) return;
      phase = 'idle';
      fadeTo(AMBIENT_VOLUME, FADE_IN_MS, null);
      notify();
    }, () => {
      if (mine !== token) return; // our own pause or a stop interrupted the request: not an autoplay refusal
      wantPlaying = false;
      phase = 'blocked';
      notify();
    });
  }

  function stop() {
    wantPlaying = false;
    invalidate();
    try { audio?.pause(); } catch { /* ignore */ }
    if (audio) audio.volume = 0;
    if (phase === 'blocked') phase = 'idle';
    releaseWaiters();
  }

  function view() {
    if (phase === 'unavailable') return { state: 'unavailable', label: 'Music unavailable', pressed: false, disabled: true };
    if (muted) return { state: 'muted', label: 'Music off', pressed: false, disabled: false };
    if (phase === 'blocked') return { state: 'blocked', label: 'Tap to play music', pressed: false, disabled: false };
    if (!wantPlaying) return { state: 'paused', label: 'Music paused', pressed: false, disabled: false };
    return { state: 'on', label: 'Music on', pressed: true, disabled: false };
  }

  return {
    /** Called on every render. Idempotent: a repeated call with the same answer changes nothing. */
    setEligible(on) {
      if (on) {
        eligible = true;
        if (!muted) start();
        return;
      }
      if (!eligible && !wantPlaying) return;
      eligible = false;
      stop();
      notify();
    },
    /** Adventure completed: fade out over FADE_OUT_MS, then pause. Nothing restarts it for this room. */
    finish() {
      wantPlaying = false;
      eligible = false;
      if (!audio || audio.paused) { releaseWaiters(); return; }
      if (fadeTarget === 0) return; // already fading out: do not restart the ramp
      clearFade();
      const mine = token;
      fadeTo(0, FADE_OUT_MS, () => { if (mine === token) { pauseNow(); notify(); } });
    },
    /** Resolves when the ambient track is no longer audible. Never waits longer than the fade plus a short grace. */
    silenced() {
      if (!audible()) return Promise.resolve();
      return new Promise((resolve) => {
        waiters.push(resolve);
        setTimer(resolve, FADE_OUT_MS + WAIT_GRACE_MS);
      });
    },
    /** Toggle from the on-screen control. Explicit user gesture: may start playback after an autoplay refusal. */
    toggle() {
      if (phase === 'unavailable') return;
      if (muted) {
        muted = false;
        writeMuted(storage, false);
        if (eligible) start({ explicit: true });
      } else if (phase === 'blocked') {
        start({ explicit: true });
      } else {
        muted = true;
        writeMuted(storage, true);
        stop();
      }
      notify();
    },
    view,
    isMuted: () => muted,
  };
}
