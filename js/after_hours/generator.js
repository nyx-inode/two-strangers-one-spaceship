// AIRLOCK category generator. Pure and deterministic.
// Contract: generate(seed, round, category, pressure, history, previousReveal?, salt?)
//
// Questions are SELECTED from the authored bank (js/after_hours/bank/*), never composed. Selection is a pure function of
// seed + round + category + the room's fingerprint history (+ the retry salt), so both clients and a reloaded client pick the
// same question. The fingerprint is `q:<id>`. When every question of a category was used in this room, the result is an
// honest `exhausted` object; nothing is ever fabricated to fill the gap.
// Numeric levels 1..4 remain aliases for romantic/deep/funny/spicy_18 while older callers migrate.
import { makeRng, pickWeighted, shuffle } from './prng.js';
import { CATEGORY_IDS, CATEGORY_MODELS, ENTRY_BY_ID, entriesOf } from './bank/index.js';
import { TOPIC_WINDOW, fingerprintOf, idOfFingerprint } from './dedupe.js';
import { followUp } from './followup.js';
import { AFFIRMATIVE_TEXT, isAffirmative } from './scales.js';
export { followUp };
export const LEGACY_LEVEL_CATEGORIES = CATEGORY_IDS;
export const EXHAUSTED_TEXT = 'You have seen every question in this category. Pick another category or end the session.';
const WILDCARD = new Set(['black_box', 'hold_breath']);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export function canonicalCategory(category) {
  if (typeof category === 'number' && Number.isFinite(category)) return CATEGORY_IDS[clamp(Math.trunc(category), 1, 4) - 1];
  if (typeof category === 'string' && /^\d+$/.test(category)) return CATEGORY_IDS[clamp(Number(category), 1, 4) - 1];
  return CATEGORY_IDS.includes(category) ? category : null;
}
const historyStrings = (history) => (Array.isArray(history) ? history : [])
  .map((entry) => (typeof entry === 'string' ? entry : entry?.fingerprint))
  .filter((entry) => typeof entry === 'string');
/** Bank entries of this room's history, oldest first (follow-ups, overrides and unknown ids are skipped). */
function usedEntries(past) {
  return past.map((fingerprint) => ENTRY_BY_ID.get(idOfFingerprint(fingerprint))).filter(Boolean);
}
/** True when every question of the category appears in the history (the client uses this to disable "Open next"). */
export function categoryExhausted(category, history = []) {
  const canonical = canonicalCategory(category);
  if (!canonical) return true;
  const used = new Set(historyStrings(history));
  return entriesOf(canonical).every((entry) => used.has(fingerprintOf(entry.id)));
}
/** The honest "nothing left" result. It has no fingerprint, so it can never be opened as a round. */
export function exhaustedResult(category) {
  const model = CATEGORY_MODELS[category] || CATEGORY_MODELS.funny;
  return {
    exhausted: true, category: model.id, categoryName: model.name, subtitle: model.subtitle,
    text: EXHAUSTED_TEXT, description: EXHAUSTED_TEXT, question: EXHAUSTED_TEXT, title: null, format: 'unavailable',
    options: [], allowsFreeText: false, fingerprint: null, followUpOf: null, skipAllowed: true, mutualReveal: null,
    kind: 'standard', frame: 'unavailable',
  };
}
/** Options for one entry: authored order, or a deterministic per-question shuffle when the entry allows it. A black box never shuffles. */
export function optionsFor(seed, entry) {
  return entry.shuffle && entry.format !== 'black_box' ? shuffle(makeRng(`${seed}|${entry.id}|options`), entry.options) : entry.options.slice();
}
/** Black Box reveal data. `yesIndex` is computed from the options as shown; the client itself compares answer text (isAffirmative). */
export function mutualRevealFor(options) {
  return { type: 'both_yes', yesIndex: options.findIndex(isAffirmative), yesText: AFFIRMATIVE_TEXT, openLabel: 'The shared answer is yes', sealedLabel: 'The shared answer is no' };
}
export function outputFor(seed, entry) {
  const model = CATEGORY_MODELS[entry.category];
  const scenario = entry.format === 'scenario';
  const options = optionsFor(seed, entry);
  const output = {
    category: entry.category,
    categoryName: model.name,
    subtitle: model.subtitle,
    format: entry.format,
    title: scenario ? entry.title : null,
    description: scenario ? entry.description : entry.question,
    question: entry.question,
    options,
    allowsFreeText: entry.allowsFreeText === true,
    fingerprint: fingerprintOf(entry.id),
    id: entry.id,
    topic: entry.topic,
    family: entry.family,
    followUpOf: null,
    skipAllowed: true,
    mutualReveal: entry.format === 'black_box' ? mutualRevealFor(options) : null,
    // Compatibility metadata for the resolver and the view.
    text: scenario ? entry.description : entry.question,
    kind: entry.format === 'hold_breath' || entry.format === 'black_box' ? entry.format : 'standard',
    frame: entry.format,
  };
  if (entry.format === 'hold_breath') output.timerSeconds = entry.timerSeconds;
  return output;
}
/**
 * Choose among the unused entries (`used` = entries already asked in this room, oldest first). Tiers relax in order: (1) avoid the last TOPIC_WINDOW topics, the last family and
 * back-to-back wildcard formats; (2) avoid the recent topics only; (3) anything unused. Inside a tier the pick is weighted
 * toward topics that have not appeared in this room yet.
 */
export function chooseEntry(seed, round, category, unused, used, salt = '') {
  const recentTopics = new Set(used.slice(-TOPIC_WINDOW).map((entry) => entry.topic));
  const last = used[used.length - 1] || null;
  const topicCount = new Map();
  for (const entry of used) topicCount.set(entry.topic, (topicCount.get(entry.topic) || 0) + 1);
  const tiers = [
    (entry) => !recentTopics.has(entry.topic) && (!last || entry.family !== last.family) && !(last && WILDCARD.has(last.format) && WILDCARD.has(entry.format)),
    (entry) => !recentTopics.has(entry.topic),
    () => true,
  ];
  const rng = makeRng(`${seed}|${round}|${category}|pick|${salt}`);
  const weight = (entry) => (topicCount.has(entry.topic) ? 1 / (1 + topicCount.get(entry.topic)) : 3) * (WILDCARD.has(entry.format) ? 0.6 : 1);
  for (const tier of tiers) {
    const pool = unused.filter(tier);
    if (pool.length > 0) return pickWeighted(rng, pool, weight);
  }
  return null;
}
/**
 * @param {string|number|bigint} seed server-issued deterministic seed
 * @param {number} roundNumber 1-based round
 * @param {string|number} category romantic|deep|funny|spicy_18, or legacy numeric level 1..4
 * @param {number} pressure 0..10 (kept for the call signature; selection does not depend on it)
 * @param {string[]|object[]} history fingerprint history, oldest first
 * @param {object|null} previousReveal revealed choices/text and follow-up consent
 * @param {string} salt deterministic retry salt (used after duplicate_prompt)
 */
export function generate(seed, roundNumber, category, pressure = 0, history = [], previousReveal = null, salt = '') {
  const canonical = canonicalCategory(category);
  const round = Math.max(1, Math.trunc(Number(roundNumber)) || 1);
  const past = historyStrings(history);
  if (!canonical) return exhaustedResult('funny');
  if (previousReveal && typeof previousReveal === 'object') {
    const prior = previousReveal.previousRound || previousReveal.previous || null;
    const follow = followUp(prior, previousReveal.revealedAnswers, previousReveal.predictions, previousReveal.consentToFollowUps, {
      seed, roundNumber: round, category: canonical,
    });
    if (follow && !past.includes(follow.fingerprint)) return follow;
  }
  const taken = new Set(past);
  const unused = entriesOf(canonical).filter((entry) => !taken.has(fingerprintOf(entry.id)));
  if (unused.length === 0) return exhaustedResult(canonical);
  return outputFor(seed, chooseEntry(seed, round, canonical, unused, usedEntries(past), salt));
}
