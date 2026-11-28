// Dev-only editorial checker for the authored AIRLOCK bank. No network, no dependencies.
// Run: node scripts/bank_check.mjs [--final] [--strict]
//   --final   a category count other than its exact target is an error (default: only a count above target is an error)
//   --strict  flags (family concentration, spaceship share over 12%) are errors too
// Exit code 1 when any hard error is found. Reusable by every batch: run it after adding a batch module.
import { RAW_BANK, BANK_TARGETS, CATEGORY_IDS } from '../js/after_hours/bank/index.js';
import { jaccard, normalizeText, optionSetKey, tokenSet } from '../js/after_hours/dedupe.js';
import { isStandardScale } from '../js/after_hours/scales.js';
import { bannedFragments, entryText, mentionsSpaceship, validateEntry } from '../js/after_hours/validate.js';

export const FAMILY_MAX_SHARE = 0.12;
export const SPACESHIP_TARGET_SHARE = 0.10;
export const SPACESHIP_FLAG_SHARE = 0.12;
export const SIMILARITY = 0.6;
// Approved benchmark cards. Their text is verbatim from the user's list and may use US spellings (organize, Realizing,
// organized); they are exempt from the spelling check only. New cards are never added here.
export const BENCHMARK_IDS = new Set([
  'rom-001', 'rom-002', 'rom-003', 'rom-004', 'rom-005', 'rom-006', 'rom-007', 'rom-008',
  'dep-001', 'dep-002', 'dep-003', 'dep-004', 'dep-005', 'dep-006', 'dep-007', 'dep-008', 'dep-009', 'dep-010',
  'fun-015', 'fun-016', 'fun-021', 'fun-028', 'spi-001', 'spi-002', 'spi-003', 'spi-005', 'spi-006',
]);
// US spellings and words to flag in British-English copy (matched as whole words, case-insensitive).
export const US_SPELLINGS = [
  /\bcolor\w*/, /\bfavorite\w*/, /\bneighbor\w*/, /\brealiz\w*/, /\borganiz\w*/, /\bapologiz\w*/, /\brecogniz\w*/, /\bprioritiz\w*/, /\banalyz\w*/,
  /\bcenter\w*/, /\btheater\w*/, /\bgray\b/, /\bmoms?\b/, /\bcozy\b/, /\btraveling\b/, /\btraveler\w*/, /\bcanceled\b/, /\bhumor\w*/, /\bbehavior\w*/,
  /\bflavor\w*/, /\bhonor\w*/, /\bvacation\w*/, /\bapartment\w*/, /\bsidewalk\w*/, /\btrash\b/, /\bpajamas\b/,
];
export const THERAPY_SPEAK = ['emotional steadiness', 'inner identity', 'moving through the world', 'emotional space', 'authentically', 'boundaries', 'self-care', 'healing', 'trauma', 'validate'];
export const REASSURANCE = [
  'curious without having tried', 'curiosity without experience', 'perfectly good place', 'perfectly reasonable', 'reasonable starting point', 'reasonable place to begin',
  'good place to start', 'interest varies', 'varies widely', 'varies considerably', 'no style is more skilled', 'equally normal', 'completely normal', 'is normal', 'are normal',
  'nothing wrong with', 'no right answer', 'everyone is different', 'plenty of people', 'some people', 'no handicap', 'good enough reason', 'a complete answer',
];
const PLACEHOLDER = /placeholder|\btodo\b|lorem/i;
const pct = (part, whole) => (whole === 0 ? 0 : (100 * part) / whole);
const textOf = (entry) => [entry.title, entry.description, entry.question, entry.starter, ...(entry.options || [])].filter((part) => typeof part === 'string').join(' ');
const count = (list) => {
  const out = {};
  for (const item of list) out[item] = (out[item] || 0) + 1;
  return out;
};

/**
 * @param {{ bank?: Record<string, object[]>, allowlist?: Set<string>, targets?: Record<string, number>, final?: boolean }} options
 * @returns {{ errors: string[], flags: string[], notes: string[], report: Record<string, object> }}
 */
export function checkBank({ bank = RAW_BANK, allowlist = BENCHMARK_IDS, targets = BANK_TARGETS, final = false } = {}) {
  const errors = [];
  const flags = [];
  const notes = [];
  const report = {};
  const seenIds = new Map();
  for (const category of CATEGORY_IDS) {
    const entries = bank[category] || [];
    const target = targets[category];
    const row = { count: entries.length, target, remaining: Math.max(0, target - entries.length), formats: count(entries.map((entry) => entry.format)) };
    if (entries.length > target) errors.push(`${category}: ${entries.length} cards is above the target ${target}`);
    else if (final && entries.length !== target) errors.push(`${category}: ${entries.length} cards, expected exactly ${target}`);

    // Families.
    const families = count(entries.map((entry) => entry.family));
    const ranked = Object.entries(families).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    row.families = { distinct: ranked.length, top: ranked.slice(0, 5).map(([family, n]) => ({ family, count: n, share: Number(pct(n, entries.length).toFixed(1)) })) };
    for (const [family, n] of ranked) if (entries.length > 0 && n / entries.length > FAMILY_MAX_SHARE) flags.push(`${category}: family ${family} is ${pct(n, entries.length).toFixed(1)}% of the category (${n}/${entries.length}; limit 12%)`);

    // Spaceship terms.
    const ship = entries.filter(mentionsSpaceship).length;
    row.spaceship = { cards: ship, share: Number(pct(ship, entries.length).toFixed(1)) };
    if (entries.length > 0 && ship / entries.length > SPACESHIP_FLAG_SHARE) flags.push(`${category}: spaceship terms in ${pct(ship, entries.length).toFixed(1)}% of cards (${ship}/${entries.length}; flag above 12%)`);
    else if (entries.length > 0 && ship / entries.length > SPACESHIP_TARGET_SHARE) notes.push(`${category}: spaceship terms in ${pct(ship, entries.length).toFixed(1)}% of cards (target 10% or less)`);

    // Per-card checks.
    const topics = new Map();
    const optionSets = new Map();
    const questions = new Map();
    for (const entry of entries) {
      const id = entry.id;
      if (seenIds.has(id)) errors.push(`${id}: duplicate id (also in ${seenIds.get(id)})`);
      seenIds.set(id, category);
      for (const reason of validateEntry(entry).reasons) errors.push(`${id}: structure ${reason}`);
      if (entry.category !== category) errors.push(`${id}: category ${entry.category} listed under ${category}`);
      if (topics.has(entry.topic)) errors.push(`${id}: duplicate topic ${entry.topic} (also ${topics.get(entry.topic)})`);
      else topics.set(entry.topic, id);
      const normalized = normalizeText(entry.question);
      if (questions.has(normalized)) errors.push(`${id}: identical question text to ${questions.get(normalized)}`);
      else questions.set(normalized, id);
      const options = Array.isArray(entry.options) ? entry.options : [];
      if (!isStandardScale(options)) {
        const key = optionSetKey(options);
        if (optionSets.has(key)) errors.push(`${id}: bespoke option set repeats ${optionSets.get(key)}`);
        else optionSets.set(key, id);
      }
      const normalizedOptions = options.map(normalizeText);
      if (new Set(normalizedOptions).size !== normalizedOptions.length) errors.push(`${id}: repeated option inside the card`);
      const tokens = options.map(tokenSet);
      for (let a = 0; a < tokens.length; a += 1) for (let b = a + 1; b < tokens.length; b += 1) {
        if (jaccard(tokens[a], tokens[b]) > SIMILARITY) errors.push(`${id}: options overlap over 60% ("${options[a]}" / "${options[b]}")`);
      }
      const whole = textOf(entry);
      const lower = whole.toLowerCase();
      for (const fragment of bannedFragments(whole)) errors.push(`${id}: banned phrase "${fragment}"`);
      if (category === 'romantic' || category === 'deep') for (const phrase of THERAPY_SPEAK) if (lower.includes(phrase)) errors.push(`${id}: banned phrase (therapy-speak) "${phrase}"`);
      if (category === 'spicy_18') for (const phrase of REASSURANCE) if (lower.includes(phrase)) errors.push(`${id}: banned phrase (reassurance) "${phrase}"`);
      if (PLACEHOLDER.test(whole) || entry.placeholder) errors.push(`${id}: placeholder marker`);
      if (!allowlist.has(id)) for (const pattern of US_SPELLINGS) { const hit = lower.match(pattern); if (hit) errors.push(`${id}: US spelling "${hit[0]}"`); }
      if (category !== 'spicy_18' && (entry.format === 'scenario' || entry.title !== undefined || entry.description !== undefined)) errors.push(`${id}: scenario card outside spicy_18`);
    }

    // Pairwise question and card overlap.
    const sets = entries.map((entry) => ({
      entry, question: tokenSet(entry.question),
      full: tokenSet(`${entry.question} ${entry.description || ''} ${Array.isArray(entry.options) && !isStandardScale(entry.options) ? entry.options.join(' ') : ''}`),
    }));
    for (let a = 0; a < sets.length; a += 1) for (let b = a + 1; b < sets.length; b += 1) {
      const close = sets[a].question.size >= 3 && sets[b].question.size >= 3 && jaccard(sets[a].question, sets[b].question) >= SIMILARITY;
      if (close) errors.push(`${sets[b].entry.id}: near-duplicate question of ${sets[a].entry.id} (token overlap at or above 60%)`);
      else if (!(sets[a].entry.format === 'nhie' && sets[b].entry.format === 'nhie') && jaccard(sets[a].full, sets[b].full) >= SIMILARITY) {
        errors.push(`${sets[b].entry.id}: near-duplicate card of ${sets[a].entry.id} (question + description + options overlap at or above 60%)`);
      }
    }
    report[category] = row;
  }
  return { errors, flags, notes, report };
}

export function formatReport({ errors, flags, notes, report }) {
  const lines = [];
  for (const category of CATEGORY_IDS) {
    const row = report[category];
    lines.push(`${category}: ${row.count}/${row.target} cards (${row.remaining} to write)`);
    lines.push(`  formats: ${Object.entries(row.formats).map(([format, n]) => `${format} ${n}`).join(', ') || 'none'}`);
    lines.push(`  families: ${row.families.distinct} distinct; top ${row.families.top.map((item) => `${item.family} ${item.count} (${item.share}%)`).join(', ') || 'none'}`);
    lines.push(`  spaceship terms: ${row.spaceship.cards} cards (${row.spaceship.share}%; target 10% or less, flag above 12%)`);
  }
  for (const [label, list] of [['NOTE', notes], ['FLAG', flags], ['ERROR', errors]]) for (const item of list) lines.push(`${label} ${item}`);
  lines.push(errors.length ? `${errors.length} error(s), ${flags.length} flag(s).` : `No hard errors. ${flags.length} flag(s), ${notes.length} note(s).`);
  return lines.join('\n');
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const args = process.argv.slice(2);
  const result = checkBank({ final: args.includes('--final') });
  if (args.includes('--strict')) result.errors.push(...result.flags.map((flag) => `(strict) ${flag}`));
  console.log(formatReport(result));
  if (result.errors.length) process.exitCode = 1;
}
