// AIRLOCK controller (SD-12, task 12.3). Owns the polling loop, the in-memory prompt cache and the actions.
// It never logs or persists answers: nothing here touches localStorage, sessionStorage, cookies or the console.
// The server (via the injected `api`) stays the only authority; every phase comes from airlock_view.js and server rows.
import { ERROR_MESSAGES } from '../api.js';
import {
  BEAT_MS, BEAT_REDUCED_MS, askEnd, beginOverride, buildAirlockView, cancelEnd, cancelOverride, checkOverride, clearError,
  clearPrivate, currentRound, editOverride, initialLocal, markBeatDone, markSeenOpen, patchLocal, pickSession, recordBlackBox,
  cancelSpicy, recordLocked, requestSpicy, reviewOverride, roleOf, sealPayload, selectAnswer, setAdult, setAnswerText, setBusy, setError,
  setFollowUps, setHoldDeadline, setOverrideText, setPickLevel, setSpicyAdultConfirmed, toggleExpanded,
} from './airlock_view.js';
import { isAffirmative } from './scales.js';
import {
  MAX_ATTEMPTS, overrideFingerprint, planNext, previousRevealFor, resolveRoundPrompt, seedOf,
} from './airlock_prompt.js';

/** True only when exactly two texts came back and both are "Yes". Individual texts are never kept. */
export function bothYes(texts) {
  return Array.isArray(texts) && texts.length === 2 && texts.every(isAffirmative);
}

function normalise(error) {
  if (error && typeof error === 'object' && error.code && error.message) return error;
  const code = error?.code && ERROR_MESSAGES[error.code] ? error.code : 'unknown';
  return { code, message: ERROR_MESSAGES[code], retryable: code === 'unknown' };
}

export function createAirlockController({
  roomId,
  userId,
  api,
  onChange = () => {},
  now = () => Date.now(),
  timers = {
    setTimeout: (...args) => setTimeout(...args),
    clearTimeout: (...args) => clearTimeout(...args),
    setInterval: (...args) => setInterval(...args),
    clearInterval: (...args) => clearInterval(...args),
  },
  reducedMotion = () => false,
  intervalMs = 5000,
} = {}) {
  let server = null;
  let local = initialLocal();
  let prompts = {};
  let connection = 'reconnecting';
  let disposed = false;
  let pollTimer = null;
  let holdTimer = null;
  let inFlight = null;
  let expiring = false;
  const beatTimers = new Map();
  const blackBoxFetching = new Set();

  const getView = () => ({
    ...buildAirlockView(server, local, { userId, prompts, now: now() }),
    connection,
    reducedMotion: reducedMotion(),
  });
  const emit = () => { if (!disposed) onChange(getView()); };
  const set = (next) => { local = next; emit(); };

  // ---- settle: derive caches and timers from the latest server snapshot ----
  function resolvePrompts(session) {
    const rounds = (server.rounds || []).filter((round) => round.session_id === session.id)
      .sort((a, b) => a.round_number - b.round_number);
    for (const round of rounds) {
      if (prompts[round.id]) continue;
      const follow = typeof round.fingerprint === 'string' && round.fingerprint.startsWith('fu:');
      const previousReveal = follow ? previousRevealFor(server, session, round.round_number, prompts, true) : null;
      const prompt = resolveRoundPrompt({ session, round, fingerprints: server.fingerprints, previousReveal });
      if (prompt) prompts = { ...prompts, [round.id]: prompt };
    }
  }

  function startHoldTimer() {
    if (holdTimer || disposed) return;
    holdTimer = timers.setInterval(tick, 1000);
  }
  function stopHoldTimer() {
    if (holdTimer) timers.clearInterval(holdTimer);
    holdTimer = null;
  }

  function scheduleBeat(roundId) {
    if (beatTimers.has(roundId)) return;
    const wait = reducedMotion() ? BEAT_REDUCED_MS : BEAT_MS;
    beatTimers.set(roundId, timers.setTimeout(() => {
      beatTimers.delete(roundId);
      if (!disposed) set(markBeatDone(local, roundId));
    }, wait));
  }

  async function fetchBlackBox(roundId) {
    if (blackBoxFetching.has(roundId)) return;
    blackBoxFetching.add(roundId);
    try {
      const result = await api.revealBlackBox(roundId);
      if (!disposed) set(recordBlackBox(local, roundId, bothYes(result?.texts)));
    } catch {
      /* the next poll retries; nothing about the answers is logged */
    } finally {
      blackBoxFetching.delete(roundId);
    }
  }

  function settle() {
    if (!server || disposed) return;
    const session = pickSession(server, local);
    if (session && !local.sessionId && session.status !== 'ended') local = patchLocal(local, { sessionId: session.id });
    if (session && session.status === 'ended') {
      // The server deleted the answers; drop every copy held here too.
      if (local.sessionId === session.id) {
        local = clearPrivate(local);
        prompts = {};
        server = { ...server, answers: [], rounds: [] };
      }
      stopHoldTimer();
      emit();
      return;
    }
    if (session && session.status === 'active') {
      resolvePrompts(session);
      const round = currentRound(session, server.rounds);
      if (round && !round.revealed) {
        local = markSeenOpen(local, round.id);
        const prompt = prompts[round.id];
        const role = roleOf(server.players, userId);
        const mySealed = Boolean(role === 'captain' ? round.captain_sealed : round.copilot_sealed)
          || (server.answers || []).some((row) => row.round_id === round.id && row.user_id === userId);
        if (prompt?.kind === 'hold_breath' && !mySealed && !local.locked[round.id]) {
          local = setHoldDeadline(local, round.id, now() + (prompt.timerSeconds || 20) * 1000);
          startHoldTimer();
        } else {
          stopHoldTimer();
        }
      } else if (round) {
        stopHoldTimer();
        if (round.kind === 'black_box' && !round.skipped && !Object.prototype.hasOwnProperty.call(local.blackBox, round.id)) {
          fetchBlackBox(round.id);
        }
        if (local.seenOpen[round.id] && !local.beatDone[round.id] && !round.skipped) scheduleBeat(round.id);
      } else {
        stopHoldTimer();
      }
    }
    emit();
  }

  // ---- polling ----
  async function refresh({ force = false } = {}) {
    if (disposed) return null;
    if (inFlight) {
      if (!force) return inFlight;
      await inFlight.catch(() => {});
    }
    inFlight = (async () => {
      try {
        const snapshot = await api.read(roomId);
        if (disposed) return null;
        connection = 'connected';
        if (!server) local = clearError(local); // a failed first load is over
        server = snapshot;
        settle();
      } catch (error) {
        if (disposed) return null;
        connection = 'offline';
        if (!server) local = setError(local, normalise(error));
        emit();
      } finally {
        inFlight = null;
      }
      return server;
    })();
    return inFlight;
  }

  function start() {
    if (pollTimer || disposed) return refresh();
    pollTimer = timers.setInterval(() => { refresh(); }, intervalMs);
    return refresh();
  }

  function dispose() {
    disposed = true;
    if (pollTimer) timers.clearInterval(pollTimer);
    pollTimer = null;
    stopHoldTimer();
    for (const timer of beatTimers.values()) timers.clearTimeout(timer);
    beatTimers.clear();
    local = clearPrivate(local);
    prompts = {};
    server = null;
  }

  // ---- actions ----
  async function run(name, work) {
    if (local.busy || disposed) return false;
    set(setBusy(local, name));
    try {
      await work();
      if (!disposed) set({ ...local, busy: null });
      return true;
    } catch (error) {
      if (disposed) return false;
      const mapped = normalise(error);
      set(setError(local, mapped));
      // Codes that mean the view is stale: re-read so the screen shows the server's current state.
      if (['wrong_round', 'session_ended', 'category_mismatch', 'no_consent'].includes(mapped.code)) refresh({ force: true });
      return false;
    }
  }

  const sessionNow = () => (server ? pickSession(server, local) : null);

  function tick() {
    const view = getView();
    if (view.phase === 'sealing' && view.holdBreath) {
      if (view.holdBreath.remaining <= 0 && !view.spicyWaiting) expire();
      else emit();
    } else {
      stopHoldTimer();
    }
  }

  /** Hold Breath ran out: seal what is entered, or skip when nothing is. */
  async function expire() {
    if (expiring || disposed) return;
    expiring = true;
    stopHoldTimer();
    try {
      const view = getView();
      if (view.phase !== 'sealing' || !view.prompt || view.spicyWaiting) return;
      const payload = sealPayload(view.prompt, view.draft, { partial: true });
      if (local.busy) return;
      if (payload.ok) await doSeal(payload.args);
      else await doSkip();
    } finally {
      expiring = false;
    }
  }

  async function doSeal(args) {
    const view = getView();
    const roundId = view.round?.id;
    if (!roundId) return false;
    return run('seal', async () => {
      const result = await api.sealAnswer(roundId, args);
      // Keep the server's own confirmation (without any black box texts) as a fallback until the next read.
      const { texts, ...rest } = result || {};
      local = recordLocked(local, roundId, rest);
      if (result?.revealed && texts) local = recordBlackBox(local, roundId, bothYes(texts));
      local = patchLocal(local, { draft: { ...local.draft, text: '', choice: null } });
      await refresh({ force: true });
    });
  }

  async function doSkip() {
    const view = getView();
    const roundId = view.round?.id;
    if (!roundId) return false;
    return run('skip', async () => {
      await api.skipRound(roundId);
      local = patchLocal(local, { draft: { ...local.draft, text: '', choice: null } });
      await refresh({ force: true });
    });
  }

  /**
   * Swap: discards the current unrevealed round (server deletes any draft answers) and opens a new round with the same
   * session and category. The current fingerprint stays in the room history so the next generation never repeats it.
   */
  async function swapQuestion() {
    const view = getView();
    // Same rule as the screen: swap is offered only when view.canSwap says so (sealing, idle, a prompt, new rounds allowed).
    if (!view.canSwap) return false;
    const roundId = view.round?.id;
    if (!roundId) return false;
    return run('swap', async () => {
      await api.skipRound(roundId);
      local = patchLocal(local, { draft: { ...local.draft, text: '', choice: null } });
      await refresh({ force: true });
      let attempt = 0;
      for (;;) {
        const session = sessionNow();
        if (!session) return;
        const next = session.round_number + 1;
        const plan = planNext({ session, fingerprints: server.fingerprints, previousReveal: null, attempt });
        if (!plan || plan.exhausted) break; // nothing to open (picks differ or the category is used up); the view explains
        try {
          const result = await api.openRound(session.id, next, plan.fingerprint, plan.kind, null);
          if (result?.round?.id && result.round.fingerprint === plan.fingerprint) prompts = { ...prompts, [result.round.id]: plan };
          break;
        } catch (error) {
          if (error?.code === 'duplicate_prompt' && attempt < MAX_ATTEMPTS) {
            attempt += 1;
            await refresh({ force: true });
            continue;
          }
          if (error?.code === 'wrong_round') break;
          throw error;
        }
      }
      await refresh({ force: true });
    });
  }

  async function openNext() {
    if (!getView().canOpenNext) return false;
    return run('open', async () => {
      let attempt = 0;
      for (;;) {
        const session = sessionNow();
        if (!session) return;
        const next = session.round_number + 1;
        const previousReveal = local.followUps ? previousRevealFor(server, session, next, prompts, true) : null;
        const plan = planNext({ session, fingerprints: server.fingerprints, previousReveal, attempt });
        if (!plan || plan.exhausted) break;
        try {
          const result = await api.openRound(session.id, next, plan.fingerprint, plan.kind, null);
          if (result?.round?.id && result.round.fingerprint === plan.fingerprint) prompts = { ...prompts, [result.round.id]: plan };
          break;
        } catch (error) {
          if (error?.code === 'duplicate_prompt' && attempt < MAX_ATTEMPTS) {
            attempt += 1;
            await refresh({ force: true }); // newer fingerprints may be the reason; then try the next sub-seed
            continue;
          }
          if (error?.code === 'wrong_round') break; // the partner opened it first
          throw error;
        }
      }
      await refresh({ force: true });
    });
  }

  async function sendOverride() {
    const view = getView();
    if (!view.canOverride || local.override.mode !== 'review') return false;
    const checked = checkOverride(local.override.text);
    if (!checked.ok) {
      set(editOverride(local));
      return false;
    }
    return run('override', async () => {
      const session = sessionNow();
      if (!session) return;
      const next = session.round_number + 1;
      const fingerprint = overrideFingerprint(seedOf(session), next, checked.text);
      try {
        await api.openRound(session.id, next, fingerprint, 'override', checked.text);
      } catch (error) {
        if (error?.code !== 'wrong_round') throw error;
      }
      local = cancelOverride(local);
      await refresh({ force: true });
    });
  }

  const actions = {
    start,
    refresh: () => refresh({ force: true }),
    dispose,
    getView,
    tick,
    expire,
    openNext,
    sendOverride,
    setAdult: (value) => set(setAdult(local, value)),
    setPickLevel: (level) => set(setPickLevel(local, level)),
    setFollowUps: (value) => set(setFollowUps(local, value)),
    dismissError: () => set(clearError(local)),
    startOverride: () => set(beginOverride(local)),
    editOverride: () => set(editOverride(local)),
    setOverrideText: (text) => set(setOverrideText(local, text)),
    reviewOverride: () => set(reviewOverride(local)),
    cancelOverride: () => set(cancelOverride(local)),
    selectAnswer: (choice) => { const id = getView().round?.id; if (id) set(selectAnswer(local, id, choice)); },
    setAnswerText: (text) => { const id = getView().round?.id; if (id) set(setAnswerText(local, id, text)); },
    confirmSpicyAdult: () => set(setSpicyAdultConfirmed(local, true)),
    swapQuestion,
    toggleDescription: () => { const id = getView().round?.id; if (id) set(toggleExpanded(local, id)); },
    askEnd: () => set(askEnd(local)),
    cancelEnd: () => set(cancelEnd(local)),

    async openAirlock() {
      return run('start', async () => {
        const row = await api.startAfterHours(roomId);
        if (row?.id) local = patchLocal(local, { sessionId: row.id });
        await refresh({ force: true });
      });
    },

    async submitConsent() {
      const view = getView();
      const session = sessionNow();
      if (!session || !view.consent?.canSubmit) return false;
      // Two explicit confirmations, each from its own control. Neither is inferred from the other.
      if (view.consent.adult !== true) return false;
      const level = view.consent.level;
      if (level === 4 && view.consent.spicyAdultConfirmed !== true) return false;
      const confirmSpicy = level === 4 ? true : null;
      return run('consent', async () => {
        await api.setConsent(session.id, true, level, confirmSpicy);
        await refresh({ force: true });
      });
    },

    /**
     * Changes this player's own category. Leaving Spicy 18+ and moves between 1 and 3 send no confirmation. Moving to 4
     * never calls the server here: it opens the explicit Spicy step (requestSpicy), and only confirmSpicy sends level 4.
     */
    async changeLevel(delta) {
      const view = getView();
      const session = sessionNow();
      if (!session || !view.levels || !Number.isInteger(view.levels.my) || view.levels.spicy.pending) return false;
      const level = Math.min(4, Math.max(1, view.levels.my + delta));
      if (level === view.levels.my) return false;
      if (level === 4) {
        set(requestSpicy(local));
        return true;
      }
      return run('level', async () => {
        await api.setLevel(session.id, level, null);
        await refresh({ force: true });
      });
    },

    /** Opens the Spicy 18+ confirmation for this player (raise to 4, or confirm Spicy again after a reload). No server call. */
    requestSpicy: () => {
      const view = getView();
      if (view.levels?.spicy?.pending || (view.levels?.my === 4 && view.levels.spicy.confirmed)) return;
      set(requestSpicy(local));
    },

    /** Explicit adult confirmation for Spicy 18+. The only place that sends p_confirm_adult = true for a level change. */
    async confirmSpicy() {
      const view = getView();
      const session = sessionNow();
      if (!session || !view.levels?.spicy?.pending || !Number.isInteger(view.levels.my)) return false;
      return run('level', async () => {
        await api.setLevel(session.id, 4, true);
        local = cancelSpicy(local);
        await refresh({ force: true });
      });
    },

    /** Cancels the Spicy step. Local only: the pick, consent and Spicy state stay as they were, and nothing is sent. */
    cancelSpicy: () => set(cancelSpicy(local)),

    async seal() {
      const view = getView();
      if (view.phase !== 'sealing' || !view.canSeal) return false;
      const payload = sealPayload(view.prompt, view.draft);
      if (!payload.ok) return false;
      return doSeal(payload.args);
    },

    skip: async () => {
      const view = getView();
      if (view.phase !== 'sealing' && view.phase !== 'waiting') return false;
      return doSkip();
    },

    async confirmEnd() {
      const session = sessionNow();
      if (!session) return false;
      const finish = () => {
        local = clearPrivate({ ...local, ended: true, sessionId: session.id });
        prompts = {};
        if (server) server = { ...server, answers: [], rounds: [] };
        stopHoldTimer();
        emit();
      };
      if (local.busy) return false;
      set(setBusy(local, 'end'));
      try {
        await api.endAfterHours(session.id);
        local = { ...local, busy: null };
        finish();
        return true;
      } catch (error) {
        const mapped = normalise(error);
        if (mapped.code === 'session_ended') {
          local = { ...local, busy: null };
          finish();
          return true;
        }
        set(setError({ ...local, confirmEnd: true }, mapped));
        return false;
      }
    },
  };
  return actions;
}
