// AIRLOCK full-bank expansion, step 0: batch structure, size targets, bank-wide hygiene, Black Box yes detection, editorial checker.
// Default run: every category has between PILOT_COUNTS and BANK_TARGETS cards. AIRLOCK_EXPECT_FINAL=1 demands exact targets.
import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import {
  BANK, BANK_ISSUES, BANK_PROGRESS, BANK_TARGETS, CATEGORY_IDS, PILOT_COUNTS, RAW_BANK, bankProgress, bankProgressProblems,
} from '../../js/after_hours/bank/index.js';
import { collectBatches, idNumber } from '../../js/after_hours/bank/batches.js';
import { ROMANTIC_BATCHES } from '../../js/after_hours/bank/romantic.js';
import { DEEP_BATCHES } from '../../js/after_hours/bank/deep.js';
import { FUNNY_BATCHES } from '../../js/after_hours/bank/funny.js';
import { SPICY_BATCHES } from '../../js/after_hours/bank/spicy.js';
import { ENTRY_PREFIX, validateEntry } from '../../js/after_hours/validate.js';
import { YES_NO_OPTIONS, isAffirmative } from '../../js/after_hours/scales.js';
import { generate, mutualRevealFor, optionsFor, outputFor } from '../../js/after_hours/generator.js';
import { bothYes } from '../../js/after_hours/airlock_controller.js';
import { sealPayload } from '../../js/after_hours/airlock_view.js';
import { ENTRY_BY_ID } from '../../js/after_hours/bank/index.js';
import { checkBank } from '../../scripts/bank_check.mjs';
import { batchCards, sinceMap } from '../../scripts/bank_batch_report.mjs';

const FINAL = process.env.AIRLOCK_EXPECT_FINAL === '1';
const all = CATEGORY_IDS.flatMap((category) => BANK[category]);
const BATCHES = { romantic: ROMANTIC_BATCHES, deep: DEEP_BATCHES, funny: FUNNY_BATCHES, spicy_18: SPICY_BATCHES };

// ---- targets and progress ---------------------------------------------------------------------------------------------
test('bank targets: constants are as specified and every category count is between pilot and target', () => {
  assert.deepEqual({ ...BANK_TARGETS }, { romantic: 250, deep: 250, funny: 300, spicy_18: 250 });
  assert.deepEqual({ ...PILOT_COUNTS }, { romantic: 30, deep: 30, funny: 30, spicy_18: 30 });
  assert.equal(Object.values(BANK_TARGETS).reduce((a, b) => a + b, 0), 1050);
  for (const category of CATEGORY_IDS) {
    assert.ok(BANK[category].length >= PILOT_COUNTS[category], `${category}: below the pilot count`);
    assert.ok(BANK[category].length <= BANK_TARGETS[category], `${category}: above the target`);
    assert.equal(BANK_PROGRESS[category].count, BANK[category].length);
  }
  assert.deepEqual(bankProgressProblems(), []);
});
test('bank progress: the range check and the strict check report what they should', () => {
  const sized = (counts) => Object.fromEntries(CATEGORY_IDS.map((category) => [category, new Array(counts[category]).fill(0)]));
  const exact = sized(BANK_TARGETS);
  assert.deepEqual(bankProgressProblems({ bank: exact }), []);
  assert.deepEqual(bankProgressProblems({ bank: exact, final: true }), []);
  const partial = sized({ romantic: 100, deep: 30, funny: 299, spicy_18: 250 });
  assert.deepEqual(bankProgressProblems({ bank: partial }), []);
  assert.equal(bankProgressProblems({ bank: partial, final: true }).length, 3);
  assert.equal(bankProgress(partial).romantic.remaining, 150);
  assert.equal(bankProgressProblems({ bank: sized({ ...PILOT_COUNTS, deep: 29 }) }).length, 1);
  assert.equal(bankProgressProblems({ bank: sized({ ...BANK_TARGETS, funny: 301 }) }).length, 1);
});
test('final bank has exactly the targets (enforced only when AIRLOCK_EXPECT_FINAL=1)', (t) => {
  // Not a silent skip: the default run reports the remaining count; the strict run fails until every category is complete.
  const remaining = Object.fromEntries(CATEGORY_IDS.map((category) => [category, bankProgress()[category].remaining]));
  t.diagnostic(`AIRLOCK_EXPECT_FINAL=${FINAL ? '1' : 'off'}; cards still to write: ${JSON.stringify(remaining)}`);
  if (!FINAL) return;
  assert.deepEqual(bankProgressProblems({ final: true }), []);
  for (const category of CATEGORY_IDS) assert.equal(BANK[category].length, BANK_TARGETS[category]);
});

// ---- batch structure --------------------------------------------------------------------------------------------------
test('batches: every category is the id-ordered concatenation of its batch modules and nothing is dropped', () => {
  for (const category of CATEGORY_IDS) {
    const raw = RAW_BANK[category];
    assert.equal(raw.length, BATCHES[category].flat().length);
    assert.ok(BATCHES[category].length >= 1);
    const numbers = raw.map((entry) => idNumber(entry.id));
    assert.deepEqual(numbers, [...numbers].sort((a, b) => a - b), `${category}: id order`);
    assert.equal(BANK[category].length, raw.length, `${category}: every authored card passes validation`);
    raw.forEach((entry, index) => assert.equal(entry.id, `${ENTRY_PREFIX[category]}-${String(index + 1).padStart(3, '0')}`, `${category}: ids are contiguous and zero-padded`));
  }
  assert.deepEqual(collectBatches([[{ id: 'rom-032' }], [{ id: 'rom-031' }, { id: 'rom-100' }], [{ id: 'rom-009' }]]).map((entry) => entry.id), ['rom-009', 'rom-031', 'rom-032', 'rom-100']);
});

// ---- bank-wide hygiene (new and old cards) ------------------------------------------------------------------------------
test('bank-wide: no issues, no duplicate ids, scenario cards only in spicy_18, no placeholder markers', () => {
  assert.deepEqual([...BANK_ISSUES], []);
  assert.equal(new Set(all.map((entry) => entry.id)).size, all.length, 'ids are unique');
  assert.equal(ENTRY_BY_ID.size, all.length);
  for (const entry of all) {
    assert.deepEqual(validateEntry(entry), { ok: true, reasons: [] }, entry.id);
    const hasScenarioFields = entry.title !== undefined || entry.description !== undefined || entry.format === 'scenario';
    if (entry.category !== 'spicy_18') assert.equal(hasScenarioFields, false, `${entry.id}: scenario cards (title + description) are spicy_18 only`);
    const body = [entry.title, entry.description, entry.question, entry.starter, entry.placeholder, ...entry.options].filter(Boolean).join(' ');
    assert.doesNotMatch(body, /placeholder|todo|lorem/i, `${entry.id}: placeholder marker`);
  }
});

// ---- Black Box yes detection ------------------------------------------------------------------------------------------
const blackBoxCards = all.filter((entry) => entry.format === 'black_box');
/** Both players pick option i and option j; the texts the server returns are what the client sees. */
function detectionFor(prompt, first, second) {
  const textOf = (choice) => sealPayload(prompt, { choice, text: '' }).args.answerText;
  return bothYes([textOf(first), textOf(second)]);
}
test('black box: the bank has black box cards and every one is exactly Yes / No', () => {
  assert.ok(blackBoxCards.length >= 1);
  for (const entry of blackBoxCards) {
    assert.equal(entry.shuffle, false, entry.id);
    assert.deepEqual([...entry.options].sort(), [...YES_NO_OPTIONS].sort(), entry.id);
  }
});
test('black box: detection is true only when both players picked the affirmative text, for every card and many seeds', () => {
  fc.assert(fc.property(fc.integer({ min: 1, max: 2 ** 31 - 1 }), (seed) => {
    for (const entry of blackBoxCards) {
      const prompt = outputFor(seed, entry);
      assert.equal(prompt.kind, 'black_box');
      const yes = prompt.options.findIndex((option) => option === 'Yes');
      assert.equal(prompt.mutualReveal.yesIndex, yes, `${entry.id}: yesIndex points at the affirmative text`);
      assert.equal(prompt.mutualReveal.yesText, 'Yes');
      for (let first = 0; first < 2; first += 1) for (let second = 0; second < 2; second += 1) {
        assert.equal(detectionFor(prompt, first, second), first === yes && second === yes, `${entry.id} ${first}/${second}`);
      }
    }
  }), { numRuns: 100 });
});
test('black box: detection and yesIndex follow the options as shown, for every option ordering and even if shuffle were set', () => {
  const base = blackBoxCards[0];
  for (const options of [['Yes', 'No'], ['No', 'Yes']]) {
    for (const shuffle of [false, true]) {
      for (let seed = 1; seed <= 60; seed += 1) {
        const prompt = outputFor(seed, { ...base, options, shuffle });
        const yes = prompt.options.indexOf('Yes');
        assert.equal(prompt.mutualReveal.yesIndex, yes);
        assert.deepEqual(prompt.options, options, 'a black box is never shuffled');
        for (let first = 0; first < 2; first += 1) for (let second = 0; second < 2; second += 1) assert.equal(detectionFor(prompt, first, second), first === yes && second === yes);
      }
    }
  }
  assert.equal(mutualRevealFor(['No', 'Yes']).yesIndex, 1);
  assert.equal(mutualRevealFor(['Yes', 'No']).yesIndex, 0);
  assert.deepEqual(optionsFor(7, { ...base, options: ['No', 'Yes'], shuffle: true }), ['No', 'Yes']);
});
test('black box: the client treats only the affirmative text as yes (case and spacing tolerant), and needs exactly two answers', () => {
  assert.equal(bothYes(['Yes', 'Yes']), true);
  assert.equal(bothYes([' yes ', 'YES']), true);
  assert.equal(bothYes(['Yes', 'No']), false);
  assert.equal(bothYes(['No', 'No']), false);
  assert.equal(bothYes(['Yes']), false);
  assert.equal(bothYes(['Yes', 'Yes', 'Yes']), false);
  assert.equal(bothYes(null), false);
  assert.equal(isAffirmative('Yes'), true);
  assert.equal(isAffirmative('Yes.'), false);
});
test('black box: the validator rejects a black box that is not exactly Yes and No', () => {
  const base = blackBoxCards[0];
  assert.equal(validateEntry({ ...base, options: ['No', 'Yes'] }).ok, true);
  for (const options of [['Yes', 'Maybe'], ['Sure', 'No'], ['Yes', 'Yes'], ['Yes', 'No', 'Maybe']]) assert.equal(validateEntry({ ...base, options }).ok, false, options.join('/'));
  // The generator output for a real draw also carries the right index end to end.
  for (let seed = 1; seed <= 40; seed += 1) {
    const out = generate(seed, 1, 'funny', 0, BANK.funny.filter((entry) => entry.id !== base.id).map((entry) => `q:${entry.id}`));
    assert.equal(out.id, base.id);
    assert.equal(out.options[out.mutualReveal.yesIndex], 'Yes');
  }
});

// ---- editorial checker and batch report -------------------------------------------------------------------------------
test('bank_check: the current bank has no hard errors and reports every category', () => {
  const result = checkBank();
  assert.deepEqual(result.errors, []);
  assert.deepEqual(Object.keys(result.report), CATEGORY_IDS);
  for (const category of CATEGORY_IDS) {
    assert.equal(result.report[category].count, BANK[category].length);
    assert.equal(result.report[category].target, BANK_TARGETS[category]);
  }
});
// Synthetic cards: distinct adjective + noun per number, so only the deliberate defects below are flagged.
const ADJECTIVES = ['rusty', 'velvet', 'wobbly', 'brisk', 'hollow', 'mellow', 'prickly', 'gentle', 'dusty', 'frosty', 'jolly', 'sleepy', 'cheeky', 'tangled', 'polished', 'crooked', 'bouncy', 'creaky', 'foggy', 'plucky', 'lumpy', 'speckled'];
const NOUNS = ['kettle', 'lantern', 'bicycle', 'puzzle', 'blanket', 'compass', 'umbrella', 'teapot', 'garden', 'letter', 'ladder', 'hammock', 'postcard', 'scarf', 'whistle', 'biscuit', 'suitcase', 'pillow', 'sandwich', 'trumpet', 'candle', 'doorbell'];
const synth = (n, extra = {}) => ({
  id: `rom-${String(n).padStart(3, '0')}`, category: 'romantic', topic: `rom.t${n}`, family: `fam${n}`, format: 'choice', shuffle: true,
  question: `Which ${ADJECTIVES[n % 22]} ${NOUNS[n % 22]} would please me?`, options: [`Quokka${'x'.repeat(n % 3)} ${NOUNS[(n + 3) % 22]}`, `Wombat ${ADJECTIVES[(n + 5) % 22]}`, `Dingo ${NOUNS[(n + 7) % 22]} ${ADJECTIVES[(n + 9) % 22]}`], ...extra,
});
const withBank = (romantic) => ({ romantic, deep: [], funny: [], spicy_18: [] });
test('bank_check: flags duplicates, banned phrases, US spellings and placeholders in a synthetic bank, and honours the benchmark allowlist', () => {
  assert.deepEqual(checkBank({ bank: withBank([synth(1), synth(2), synth(3)]), allowlist: new Set() }).errors, [], 'the clean synthetic cards pass');
  const bank = withBank([
    synth(1), synth(2, { question: synth(1).question }), synth(3, { options: ['Favorite colour', 'Bravo three', 'Delta three'] }),
    synth(4, { options: ['Same one', 'Same one', 'Third'] }), synth(5, { question: 'Keep it specific: what would please me today?' }),
    synth(6, { options: ['TODO later', 'Echo six', 'Foxtrot six'] }), synth(7, { topic: 'rom.t1' }),
  ]);
  const joined = checkBank({ bank, allowlist: new Set() }).errors.join('\n');
  for (const needle of ['rom-002', 'rom-003', 'rom-004', 'rom-005', 'rom-006', 'rom-007']) assert.ok(joined.includes(needle), needle);
  assert.match(joined, /US spelling/);
  assert.match(joined, /banned phrase/);
  assert.match(joined, /placeholder/);
  assert.match(joined, /duplicate topic/);
  assert.match(joined, /identical question/);
  assert.match(joined, /repeated option/);
  const spelled = withBank([synth(3, { options: ['Favorite colour', 'Bravo three', 'Delta three'] })]);
  assert.ok(checkBank({ bank: spelled, allowlist: new Set() }).errors.some((error) => /US spelling/.test(error)));
  assert.ok(!checkBank({ bank: spelled, allowlist: new Set(['rom-003']) }).errors.some((error) => /US spelling/.test(error)));
  assert.ok(checkBank({ bank: withBank([synth(1), synth(2, { question: synth(1).question.replace('?', ', truly?') })]) }).errors.some((error) => /near-duplicate/.test(error)));
  assert.ok(checkBank({ bank: withBank([synth(1)]), targets: { ...BANK_TARGETS, romantic: 0 } }).errors.some((error) => /above the target/.test(error)));
  assert.equal(checkBank({ final: true }).errors.filter((error) => /expected exactly/.test(error)).length, bankProgressProblems({ final: true }).length);
});
test('bank_check: family concentration over 12% and spaceship share over 12% are flagged', () => {
  const cards = Array.from({ length: 20 }, (_, i) => synth(i + 1, i < 5 ? { family: 'same-family' } : {}));
  const result = checkBank({ bank: withBank(cards) });
  assert.ok(result.flags.some((flag) => /family same-family/.test(flag)), result.flags.join('\n'));
  assert.deepEqual(result.errors, []);
  const spaceCards = cards.map((entry, i) => (i < 4 ? { ...entry, options: [`Airlock ${i}`, `Planet ${i}`, `Orbit ${i}`] } : entry));
  assert.ok(checkBank({ bank: withBank(spaceCards) }).flags.some((flag) => /spaceship/.test(flag)));
  assert.equal(checkBank({ bank: withBank(cards.map((entry, i) => ({ ...entry, family: `fam${i}` }))) }).flags.length, 0);
});
test('bank_batch_report: lists only cards after the given id, per category', () => {
  const since = sinceMap(['rom-010', 'spi-029']);
  const cards = batchCards(BANK, since);
  assert.deepEqual(cards.romantic.map((entry) => entry.id), BANK.romantic.filter((entry) => idNumber(entry.id) > 10).map((entry) => entry.id));
  assert.deepEqual(cards.spicy_18.map((entry) => entry.id), BANK.spicy_18.filter((entry) => idNumber(entry.id) > 29).map((entry) => entry.id));
  assert.equal(cards.spicy_18[0].id, 'spi-030');
  assert.deepEqual(cards.deep, []);
  assert.throws(() => sinceMap(['xyz-001']));
});
