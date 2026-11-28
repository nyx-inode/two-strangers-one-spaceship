import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { getCollectible } from '../../js/content/collectibles.js';
import { OUTCOMES, getOutcome } from '../../js/content/outcomes.js';

const VALID_CATEGORIES = new Set(['harmony', 'chaos', 'standoff', 'mischief', 'blunder']);
const VALID_INPUTS = Array.from({ length: 5 }, (_, missionIndex) => {
  const mission = missionIndex + 1;
  return Array.from({ length: 4 }, (_, captainChoice) => (
    Array.from({ length: 4 }, (_, copilotChoice) => ({ mission, captainChoice, copilotChoice }))
  )).flat();
}).flat();

function outcomeKey({ mission, captainChoice, copilotChoice }) {
  return `${mission}:${captainChoice}:${copilotChoice}`;
}

function assertValidOutcome(input) {
  const outcome = getOutcome(input.mission, input.captainChoice, input.copilotChoice);

  assert.ok(outcome, `missing outcome for ${outcomeKey(input)}`);
  assert.deepEqual(
    {
      mission: outcome.mission,
      captainChoice: outcome.captainChoice,
      copilotChoice: outcome.copilotChoice,
    },
    input,
  );
  assert.ok(VALID_CATEGORIES.has(outcome.outcomeCategory));
  assert.equal(typeof outcome.collectibleCode, 'string');
  assert.match(outcome.collectibleCode, /^[a-z0-9_]+$/);
  assert.ok(getCollectible(outcome.collectibleCode), `unknown collectible ${outcome.collectibleCode}`);
}

// **Validates: Requirements 5.5, 6.2**
test('Property 1: outcome lookup is total across all mission and choice combinations', () => {
  assert.equal(VALID_INPUTS.length, 80);
  assert.equal(new Set(OUTCOMES.map(outcomeKey)).size, 80);

  fc.assert(
    fc.property(fc.constantFrom(...VALID_INPUTS), (input) => {
      assertValidOutcome(input);
    }),
    { numRuns: VALID_INPUTS.length },
  );

  for (const input of VALID_INPUTS) {
    assertValidOutcome(input);
  }
});
