import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { generateShipsAI, generateShipsAIResult } from '../../js/ai/ships_ai.js';
import { OUTCOME_CATEGORIES, } from '../../js/content/ai_templates.js';
import { OUTCOMES, getOutcome } from '../../js/content/outcomes.js';

const choiceArbitrary = fc.integer({ min: 0, max: 3 });
const missionArbitrary = fc.integer({ min: 1, max: 5 });

function historyEntry(outcome) {
  return {
    missionNumber: outcome.mission,
    captainChoice: outcome.captainChoice,
    copilotChoice: outcome.copilotChoice,
    outcomeCategory: outcome.outcomeCategory,
    collectibleCode: outcome.collectibleCode,
  };
}

function outcomeEntry(mission, captainChoice, copilotChoice) {
  const outcome = getOutcome(mission, captainChoice, copilotChoice);
  assert.ok(outcome, `expected a seeded outcome for ${mission}:${captainChoice}:${copilotChoice}`);
  return historyEntry(outcome);
}

const repeatedPairHistory = fc.record({
  captainChoice: choiceArbitrary,
  copilotChoice: choiceArbitrary,
  missions: fc.uniqueArray(missionArbitrary, { minLength: 2, maxLength: 2 }),
}).map(({ captainChoice, copilotChoice, missions }) => (
  missions.map((mission) => outcomeEntry(mission, captainChoice, copilotChoice))
));

const repeatedCaptainHistory = fc.record({
  captainChoice: choiceArbitrary,
  copilotChoices: fc.array(choiceArbitrary, { minLength: 3, maxLength: 3 }),
  missions: fc.uniqueArray(missionArbitrary, { minLength: 3, maxLength: 3 }),
}).map(({ captainChoice, copilotChoices, missions }) => (
  missions.map((mission, index) => outcomeEntry(mission, captainChoice, copilotChoices[index]))
));

const repeatedCopilotHistory = fc.record({
  copilotChoice: choiceArbitrary,
  captainChoices: fc.array(choiceArbitrary, { minLength: 3, maxLength: 3 }),
  missions: fc.uniqueArray(missionArbitrary, { minLength: 3, maxLength: 3 }),
}).map(({ copilotChoice, captainChoices, missions }) => (
  missions.map((mission, index) => outcomeEntry(mission, captainChoices[index], copilotChoice))
));

const repeatedCategoryHistory = fc.record({
  category: fc.constantFrom(...OUTCOME_CATEGORIES),
  missions: fc.uniqueArray(missionArbitrary, { minLength: 3, maxLength: 3 }),
}).chain(({ category, missions }) => fc.tuple(
  ...missions.map((mission) => {
    const matches = OUTCOMES.filter(
      (outcome) => outcome.mission === mission && outcome.outcomeCategory === category,
    );
    return fc.constantFrom(...matches);
  }),
)).map((outcomes) => outcomes.map(historyEntry));

const repeatedPatternHistory = fc.oneof(
  repeatedPairHistory,
  repeatedCaptainHistory,
  repeatedCopilotHistory,
  repeatedCategoryHistory,
);

const nonRepeatingHistory = fc.shuffledSubarray([
  outcomeEntry(1, 0, 0), // chaos, Captain 0, Co-Pilot 0
  outcomeEntry(2, 1, 1), // blunder, Captain 1, Co-Pilot 1
  outcomeEntry(3, 2, 2), // standoff, Captain 2, Co-Pilot 2
], { minLength: 3, maxLength: 3 });

const revealedHistory = fc.array(fc.integer({ min: 0, max: 15 }), {
  minLength: 1,
  maxLength: 5,
}).map((choiceIndexes) => choiceIndexes.map((choiceIndex, index) => ({
  ...outcomeEntry(index + 1, Math.floor(choiceIndex / 4), choiceIndex % 4),
  revealed: true,
})));

function hasRecurringJoke(comments) {
  return comments.some((comment) => (
    comment.includes('Recurring pattern detected')
    && comment.includes('reviewed your previous decisions')
  ));
}

// Feature: two-strangers-one-spaceship, Property 5: Ships_AI comments reference the current and earlier decisions
// **Validates: Requirements 7.2, 7.3**
test('Property 5: Ships_AI comments reference the current and earlier decisions', () => {
  fc.assert(
    fc.property(revealedHistory, (history) => {
      const comments = generateShipsAI('property-5-room', history);
      const current = history[history.length - 1];
      const currentComment = comments.find((comment) => (
        comment.startsWith(`Mission ${current.missionNumber}:`)
        && comment.includes(`option ${current.captainChoice + 1}`)
        && comment.includes(`option ${current.copilotChoice + 1}`)
      ));

      assert.ok(currentComment, 'the current comment must name both revealed decisions');

      if (history.length > 1) {
        const earlier = history[history.length - 2];
        const earlierComment = comments.find((comment) => (
         comment.startsWith(`Earlier, on Mission ${earlier.missionNumber},`)
          && comment.includes(`option ${earlier.captainChoice + 1}`)
          && comment.includes(`option ${earlier.copilotChoice + 1}`)
        ));

        assert.ok(earlierComment, 'history must produce an earlier decision callback');
      }
    }),
    { numRuns: 100, seed: 5048 },
  );
});

// **Validates: Requirements 7.6**
test('Feature: two-strangers-one-spaceship, Property 6: recurring pattern triggers the recurring-joke comment', () => {
  fc.assert(
    fc.property(repeatedPatternHistory, (history) => {
      assert.equal(hasRecurringJoke(generateShipsAI('property-6-room', history)), true);
    }),
    { numRuns: 100 },
  );

  fc.assert(
    fc.property(nonRepeatingHistory, (history) => {
      assert.equal(hasRecurringJoke(generateShipsAI('property-6-room', history)), false);
    }),
    { numRuns: 100 },
  );
});

const orderedHistoryArbitrary = fc.array(fc.integer({ min: 0, max: 15 }), {
  minLength: 1,
  maxLength: 5,
}).map((choiceIndexes) => choiceIndexes.map((choiceIndex, index) => (
  outcomeEntry(index + 1, Math.floor(choiceIndex / 4), choiceIndex % 4)
)));

const privateEntryArbitrary = fc.tuple(missionArbitrary, choiceArbitrary, choiceArbitrary)
  .map(([mission, captainChoice, copilotChoice]) => ({
    ...outcomeEntry(mission, captainChoice, copilotChoice),
    revealed: false,
  }));

// **Validates: Requirements 7.1, 7.7**
test('Feature: two-strangers-one-spaceship, Property 3: Ships_AI is deterministic', () => {
  fc.assert(
    fc.property(fc.uuid(), orderedHistoryArbitrary, privateEntryArbitrary, (roomId, history, privateEntry) => {
      const repeatedHistory = JSON.parse(JSON.stringify(history));
      const firstComments = generateShipsAI(roomId, history);
      const repeatedComments = generateShipsAI(roomId, repeatedHistory);
      assert.deepEqual(repeatedComments, firstComments);

      const firstResult = generateShipsAIResult(roomId, history);
      const repeatedResult = generateShipsAIResult(roomId, repeatedHistory);
      assert.deepEqual(repeatedResult, firstResult);

      const historyWithPrivateEntry = [...history, privateEntry];
      assert.deepEqual(generateShipsAI(roomId, historyWithPrivateEntry), firstComments);
      assert.deepEqual(generateShipsAIResult(roomId, historyWithPrivateEntry), firstResult);
    }),
    { numRuns: 100 },
  );
});

const noTemplateRepeatHistory = fc.uniqueArray(missionArbitrary, {
  minLength: 3,
  maxLength: 5,
}).chain((missions) => fc.tuple(
  ...missions.map((mission) => fc.constantFrom(
    ...OUTCOMES.filter((outcome) => outcome.mission === mission),
  )),
)).map((outcomes) => outcomes.map(historyEntry)).filter((history) => {
  const categories = history.map(({ outcomeCategory }) => outcomeCategory);
  const distinctCategories = new Set(categories).size;
  return distinctCategories >= 2 && distinctCategories < categories.length;
});

// **Validates: Requirements 7.5**
test('Property 4: Ships_AI never repeats a template within a Room', () => {
  fc.assert(
    fc.property(noTemplateRepeatHistory, (history) => {
      const result = generateShipsAIResult('property-4-room', history);

      assert.equal(result.templateIds.length, history.length);
      assert.equal(new Set(result.templateIds).size, result.templateIds.length);
      assert.ok(result.templateIds.every((templateId) => typeof templateId === 'string'));
    }),
    { numRuns: 100 },
  );
});
