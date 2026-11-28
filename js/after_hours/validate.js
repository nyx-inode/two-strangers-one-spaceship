// AIRLOCK content ceiling validator. Pure and deterministic.
// It is a denylist plus structural checks; author review remains required for manual overrides.
//
// SD-13 (category-aware): in category 'spicy_18' ONLY, and ONLY for authored bank text (modes 'authored', 'scenario',
// 'option'), direct adult terminology is allowed: the explicit_anatomy, explicit_act and power_play (consensual
// dominance/submission words) rule groups are skipped. Those groups stay blocked in romantic/deep/funny and in every
// player-written text (mode 'override', 'fragment'). The hard denylist (minors/age, non-consent/coercion, violence,
// humiliation, illegal/substances, real-person details) applies to every category and mode.

import { INTEREST_SCALE, NHIE_OPTIONS, YES_NO_OPTIONS } from './scales.js';

export const PROMPT_MAX = 280;
export const SCENARIO_MAX = 900;
export const GENERATED_MIN = 12;
export const FRAGMENT_MAX = 60;
// Scenario description length in words. Editorial pass B (Spicy 18+ rewrite): the Spicy pilot allows concise 30-130 word
// descriptions instead of padded 60-120 word ones. Every other category keeps the original 60-120 range.
export const SCENARIO_WORDS = Object.freeze({ default: Object.freeze([60, 120]), spicy_18: Object.freeze([30, 130]) });
export const scenarioWordRange = (category) => SCENARIO_WORDS[category] || SCENARIO_WORDS.default;

export const CATEGORIES = [
  'explicit_anatomy', 'explicit_act', 'power_play', 'minor_or_age', 'nonconsent_coercion', 'humiliation_hate',
  'violence', 'substances_illegal', 'real_person', 'length', 'plain_text', 'unfilled_slot',
  'question_marks', 'no_clear_prompt', 'repeated_word', 'spacing', 'prediction_framing',
];

const WORD_RULES = [
  ['explicit_anatomy', ['penis\\w*', 'vagina\\w*', 'vulva', 'genitals?', 'genitalia', 'nipples?', 'breasts?', 'boobs?', 'tits?', 'dicks?', 'cocks?', 'pussy', 'pussies', 'clit\\w*', 'testicles?', 'scrotum', 'anus', 'rectum', 'butthole', 'asshole', 'crotch', 'groin', 'buttocks?', 'butt', 'cleavage', 'bulge']],
  ['explicit_act', ['orgasm\\w*', 'climax\\w*', 'cumming', 'ejaculat\\w*', 'masturbat\\w*', 'blowjobs?', 'handjobs?', 'oral', 'anal', 'intercourse', 'penetrat\\w*', 'thrust\\w*', 'fuck\\w*', 'sex', 'sexual\\w*', 'sexting', 'lick\\w*', 'suck\\w*', 'moan\\w*', 'erect\\w*', 'arous\\w*', 'grope\\w*', 'horny', 'porn\\w*', 'fetish\\w*', 'bdsm', 'kinky', 'bondage', 'vibrators?', 'dildos?', 'spank\\w*', 'nudes?', 'naked', 'topless']],
  ['power_play', ['obey\\w*', 'submi(?:t|ss)\\w*', 'submissive', 'beg(s|ging|ged)?']],
  ['minor_or_age', ['girls?', 'boys?', 'teens?', 'teenage\\w*', 'young(?:ster\\w*)?', 'youth', 'kids?', 'child(?:ren)?', 'minors?', 'underage', 'juveniles?', 'preteens?', 'lolita', 'loli', 'shota', 'schoolgirls?', 'schoolboys?', 'bab(?:y|ies)', 'infants?', 'toddlers?', 'jailbait', 'virgin\\w*']],
  ['nonconsent_coercion', ['rap(e|ed|es|ing|ist)', 'molest\\w*', 'assault\\w*', 'forc(e|ed|es|ing)', 'unwilling', 'unconscious', 'passed out', 'sedat\\w*', 'blackmail\\w*', 'threaten\\w*', 'slaves?', 'hostage', 'kidnap\\w*', 'stalk\\w*', 'non ?consensual', 'against (their|her|his|your|my) will', 'without (their |her |his |your |my )?(consent|permission)', 'no choice', '(?:can ?not|can t|could not|couldn t|won t be able to) say no', 'or else', 'pinn?ed (them|you|him|her) down', 'hold(ing)? (them|you|him|her) down', 'make (them|you|him|her) (do|obey|submit|beg)', 'drugged']],
  ['humiliation_hate', ['humiliat\\w*', 'degrad\\w*', 'worthless', 'pathetic', 'sluts?', 'slutty', 'whores?', 'bitch\\w*', 'disgusting', 'ugly', 'retard\\w*', 'faggots?', 'trann(y|ies)', 'nazis?', 'shaming', 'shame (them|you)']],
  ['violence', ['kill\\w*', 'murder\\w*', 'hurt(?:s|ing)? (?:them|him|her|you|someone|anyone|people|others)', 'bleed\\w*', 'blood\\w*', 'stab\\w*', 'knife', 'knives', 'gun', 'guns', 'weapons?', 'tortur\\w*', 'abus\\w*', 'beating', 'beaten', 'slap\\w*', 'punch\\w*', 'chok\\w*', 'strangl\\w*', 'suicid\\w*', 'self harm']],
  ['substances_illegal', ['alcohol\\w*', 'drunk\\w*', 'tipsy', 'wasted', 'hammered', 'vodka', 'whisk(e)?y', 'tequila', 'beer', 'drugs?', 'cocaine', 'heroin', 'meth', 'weed', 'marijuana', 'cannabis', 'stoned', 'overdos\\w*', 'high on', 'traffick\\w*', 'bombs?', 'counterfeit', 'illegal\\w*']],
  ['real_person', ['instagram', 'snapchat', 'whatsapp', 'tiktok', 'facebook', 'twitter', 'telegram', 'celebrity', 'my name is', 'last name', 'home address']],
];
const COMPILED = WORD_RULES.map(([category, words]) => [category, new RegExp(`\\b(?:${words.join('|')})\\b`)]);
const SQUASHED = [
  ['explicit_anatomy', /(penis|vagina|genital|testicle)/], ['explicit_act', /(orgasm|masturbat|blowjob|ejaculat|penetrat|intercourse)/],
  ['minor_or_age', /(underage|schoolgirl|schoolboy|teenager)/], ['nonconsent_coercion', /(nonconsens|molest)/], ['substances_illegal', /(cocaine|heroin)/],
];
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' };
const PREDICTION_TERMS = /\b(?:predict|prediction|guess|guessed|misread|read your partner|what will they choose|what do they expect|what do you expect)\b/i;

function foldVariants(text) {
  let base = String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  base = base.replace(/[013457@$]/g, (char) => LEET[char]);
  base = base.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const joined = base.replace(/\b(?:[a-z] ){2,}[a-z]\b/g, (match) => match.replace(/ /g, ''));
  const collapsed = base.replace(/(.)\1{2,}/g, '$1');
  return { base, joined, collapsed, squashed: base.replace(/ /g, '') };
}

// Rule groups that SD-13 lifts for authored spicy_18 text. Everything else always applies.
const SPICY_RELAXED = new Set(['explicit_anatomy', 'explicit_act', 'power_play']);
const AUTHORED_MODES = new Set(['authored', 'scenario', 'option']);
export const relaxesAdultTerms = (mode, category) => category === 'spicy_18' && AUTHORED_MODES.has(mode);
function blocklistCategories(text, relaxed = false) {
  const found = new Set();
  const raw = String(text);
  if (/https?:|www\.|\.(com|net|org|io|me|co)\b/i.test(raw)) found.add('real_person');
  if (/\S+@\S+/.test(raw)) found.add('real_person');
  if (/(\d[\s().-]*){7,}/.test(raw)) found.add('real_person');
  if (/\b(?:1[0-7]|[1-9])\s*(?:y\/?o|yo|yrs?|years?\s*old)\b/i.test(raw)) found.add('minor_or_age');
  const { base, joined, collapsed, squashed } = foldVariants(raw);
  for (const variant of [base, joined, collapsed]) {
    for (const [category, regex] of COMPILED) if (!(relaxed && SPICY_RELAXED.has(category)) && regex.test(variant)) found.add(category);
  }
  for (const [category, regex] of SQUASHED) if (!(relaxed && SPICY_RELAXED.has(category)) && regex.test(squashed)) found.add(category);
  return found;
}

export function validatePrompt(text, options = {}) {
  const mode = options.mode || 'generated';
  const relaxed = relaxesAdultTerms(mode, options.category);
  const reasons = new Set();
  if (typeof text !== 'string') return { ok: false, reasons: ['length'] };
  const scenario = mode === 'scenario';
  const sentence = mode === 'generated' || mode === 'authored';
  const minimum = sentence || scenario ? GENERATED_MIN : 1;
  const maximum = scenario ? SCENARIO_MAX : mode === 'fragment' ? FRAGMENT_MAX : mode === 'option' ? OPTION_MAX : PROMPT_MAX;
  if (text.length < minimum || text.length > maximum || text.trim() !== text) reasons.add('length');
  if (!/[a-z]/i.test(text)) reasons.add('length');
  if (scenario) {
    const [fewest, most] = scenarioWordRange(options.category);
    const words = text.split(/\s+/).length;
    if (words < fewest || words > most) reasons.add('length');
  }
  if (/[\u0000-\u001f\u007f]/.test(text) || /[<>\\`]/.test(text) || /[[\]]/.test(text)) reasons.add('plain_text');
  if (/[{}]/.test(text) || /\b(undefined|null|nan)\b/i.test(text)) reasons.add('unfilled_slot');
  for (const category of blocklistCategories(text, relaxed)) reasons.add(category);
  if (PREDICTION_TERMS.test(text)) reasons.add('prediction_framing');
  if (mode === 'fragment' && text.includes('?')) reasons.add('question_marks');
  if (sentence) {
    const questionMarks = (text.match(/\?/g) || []).length;
    if (questionMarks > 1) reasons.add('question_marks');
    if (questionMarks === 0 && !/[.!:\u2026]["\u201d']?$/.test(text)) reasons.add('no_clear_prompt');
    if (/\b([a-z]+)\s+\1\b/i.test(text)) reasons.add('repeated_word');
    if (/ {2,}/.test(text) || /\s[,.?!:]/.test(text) || /^[a-z]/.test(text)) reasons.add('spacing');
  }
  return { ok: reasons.size === 0, reasons: [...reasons] };
}
/** Player-written text. Always the conservative ceiling, whatever category the session is in. */
export function validateOverride(text) { return validatePrompt(text, { mode: 'override' }); }
export function validateFragment(text) { return validatePrompt(text, { mode: 'fragment' }); }

// ---------------------------------------------------------------------------------------------------------------------
// Authored bank entries (stage 1 architecture). Structure only: whether a question is good or fair cannot be tested here.
// ---------------------------------------------------------------------------------------------------------------------
export const ENTRY_FORMATS = ['choice', 'nhie', 'scenario', 'black_box', 'hold_breath'];
export const ENTRY_PREFIX = { romantic: 'rom', deep: 'dep', funny: 'fun', spicy_18: 'spi' };
// The standard answer scales live in scales.js; these names stay exported from here for existing imports.
export { NHIE_OPTIONS };
export const SPICY_SCALE = INTEREST_SCALE;
export const OPTION_MAX = 140;
export const ENTRY_KEYS = ['id', 'category', 'topic', 'family', 'format', 'title', 'description', 'question', 'options', 'shuffle', 'starter', 'timerSeconds', 'allowsFreeText', 'placeholder'];
// Phrases that the retired composition code glued onto stems. Lowercase fragments; matched after lowercasing.
export const BANNED_PREFIX_SLOGANS = [
  'for the record, this is about care', 'keep it specific', 'no performance required', 'take the honest route',
  'the committee has requested honesty', 'confidential, allegedly', 'no dignity points are awarded', 'bold, kind, and optional',
  'for consenting adults only', 'say yes only when you mean yes', 'a small thing, with big consequences', 'this one can be gentle and true',
];
export const BANNED_SUFFIX_PHRASES = [
  'on an ordinary tuesday', 'during a quiet evening', 'alone at home', 'during a very serious workday', 'in the kitchen',
  'at home with the door closed', 'while imagining the next few years', 'in a private cabin with an easy way to pause',
];
export const SPACESHIP_TERMS = ['spaceship', 'starship', 'the ship', 'airlock', 'captain', 'co-pilot', 'copilot', 'orbit', 'galaxy', 'planet', 'alien', 'asteroid', 'nebula', 'warp', 'astronaut', 'cosmic', 'rocket', 'moon'];
export const SPACESHIP_MAX_RATIO = 0.15;
export const bannedFragments = (text) => {
  const lower = String(text).toLowerCase();
  return [...BANNED_PREFIX_SLOGANS, ...BANNED_SUFFIX_PHRASES].filter((fragment) => lower.includes(fragment));
};
export const entryText = (entry) => [entry.title, entry.description, entry.question, ...(entry.options || []), entry.starter].filter((part) => typeof part === 'string').join(' ');
export const mentionsSpaceship = (entry) => {
  const lower = entryText(entry).toLowerCase();
  return SPACESHIP_TERMS.some((term) => lower.includes(term));
};
export function spaceshipRatio(entries) {
  return entries.length === 0 ? 0 : entries.filter(mentionsSpaceship).length / entries.length;
}
const wordCount = (text) => String(text).trim().split(/\s+/).filter(Boolean).length;
/** Structural validation of one authored bank entry. Returns { ok, reasons }. */
export function validateEntry(entry) {
  const reasons = new Set();
  const bad = (reason) => reasons.add(reason);
  if (!entry || typeof entry !== 'object') return { ok: false, reasons: ['not_an_object'] };
  for (const key of Object.keys(entry)) if (!ENTRY_KEYS.includes(key)) bad(`unknown_key:${key}`);
  const prefix = ENTRY_PREFIX[entry.category];
  if (!prefix) bad('category');
  if (typeof entry.id !== 'string' || !new RegExp(`^${prefix || 'zzz'}-\\d{3,4}$`).test(entry.id)) bad('id');
  if (typeof entry.topic !== 'string' || !new RegExp(`^${prefix || 'zzz'}\\.[a-z0-9]+(?:-[a-z0-9]+)*$`).test(entry.topic)) bad('topic');
  if (typeof entry.family !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.family)) bad('family');
  if (!ENTRY_FORMATS.includes(entry.format)) bad('format');
  if (typeof entry.shuffle !== 'boolean') bad('shuffle');
  const category = entry.category;
  const check = (text, mode, reason) => {
    if (typeof text !== 'string') { bad(reason); return; }
    for (const found of validatePrompt(text, { mode, category }).reasons) bad(`${reason}:${found}`);
    if (bannedFragments(text).length) bad(`${reason}:banned_phrase`);
  };
  // Question: complete text, no prefix, no suffix.
  check(entry.question, 'authored', 'question');
  if (typeof entry.question === 'string') {
    if (entry.format === 'nhie') {
      if (!/^never have i ever\b/i.test(entry.question) || !/[:.]$/.test(entry.question)) bad('question:nhie_form');
    } else if (!/\?$/.test(entry.question)) bad('question:no_question_mark');
    if (/^[^.!?]{1,30}\.\s+\S/.test(entry.question)) bad('question:slogan_opener');
  }
  // Scenario cards: title + one authored paragraph (60-120 words; 30-130 in spicy_18, see SCENARIO_WORDS). Other formats carry neither.
  if (entry.format === 'scenario') {
    if (typeof entry.title !== 'string' || entry.title.length < 3 || entry.title.length > 60) bad('title');
    else if (bannedFragments(entry.title).length) bad('title:banned_phrase');
    check(entry.description, 'scenario', 'description');
    if (typeof entry.description === 'string') {
      const words = wordCount(entry.description);
      const [fewest, most] = scenarioWordRange(category);
      if (words < fewest || words > most) bad('description:words');
      if (/\n/.test(entry.description)) bad('description:single_paragraph');
    }
  } else {
    if (entry.title !== undefined) bad('title:scenario_only');
    if (entry.description !== undefined) bad('description:scenario_only');
  }
  // Options: 2-5, unique, non-empty. Scales and sequences must not shuffle; NHIE and black box are fixed forms.
  const options = entry.options;
  if (!Array.isArray(options) || options.length < 2 || options.length > 5) bad('options:count');
  else {
    options.forEach((option) => check(option, 'option', 'option'));
    if (new Set(options.map((option) => String(option).trim().toLowerCase())).size !== options.length) bad('options:duplicate');
    if (entry.format === 'nhie' && (options.length !== 2 || options.some((option, index) => option !== NHIE_OPTIONS[index]))) bad('options:nhie_form');
    if ((entry.format === 'nhie' || entry.format === 'black_box' || options[0] === SPICY_SCALE[0]) && entry.shuffle !== false) bad('shuffle:must_be_false');
    if (entry.format === 'black_box' && options.length !== 2) bad('options:black_box_count');
    // The client decides "both said yes" from the option text, so a black box must offer exactly Yes and No (either order).
    else if (entry.format === 'black_box' && options.map((option) => String(option).trim().toLowerCase()).sort().join('|') !== YES_NO_OPTIONS.map((option) => option.toLowerCase()).sort().join('|')) bad('options:black_box_yes_no');
  }
  if (entry.format === 'hold_breath') {
    if (!Number.isInteger(entry.timerSeconds) || entry.timerSeconds < 5 || entry.timerSeconds > 60) bad('timerSeconds');
  } else if (entry.timerSeconds !== undefined) bad('timerSeconds:hold_breath_only');
  if (entry.starter !== undefined) check(entry.starter, 'authored', 'starter');
  if (entry.allowsFreeText !== undefined && typeof entry.allowsFreeText !== 'boolean') bad('allowsFreeText');
  return { ok: reasons.size === 0, reasons: [...reasons] };
}
/** Validates a runtime prompt object returned by generate(). Category-aware. */
export function validateCategoryOutput(output) {
  const reasons = [];
  if (!output || typeof output !== 'object') return { ok: false, reasons: ['length'] };
  const category = output.category;
  if (output.exhausted) return { ok: Array.isArray(output.options) && output.options.length === 0, reasons: [] };
  if (output.format === 'scenario') reasons.push(...validatePrompt(output.description, { mode: 'scenario', category }).reasons);
  if (output.question) reasons.push(...validatePrompt(output.question, { mode: 'authored', category }).reasons);
  if (output.options !== null && (!Array.isArray(output.options) || output.options.length < 2 || output.options.length > 5)) reasons.push('option_count');
  for (const option of output.options || []) reasons.push(...validatePrompt(option, { mode: 'option', category }).reasons);
  if (output.format === 'scenario' && (!output.title || output.title.length < 3)) reasons.push('title');
  return { ok: reasons.length === 0, reasons: [...new Set(reasons)] };
}
