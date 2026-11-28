// Dev-only seeded stress run for the AIRLOCK generator and the full bank. No network, no dependencies.
// Run: node scripts/bank_stress.mjs [--seeds=100]
// Each category is played to exhaustion by many independent seeded sessions with a growing fingerprint history.
// Reusable checks are exported so tests/unit/after_hours_bank_stress.test.js runs a small version of the same code.
// Exit code 1 when any hard problem is found. The report never prints card text, only ids, counts and ratios.
import { isDeepStrictEqual } from 'node:util';
import { BANK, CATEGORY_IDS, ENTRY_BY_ID, entriesOf } from '../js/after_hours/bank/index.js';
import { exhaustedResult, generate, outputFor } from '../js/after_hours/generator.js';
import { fingerprintOf } from '../js/after_hours/dedupe.js';
import { makeRng } from '../js/after_hours/prng.js';
import { ENTRY_PREFIX } from '../js/after_hours/validate.js';
import { bothYes } from '../js/after_hours/airlock_controller.js';
import { sealPayload } from '../js/after_hours/airlock_view.js';

export const FIRST_ROUNDS = 20; // base-question repetition window
export const COVERAGE_ROUNDS = 50; // topic/family coverage window

const maxRun = (keys) => {
  let best = 0;
  let run = 0;
  keys.forEach((key, index) => {
    run = index > 0 && key === keys[index - 1] ? run + 1 : 1;
    if (run > best) best = run;
  });
  return best;
};
const mean = (values) => (values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length);

/** Honest exhausted result: exactly the safe object, no bank fields, no fingerprint, nothing to open. */
export function exhaustedProblems(out, category) {
  const problems = [];
  if (!isDeepStrictEqual(out, exhaustedResult(category))) problems.push('exhausted result differs from the safe object');
  if (out.exhausted !== true || out.fingerprint !== null || out.options.length !== 0 || out.format !== 'unavailable') problems.push('exhausted result is not the unavailable shape');
  for (const key of ['id', 'topic', 'family', 'timerSeconds', 'mutualReveal']) if (out[key] !== undefined && out[key] !== null) problems.push(`exhausted result carries ${key}`);
  return problems;
}

/** Play one session to exhaustion (plus three rounds past it). Returns per-session facts and any problems. */
export function playSession(category, seed, { checkReplay = true } = {}) {
  const total = entriesOf(category).length;
  const history = [];
  const seen = new Set();
  const order = [];
  const problems = [];
  let firstExhausted = null;
  for (let round = 1; round <= total + 3; round += 1) {
    const out = generate(seed, round, category, 0, history);
    if (checkReplay) {
      const again = generate(seed, round, category, 0, history.slice());
      const asObjects = generate(seed, round, category, 0, history.map((fingerprint) => ({ fingerprint })));
      if (!isDeepStrictEqual(out, again) || !isDeepStrictEqual(out, asObjects)) problems.push(`${category}/${seed}/r${round}: replay differs`);
    }
    if (out.exhausted) {
      if (firstExhausted === null) firstExhausted = round;
      if (round <= total) problems.push(`${category}/${seed}/r${round}: exhausted early (${total} cards)`);
      for (const reason of exhaustedProblems(out, category)) problems.push(`${category}/${seed}/r${round}: ${reason}`);
      continue;
    }
    if (round > total) problems.push(`${category}/${seed}/r${round}: a card was served past the bank size`);
    const entry = ENTRY_BY_ID.get(out.id);
    if (!entry) { problems.push(`${category}/${seed}/r${round}: unknown id ${out.id}`); break; }
    if (out.category !== category || entry.category !== category || !out.id.startsWith(`${ENTRY_PREFIX[category]}-`)) problems.push(`${out.id}: leaked into ${category}`);
    if (out.fingerprint !== fingerprintOf(out.id)) problems.push(`${out.id}: fingerprint is not q:<id>`);
    if (seen.has(out.id)) problems.push(`${category}/${seed}/r${round}: ${out.id} repeated in the session`);
    if (out.format === 'scenario' && category !== 'spicy_18') problems.push(`${out.id}: scenario outside spicy_18`);
    if (!Array.isArray(out.options) || out.options.length < 2 || new Set(out.options).size !== out.options.length) problems.push(`${out.id}: invalid options`);
    seen.add(out.id);
    order.push(out.id);
    history.push(out.fingerprint);
  }
  const entries = order.map((id) => ENTRY_BY_ID.get(id));
  const families = entries.map((entry) => entry.family);
  const first = entries.slice(0, COVERAGE_ROUNDS);
  return {
    category, seed, length: order.length, total, firstExhausted, order, problems,
    maxFamilyRun: maxRun(families), maxFamilyRunFirst: maxRun(families.slice(0, COVERAGE_ROUNDS)),
    topicsFirst: new Set(first.map((entry) => entry.topic)).size, familiesFirst: new Set(first.map((entry) => entry.family)).size,
    totalFamilies: new Set(entriesOf(category).map((entry) => entry.family)).size,
  };
}

/** Many independent sessions of one category with the headline numbers. */
export function stressCategory(category, seedCount = 100, { checkReplay = true } = {}) {
  const total = entriesOf(category).length;
  const sessions = Array.from({ length: seedCount }, (_, index) => playSession(category, `stress-${category}-${index + 1}`, { checkReplay }));
  const lengths = sessions.map((session) => session.length);
  const firstFreq = new Map();
  for (const session of sessions) for (const id of session.order.slice(0, FIRST_ROUNDS)) firstFreq.set(id, (firstFreq.get(id) || 0) + 1);
  const roundOne = new Map();
  for (const session of sessions) roundOne.set(session.order[0], (roundOne.get(session.order[0]) || 0) + 1);
  let overlapSum = 0;
  let pairs = 0;
  const firstSets = sessions.map((session) => new Set(session.order.slice(0, FIRST_ROUNDS)));
  for (let a = 0; a < firstSets.length; a += 1) for (let b = a + 1; b < firstSets.length; b += 1) {
    for (const id of firstSets[a]) if (firstSets[b].has(id)) overlapSum += 1;
    pairs += 1;
  }
  const topicUnion = new Set(sessions.flatMap((session) => session.order.slice(0, COVERAGE_ROUNDS).map((id) => ENTRY_BY_ID.get(id).topic)));
  return {
    category, cards: total, sessions: seedCount,
    length: { min: Math.min(...lengths), mean: mean(lengths), max: Math.max(...lengths) },
    firstExhaustedRounds: [...new Set(sessions.map((session) => session.firstExhausted))],
    expectedFirstExhausted: total + 1,
    familyRun: {
      maxAll: Math.max(...sessions.map((session) => session.maxFamilyRun)), meanAll: mean(sessions.map((session) => session.maxFamilyRun)),
      maxFirst50: Math.max(...sessions.map((session) => session.maxFamilyRunFirst)), meanFirst50: mean(sessions.map((session) => session.maxFamilyRunFirst)),
    },
    repetitionFirst20: {
      distinctCardsSeen: firstFreq.size, maxSessionsPerCard: Math.max(...firstFreq.values()), meanSessionsPerSeenCard: mean([...firstFreq.values()]),
      expectedSessionsPerCard: (FIRST_ROUNDS * seedCount) / total, sameRoundOneCardMax: Math.max(...roundOne.values()),
      meanPairwiseSharedCards: pairs === 0 ? 0 : overlapSum / pairs, expectedPairwiseSharedCards: (FIRST_ROUNDS * FIRST_ROUNDS) / total,
    },
    coverageFirst50: {
      meanDistinctTopics: mean(sessions.map((session) => session.topicsFirst)), minDistinctTopics: Math.min(...sessions.map((session) => session.topicsFirst)),
      meanDistinctFamilies: mean(sessions.map((session) => session.familiesFirst)), minDistinctFamilies: Math.min(...sessions.map((session) => session.familiesFirst)),
      totalFamilies: sessions[0].totalFamilies, topicUnionShare: topicUnion.size / total,
    },
    problems: sessions.flatMap((session) => session.problems),
  };
}

/** 1,000 (default) random generate calls with random categories and random partial histories: nothing crosses categories. */
export function isolationProblems(calls = 1000, seed = 'isolation') {
  const rng = makeRng(seed);
  const problems = [];
  for (let call = 0; call < calls; call += 1) {
    const category = CATEGORY_IDS[Math.floor(rng() * CATEGORY_IDS.length)];
    const pool = entriesOf(category);
    // Mix of this category's fingerprints and other categories' fingerprints in the history.
    const history = [];
    const own = Math.floor(rng() * pool.length);
    for (let index = 0; index < own; index += 1) history.push(fingerprintOf(pool[Math.floor(rng() * pool.length)].id));
    const foreign = Math.floor(rng() * 20);
    for (let index = 0; index < foreign; index += 1) {
      const other = entriesOf(CATEGORY_IDS[Math.floor(rng() * CATEGORY_IDS.length)]);
      history.push(fingerprintOf(other[Math.floor(rng() * other.length)].id));
    }
    const out = generate(`iso-${call}`, 1 + Math.floor(rng() * 400), category, 0, history);
    if (out.exhausted) {
      if (!pool.every((entry) => history.includes(fingerprintOf(entry.id)))) problems.push(`iso ${call}: exhausted with unused cards left in ${category}`);
      continue;
    }
    if (out.category !== category || !out.id.startsWith(`${ENTRY_PREFIX[category]}-`) || !pool.some((entry) => entry.id === out.id)) problems.push(`iso ${call}: ${out.id} is not a ${category} card`);
    if (history.includes(out.fingerprint)) problems.push(`iso ${call}: ${out.id} already in the history`);
  }
  return problems;
}

const detection = (prompt, first, second) => bothYes([first, second].map((choice) => sealPayload(prompt, { choice, text: '' }).args.answerText));

/** Black Box: affirmative detection is right for both option orders on every black_box card. Hold Breath never forces an answer. */
export function formatProblems(seeds = 12) {
  const problems = [];
  for (const category of CATEGORY_IDS) for (const entry of BANK[category]) {
    if (entry.format === 'black_box') {
      for (const options of [['Yes', 'No'], ['No', 'Yes']]) for (let seed = 1; seed <= seeds; seed += 1) {
        const prompt = outputFor(`bb-${seed}`, { ...entry, options });
        const yes = prompt.options.indexOf('Yes');
        if (prompt.mutualReveal?.yesIndex !== yes || prompt.options.join('|') !== options.join('|')) problems.push(`${entry.id}: black box index or order wrong`);
        for (let first = 0; first < 2; first += 1) for (let second = 0; second < 2; second += 1) {
          if (detection(prompt, first, second) !== (first === yes && second === yes)) problems.push(`${entry.id}: detection wrong for ${options.join('/')} ${first}/${second}`);
        }
      }
    }
    if (entry.format === 'hold_breath') {
      for (let seed = 1; seed <= seeds; seed += 1) {
        const prompt = outputFor(`hb-${seed}`, entry);
        if (prompt.kind !== 'hold_breath' || !Number.isInteger(prompt.timerSeconds) || prompt.timerSeconds < 5 || prompt.timerSeconds > 60) problems.push(`${entry.id}: bad timer`);
        if (prompt.skipAllowed !== true) problems.push(`${entry.id}: hold breath cannot be skipped`);
        // When the timer runs out with nothing chosen there is no payload to seal (the controller skips), so no answer is invented.
        if (sealPayload(prompt, { choice: null, text: '' }, { partial: true }).ok) problems.push(`${entry.id}: an empty draft produced an answer`);
        if (prompt.options.length > 0 && !sealPayload(prompt, { choice: 0, text: '' }, { partial: true }).ok) problems.push(`${entry.id}: a chosen answer is not sealable`);
      }
    }
  }
  return problems;
}

const fmt = (value) => (Number.isInteger(value) ? String(value) : value.toFixed(2));

export function formatStress(result) {
  const { length, familyRun, repetitionFirst20: rep, coverageFirst50: cov } = result;
  return [
    `${result.category}: ${result.cards} cards, ${result.sessions} sessions`,
    `  session length min/mean/max ${length.min}/${fmt(length.mean)}/${length.max}; first exhausted round ${result.firstExhaustedRounds.join(',')} (expected ${result.expectedFirstExhausted})`,
    `  max consecutive same family: whole session max ${familyRun.maxAll} (mean ${fmt(familyRun.meanAll)}); first 50 rounds max ${familyRun.maxFirst50} (mean ${fmt(familyRun.meanFirst50)})`,
    `  first ${FIRST_ROUNDS} rounds: ${rep.distinctCardsSeen} distinct cards seen; a card appears in at most ${rep.maxSessionsPerCard} of ${result.sessions} sessions (mean ${fmt(rep.meanSessionsPerSeenCard)}, uniform expectation ${fmt(rep.expectedSessionsPerCard)}); one round-1 card shared by at most ${rep.sameRoundOneCardMax} sessions; mean shared cards per session pair ${fmt(rep.meanPairwiseSharedCards)} (uniform expectation ${fmt(rep.expectedPairwiseSharedCards)})`,
    `  first ${COVERAGE_ROUNDS} rounds: distinct topics mean ${fmt(cov.meanDistinctTopics)} (min ${cov.minDistinctTopics}); distinct families mean ${fmt(cov.meanDistinctFamilies)} (min ${cov.minDistinctFamilies}) of ${cov.totalFamilies}; ${fmt(100 * cov.topicUnionShare)}% of the category's topics appear across the sessions`,
    `  problems: ${result.problems.length}`,
  ].join('\n');
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const seedsArg = process.argv.slice(2).find((arg) => arg.startsWith('--seeds='));
  const seeds = seedsArg ? Math.max(1, Number(seedsArg.slice(8)) || 100) : 100;
  const started = Date.now();
  const problems = [];
  for (const category of CATEGORY_IDS) {
    const result = stressCategory(category, seeds);
    console.log(formatStress(result));
    problems.push(...result.problems);
    if (result.firstExhaustedRounds.length !== 1 || result.firstExhaustedRounds[0] !== result.expectedFirstExhausted) problems.push(`${category}: first exhausted round is not N+1`);
  }
  const iso = isolationProblems(1000);
  const fmtProblems = formatProblems();
  console.log(`isolation (1,000 random calls): ${iso.length} problem(s)`);
  console.log(`black box (both option orders, every card) and hold breath checks: ${fmtProblems.length} problem(s)`);
  problems.push(...iso, ...fmtProblems);
  for (const problem of problems.slice(0, 40)) console.log(`PROBLEM ${problem}`);
  console.log(problems.length ? `${problems.length} problem(s).` : `No problems (${seeds} seeds per category, ${((Date.now() - started) / 1000).toFixed(1)} s).`);
  if (problems.length) process.exitCode = 1;
}
