// AIRLOCK content architecture (task 12.2, stage 1): authored bank + deterministic selection.
// The earlier combinatorial assertions (fingerprint-space size, estimateSpace, opener/setting composition, near-duplicate
// fingerprint windows, 4,000-round uniqueness walks) were deleted with the code they tested; nothing is composed any more.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import fc from 'fast-check';
import {
  EXHAUSTED_TEXT, canonicalCategory, categoryExhausted, chooseEntry, generate, optionsFor,
} from '../../js/after_hours/generator.js';
import * as generatorModule from '../../js/after_hours/generator.js';
import { previewBatch, previewCategory } from '../../js/after_hours/preview.js';
import {
  BANNED_PREFIX_SLOGANS, BANNED_SUFFIX_PHRASES, NHIE_OPTIONS, SPACESHIP_MAX_RATIO, SPICY_SCALE,
  scenarioWordRange, spaceshipRatio, validateCategoryOutput, validateEntry, validateOverride, validatePrompt,
} from '../../js/after_hours/validate.js';
import { FINGERPRINT_PATTERN, bankDuplicateIssues, fingerprintOf, idOfFingerprint } from '../../js/after_hours/dedupe.js';
import { BANK, BANK_ISSUES, CATEGORY_IDS, ENTRY_BY_ID, RAW_BANK } from '../../js/after_hours/bank/index.js';
import { NEUTRAL_STARTERS, followUp } from '../../js/after_hours/followup.js';
import { planNext, resolveRoundPrompt } from '../../js/after_hours/airlock_prompt.js';
import { buildAirlockView, initialLocal } from '../../js/after_hours/airlock_view.js';
import { buildAirlockScreen } from '../../js/after_hours/airlock_ui.js';
import { allNodes, makeDocument } from './fake-dom.js';
globalThis.document = makeDocument();
const seedArb = fc.integer({ min: 1, max: 2 ** 31 - 1 });
const allEntries = CATEGORY_IDS.flatMap((category) => BANK[category]);
const predictionTerms = /prediction|predict|guess|guessed|misread|what will they choose|what do they expect/i;
/** Walk a room: ask until the category is exhausted. Returns the fingerprints in order. */
function walk(seed, category, { salt = '' } = {}) {
  const history = [];
  for (let round = 1; round <= 500; round += 1) {
    const item = generate(seed, round, category, 0, history, null, salt);
    if (item.exhausted) break;
    history.push(item.fingerprint);
  }
  return history;
}
// ---- bank structure -----------------------------------------------------------------------------------------------------
test('bank: every authored entry passes the structural validator and the bank has no duplicate issues', () => {
  assert.deepEqual([...BANK_ISSUES], []);
  for (const category of CATEGORY_IDS) {
    assert.equal(BANK[category].length, RAW_BANK[category].length, `${category}: nothing was dropped`);
    assert.ok(BANK[category].length >= 2, `${category} has entries`);
    for (const entry of BANK[category]) {
      assert.equal(entry.category, category);
      assert.deepEqual(validateEntry(entry), { ok: true, reasons: [] }, entry.id);
    }
  }
  assert.equal(new Set(allEntries.map((entry) => entry.id)).size, allEntries.length, 'ids are unique');
  assert.deepEqual(bankDuplicateIssues(allEntries), []);
});
test('bank: the stable id is the fingerprint, and it fits the SQL fingerprint pattern read from sql/05_after_hours.sql', () => {
  const sql = readFileSync(new URL('../../sql/05_after_hours.sql', import.meta.url), 'utf8');
  assert.ok(sql.includes(`'${FINGERPRINT_PATTERN.source}'`));
  for (const entry of allEntries) {
    const fingerprint = fingerprintOf(entry.id);
    assert.match(fingerprint, FINGERPRINT_PATTERN);
    assert.equal(fingerprint, `q:${entry.id}`);
    assert.equal(idOfFingerprint(fingerprint), entry.id);
    assert.equal(fingerprint, fingerprint.toLowerCase());
  }
  assert.equal(idOfFingerprint('fu:rom-001'), null);
  assert.equal(idOfFingerprint('ov:1:abc'), null);
});
test('obsolete composition code is gone: no grammar module, estimateSpace, openers or settings', () => {
  assert.equal(existsSync(new URL('../../js/after_hours/grammar.js', import.meta.url)), false);
  assert.equal('estimateSpace' in generatorModule, false);
  for (const name of readdirSync(new URL('../../js/after_hours/', import.meta.url)).filter((file) => file.endsWith('.js'))) {
    const src = readFileSync(new URL(`../../js/after_hours/${name}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(src, /estimateSpace|\bopeners\b|\bsettings\b|replaceSetting|buildFingerprint|parseFingerprint/, name);
  }
});
test('banned slogans and suffix phrases appear nowhere in the bank or the neutral starters', () => {
  const fragments = [...BANNED_PREFIX_SLOGANS, ...BANNED_SUFFIX_PHRASES];
  for (const phrase of [
    'for the record, this is about care', 'keep it specific', 'no performance required', 'take the honest route', 'the committee has requested honesty',
    'confidential, allegedly', 'no dignity points are awarded', 'bold, kind, and optional', 'for consenting adults only', 'say yes only when you mean yes',
    'on an ordinary tuesday', 'during a quiet evening', 'alone at home', 'during a very serious workday', 'in the kitchen', 'at home with the door closed',
    'while imagining the next few years', 'in a private cabin with an easy way to pause',
  ]) assert.ok(fragments.includes(phrase), `${phrase} is on the banned list`);
  const texts = [...NEUTRAL_STARTERS];
  for (const entry of allEntries) texts.push(entry.question, entry.title || '', entry.description || '', entry.starter || '', ...entry.options);
  for (const text of texts) {
    for (const fragment of fragments) assert.equal(text.toLowerCase().includes(fragment), false, `"${fragment}" in "${text}"`);
  }
});
// ---- output shape --------------------------------------------------------------------------------------------------------
test('generate: category correctness, complete structures, no free text, no prediction wording', () => {
  fc.assert(fc.property(seedArb, fc.integer({ min: 1, max: 30 }), fc.constantFrom(...CATEGORY_IDS), (seed, round, category) => {
    const item = generate(seed, round, category, 0, []);
    assert.equal(item.category, category);
    assert.equal(canonicalCategory(CATEGORY_IDS.indexOf(category) + 1), category, 'legacy numeric alias');
    const entry = ENTRY_BY_ID.get(item.id);
    assert.equal(entry.category, category);
    assert.equal(item.fingerprint, `q:${entry.id}`);
    assert.equal(item.topic, entry.topic);
    assert.equal(item.family, entry.family);
    assert.equal(item.format, entry.format);
    assert.equal(item.question, entry.question);
    assert.equal(item.allowsFreeText, false);
    assert.equal(item.skipAllowed, true);
    assert.equal(item.followUpOf, null);
    assert.deepEqual([...item.options].sort(), [...entry.options].sort(), 'same answers, possibly reordered');
    assert.ok(item.options.length >= 2 && item.options.length <= 5);
    assert.equal(validateCategoryOutput(item).ok, true, JSON.stringify(validateCategoryOutput(item)));
    assert.doesNotMatch(JSON.stringify(item), predictionTerms);
    assert.equal(item.kind, entry.format === 'black_box' || entry.format === 'hold_breath' ? entry.format : 'standard');
    assert.equal(Boolean(item.mutualReveal), entry.format === 'black_box');
    if (entry.format === 'hold_breath') assert.equal(item.timerSeconds, entry.timerSeconds); else assert.equal('timerSeconds' in item, false);
  }), { numRuns: 120 });
});
test('scenario cards carry a title, an authored single-paragraph description (60-120 words, 30-130 in spicy_18) and a question', () => {
  const scenarios = allEntries.filter((entry) => entry.format === 'scenario');
  assert.ok(scenarios.length >= 1);
  for (const entry of scenarios) {
    const words = entry.description.trim().split(/\s+/).length;
    const [fewest, most] = scenarioWordRange(entry.category);
    assert.ok(words >= fewest && words <= most, `${entry.id}: ${words} words`);
    assert.doesNotMatch(entry.description, /\n/);
    const item = generate(1, 1, entry.category, 0, allEntries.filter((other) => other.category === entry.category && other.id !== entry.id).map((other) => fingerprintOf(other.id)));
    assert.equal(item.id, entry.id);
    assert.equal(item.title, entry.title);
    assert.equal(item.description, entry.description);
    assert.equal(item.question, entry.question);
  }
  for (const entry of allEntries.filter((other) => other.format !== 'scenario')) {
    const others = allEntries.filter((other) => other.category === entry.category && other.id !== entry.id).map((other) => fingerprintOf(other.id));
    const item = generate(1, 1, entry.category, 0, others);
    assert.equal(item.id, entry.id);
    assert.equal(item.title, null, 'only scenario cards have a title');
  }
});
// ---- determinism, history, rotation, exhaustion ----------------------------------------------------------------------------
test('multiplayer compatibility: identical inputs give identical output, and a stored round is resolved from the same data', () => {
  fc.assert(fc.property(seedArb, fc.integer({ min: 1, max: 20 }), fc.constantFrom(...CATEGORY_IDS), fc.constantFrom('', 'retry1'), (seed, round, category, salt) => {
    const a = generate(seed, round, category, 3, [], null, salt);
    const b = generate(seed, round, category, 3, [], null, salt);
    assert.deepEqual(a, b);
  }), { numRuns: 80 });
  const session = { seed: 'room-seed-1', round_number: 0, captain_level: 3, copilot_level: 3, effective_level: 3, pressure: 0 };
  const plan = planNext({ session, fingerprints: [] });
  const resolved = resolveRoundPrompt({ session, round: { round_number: 1, fingerprint: plan.fingerprint, kind: plan.kind, level: 3 }, fingerprints: [plan.fingerprint] });
  assert.deepEqual(resolved, plan);
});
test('session history: a question already in the room history is never offered again (by stable id)', () => {
  fc.assert(fc.property(seedArb, fc.constantFrom(...CATEGORY_IDS), (seed, category) => {
    const history = walk(seed, category);
    assert.equal(new Set(history).size, history.length, 'no repeat');
    assert.equal(history.length, BANK[category].length, 'every authored question is offered exactly once');
    for (let round = 1; round <= 5; round += 1) {
      const item = generate(seed, round, category, 0, history.slice(0, round % history.length));
      assert.equal(history.slice(0, round % history.length).includes(item.fingerprint), false);
    }
  }), { numRuns: 40 });
});
test('honest exhaustion: a used-up category returns the exhausted result and nothing is fabricated', () => {
  for (const category of CATEGORY_IDS) {
    const history = BANK[category].map((entry) => fingerprintOf(entry.id));
    const item = generate(7, history.length + 1, category, 5, history);
    assert.deepEqual({ exhausted: item.exhausted, category: item.category, text: item.text, options: item.options, skipAllowed: item.skipAllowed },
      { exhausted: true, category, text: 'You have seen every question in this category. Pick another category or end the session.', options: [], skipAllowed: true });
    assert.equal(item.text, EXHAUSTED_TEXT);
    assert.equal(item.fingerprint, null, 'cannot be opened as a round');
    assert.equal(categoryExhausted(category, history), true);
    assert.equal(categoryExhausted(category, history.slice(1)), false);
    assert.equal(generate(7, history.length + 1, category, 5, history.slice(1)).exhausted, undefined);
    assert.deepEqual(generate(7, 99, category, 0, [...history, 'fu:xx-extra']), generate(7, 99, category, 0, history), 'other fingerprints do not matter');
  }
  assert.equal(generate(1, 1, 'nonsense', 0, []).exhausted, true);
});
test('client handling of exhaustion: Open next is disabled, the message shows, Swap is off and no round is opened', () => {
  const entries = BANK.deep.map((entry) => fingerprintOf(entry.id));
  const server = (fingerprints, rounds = []) => ({
    room: { status: 'completed' },
    players: [{ user_id: 'u1', role: 'captain' }, { user_id: 'u2', role: 'copilot' }],
    session: { id: 's1', status: 'active', captain_level: 2, copilot_level: 2, effective_level: 2, pressure: 0, round_number: rounds.length, captain_consent: true, copilot_consent: true },
    rounds, answers: [], fingerprints,
  });
  const fresh = buildAirlockView(server(entries.slice(1)), initialLocal(), { userId: 'u1' });
  assert.equal(fresh.exhausted, null);
  assert.equal(fresh.canOpenNext, true);
  const view = buildAirlockView(server(entries), initialLocal(), { userId: 'u1' });
  assert.equal(view.exhausted, EXHAUSTED_TEXT);
  assert.equal(view.canOpenNext, false);
  const nodes = allNodes(buildAirlockScreen(view, new Proxy({}, { get: () => () => {} })));
  assert.equal(nodes.find((node) => node.id === 'airlock-exhausted').textContent, EXHAUSTED_TEXT);
  assert.equal(nodes.find((node) => node.id === 'airlock-open-next').disabled, true);
  // The open round is the last unused question: swapping it would leave nothing, so Swap is off.
  const round = { id: 'r1', session_id: 's1', round_number: 1, kind: 'standard', revealed: false, skipped: false, captain_sealed: false, copilot_sealed: false, fingerprint: entries[1], level: 2 };
  const prompt = generate(1, 1, 'deep', 0, [entries[0]]);
  const sealing = buildAirlockView(server(entries, [round]), initialLocal(), { userId: 'u1', prompts: { r1: prompt } });
  assert.equal(sealing.phase, 'sealing');
  assert.equal(sealing.canSwap, false);
  assert.equal(buildAirlockView(server(entries.slice(0, 1), [round]), initialLocal(), { userId: 'u1', prompts: { r1: prompt } }).canSwap, true);
});
test('topic rotation: the first pick of each topic comes before a topic repeats, and the last family is avoided', () => {
  const make = (topic, index) => ({ id: `fun-${topic}${index}`, category: 'funny', topic: `fun.${topic}`, family: `fam-${topic}`, format: 'choice', options: ['a', 'b'] });
  const topics = ['t1', 't2', 't3', 't4', 't5', 't6'];
  const pool = topics.flatMap((topic) => [make(topic, 1), make(topic, 2)]);
  fc.assert(fc.property(seedArb, (seed) => {
    const used = [];
    for (let round = 1; round <= 6; round += 1) {
      const unused = pool.filter((entry) => !used.includes(entry));
      const pick = chooseEntry(seed, round, 'funny', unused, used);
      used.push(pick);
    }
    assert.equal(new Set(used.map((entry) => entry.topic)).size, 6, 'six rounds, six different topics');
  }), { numRuns: 60 });
  // When only recent topics remain, the picker relaxes instead of stalling.
  const left = [make('t1', 2)];
  assert.equal(chooseEntry(1, 7, 'funny', left, [make('t1', 1)]).id, 'fun-t12');
  // Back-to-back wildcards are avoided while another format is available.
  const wild = { ...make('w', 1), format: 'black_box' };
  const wild2 = { ...make('x', 1), format: 'hold_breath' };
  const plain = make('y', 1);
  for (let seed = 1; seed <= 30; seed += 1) assert.equal(chooseEntry(seed, 2, 'funny', [wild2, plain], [wild]).id, plain.id);
});
test('wildcard formats appear only where an authored entry has that format', () => {
  for (const category of CATEGORY_IDS) {
    const authored = new Set(BANK[category].map((entry) => entry.format));
    for (let seed = 1; seed <= 25; seed += 1) {
      const kinds = new Set(walk(seed, category).map((fingerprint) => ENTRY_BY_ID.get(idOfFingerprint(fingerprint)).format));
      for (const format of kinds) assert.ok(authored.has(format));
      if (!authored.has('black_box')) assert.equal(kinds.has('black_box'), false);
      if (!authored.has('hold_breath')) assert.equal(kinds.has('hold_breath'), false);
    }
  }
});
test('option order: deterministic per seed and question, a permutation, never shuffled for scales or fixed forms', () => {
  const shuffled = allEntries.filter((entry) => entry.shuffle && entry.options.length >= 4);
  assert.ok(shuffled.length >= 1);
  for (const entry of shuffled) {
    const orders = new Set();
    for (let seed = 1; seed <= 40; seed += 1) {
      const a = optionsFor(seed, entry);
      assert.deepEqual(a, optionsFor(seed, entry));
      assert.deepEqual([...a].sort(), [...entry.options].sort());
      orders.add(a.join('|'));
    }
    assert.ok(orders.size > 1, `${entry.id} actually varies across seeds`);
  }
  for (const entry of allEntries.filter((item) => !item.shuffle)) for (let seed = 1; seed <= 20; seed += 1) assert.deepEqual(optionsFor(seed, entry), entry.options);
  for (const entry of allEntries.filter((item) => item.format === 'nhie' || item.format === 'black_box' || item.options[0] === SPICY_SCALE[0])) assert.equal(entry.shuffle, false, entry.id);
  for (const entry of allEntries.filter((item) => item.format === 'nhie')) assert.deepEqual(entry.options, NHIE_OPTIONS);
});
// ---- follow-ups -----------------------------------------------------------------------------------------------------------
test('follow-ups: consent only, authored starter first, neutral pool otherwise, never black box, never a prediction', () => {
  const reveal = (id, consent = true) => ({
    previousRound: { fingerprint: fingerprintOf(id), format: 'choice' },
    revealedAnswers: { captain: { choice: 0 }, copilot: { choice: 1 } }, consentToFollowUps: consent,
  });
  const starters = new Set([...NEUTRAL_STARTERS, ...allEntries.map((entry) => entry.starter).filter(Boolean)]);
  let seen = 0;
  for (let seed = 1; seed <= 200; seed += 1) {
    for (const entry of allEntries.filter((item) => item.format !== 'black_box')) {
      const input = reveal(entry.id);
      const out = followUp(input.previousRound, input.revealedAnswers, null, true, { seed, roundNumber: 2 });
      assert.deepEqual(out, followUp(input.previousRound, input.revealedAnswers, null, true, { seed, roundNumber: 2 }));
      assert.equal(followUp(input.previousRound, input.revealedAnswers, null, false, { seed, roundNumber: 2 }), null);
      if (!out) continue;
      seen += 1;
      assert.ok(starters.has(out.text));
      if (entry.starter) assert.equal(out.text, entry.starter);
      assert.match(out.fingerprint, FINGERPRINT_PATTERN);
      assert.equal(out.followUpOf, input.previousRound.fingerprint);
      assert.doesNotMatch(out.text, predictionTerms);
    }
    assert.equal(followUp({ fingerprint: 'q:fun-001', kind: 'black_box' }, reveal('fun-001').revealedAnswers, null, true, { seed }), null);
  }
  assert.ok(seen > 0, 'follow-ups do occur');
  const viaGenerate = generate(3, 2, 'deep', 0, ['q:dep-001'], { ...reveal('dep-001') });
  assert.ok(viaGenerate.format === 'follow_up' || viaGenerate.fingerprint.startsWith('q:'));
});
// ---- validator ---------------------------------------------------------------------------------------------------------------
test('validator is category-aware: direct adult terms pass in authored spicy_18 only; the hard denylist always blocks', () => {
  const adult = [
    'How do you feel about oral sex?', 'Would you try a vibrator together?', 'Have you ever masturbated while the other was in the room?',
    'Would you try edging to make an orgasm last longer?', 'Would you try consensual dominance and submission?',
    'Where do you like to be touched on your breasts or penis?',
  ];
  // Topics with no blocked word of their own stay valid everywhere; the category switch matters for the words above.
  for (const text of ['Which position do you enjoy most?', 'Would you like a game of strip poker?', 'Would you enjoy a roleplay with costumes?']) {
    assert.equal(validatePrompt(text, { mode: 'authored', category: 'spicy_18' }).ok, true, text);
  }
  for (const text of adult) {
    assert.deepEqual(validatePrompt(text, { mode: 'authored', category: 'spicy_18' }).reasons, [], text);
    for (const category of ['romantic', 'deep', 'funny']) assert.equal(validatePrompt(text, { mode: 'authored', category }).ok, false, `${category}: ${text}`);
    assert.equal(validateOverride(text).ok, false, `override: ${text}`);
    assert.equal(validatePrompt(text, { mode: 'override', category: 'spicy_18' }).ok, false, `override mode stays conservative in spicy: ${text}`);
    assert.equal(validatePrompt(text, { mode: 'fragment', category: 'spicy_18' }).ok, false);
  }
  for (const word of ['penis', 'vagina', 'orgasm', 'masturbation', 'blowjob']) {
    assert.equal(validatePrompt(`Do you like talking about ${word}?`, { mode: 'authored', category: 'spicy_18' }).ok, true, word);
    assert.equal(validatePrompt(`Do you like talking about ${word}?`, { mode: 'authored', category: 'funny' }).ok, false, word);
  }
  const hard = {
    minor_or_age: ['Did you like being a teenager together?', 'Would you try this at 15 years old?'],
    nonconsent_coercion: ['Would you like it if they were forced to say yes?', 'What if they could not say no?'],
    violence: ['Would you like a stab of excitement?', 'Would you want to strangle the mood?'],
    humiliation_hate: ['Would you want to humiliate your partner?'],
    substances_illegal: ['Would you try this while drunk?', 'Would you try this on cocaine?'],
    real_person: ['Would you send this on instagram?'],
  };
  for (const [reason, texts] of Object.entries(hard)) {
    for (const text of texts) {
      for (const category of CATEGORY_IDS) {
        for (const mode of ['authored', 'option', 'override']) {
          const result = validatePrompt(text, { mode, category });
          assert.equal(result.ok, false, `${category}/${mode}: ${text}`);
        }
      }
      assert.ok(validatePrompt(text, { mode: 'authored', category: 'spicy_18' }).reasons.includes(reason), `${reason}: ${text}`);
    }
  }
});
test('entry validator: structural rules reject slogans, suffixes, fragments, unfilled slots and bad option sets', () => {
  const base = { ...RAW_BANK.romantic[0] };
  delete base.placeholder;
  assert.equal(validateEntry(base).ok, true);
  const bad = (patch, reason) => {
    const result = validateEntry({ ...base, ...patch });
    assert.equal(result.ok, false, JSON.stringify(patch));
    if (reason) assert.ok(result.reasons.some((item) => item.includes(reason)), `${reason} in ${result.reasons}`);
  };
  for (const slogan of BANNED_PREFIX_SLOGANS) bad({ question: `${slogan[0].toUpperCase()}${slogan.slice(1)}. Which small gesture would you like most?` }, 'banned_phrase');
  for (const suffix of BANNED_SUFFIX_PHRASES) bad({ question: `Which small gesture would you like most ${suffix}?` }, 'banned_phrase');
  bad({ question: 'Pick one. Which small gesture would you like most?' }, 'slogan_opener');
  bad({ question: 'Which small gesture would you like most.' }, 'no_question_mark');
  bad({ question: 'Which {slot} gesture would you like most?' }, 'unfilled_slot');
  bad({ question: 'Why so?' }, 'length');
  bad({ options: ['Only one'] }, 'options:count');
  bad({ options: ['a1', 'b2', 'c3', 'd4', 'e5', 'f6'] }, 'options:count');
  bad({ options: ['Same answer', 'same answer'] }, 'options:duplicate');
  bad({ options: ['Fine answer', ''] }, 'option');
  bad({ id: 'fun-001' }, 'id');
  bad({ topic: 'sofa-affection' }, 'topic');
  bad({ format: 'poem' }, 'format');
  bad({ title: 'Not a scenario' }, 'scenario_only');
  bad({ shuffle: 'yes' }, 'shuffle');
  bad({ extra: 1 }, 'unknown_key');
  const scenario = { ...RAW_BANK.spicy_18[0] }; // the pilot Romantic/Deep banks are choice-only; Spicy still holds the scenario fixture
  delete scenario.placeholder;
  assert.equal(validateEntry(scenario).ok, true);
  const words = (n) => Array.from({ length: n }, (_, i) => `word${String.fromCharCode(97 + (i % 26))}`).join(' ');
  const [fewest, most] = scenarioWordRange('spicy_18');
  for (const n of [fewest - 1, most + 1]) assert.ok(validateEntry({ ...scenario, description: `${words(n)}.` }).reasons.some((reason) => reason.includes('words') || reason.includes('length')), `${n} words`);
  assert.equal(validateEntry({ ...scenario, description: `${words(fewest)}.` }).ok, true, 'lower bound is allowed');
  assert.ok(validateEntry({ ...scenario, description: 'one\ntwo' }).reasons.some((reason) => reason.includes('description')));
  assert.equal(validateEntry({ ...scenario, title: undefined }).ok, false);
  const nhie = { id: 'rom-901', category: 'romantic', topic: 'rom.fixture-note', family: 'fixture', format: 'nhie', shuffle: false, question: 'Never have I ever hidden a note somewhere for someone to find later:', options: NHIE_OPTIONS };
  assert.equal(validateEntry(nhie).ok, true);
  assert.equal(validateEntry({ ...nhie, options: ['Yes', 'No'] }).ok, false);
  assert.equal(validateEntry({ ...nhie, shuffle: true }).ok, false);
  const scale = { ...RAW_BANK.spicy_18[1] };
  assert.equal(validateEntry({ ...scale, shuffle: true }).ok, false, 'a scale is never shuffled');
  // Spicy-only vocabulary: fine in a spicy entry, rejected when the same text sits in another category.
  const spicy = { ...scale, question: 'How do you feel about oral sex with the lights on?', topic: 'spi.oral', id: 'spi-900' };
  assert.equal(validateEntry(spicy).ok, true);
  assert.equal(validateEntry({ ...spicy, category: 'funny', id: 'fun-900', topic: 'fun.oral' }).ok, false);
});
test('spaceship terms stay within 15% of each category, counted by a small term list', () => {
  for (const category of CATEGORY_IDS) assert.ok(spaceshipRatio(BANK[category]) <= SPACESHIP_MAX_RATIO, category);
  const plain = { question: 'Q?', options: ['a', 'b'] };
  const ship = { question: 'On the spaceship, Q?', options: ['a', 'b'] };
  assert.equal(spaceshipRatio([plain, plain, plain, ship]), 0.25);
  assert.equal(spaceshipRatio([]), 0);
});
test('bank duplicate checks catch repeated ids, repeated text, identical answer sets and near-identical questions', () => {
  const a = { id: 'rom-001', category: 'romantic', format: 'choice', question: 'Which gentle morning habit would you keep forever?', options: ['Slow coffee', 'Short walk', 'Shared playlist'] };
  assert.deepEqual(bankDuplicateIssues([a, { ...a, id: 'rom-002', question: 'What is your favourite colour?', options: ['Blue', 'Green'] }]), []);
  assert.ok(bankDuplicateIssues([a, { ...a }]).some((issue) => issue.includes('duplicate id')));
  assert.ok(bankDuplicateIssues([a, { ...a, id: 'rom-002' }]).some((issue) => issue.includes('same question text')));
  assert.ok(bankDuplicateIssues([a, { ...a, id: 'rom-002', question: 'Another unrelated sentence entirely?' }]).some((issue) => issue.includes('same answer set')));
  assert.ok(bankDuplicateIssues([a, { ...a, id: 'rom-002', question: 'Which gentle morning habit would you keep always?', options: ['Slow coffee', 'Short walk', 'Shared music'] }]).some((issue) => issue.includes('semantically close')));
});
// ---- preview compatibility ------------------------------------------------------------------------------------------------
test('preview compatibility: batches carry id, topic and family, follow the history, and stop at exhaustion', () => {
  const batch = previewCategory('preview-seed', 'deep', BANK.deep.length + 2);
  assert.equal(batch.length, BANK.deep.length + 2);
  const live = batch.filter((item) => !item.exhausted);
  assert.equal(live.length, BANK.deep.length);
  assert.ok(live.every((item) => item.id && item.topic && item.family && item.fingerprint.startsWith('q:')));
  assert.equal(new Set(live.map((item) => item.fingerprint)).size, live.length);
  assert.ok(batch.slice(live.length).every((item) => item.exhausted && item.options.length === 0));
  assert.deepEqual(previewCategory('preview-seed', 'deep', BANK.deep.length + 2), batch, 'deterministic');
  const all = previewBatch('s', ['romantic', 'deep', 'funny', 'spicy_18'], 1);
  assert.deepEqual(Object.keys(all), CATEGORY_IDS);
});
