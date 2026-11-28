// Ship's AI terminal panel and its animation controller (SD-10, task 10.2).
// mount() rebuilds the reveal view on every poll, so animation state lives here, outside the rendered tree, keyed by
// animationKey(). A re-render asks the controller for the current text, so it never restarts or flashes. Timing and
// sound are local presentation only: nothing is sent to the server and no control is gated on the animation.
import { el, on } from './render.js';
import { prefersReducedMotion } from './scene/capability.js';
import { createTerminalAudio } from './terminal_audio.js';
import { animationKey, normalizeComments, revealAt } from './terminal_view.js';

export const TICK_INTERVAL_MS = 40;
export const SOUND_EVERY_CHUNKS = 6;
const MAX_MISSES = 25; // ticks to wait for the panel to appear in the DOM before giving up

const ROOT_ID = 'ships-ai-terminal';

function lineClass(shown, index, active) {
  if (!shown) return 'terminal-line is-pending';
  return index === active ? 'terminal-line is-active' : 'terminal-line is-done';
}

export function createTerminalController({
  clock = () => Date.now(),
  setTimer = (fn, ms) => setTimeout(fn, ms),
  clearTimer = (id) => clearTimeout(id),
  audio = null,
  reducedMotion = () => prefersReducedMotion(),
  getDocument = () => globalThis.document,
  notify = () => {},
} = {}) {
  let state = null; // { key, comments, startedAt, done, timer, seen, misses, lastStarted, lastChunks }
  let notifier = notify;
  const played = new Set(); // a key animates at most once per page load

  const doc = () => { try { return getDocument(); } catch { return null; } };

  function current() {
    if (!state) return revealAt([], 0);
    if (state.done) return revealAt(state.comments, 0, { reducedMotion: true });
    if (state.startedAt === null) return revealAt(state.comments, 0); // waiting for the tab to be visible
    return revealAt(state.comments, clock() - state.startedAt);
  }

  function paint(view) {
    const d = doc();
    if (!d?.getElementById || !state) return;
    state.comments.forEach((text, i) => {
      const item = d.getElementById(`terminal-item-${i}`);
      const visual = d.getElementById(`terminal-text-${i}`);
      if (!item || !visual) return;
      const cls = lineClass(view.lines[i], i, view.activeIndex);
      if (item.getAttribute('class') !== cls) item.setAttribute('class', cls);
      if (visual.textContent !== view.lines[i]) visual.textContent = view.lines[i];
    });
  }

  function clearPending() {
    if (state?.timer != null) clearTimer(state.timer);
    if (state) state.timer = null;
  }

  function finish({ chime, refocus }) {
    if (!state || state.done) return;
    clearPending();
    state.done = true;
    if (audio) audio.stop();
    paint(current());
    if (chime && audio) audio.chime();
    notifier();
    if (refocus) doc()?.getElementById?.(ROOT_ID)?.focus?.();
  }

  // The reveal was left (mission change, other screen): stop quietly, no re-render.
  function abandon() {
    if (!state || state.done) return;
    clearPending();
    state.done = true;
    if (audio) audio.stop();
  }

  function tick() {
    const s = state;
    if (!s || s.done) return;
    s.timer = null;
    const d = doc();
    const present = Boolean(d?.getElementById?.(ROOT_ID));
    if (present) s.seen = true;
    else if (s.seen || (s.misses += 1) > MAX_MISSES) { abandon(); return; }
    const view = current();
    if (view.done) { finish({ chime: true, refocus: false }); return; }
    if (present) {
      paint(view);
      const crossed = Math.floor(view.chunks / SOUND_EVERY_CHUNKS) > Math.floor(s.lastChunks / SOUND_EVERY_CHUNKS);
      if (audio && (view.started > s.lastStarted || crossed)) audio.tick();
      s.lastStarted = view.started;
      s.lastChunks = view.chunks;
    }
    s.timer = setTimer(tick, TICK_INTERVAL_MS);
  }

  function ensure(key, comments) {
    if (state?.key === key) return;
    abandon();
    const lines = normalizeComments(comments);
    const fresh = !played.has(key);
    played.add(key);
    let reduced = false;
    try { reduced = Boolean(reducedMotion()); } catch { reduced = false; }
    // A reveal that arrives in a hidden tab (for example the partner's window during two-tab play) must not run its
    // clock unseen: it would be finished by the time the tab is shown. Start the clock when the tab becomes visible.
    const waiting = doc()?.hidden === true;
    state = {
      key, comments: lines, startedAt: waiting ? null : clock(), done: !fresh || reduced || lines.length === 0,
      timer: null, seen: false, misses: 0, lastStarted: 0, lastChunks: 0,
    };
    if (!state.done && !waiting) state.timer = setTimer(tick, TICK_INTERVAL_MS);
  }

  function visible() {
    if (!state || state.done || state.startedAt !== null) return;
    state.startedAt = clock();
    state.misses = 0;
    state.timer = setTimer(tick, TICK_INTERVAL_MS);
  }

  function skip() { finish({ chime: false, refocus: true }); }
  function hidden() { finish({ chime: false, refocus: false }); }

  function buildPanel(roomId, missionNumber, comments) {
    ensure(animationKey(roomId, missionNumber, comments), comments);
    const view = current();
    const root = el('div', undefined, { id: ROOT_ID, class: 'terminal', tabindex: '-1' });
    const bar = el('div', undefined, { class: 'terminal-bar' });
    bar.append(el('span', 'SHIP AI // TRANSMISSION', { class: 'terminal-title', 'aria-hidden': 'true' }));
    if (audio) {
      const muted = audio.isMuted();
      const mute = el('button', muted ? 'Sound off' : 'Sound on', {
        type: 'button', id: 'terminal-mute', class: 'terminal-btn',
        'aria-pressed': String(muted), 'aria-label': 'Mute terminal sounds',
      });
      on(mute, 'click', () => { audio.unlock(); audio.toggleMuted(); notifier(); });
      bar.append(mute);
    }
    if (!state.done) {
      const skipBtn = el('button', 'Skip transmission', { type: 'button', id: 'skip-transmission', class: 'terminal-btn' });
      on(skipBtn, 'click', () => { audio?.unlock(); skip(); });
      bar.append(skipBtn);
    }
    const list = el('ul', undefined, { id: 'ships-ai-list', class: 'ships-ai terminal-screen', role: 'list', 'aria-label': 'Ships AI comments' });
    state.comments.forEach((text, i) => {
      const item = el('li', undefined, { id: `terminal-item-${i}`, class: lineClass(view.lines[i], i, view.activeIndex) });
      item.append(
        el('span', text, { id: `terminal-full-${i}`, class: 'sr-only' }),
        el('span', view.lines[i], { id: `terminal-text-${i}`, class: 'terminal-text', 'aria-hidden': 'true' }),
        el('span', undefined, { class: 'terminal-cursor', 'aria-hidden': 'true' }),
      );
      list.append(item);
    });
    root.append(bar, list);
    return root;
  }

  return {
    buildPanel, skip, hidden, visible, ensure, current, audio,
    setNotifier(fn) { notifier = typeof fn === 'function' ? fn : () => {}; },
    isDone: () => !state || state.done,
    cancel: abandon,
  };
}

let shared = null;
function sharedController() {
  if (!shared) shared = createTerminalController({ audio: createTerminalAudio() });
  return shared;
}

/** The shared terminal audio (mute preference, volume, gesture unlock). SD-11 11.3 reads it for the transition video's sound. */
export function terminalAudio() {
  return sharedController().audio ?? null;
}

/** SD-11 11.5: true when the current Ships AI transmission has finished or been skipped (or none has been built). */
export function terminalIsDone() {
  return sharedController().isDone();
}

export function buildShipsAiTerminal(roomId, missionNumber, comments) {
  return sharedController().buildPanel(roomId, missionNumber, comments);
}

export function setTerminalNotifier(fn) {
  sharedController().setNotifier(fn);
}

// Browsers only allow audio after a gesture, so the first click or key press anywhere unlocks the audio context.
// A hidden tab completes the reveal at once and stops sound.
export function installTerminalGlobals(documentRef = globalThis.document) {
  if (!documentRef?.addEventListener) return;
  const unlock = () => {
    documentRef.removeEventListener('pointerdown', unlock, true);
    documentRef.removeEventListener('keydown', unlock, true);
    documentRef.removeEventListener('click', unlock, true);
    sharedController().audio?.unlock();
  };
  documentRef.addEventListener('pointerdown', unlock, true);
  documentRef.addEventListener('keydown', unlock, true);
  documentRef.addEventListener('click', unlock, true);
  documentRef.addEventListener('visibilitychange', () => {
    if (documentRef.hidden) sharedController().hidden();
    else sharedController().visible();
  });
}
