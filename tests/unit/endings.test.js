import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { computeEnding, endingScore, ENDING_RULES, ENDINGS } from '../../js/content/endings.js';
import { ENDING_EXAMPLES, endingExampleHistory, verifiedEndingExample } from '../../js/content/ending_examples.js';
import { getOutcome } from '../../js/content/outcomes.js';

const ENDING_CODES = new Set(ENDINGS.map(({ code }) => code));
const SPECIAL_COLLECTIBLES = new Set(['emergency_chocolate', 'golden_ticket']);

const validHistoryArbitrary = fc.integer({ min: 0, max: 5 }).chain((length) =>
  fc.array(fc.integer({ min: 0, max: 15 }), { minLength: length, maxLength: length }).map((choiceIndexes) => {
    const missions = choiceIndexes.map((choiceIndex, index) => {
      const captainChoice = Math.floor(choiceIndex / 4);
      const copilotChoice = choiceIndex % 4;
      const outcome = getOutcome(index + 1, captainChoice, copilotChoice);

      return {
        missionNumber: outcome.mission,
        revealed: true,
        outcomeCategory: outcome.outcomeCategory,
        collectibleCode: outcome.collectibleCode,
      };
    });

    const collectibles = [...new Set(missions.map(({ collectibleCode }) => collectibleCode))]
      .map((code) => ({ code }));

    return { missions, collectibles };
  }),
);

function expectedEnding(history) {
  const harmony = history.missions.filter(({ outcomeCategory }) => outcomeCategory === 'harmony').length;
  const chaos = history.missions.filter(({ outcomeCategory }) => outcomeCategory === 'chaos').length;
  const specialMoments = history.missions.filter(({ collectibleCode }) => SPECIAL_COLLECTIBLES.has(collectibleCode)).length;

  if (harmony >= ENDING_RULES.harmonyMinimum) return 'starlight_synchrony';
  if (specialMoments >= ENDING_RULES.specialMomentsMinimum) return 'glorious_detour';
  if (chaos >= ENDING_RULES.chaosMinimum) return 'beautifully_unqualified';
  return 'questionable_success';
}

// **Validates: Requirements 6.7**
test('Property 7: ending computation is total, deterministic, and restricted to defined endings', () => {
  fc.assert(
    fc.property(validHistoryArbitrary, (history) => {
      const firstResult = computeEnding(history);
      const repeatedResult = computeEnding(JSON.parse(JSON.stringify(history)));

      assert.equal(firstResult, expectedEnding(history));
      assert.equal(repeatedResult, firstResult);
      assert.equal(ENDING_CODES.has(firstResult), true);
    }),
  );
});

test('the revised Golden route counts repeated mission moments, not distinct inventory codes', () => {
  const history = {
    missions: [
      { revealed: true, outcomeCategory: 'standoff', collectibleCode: 'golden_ticket' },
      { revealed: true, outcomeCategory: 'mischief', collectibleCode: 'golden_ticket' },
    ],
    collectibles: [{ code: 'golden_ticket' }],
  };
  assert.deepEqual(endingScore(history), { harmony: 0, specialMoments: 2, chaos: 0 });
  assert.equal(computeEnding(history), 'glorious_detour');
});

test('precedence is stable when a history reaches more than one threshold', () => {
  const history = {
    missions: [
      { revealed: true, outcomeCategory: 'harmony', collectibleCode: 'golden_ticket' },
      { revealed: true, outcomeCategory: 'harmony', collectibleCode: 'emergency_chocolate' },
      { revealed: true, outcomeCategory: 'harmony', collectibleCode: 'golden_ticket' },
      { revealed: true, outcomeCategory: 'chaos', collectibleCode: 'broken_navigation' },
    ],
  };
  assert.equal(computeEnding(history), 'starlight_synchrony');
});

test('each preview example is verified against the same pure ending rule', () => {
  assert.equal(ENDING_EXAMPLES.length, 4);
  for (const example of ENDING_EXAMPLES) {
    assert.equal(verifiedEndingExample(example.code).code, example.code);
    assert.equal(computeEnding(endingExampleHistory(example)), example.code);
    assert.ok(example.choices.every(([captain, copilot]) => captain !== copilot));
  }
});

test('SQL compute_ending keeps the same thresholds, precedence, and mission-moment metric', () => {
  const sql = readFileSync(new URL('../../sql/04_compute_ending.sql', import.meta.url), 'utf8');
  assert.match(sql, /from public\.missions[\s\S]*revealed[\s\S]*collectible_code in \('emergency_chocolate', 'golden_ticket'\)/);
  assert.match(sql, /v_harmony >= 3[\s\S]*starlight_synchrony[\s\S]*v_special >= 2[\s\S]*glorious_detour[\s\S]*v_chaos >= 3[\s\S]*beautifully_unqualified/);
  assert.doesNotMatch(sql, /from public\.collectibles[\s\S]*emergency_chocolate/);
});

test('unrevealed and incomplete mission rows do not affect ending score', () => {
  const history = {
    missions: [
      { revealed: true, outcomeCategory: 'harmony', collectibleCode: 'broken_navigation' },
      { revealed: false, outcomeCategory: 'harmony', collectibleCode: 'golden_ticket' },
      { outcomeCategory: 'chaos', collectibleCode: 'emergency_chocolate' },
    ],
  };
  assert.deepEqual(endingScore(history), { harmony: 1, specialMoments: 0, chaos: 0 });
  assert.equal(computeEnding(history), 'questionable_success');
});
