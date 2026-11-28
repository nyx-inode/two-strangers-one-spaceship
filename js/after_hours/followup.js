// AIRLOCK conversation starters. Pure and deterministic.
// A follow-up is only offered with the players' consent, only after a revealed non-black-box round, and never as a
// prediction or a score. It uses the starter the previous question's author wrote; when that entry has none, one line from a
// small neutral pool, chosen deterministically. Nothing the players typed is quoted back.
// The legacy predictions argument is accepted positionally for old callers but is ignored.
import { makeRng } from './prng.js';
import { validatePrompt } from './validate.js';
import { FOLLOW_UP_PREFIX, idOfFingerprint } from './dedupe.js';
import { CATEGORY_MODELS, findEntry } from './bank/index.js';
export const FOLLOWUP_CHANCE = 0.35;
export const NEUTRAL_STARTERS = [
  'What made you choose that?',
  'Is there a story behind that answer?',
  'Did your answer surprise you at all?',
  'What would you like your partner to know about that choice?',
  'Has your answer changed over the years?',
];
function hasAnswer(entry) {
  return Boolean(entry && typeof entry === 'object' && (
    Number.isInteger(entry.choice) || (typeof entry.text === 'string' && entry.text.trim().length > 0)
  ));
}
/** The starter text for a question: the authored one when present, otherwise a neutral line picked with rng. */
export function starterFor(entry, rng) {
  if (entry && typeof entry.starter === 'string') return entry.starter;
  return NEUTRAL_STARTERS[Math.floor(rng() * NEUTRAL_STARTERS.length)];
}
/**
 * @param {{ fingerprint: string, category?: string, format?: string, kind?: string, frame?: string }} previousRound
 * @param {{ captain?: {choice?: number, text?: string}, copilot?: {choice?: number, text?: string} }} revealedAnswers
 * @param {object} _legacyPredictions accepted for old callers and intentionally ignored
 * @param {boolean} consentToFollowUps
 * @param {{ seed?: string|number|bigint, roundNumber?: number, category?: string }} context
 */
export function followUp(previousRound, revealedAnswers, _legacyPredictions, consentToFollowUps, context = {}) {
  if (consentToFollowUps !== true || !previousRound || typeof previousRound.fingerprint !== 'string') return null;
  if (previousRound.format === 'black_box' || previousRound.kind === 'black_box' || previousRound.frame === 'follow_up' || previousRound.format === 'follow_up') return null;
  if (!revealedAnswers || !hasAnswer(revealedAnswers.captain) || !hasAnswer(revealedAnswers.copilot)) return null;
  const id = idOfFingerprint(previousRound.fingerprint);
  if (!id) return null; // follow-ups, overrides and unknown rounds never get a follow-up
  const rng = makeRng(`${context.seed ?? 0}|${context.roundNumber ?? 0}|followup|${previousRound.fingerprint}`);
  if (rng() >= FOLLOWUP_CHANCE) return null;
  const entry = findEntry(id);
  const category = entry?.category || previousRound.category || context.category || 'deep';
  const model = CATEGORY_MODELS[category] || CATEGORY_MODELS.deep;
  const description = starterFor(entry, rng);
  if (!validatePrompt(description, { mode: 'authored', category: model.id }).ok) return null;
  return {
    category: model.id,
    categoryName: model.name,
    subtitle: model.subtitle,
    format: 'follow_up',
    title: 'Keep the conversation going',
    description,
    question: description,
    options: null,
    allowsFreeText: true, // a conversation line has no options, so it is answered in words
    fingerprint: `${FOLLOW_UP_PREFIX}${id}`,
    followUpOf: previousRound.fingerprint,
    skipAllowed: true,
    mutualReveal: null,
    // Compatibility metadata for the resolver. No prediction data is returned.
    text: description,
    kind: 'standard',
    frame: 'follow_up',
  };
}
