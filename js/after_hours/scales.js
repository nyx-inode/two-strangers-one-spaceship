// AIRLOCK standard answer scales. Pure data, one source of truth for the validator, the dedupe checks, the banks and the tests.
// These option sets are reusable on purpose: many different questions share them, so identical options never make two
// questions duplicates. Bespoke option sets are not listed here and must stay unique across cards.
export const INTEREST_SCALE = Object.freeze(['Love this!', "Interested, but I'm a little shy about it.", 'Curious \u2014 I would consider trying it.', 'Maybe, under the right circumstances.', 'Definitely not my thing.']);
export const NHIE_OPTIONS = Object.freeze(['I have.', "I haven't."]);
export const YES_NO_OPTIONS = Object.freeze(['Yes', 'No']);
export const AFFIRMATIVE_TEXT = YES_NO_OPTIONS[0];
/** True when an answer text is the affirmative option of a Yes/No card. Compares text, never a position. */
export const isAffirmative = (text) => String(text).trim().toLowerCase() === AFFIRMATIVE_TEXT.toLowerCase();
export const STANDARD_SCALES = Object.freeze([INTEREST_SCALE, NHIE_OPTIONS, YES_NO_OPTIONS]);
const keyOf = (options) => (options || []).map((option) => String(option).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()).sort().join('|');
const STANDARD_KEYS = new Set(STANDARD_SCALES.map(keyOf));
/** True when the options are exactly one of the exported standard scales (order and punctuation ignored). */
export const isStandardScale = (options) => Array.isArray(options) && STANDARD_KEYS.has(keyOf(options));
