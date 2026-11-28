import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { computeEnding, ENDINGS } from '../../js/content/endings.js';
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
  const special = history.collectibles.filter(({ code }) => SPECIAL_COLLECTIBLES.has(code)).length;

  if (harmony >= 3) return 'starlight_synchrony';
  if (special >= 2) return 'glorious_detour';
  if (chaos >= 3) return 'beautifully_unqualified';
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
