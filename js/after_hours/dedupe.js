// AIRLOCK deduplication. Pure functions.
// A question's identity is its stable bank id. The fingerprint stored by the server is `q:<id>` (lowercase, hyphens), which
// satisfies the SQL pattern ^[a-z0-9:_-]{8,128}$ (see sql/05_after_hours.sql). There is no combinatorial fingerprint:
// two fingerprints are the same question only when they are the same string.
import { isStandardScale } from './scales.js';

export const FINGERPRINT_PATTERN = /^[a-z0-9:_-]{8,128}$/;
export const QUESTION_PREFIX = 'q:';
export const FOLLOW_UP_PREFIX = 'fu:';
export const TOPIC_WINDOW = 6; // how many recent topics a new question avoids when it can
export const SIMILARITY_THRESHOLD = 0.6; // bank-validation Jaccard threshold for "semantic duplicate"
const STOPWORDS = new Set([
  'about', 'after', 'again', 'also', 'been', 'being', 'both', 'does', 'each', 'from', 'have', 'into',
  'just', 'more', 'most', 'only', 'over', 'same', 'some', 'than', 'that', 'their', 'them', 'then',
  'they', 'this', 'what', 'when', 'where', 'which', 'while', 'with', 'would', 'your', 'yours', 'there',
  'yourself', 'together', 'answer', 'prefer', 'option', 'never', 'ever', 'question',
]);
export const fingerprintOf = (id) => `${QUESTION_PREFIX}${id}`;
export function isValidFingerprint(value) {
  return typeof value === 'string' && FINGERPRINT_PATTERN.test(value);
}
/** Bank id behind a `q:` fingerprint, or null (follow-ups, overrides and anything else have no bank id). */
export function idOfFingerprint(fingerprint) {
  return typeof fingerprint === 'string' && fingerprint.startsWith(QUESTION_PREFIX) && isValidFingerprint(fingerprint)
    ? fingerprint.slice(QUESTION_PREFIX.length) : null;
}
export function tokenSet(text) {
  return new Set(String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOPWORDS.has(word)));
}
export function jaccard(left, right) {
  if (left.size === 0 && right.size === 0) return 0;
  let shared = 0;
  for (const token of left) if (right.has(token)) shared += 1;
  return shared / (left.size + right.size - shared);
}
export const normalizeText = (text) => String(text).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
export const optionSetKey = (options) => (options || []).map(normalizeText).sort().join('|');
/**
 * Bank-level checks, run at validation time (not at generation time). Returns a list of readable issues. Duplicates are judged
 * on question identity and meaning, not on shared answer scales:
 * - duplicate id, duplicate topic, identical question text;
 * - the same bespoke option set on two cards (sets that are one of the standard scales in scales.js, such as the interest scale,
 *   Never Have I Ever and Yes/No, are reusable on purpose and are never compared);
 * - semantic overlap (token Jaccard at or above SIMILARITY_THRESHOLD) of the question alone, or of question + description +
 *   bespoke options, within one category. Standard-scale options never count towards the overlap.
 * Repeated options inside one card are rejected by validateEntry().
 */
export function bankDuplicateIssues(entries) {
  const issues = [];
  const ids = new Set();
  const topics = new Map();
  const texts = new Map();
  const optionSets = new Map();
  for (const entry of entries) {
    if (ids.has(entry.id)) issues.push(`${entry.id}: duplicate id`);
    ids.add(entry.id);
    if (entry.topic) {
      if (topics.has(entry.topic)) issues.push(`${entry.id}: same topic as ${topics.get(entry.topic)}`);
      else topics.set(entry.topic, entry.id);
    }
    const text = normalizeText(entry.question);
    if (texts.has(text)) issues.push(`${entry.id}: same question text as ${texts.get(text)}`);
    else texts.set(text, entry.id);
    if (Array.isArray(entry.options) && !isStandardScale(entry.options)) {
      const key = `${entry.category}:${optionSetKey(entry.options)}`;
      if (optionSets.has(key)) issues.push(`${entry.id}: same answer set as ${optionSets.get(key)}`);
      else optionSets.set(key, entry.id);
    }
  }
  const sets = entries.map((entry) => {
    const bespoke = Array.isArray(entry.options) && !isStandardScale(entry.options) ? entry.options.join(' ') : '';
    return { entry, question: tokenSet(entry.question), full: tokenSet(`${entry.question} ${entry.description || ''} ${bespoke}`) };
  });
  for (let a = 0; a < sets.length; a += 1) {
    for (let b = a + 1; b < sets.length; b += 1) {
      if (sets[a].entry.category !== sets[b].entry.category) continue;
      const bothNhie = sets[a].entry.format === 'nhie' && sets[b].entry.format === 'nhie';
      const closeQuestion = sets[a].question.size >= 3 && sets[b].question.size >= 3 && jaccard(sets[a].question, sets[b].question) >= SIMILARITY_THRESHOLD;
      if (closeQuestion || (!bothNhie && jaccard(sets[a].full, sets[b].full) >= SIMILARITY_THRESHOLD)) issues.push(`${sets[b].entry.id}: semantically close to ${sets[a].entry.id}`);
    }
  }
  return issues;
}
