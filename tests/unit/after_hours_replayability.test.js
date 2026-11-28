// Replayability metrics (scripts/replayability.mjs): what the authored bank holds and how selection behaves over simulated rooms.
import test from 'node:test';
import assert from 'node:assert/strict';
import { replayabilityReport, simulateSession } from '../../scripts/replayability.mjs';
import { BANK, CATEGORY_IDS } from '../../js/after_hours/bank/index.js';
test('replayability report: counts come from the authored bank, a room never repeats a question, exhaustion is reached honestly', () => {
  const report = replayabilityReport(25);
  assert.deepEqual(Object.keys(report), CATEGORY_IDS);
  for (const category of CATEGORY_IDS) {
    const row = report[category];
    assert.equal(row.authoredBaseQuestions, BANK[category].length);
    assert.equal(row.distinctTopics, new Set(BANK[category].map((entry) => entry.topic)).size);
    assert.equal(row.scenarioCards, BANK[category].filter((entry) => entry.format === 'scenario').length);
    assert.equal(row.baseQuestionRepeatsInSession, 0);
    assert.equal(row.exactDuplicateQuestions, 0);
    assert.equal(row.semanticDuplicateIssues, 0);
    assert.equal(row.exhaustionRound, row.authoredBaseQuestions + 1, 'the round after the last question reports exhaustion');
    assert.equal(Object.values(row.formats).reduce((a, b) => a + b, 0), row.authoredBaseQuestions);
    assert.ok(!('fingerprints' in row) && !('estimatedSpace' in row), 'no fingerprint-count claims');
  }
  assert.equal(simulateSession('x', 'deep').asked.length, BANK.deep.length);
});
