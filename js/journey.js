// PROP-02 cinematic journey controller. Presentation only: it never calls the API and never changes room state.
// It is fed the authoritative mission number from each rendered snapshot (observe) and, for the player who clicked Continue,
// a departure hint (depart). A journey starts only when a snapshot shows the mission number increased beyond what this page
// has already seen. The first snapshot after load only sets the baseline, so reloads, reconnects and late joins never replay.
import { JOURNEY_MS, DEPART_TIMEOUT_MS } from './elysium_fx.js';
/**
 * deps: { setTimeout, clearTimeout, reducedMotion(): boolean, hidden(): boolean, onChange(): void, duration, departTimeout }.
 * phase() is 'idle' | 'departing' | 'flying'. from() and to() are mission numbers while flying, else null.
 */
export function createJourney(deps = {}) {
  const {
    setTimeout: setT = globalThis.setTimeout?.bind(globalThis),
    clearTimeout: clearT = globalThis.clearTimeout?.bind(globalThis),
    reducedMotion = () => false,
    hidden = () => false,
    onChange = () => {},
    duration = JOURNEY_MS,
    departTimeout = DEPART_TIMEOUT_MS,
  } = deps;
  let roomId = null;
  let seen = null; // highest mission number observed in this room
  let phase = 'idle';
  let from = null;
  let to = null;
  let timer = null;
  const stop = () => { if (timer !== null) { clearT(timer); timer = null; } };
  // Silent transitions (observe, depart, cancelDepart) happen while the caller is already rendering, so they must not
  // re-enter the renderer. Timer and Skip transitions notify.
  const set = (next, a = null, b = null, notify = false) => {
    const changed = phase !== next || from !== a || to !== b;
    phase = next; from = a; to = b;
    if (changed && notify) onChange();
  };
  const finish = (notify = true) => { stop(); set('idle', null, null, notify); };
  return {
    phase: () => phase,
    from: () => from,
    to: () => to,
    /** Feed the committed mission number. Safe to call on every render and for every duplicate Realtime snapshot. */
    observe(room, mission) {
      if (!Number.isInteger(mission) || mission < 1) return phase;
      if (room !== roomId) { stop(); roomId = room; seen = mission; set('idle'); return phase; }
      if (seen === null) { seen = mission; return phase; }
      if (mission < seen) return phase; // a stale snapshot must never lower the high-water mark, or the next one would replay
      if (mission === seen) return phase;
      const previous = seen;
      seen = mission;
      stop();
      if (reducedMotion() || hidden()) { set('idle'); return phase; }
      set('flying', previous, mission);
      timer = setT(() => finish(true), duration);
      return phase;
    },
    /** The local player pressed Continue: tuck the HUD away until the server confirms (or the timeout passes). */
    depart(room) {
      if (reducedMotion() || room !== roomId || phase === 'flying') return;
      stop();
      set('departing');
      timer = setT(() => finish(true), departTimeout);
    },
    /** The advance request failed. */
    cancelDepart() { if (phase === 'departing') finish(false); },
    /** Skip control: end the flight at once. The next question was already committed, so nothing else changes. */
    skip() { if (phase === 'flying') finish(); },
    reset() { stop(); roomId = null; seen = null; set('idle'); },
  };
}
