// Verified, deterministic five-mission histories used only by the localhost ending preview (V2 algorithm).
// Choices are zero-based indices into missions.js. Each pair is complementary (different choices).
import { getOutcome } from './outcomes.js';
import { computeEnding } from './endings.js';

const EXAMPLES = [
  {
    code: 'starlight_synchrony',
    pattern: 'Two harmony outcomes qualify Starlight Synchrony, and it has the strongest narrative score.',
    choices: [[3, 1], [0, 0], [0, 0], [0, 0], [0, 0]],
  },
  {
    code: 'glorious_detour',
    pattern: 'Two special moments qualify Glorious Detour; no harmony or chaos threshold is reached.',
    choices: [[3, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
  },
  {
    code: 'beautifully_unqualified',
    pattern: 'Two chaos outcomes qualify Beautifully Unqualified, and it has the strongest narrative score.',
    choices: [[0, 0], [3, 1], [0, 0], [0, 0], [0, 0]],
  },
  {
    code: 'questionable_success',
    pattern: 'No threshold is reached, so the fallback lands.',
    choices: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]],
  },
];

const freezeExample = (example) => Object.freeze({
  ...example,
  choices: Object.freeze(example.choices.map((pair) => Object.freeze([...pair]))),
});

export const ENDING_EXAMPLES = Object.freeze(EXAMPLES.map(freezeExample));

export function endingExampleHistory(example) {
  const missions = example.choices.map(([captainChoice, copilotChoice], index) => {
    const outcome = getOutcome(index + 1, captainChoice, copilotChoice);
    return { missionNumber: index + 1, revealed: true, outcomeCategory: outcome.outcomeCategory, collectibleCode: outcome.collectibleCode };
  });
  return {
    missions,
    choices: example.choices.map((pair) => [...pair]),
    collectibles: [...new Set(missions.map(({ collectibleCode }) => collectibleCode))].map((code) => ({ code })),
  };
}

export function verifiedEndingExample(code) {
  const example = ENDING_EXAMPLES.find((item) => item.code === code) || null;
  if (!example || computeEnding(endingExampleHistory(example)) !== code) return null;
  return example;
}

export default ENDING_EXAMPLES;
