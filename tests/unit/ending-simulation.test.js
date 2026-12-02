import test from 'node:test';
import assert from 'node:assert/strict';
import { getOutcome } from '../../js/content/outcomes.js';
import { computeEnding } from '../../js/content/endings.js';

// Exhaustive uniform-choice simulation: every combination of one (captain, copilot) pair per mission, 16^5 = 1,048,576.
const SPECIAL = new Set(['emergency_chocolate', 'golden_ticket']);
const CODES = ['starlight_synchrony', 'glorious_detour', 'beautifully_unqualified', 'questionable_success'];
const TOTAL = 16 ** 5;

// Historical: the pre-V2 ending rules (commit 5caa47b), kept so the change in distribution stays on record.
function preV2Ending(missions) {
  const harmony = missions.filter((mission) => mission.outcomeCategory === 'harmony').length;
  const chaos = missions.filter((mission) => mission.outcomeCategory === 'chaos').length;
  const special = missions.filter((mission) => SPECIAL.has(mission.collectibleCode)).length;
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
    const choices = [];
    for (let mission = 1; mission <= 5; mission += 1) {
      const pair = value % 16;
      value = Math.floor(value / 16);
      const captain = Math.floor(pair / 4);
      const copilot = pair % 4;
      choices.push([captain, copilot]);
      missions.push({ missionNumber: mission, revealed: true, ...getOutcome(mission, captain, copilot) });
    }
    counts[classifier(missions, choices)] += 1;
  }
  return counts;
}

test('uniform exhaustive simulation: V2 distribution is the validated distribution (pre-V2 kept for the record)', () => {
  const preV2 = runSimulation((missions) => preV2Ending(missions));
  assert.deepEqual(preV2, {
    starlight_synchrony: 60264,
    glorious_detour: 576634,
    beautifully_unqualified: 39648,
    questionable_success: 372030,
  });
  const v2 = runSimulation((missions, choices) => computeEnding({ missions, choices }));
  assert.deepEqual(v2, {
    starlight_synchrony: 254772,
    glorious_detour: 321882,
    beautifully_unqualified: 248633,
    questionable_success: 223289,
  });
  assert.equal(Object.values(v2).reduce((a, b) => a + b, 0), TOTAL);
});
