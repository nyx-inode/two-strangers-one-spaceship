// Synthesised terminal sounds (SD-10, task 10.2). Web Audio only: no files, no dependency.
// Audio stays silent until unlock() runs from a user gesture, and never forces a suspended context.
// The mute and volume state is deliberately generic so later shared audio controls can reuse it.
import { prefersReducedMotion } from './scene/capability.js';

export const MUTE_KEY = 'tsos.audio.muted';
export const MIN_TICK_GAP_MS = 110;
export const TICK_PEAK = 0.04;
export const CHIME_PEAK = 0.06; // both stay under 0.08 even at full master volume

const defaultFactory = () => {
  const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
  return Ctor ? new Ctor() : null;
};
const defaultClock = () => (globalThis.performance?.now ? globalThis.performance.now() : Date.now());
const defaultStorage = () => {
  try { return globalThis.localStorage ?? null; } catch { return null; }
};

export function createTerminalAudio({
  audioContextFactory = defaultFactory,
  clock = defaultClock,
  storage = defaultStorage(),
  random = Math.random,
  reducedMotion = () => prefersReducedMotion(),
} = {}) {
  let ctx = null;
  let master = null;
  let unlocked = false;
  let volume = 1;
  let lastTickAt = -Infinity;
  const active = new Set();

  let muted = false;
  try { muted = storage?.getItem(MUTE_KEY) === '1'; } catch { muted = false; }

  function ensureContext() {
    if (!unlocked) return null;
    if (ctx) return ctx;
    try {
      ctx = audioContextFactory();
      if (!ctx) return null;
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
    } catch {
      ctx = null;
      master = null;
    }
    return ctx;
  }

  function canPlay() {
    if (muted || !unlocked) return false;
    let silent = true;
    try { silent = Boolean(reducedMotion()); } catch { silent = false; }
    return !silent && Boolean(ensureContext()) && ctx.state === 'running';
  }

  function tone({ freq, start, duration, peak, type }) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.005);
    gain.gain.linearRampToValueAtTime(0, start + duration);
    osc.connect(gain);
    gain.connect(master);
    const entry = { osc, gain };
    active.add(entry);
    osc.onended = () => {
      active.delete(entry);
      try { osc.disconnect(); gain.disconnect(); } catch { /* already disconnected */ }
    };
    osc.start(start);
    osc.stop(start + duration + 0.01);
  }

  const api = {
    // Call from a click or key press. Creates the context lazily and asks a suspended one to resume.
    unlock() {
      unlocked = true;
      try {
        ensureContext();
        if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
          const pending = ctx.resume();
          if (pending && typeof pending.catch === 'function') pending.catch(() => {});
        }
      } catch { /* audio is optional */ }
      return Boolean(ctx) && ctx.state === 'running';
    },
    // One short soft tick. Returns true only if a sound was scheduled.
    tick() {
      try {
        if (!canPlay()) return false;
        const now = clock();
        if (now - lastTickAt < MIN_TICK_GAP_MS) return false;
        lastTickAt = now;
        tone({ freq: 1800 + random() * 400, start: ctx.currentTime, duration: 0.03, peak: TICK_PEAK, type: 'triangle' });
        return true;
      } catch { return false; }
    },
    // Gentle two-note completion chime.
    chime() {
      try {
        if (!canPlay()) return false;
        const t = ctx.currentTime;
        tone({ freq: 660, start: t, duration: 0.3, peak: CHIME_PEAK, type: 'sine' });
        tone({ freq: 880, start: t + 0.14, duration: 0.4, peak: CHIME_PEAK, type: 'sine' });
        return true;
      } catch { return false; }
    },
    stop() {
      for (const { osc, gain } of Array.from(active)) {
        try { osc.stop(); } catch { /* not started or already stopped */ }
        try { osc.disconnect(); gain.disconnect(); } catch { /* already disconnected */ }
      }
      active.clear();
    },
    isMuted: () => muted,
    setMuted(value) {
      muted = Boolean(value);
      try { storage?.setItem(MUTE_KEY, muted ? '1' : '0'); } catch { /* storage may be blocked */ }
      if (muted) api.stop();
      return muted;
    },
    toggleMuted() { return api.setMuted(!muted); },
    getVolume: () => volume,
    setVolume(value) {
      const n = Number(value);
      volume = Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : volume;
      if (master) master.gain.value = volume;
      return volume;
    },
    activeCount: () => active.size,
  };
  return api;
}
