// Verified, deterministic five-mission histories used only by the localhost ending preview.
// Choices are zero-based indices into missions.js. Each pair is complementary (different choices).
import { getOutcome } from './outcomes.js';
import { computeEnding } from './endings.js';

const EXAMPLES = [
  {
    code: 'starlight_synchrony',
    pattern: 'Three harmony outcomes take precedence over every other signal.',
    choices: [[1, 3], [0, 3], [0, 1], [0, 1], [0, 1]],
  },
  {
    code: 'glorious_detour',
    pattern: 'Two separate Golden-route collectible moments open the detour.',
    choices: [[0, 1], [0, 1], [0, 1], [0, 1], [0, 1]],
  },
  {
    code: 'beautifully_unqualified',
    pattern: 'Three chaos outcomes survive after harmony and Golden-route checks.',
    choices: [[2, 3], [1, 3], [0, 1], [0, 1], [0, 1]],
  },
  {
    code: 'questionable_success',
    pattern: 'No higher-priority threshold is reached, so the fallback lands safely.',
    choices: [[0, 1], [0, 3], [0, 1], [0, 1], [0, 1]],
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
  return { missions, collectibles: [...new Set(missions.map(({ collectibleCode }) => collectibleCode))].map((code) => ({ code })) };
}

export function verifiedEndingExample(code) {
  const example = ENDING_EXAMPLES.find((item) => item.code === code) || null;
  if (!example || computeEnding(endingExampleHistory(example)) !== code) return null;
  return example;
}

export default ENDING_EXAMPLES;
