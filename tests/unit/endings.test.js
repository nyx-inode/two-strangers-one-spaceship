import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { computeEnding, endingScore, ENDING_RULES, ENDINGS } from '../../js/content/endings.js';
import { ENDING_EXAMPLES, endingExampleHistory, verifiedEndingExample } from '../../js/content/ending_examples.js';
import { getOutcome } from '../../js/content/outcomes.js';

const ENDING_CODES = new Set(ENDINGS.map(({ code }) => code));
const SPECIAL_COLLECTIBLES = new Set(['emergency_chocolate', 'golden_ticket']);
const ORDER = ['starlight_synchrony', 'beautifully_unqualified', 'glorious_detour', 'questionable_success'];

// Independent reference for the approved V2 algorithm (plain integers, written separately from endings.js).
function referenceEnding({ missions, choices }) {
  const h = missions.filter((m) => m.outcomeCategory === 'harmony').length;
  const c = missions.filter((m) => m.outcomeCategory === 'chaos').length;
  const s = missions.filter((m) => SPECIAL_COLLECTIBLES.has(m.collectibleCode)).length;
  const sum = choices.reduce((total, [a, b]) => total + a + b, 0);
  const pick = ORDER[(sum + 10) % 4];
  const bonus = (code) => (code === pick ? 28 : 0);
  const options = [];
  if (h >= 2) options.push(['starlight_synchrony', 112 * h + bonus('starlight_synchrony')]);
  if (c >= 2) options.push(['beautifully_unqualified', 112 * c + bonus('beautifully_unqualified')]);
  if (s >= 2) options.push(['glorious_detour', 64 * s + bonus('glorious_detour')]);
  options.push(['questionable_success', 112 + bonus('questionable_success')]);
  return options.reduce((best, option) => (option[1] > best[1] ? option : best))[0];
}

// Five revealed missions and five choice pairs, built from the real outcome matrices.
const roomArbitrary = fc.array(fc.integer({ min: 0, max: 15 }), { minLength: 5, maxLength: 5 }).map((pairs) => {
  const choices = pairs.map((pair) => [Math.floor(pair / 4), pair % 4]);
  const missions = choices.map(([captain, copilot], index) => {
    const outcome = getOutcome(index + 1, captain, copilot);
    return { missionNumber: index + 1, revealed: true, outcomeCategory: outcome.outcomeCategory, collectibleCode: outcome.collectibleCode };
  });
  return { missions, choices };
});

// **Validates: Requirements 6.7**
test('Property 7: V2 ending is total, deterministic, restricted to defined endings, and matches the reference', () => {
  fc.assert(
    fc.property(roomArbitrary, (room) => {
      const first = computeEnding(room);
      const repeated = computeEnding(JSON.parse(JSON.stringify(room)));
      assert.equal(first, referenceEnding(room));
      assert.equal(repeated, first);
      assert.equal(ENDING_CODES.has(first), true);
    }),
  );
});

test('V2 thresholds are two harmony, two chaos and two special moments', () => {
  assert.deepEqual(ENDING_RULES, { harmonyMinimum: 2, specialMomentsMinimum: 2, chaosMinimum: 2 });
});

test('repeated mission moments count separately, not as distinct inventory codes', () => {
  const missions = [
    { revealed: true, outcomeCategory: 'mischief', collectibleCode: 'golden_ticket' },
    { revealed: true, outcomeCategory: 'standoff', collectibleCode: 'golden_ticket' },
    { revealed: true, outcomeCategory: 'blunder', collectibleCode: 'broken_navigation' },
    { revealed: true, outcomeCategory: 'mischief', collectibleCode: 'alien_souvenir' },
    { revealed: true, outcomeCategory: 'standoff', collectibleCode: 'last_brain_cell' },
  ];
  const choices = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
  assert.deepEqual(endingScore({ missions }), { harmony: 0, specialMoments: 2, chaos: 0 });
  assert.equal(computeEnding({ missions, choices }), 'glorious_detour');
});

test('the ending examples are verified and each resolves to its own ending', () => {
  assert.equal(ENDING_EXAMPLES.length, 4);
  for (const example of ENDING_EXAMPLES) {
    assert.equal(verifiedEndingExample(example.code).code, example.code);
    assert.equal(computeEnding(endingExampleHistory(example)), example.code);
    assert.equal(example.choices.length, 5);
    assert.ok(example.choices.every(([captain, copilot]) => Number.isInteger(captain) && Number.isInteger(copilot)));
  }
});

test('SQL compute_ending (V2) keeps the thresholds, preference, bonus and tie order', () => {
  const sql = readFileSync(new URL('../../sql/10_compute_ending_v2.sql', import.meta.url), 'utf8');
  assert.match(sql, /from public\.missions[\s\S]*revealed[\s\S]*collectible_code in \('emergency_chocolate', 'golden_ticket'\)/);
  assert.match(sql, /v_harmony >= 2[\s\S]*112 \* v_harmony[\s\S]*v_chaos >= 2[\s\S]*112 \* v_chaos[\s\S]*v_special >= 2[\s\S]*64 \* v_special/);
  assert.match(sql, /v_points := v_choice_sum \+ 10;\s*v_pick := v_points % 4;/);
  assert.match(sql, /v_q := 112 \+ case when v_pick = 3 then 28 else 0 end;/);
  assert.doesNotMatch(sql, /from public\.collectibles[\s\S]*emergency_chocolate/);
});

test('unrevealed mission rows are not valid input: the ending refuses an incomplete room', () => {
  const history = {
    missions: [
      { revealed: true, outcomeCategory: 'harmony', collectibleCode: 'broken_navigation' },
      { revealed: false, outcomeCategory: 'harmony', collectibleCode: 'golden_ticket' },
      { outcomeCategory: 'chaos', collectibleCode: 'emergency_chocolate' },
    ],
    choices: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
  };
  assert.deepEqual(endingScore(history), { harmony: 1, specialMoments: 0, chaos: 0 });
  assert.throws(() => computeEnding(history), RangeError);
});

test('malformed choices are refused, never coerced into an ending', () => {
  const missions = Array.from({ length: 5 }, (_, index) => ({ revealed: true, outcomeCategory: 'mischief', collectibleCode: null, missionNumber: index + 1 }));
  const good = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
  assert.equal(computeEnding({ missions, choices: good }), 'questionable_success');
  assert.throws(() => computeEnding({ missions, choices: good.slice(0, 4) }), RangeError);
  assert.throws(() => computeEnding({ missions, choices: [...good.slice(0, 4), [0, 4]] }), RangeError);
  assert.throws(() => computeEnding({ missions, choices: [...good.slice(0, 4), [0, -1]] }), RangeError);
  assert.throws(() => computeEnding({ missions, choices: [...good.slice(0, 4), [0.5, 0]] }), RangeError);
  assert.throws(() => computeEnding({ missions, choices: [...good.slice(0, 4), ['0', 0]] }), RangeError);
  assert.throws(() => computeEnding({ missions: missions.slice(0, 4), choices: good }), RangeError);
  assert.throws(() => computeEnding({ missions }), RangeError);
});
