import test from 'node:test';
import assert from 'node:assert/strict';
import { getOutcome } from '../../js/content/outcomes.js';
import { computeEnding } from '../../js/content/endings.js';

const SPECIAL = new Set(['emergency_chocolate', 'golden_ticket']);
const CODES = ['starlight_synchrony', 'glorious_detour', 'beautifully_unqualified', 'questionable_success'];
const TOTAL = 16 ** 5;

function beforeEnding(missions) {
  const harmony = missions.filter((mission) => mission.outcomeCategory === 'harmony').length;
  const chaos = missions.filter((mission) => mission.outcomeCategory === 'chaos').length;
  const special = new Set(missions.map((mission) => mission.collectibleCode).filter((code) => SPECIAL.has(code))).size;
  if (harmony >= 3) return 'starlight_synchrony';
  if (special >= 2) return 'glorious_detour';
  if (chaos >= 3) return 'beautifully_unqualified';
  return 'questionable_success';
}

function runSimulation(classifier) {
  const counts = Object.fromEntries(CODES.map((code) => [code, 0]));
  for (let encoded = 0; encoded < TOTAL; encoded += 1) {
    let value = encoded;
    const missions = [];
    for (let mission = 1; mission <= 5; mission += 1) {
      const pair = value % 16;
      value = Math.floor(value / 16);
      missions.push({
        missionNumber: mission,
        revealed: true,
        ...getOutcome(mission, Math.floor(pair / 4), pair % 4),
      });
    }
    counts[classifier(missions)] += 1;
  }
  return counts;
}

test('uniform exhaustive simulation records the before and revised ending distributions', () => {
  const before = runSimulation(beforeEnding);
  const after = runSimulation((missions) => computeEnding({ missions }));
  assert.deepEqual(before, {
    starlight_synchrony: 60264,
    glorious_detour: 357662,
    beautifully_unqualified: 49212,
    questionable_success: 581438,
  });
  assert.deepEqual(after, {
    starlight_synchrony: 60264,
    glorious_detour: 576634,
    beautifully_unqualified: 39648,
    questionable_success: 372030,
  });
  assert.equal(Object.values(before).reduce((a, b) => a + b, 0), TOTAL);
  assert.equal(Object.values(after).reduce((a, b) => a + b, 0), TOTAL);
});
