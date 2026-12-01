// AIRLOCK prompt resolution and planning (SD-12, task 12.3). Pure and deterministic.
//
// The database stores a fingerprint per round, never prompt text. Both clients therefore rebuild the text with the 12.2
// generator from the same server data: seed, round number, level snapshot, pressure and the room's fingerprint history.
// The client that opens a round sends the fingerprint it generated; the other client (or a reloaded one) finds the text
// by regenerating until the fingerprint matches the stored one.
import { generate } from './generator.js';
import { hashString } from './prng.js';
import { agreedLevel, roleOf } from './airlock_view.js';

export const MAX_ATTEMPTS = 8; // sub-seeds tried after duplicate_prompt (and while resolving)
const PRESSURE_LOOKBACK = 3; // pressure may have risen since the round was opened

export const saltFor = (attempt) => (attempt <= 0 ? '' : `retry${attempt}`);
export const seedOf = (session) => String(session.seed);

/** Fingerprints that existed before the given one (the history its generator call saw). */
export function historyBefore(fingerprints, fingerprint) {
  const list = (fingerprints || []).filter((item) => typeof item === 'string');
  const index = list.indexOf(fingerprint);
  return index === -1 ? list : list.slice(0, index);
}

/** Fingerprint for a Manual Override round: unique per session seed, round and text, and valid for the SQL pattern. */
export function overrideFingerprint(seed, roundNumber, text) {
  const a = hashString(`${seed}|${roundNumber}|${text}`).toString(36);
  const b = hashString(`${text}|ov|${seed}`).toString(36);
  return `ov:${roundNumber}:${a}${b}`.slice(0, 128);
}

export function overridePrompt(round) {
  return {
    text: round.override_text,
    kind: 'override',
    frame: 'override',
    options: null,
    allowsFreeText: true,
    fingerprint: round.fingerprint,
    level: round.level ?? null,
    authorRole: round.override_author_role ?? null,
  };
}

/**
 * Context for a follow-up: the previous round and its revealed answers.
 * Returns null unless the previous round was revealed, not skipped, not black_box and both answer rows are visible.
 */
export function buildPreviousReveal({ round, prompt, answers, players, consentToFollowUps }) {
  if (!round || !prompt || !round.revealed || round.skipped || round.kind === 'black_box') return null;
  const byRole = {};
  for (const row of (answers || []).filter((item) => item.round_id === round.id)) {
    const role = roleOf(players, row.user_id);
    if (role) byRole[role] = row;
  }
  if (!byRole.captain || !byRole.copilot) return null;
  const pick = (row) => ({ choice: row.answer_choice ?? undefined, text: row.answer_text ?? undefined });
  return {
    previousRound: { fingerprint: round.fingerprint, kind: prompt.kind, frame: prompt.frame, options: prompt.options || null },
    revealedAnswers: { captain: pick(byRole.captain), copilot: pick(byRole.copilot) },
    consentToFollowUps: consentToFollowUps === true,
  };
}

/**
 * Prompt for the round that is about to open. `attempt` > 0 uses the next sub-seed after duplicate_prompt.
 * Returns null while the two players have not picked the same category: no round is chosen or opened then.
 */
export function planNext({ session, fingerprints, previousReveal = null, attempt = 0 }) {
  const level = agreedLevel(session);
  if (level === null) return null;
  const next = session.round_number + 1;
  return generate(
    seedOf(session),
    next,
    level,
    session.pressure,
    (fingerprints || []).filter((item) => typeof item === 'string'),
    previousReveal,
    saltFor(attempt),
  );
}

/**
 * Finds the prompt text of an open round, or null when it cannot be reproduced (the caller offers "Seal the hatch").
 * `previousReveal` is needed only for follow-up rounds (fingerprint starts with "fu:").
 */
export function resolveRoundPrompt({ session, round, fingerprints, previousReveal = null }) {
  if (round.kind === 'override') return round.override_text ? overridePrompt(round) : null;
  const follow = typeof round.fingerprint === 'string' && round.fingerprint.startsWith('fu:');
  if (follow && !previousReveal) return null;
  // The round row keeps the category it was opened with. Fall back to the shared pick only, never to effective_level.
  const level = Number.isInteger(round.level) ? round.level : agreedLevel(session);
  if (!Number.isInteger(level)) return null;
  const history = historyBefore(fingerprints, round.fingerprint);
  const seed = seedOf(session);
  const pressure = Number.isInteger(session.pressure) ? session.pressure : 0;
  for (let attempt = 0; attempt <= MAX_ATTEMPTS; attempt += 1) {
    for (let back = 0; back <= PRESSURE_LOOKBACK && pressure - back >= 0; back += 1) {
      const out = generate(seed, round.round_number, level, pressure - back, history, follow ? previousReveal : null, saltFor(attempt));
      if (out.fingerprint === round.fingerprint) return out;
      if (follow) break; // a follow-up does not depend on pressure or the sub-seed
    }
    if (follow) break;
  }
  return null;
}

/**
 * Previous-round reveal context for the round numbered `roundNumber`, straight from a server snapshot. `prompts` maps round id
 * to its resolved prompt. Used by the opener (roundNumber = next) and by the resolver of a follow-up round.
 */
export function previousRevealFor(server, session, roundNumber, prompts, consentToFollowUps) {
  const previous = (server.rounds || []).find((item) => item.session_id === session.id && item.round_number === roundNumber - 1);
  if (!previous) return null;
  return buildPreviousReveal({
    round: previous, prompt: prompts[previous.id] || null, answers: server.answers, players: server.players, consentToFollowUps,
  });
}
