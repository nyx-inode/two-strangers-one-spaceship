// AIRLOCK view-model (SD-12, task 12.3). Pure: no DOM, no network, no storage.
//
// Everything that matters (consent, sealed, revealed, pressure, level, who answered what) is derived from SERVER rows:
// sessions, rounds, own answers and partner answers that the database only returns after reveal. Local state holds
// drafts and request status only and is never treated as proof of sealing. The partner's content is shown only from a
// row whose round is revealed, not skipped and not black_box, so a hostile or stale row can never leak earlier.
import { validateOverride } from './validate.js';
import { EXHAUSTED_TEXT, categoryExhausted } from './generator.js';

// AIRLOCK 2.0: category names. Level 1-4 maps to romantic/deep/funny/spicy_18.
export const CATEGORY_NAMES = ['Romantic', 'Deep', 'Funny', 'Spicy 18+'];
export const CATEGORY_IDS = ['romantic', 'deep', 'funny', 'spicy_18'];
// Legacy export kept for callers that import LEVEL_NAMES from this module.
export const LEVEL_NAMES = CATEGORY_NAMES;

export const ANSWER_MAX = 500;
export const OVERRIDE_MAX = 280;
export const BEAT_MS = 2500;
export const BEAT_REDUCED_MS = 700;
export const ROLE_NAME = { captain: 'Captain', copilot: 'Co-Pilot' };

const OTHER = { captain: 'copilot', copilot: 'captain' };
const validChoice = (value, count) => Number.isInteger(value) && value >= 0 && value < count;
const length = (text) => [...String(text)].length;

/** Returns a subtitle for a given category index (1-based level). */
export function categorySubtitle(level) {
  const subtitles = [
    'The Little Things That Make Us Feel Loved',
    "The Things We Don't Usually Say Out Loud",
    'Confessions, Chaos and Questionable Life Choices',
    'Behind Closed Doors',
  ];
  return subtitles[level - 1] || '';
}

export const emptyDraft = (roundId = null) => ({ roundId, choice: null, text: '' });

export const initialLocal = () => ({
  sessionId: null, // the session this screen has seen, so an end by either player is recognised
  ended: false, // this client ended the session
  adult: false, // consent form draft (the server decides)
  pickLevel: 1,
  spicyAdultConfirmed: false, // local flag for the Spicy 18+ inline confirmation step (consent form)
  spicyPending: false, // in-session: the player asked to switch to Spicy 18+ and must press the confirm control
  expanded: {}, // roundId -> true when the scenario description is expanded (local only, never synced)
  followUps: false, // per-session preference, in memory only
  draft: emptyDraft(),
  override: { mode: 'idle', text: '' }, // idle | compose | review
  confirmEnd: false,
  seenOpen: {}, // roundId -> true once this client saw the round before reveal
  beatDone: {}, // roundId -> true once the depressurise beat is over
  locked: {}, // roundId -> server seal response (no black box texts)
  blackBox: {}, // roundId -> true when BOTH answered yes, false otherwise
  holdDeadlines: {}, // roundId -> epoch ms; client-side only
  busy: null,
  error: null,
});

// ---- reducers (all return new objects) ----
export const patchLocal = (local, patch) => ({ ...local, ...patch });
export const setAdult = (local, adult) => ({ ...local, adult: Boolean(adult), error: null });
export const setPickLevel = (local, level) => (validChoice(level - 1, 4) ? { ...local, pickLevel: level, spicyAdultConfirmed: false } : local);
export const setSpicyAdultConfirmed = (local, value) => ({ ...local, spicyAdultConfirmed: Boolean(value) });
/** Opens the explicit Spicy 18+ confirmation. Only local state changes; the server is not called until confirmSpicy. */
export const requestSpicy = (local) => ({ ...local, spicyPending: true, error: null });
export const cancelSpicy = (local) => ({ ...local, spicyPending: false });
export const toggleExpanded = (local, roundId) => ({ ...local, expanded: { ...local.expanded, [roundId]: !local.expanded[roundId] } });
export const setFollowUps = (local, value) => ({ ...local, followUps: Boolean(value) });
export const setBusy = (local, busy) => ({ ...local, busy, error: busy ? null : local.error });
export const setError = (local, error) => ({ ...local, busy: null, error: error || { code: 'unknown' } });
export const clearError = (local) => ({ ...local, error: null });

const draftOf = (local, roundId) => (local.draft.roundId === roundId ? local.draft : emptyDraft(roundId));
export const selectAnswer = (local, roundId, choice) => ({ ...local, draft: { ...draftOf(local, roundId), choice } });
export const setAnswerText = (local, roundId, text) => ({ ...local, draft: { ...draftOf(local, roundId), text: String(text) } });
export const markSeenOpen = (local, roundId) => (local.seenOpen[roundId] ? local : { ...local, seenOpen: { ...local.seenOpen, [roundId]: true } });
export const markBeatDone = (local, roundId) => (local.beatDone[roundId] ? local : { ...local, beatDone: { ...local.beatDone, [roundId]: true } });
export const recordLocked = (local, roundId, result) => ({ ...local, locked: { ...local.locked, [roundId]: result } });
export const recordBlackBox = (local, roundId, bothYes) => ({ ...local, blackBox: { ...local.blackBox, [roundId]: Boolean(bothYes) } });
export const setHoldDeadline = (local, roundId, at) => (local.holdDeadlines[roundId] ? local : { ...local, holdDeadlines: { ...local.holdDeadlines, [roundId]: at } });

export const beginOverride = (local) => ({ ...local, override: { mode: 'compose', text: local.override.text }, error: null });
export const setOverrideText = (local, text) => ({ ...local, override: { mode: 'compose', text: String(text) } });
export const editOverride = (local) => ({ ...local, override: { mode: 'compose', text: local.override.text } });
export const cancelOverride = (local) => ({ ...local, override: { mode: 'idle', text: '' } });
export const askEnd = (local) => ({ ...local, confirmEnd: true });
export const cancelEnd = (local) => ({ ...local, confirmEnd: false });

/** Moves the author to the review step only when the text passes the content ceiling. */
export function reviewOverride(local) {
  const checked = checkOverride(local.override.text);
  if (!checked.ok) return { ...local, override: { mode: 'compose', text: local.override.text } };
  return { ...local, override: { mode: 'review', text: checked.text } };
}

/** Wipes every answer-bearing field. Used when a session ends and when the screen is left. */
export function clearPrivate(local) {
  return {
    ...local,
    draft: emptyDraft(),
    override: { mode: 'idle', text: '' },
    locked: {},
    blackBox: {},
    holdDeadlines: {},
    seenOpen: {},
    beatDone: {},
    confirmEnd: false,
    spicyAdultConfirmed: false,
    spicyPending: false,
  };
}

// ---- override validation ----
const OVERRIDE_REASON_TEXT = {
  length: `Keep it between 1 and ${OVERRIDE_MAX} characters.`,
  plain_text: 'Plain text only: no brackets, slashes or angle brackets.',
  question_marks: 'One question at a time, please.',
  no_clear_prompt: 'Make it a clear question or challenge for your partner.',
  repeated_word: 'A word is repeated; tidy it up.',
  spacing: 'Check the spacing.',
  unfilled_slot: 'Check the text for stray symbols.',
  real_person: 'Keep names, handles and contact details out of it.',
};
const OVERRIDE_DEFAULT_REASON = 'That one is past what this ship will transmit. Rephrase it and try again.';

export function checkOverride(text) {
  const trimmed = String(text ?? '').trim();
  const result = validateOverride(trimmed);
  const messages = [...new Set((result.reasons || []).map((reason) => OVERRIDE_REASON_TEXT[reason] || OVERRIDE_DEFAULT_REASON))];
  return { ok: result.ok && trimmed.length > 0, text: trimmed, messages: result.ok && trimmed.length > 0 ? [] : (messages.length ? messages : [OVERRIDE_REASON_TEXT.length]) };
}

// ---- server row helpers ----
export const roleOf = (players, userId) => (players || []).find((player) => player.user_id === userId)?.role || null;

export function currentRound(session, rounds) {
  if (!session || !session.round_number) return null;
  return (rounds || []).find((round) => round.session_id === session.id && round.round_number === session.round_number) || null;
}

/**
 * Answers the player may see for one round. The partner row counts only when the round is revealed, not skipped and not a
 * black_box, so a row that arrives early or for a black box is ignored here even if the database ever returned it.
 */
export function answersForRound(round, answers, players, userId) {
  const rows = (answers || []).filter((row) => row.round_id === round.id);
  const mine = rows.find((row) => row.user_id === userId) || null;
  const partnerRole = OTHER[roleOf(players, userId)];
  const partnerPlayer = (players || []).find((player) => player.role === partnerRole);
  const partnerVisible = Boolean(round.revealed) && !round.skipped && round.kind !== 'black_box';
  const partner = partnerVisible && partnerPlayer
    ? rows.find((row) => row.user_id === partnerPlayer.user_id) || null
    : null;
  return { mine, partner };
}

const optionLabel = (prompt, choice) => (prompt?.options && validChoice(choice, prompt.options.length) ? prompt.options[choice] : null);

function labels(prompt, row) {
  if (!row) return null;
  return {
    answer: optionLabel(prompt, row.answer_choice) ?? row.answer_text ?? null,
  };
}

function revealView(round, prompt, role, rows, local, session) {
  const partnerRole = OTHER[role];
  const base = {
    skipped: Boolean(round.skipped),
    kind: round.kind,
    partnerRole,
    partnerName: ROLE_NAME[partnerRole],
    mine: null,
    partner: null,
    black: null,
    outcome: 'noted',
    pressure: session.pressure,
  };
  if (round.skipped) return { ...base, outcome: 'skipped' };
  if (round.kind === 'black_box') {
    const known = Object.prototype.hasOwnProperty.call(local.blackBox, round.id);
    // Only the mutual result is ever shown, never an answer of either player.
    return { ...base, outcome: known ? (local.blackBox[round.id] ? 'open' : 'sealed') : 'pending', black: known ? { bothYes: local.blackBox[round.id] } : null };
  }
  const lockedResult = local.locked[round.id];
  const partnerFallback = lockedResult?.partner_answer && round.revealed ? lockedResult.partner_answer : null;
  const partnerRow = rows.partner || partnerFallback;
  const mine = rows.mine || lockedResult?.my_answer || null;
  // AIRLOCK 2.0: no prediction matching. Outcome is always 'noted'. conversationStarter is optional.
  const conversationStarter = prompt?.conversationStarter || null;
  return { ...base, mine: labels(prompt, mine), partner: labels(prompt, partnerRow), conversationStarter };
}
export function sealPayload(prompt, draft, { partial = false } = {}) {
  if (!prompt) return { ok: false, reason: 'no_prompt' };
  const options = prompt.options;
  if (prompt.kind === 'black_box') {
    if (!validChoice(draft.choice, 2)) return { ok: false, reason: 'no_answer' };
    return { ok: true, args: { answerText: options[draft.choice] } };
  }
  if (options) {
    if (!validChoice(draft.choice, options.length)) return { ok: false, reason: 'no_answer' };
    return { ok: true, args: { answerChoice: draft.choice } };
  }
  const answer = draft.text.trim();
  if (answer.length === 0) return { ok: false, reason: 'no_answer' };
  if (length(answer) > ANSWER_MAX) return { ok: false, reason: 'too_long' };
  return { ok: true, args: { answerText: answer } };
}

export function holdBreathRemaining(deadline, now) {
  if (!Number.isFinite(deadline)) return null;
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function pickSession(server, local) {
  const sessions = server.sessions || (server.session ? [server.session] : []);
  if (local.sessionId) {
    const known = sessions.find((row) => row.id === local.sessionId);
    if (known) return known;
  }
  const open = sessions.find((row) => row.status !== 'ended') || (server.session && server.session.status !== 'ended' ? server.session : null);
  return open || null;
}

/**
 * The category both players have picked, or null while the picks differ or one is missing. This is the only level the
 * client uses to choose a round. The stored effective_level column is never read by the client.
 */
export function agreedLevel(session) {
  const captain = session?.captain_level;
  const copilot = session?.copilot_level;
  return Number.isInteger(captain) && captain === copilot ? captain : null;
}

function levelsView(session, role, local) {
  const mine = role === 'captain' ? session.captain_level : session.copilot_level;
  const partner = role === 'captain' ? session.copilot_level : session.captain_level;
  const myPick = Number.isInteger(mine) ? mine : null;
  const partnerPick = Number.isInteger(partner) ? partner : null;
  const shared = agreedLevel(session);
  // Spicy 18+ is playable only when both players hold level 4 with their own confirmation (the server's rule, mirrored).
  const spicyReady = shared !== 4 || (session.captain_spicy_consent === true && session.copilot_spicy_consent === true);
  return {
    my: myPick,
    partner: partnerPick,
    shared,
    sharedName: shared ? CATEGORY_NAMES[shared - 1] : null,
    canLower: myPick !== null && myPick > 1,
    canRaise: myPick !== null && myPick < 4,
    // A difference is a disagreement to resolve. The next round waits until both pick the same category.
    mismatch: myPick !== null && partnerPick !== null && myPick !== partnerPick,
    spicy: {
      pending: Boolean(local.spicyPending),
      confirmed: (role === 'captain' ? session.captain_spicy_consent : session.copilot_spicy_consent) === true,
      partnerConfirmed: (role === 'captain' ? session.copilot_spicy_consent : session.captain_spicy_consent) === true,
      ready: spicyReady,
    },
  };
}

/** Adds the 2.0 presentation fields without changing the generator output. */
export function decoratePrompt(prompt) {
  if (!prompt) return null;
  return {
    ...prompt,
    scenarioTitle: prompt.format === 'scenario' ? prompt.title || null : null,
    conversationStarter: prompt.format === 'follow_up' ? null : prompt.conversationStarter || null,
  };
}

/**
 * Builds the render model.
 * phase: loading | denied | locked | start | consent | consent_waiting | transmission | sealing | waiting |
 *        depressurise | reveal | closing
 */
export function buildAirlockView(server, local, { userId = null, prompts = {}, now = Date.now() } = {}) {
  const base = {
    phase: 'loading', role: null, session: null, levels: null, round: null, prompt: null, promptBlocked: false,
    promptMissing: false, error: local.error, busy: local.busy, followUps: local.followUps, confirmEnd: local.confirmEnd,
    canOpenNext: false, override: { mode: local.override.mode, text: local.override.text, length: length(local.override.text), messages: [] },
  };
  if (!server) return base;
  const role = roleOf(server.players, userId);
  if (!server.room || !role) return { ...base, phase: 'denied' };
  const view = { ...base, role, roleName: ROLE_NAME[role], partnerName: ROLE_NAME[OTHER[role]] };
  if (server.room.status !== 'completed') return { ...view, phase: 'locked' };

  const session = pickSession(server, local);
  if (local.ended || (session && local.sessionId === session.id && session.status === 'ended')) {
    return { ...view, phase: 'closing' };
  }
  if (!session || session.status === 'ended') {
    return { ...view, phase: 'start', consent: { adult: local.adult, level: local.pickLevel } };
  }

  const myConfirmed = Boolean(role === 'captain' ? session.captain_consent : session.copilot_consent);
  const partnerConfirmed = Boolean(role === 'captain' ? session.copilot_consent : session.captain_consent);
  // Spicy 18+ (level 4) requires a local adult confirmation gate before consent can be submitted.
  const spicySelected = local.pickLevel === 4;
  const withSession = {
    ...view,
    session: { id: session.id, status: session.status, pressure: session.pressure, roundNumber: session.round_number },
    levels: levelsView(session, role, local),
    consent: {
      adult: local.adult, level: local.pickLevel, myConfirmed, partnerConfirmed,
      spicySelected,
      spicyAdultConfirmed: local.spicyAdultConfirmed,
      canSubmit: local.adult && validChoice(local.pickLevel - 1, 4) && (!spicySelected || local.spicyAdultConfirmed),
    },
  };
  if (session.status === 'consent') return { ...withSession, phase: myConfirmed ? 'consent_waiting' : 'consent' };

  const round = currentRound(session, server.rounds);
  const idle = local.busy === null;
  const betweenRounds = !round || round.revealed || Boolean(local.locked[round.id]?.revealed);
  const override = {
    mode: local.override.mode,
    text: local.override.text,
    length: length(local.override.text),
    messages: local.override.mode === 'compose' && local.override.text.trim().length > 0 ? checkOverride(local.override.text).messages : [],
  };
  // New rounds are paused while the picks differ, or while Spicy 18+ lacks both confirmations. Answering, sealing,
  // revealing and skipping an open round are never paused.
  const shared = withSession.levels.shared;
  let pausedReason = null;
  if (shared === null) pausedReason = 'mismatch';
  else if (!withSession.levels.spicy.ready) pausedReason = 'spicy';
  // Honest exhaustion: every question of the shared category was already used in this room, so nothing more can be opened.
  const exhausted = pausedReason === null && categoryExhausted(shared, server.fingerprints || []);
  const canStartNew = pausedReason === null && !exhausted;
  const active = {
    ...withSession, override, exhausted: exhausted ? EXHAUSTED_TEXT : null, pausedReason,
    canOpenNext: betweenRounds && idle && canStartNew, canOverride: betweenRounds && idle && pausedReason === null,
  };

  if (!round) return { ...active, phase: 'transmission' };

  let prompt = decoratePrompt(prompts[round.id] || null);
  let promptBlocked = false;
  if (round.kind === 'override') {
    // The recipient runs the same ceiling check before showing text the author wrote.
    const checked = checkOverride(round.override_text ?? '');
    if (!checked.ok) { prompt = null; promptBlocked = true; }
  }
  const rows = answersForRound(round, server.answers, server.players, userId);
  const locked = local.locked[round.id] || null;
  const sealedFlag = Boolean(role === 'captain' ? round.captain_sealed : round.copilot_sealed);
  const sealed = Boolean(rows.mine) || sealedFlag || Boolean(locked);
  const revealed = Boolean(round.revealed) || Boolean(locked?.revealed);
  const roundView = {
    id: round.id,
    number: round.round_number,
    level: Number.isInteger(round.level) ? round.level : null,
    kind: round.kind,
    skipped: Boolean(round.skipped),
    sealed,
    revealed,
    author: round.kind === 'override' && round.override_author_role
      ? { role: round.override_author_role, name: ROLE_NAME[round.override_author_role], mine: round.override_author_role === role }
      : null,
  };
  const withRound = { ...active, round: roundView, prompt, descriptionExpanded: Boolean(local.expanded[round.id]), promptBlocked, promptMissing: !prompt && !promptBlocked };

  if (revealed) {
    const phase = !round.skipped && local.seenOpen[round.id] && !local.beatDone[round.id] ? 'depressurise' : 'reveal';
    return { ...withRound, phase, reveal: revealView({ ...round, revealed: true }, prompt, role, rows, local, session) };
  }
  if (sealed) return { ...withRound, phase: 'waiting', waitingFor: ROLE_NAME[OTHER[role]] };

  const draft = draftOf(local, round.id);
  const payload = prompt ? sealPayload(prompt, draft) : { ok: false, reason: 'no_prompt' };
  const remaining = prompt?.kind === 'hold_breath' ? holdBreathRemaining(local.holdDeadlines[round.id], now) : null;
  // A Spicy round takes a seal only while both players hold their own Spicy confirmation (the sql/08 rule, mirrored here).
  // This keeps the Seal control off for a legacy or withdrawn round; the server enforces the same rule.
  const spicyWaiting = round.level === 4
    && !(session.captain_spicy_consent === true && session.copilot_spicy_consent === true);
  return {
    ...withRound,
    phase: 'sealing',
    draft,
    spicyWaiting,
    canSeal: payload.ok && idle && !spicyWaiting,
    // Swap skips this round and opens a new one, so it is paused like any new round.
    canSwap: idle && Boolean(prompt) && prompt.kind !== 'override' && round.kind !== 'override' && canStartNew,
    sealHint: payload.ok ? null : payload.reason,
    holdBreath: remaining === null ? null : { total: prompt.timerSeconds, remaining },
    answerMax: ANSWER_MAX,
  };
}
