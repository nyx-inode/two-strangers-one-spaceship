import test from 'node:test';
import assert from 'node:assert/strict';
import { buildJournal, journalAvailable } from '../../js/journal.js';
import { getMission } from '../../js/content/missions.js';
import { getEnding } from '../../js/content/endings.js';

const CAP = 'u-cap';
const COP = 'u-cop';

function fixture({ revealedUpTo = 5, ending = 'glorious_detour', jokes = true, status = 'completed' } = {}) {
  const missions = [];
  const decisions = [];
  const logEntries = [];
  const codes = ['emergency_chocolate', 'useless_compass', 'golden_ticket', 'last_brain_cell', 'alien_souvenir'];
  for (let n = 1; n <= 5; n += 1) {
    const revealed = n <= revealedUpTo;
    missions.push({
      id: `m${n}`, mission_number: n, revealed,
      outcome_category: revealed ? 'harmony' : null,
      collectible_code: revealed ? codes[n - 1] : null,
    });
    if (revealed) {
      decisions.push({ mission_id: `m${n}`, user_id: CAP, choice: n % 4 }, { mission_id: `m${n}`, user_id: COP, choice: (n + 1) % 4 });
      logEntries.push({
        id: `l${n}`, kind: 'mission', mission_number: n, text: `Mission ${n} revealed.`,
        payload: { outcome_category: 'harmony', collectible_code: codes[n - 1] },
      });
    }
  }
  if (jokes) {
    logEntries.push(
      { id: 'j2', kind: 'inside_joke', author_id: COP, text: 'second <b>joke</b>', created_at: '2024-01-02' },
      { id: 'j1', kind: 'inside_joke', author_id: CAP, text: 'first joke', created_at: '2024-01-01' },
    );
  }
  return {
    userId: CAP,
    room: { id: 'r1', status, current_mission: revealedUpTo, ending_code: ending },
    players: [{ user_id: CAP, role: 'captain' }, { user_id: COP, role: 'copilot' }],
    missions, decisions, logEntries,
    collectibles: codes.slice(0, revealedUpTo).map((code) => ({ code })),
  };
}

test('every mission log entry appears, in mission order, with both decisions as option text', () => {
  const state = fixture();
  state.logEntries.reverse();
  const journal = buildJournal(state);
  assert.deepEqual(journal.missions.map((m) => m.number), [1, 2, 3, 4, 5]);
  journal.missions.forEach((row) => {
    const n = row.number;
    assert.equal(row.captainText, getMission(n).options[n % 4]);
    assert.equal(row.copilotText, getMission(n).options[(n + 1) % 4]);
    assert.equal(row.summary, getMission(n).consequences[(n % 4) * 4 + ((n + 1) % 4)]);
    assert.equal(row.logText, `Mission ${n} revealed.`);
  });
});

test('includes collectibles, destination, overall outcome and jokes oldest first', () => {
  const journal = buildJournal(fixture());
  assert.equal(journal.available, true);
  assert.equal(journal.collectibles.length, 5);
  assert.equal(journal.destination, getEnding('glorious_detour').destination);
  assert.equal(journal.outcome.title, getEnding('glorious_detour').title);
  assert.deepEqual(journal.jokes.map((j) => j.text), ['first joke', 'second <b>joke</b>']);
  assert.deepEqual(journal.jokes.map((j) => j.mine), [true, false]);
});

test('contains no unrevealed data before Mission 05', () => {
  const state = fixture({ revealedUpTo: 2, ending: 'starlight_synchrony', status: 'active' });
  // A leaked decision and collectible for an unrevealed mission must be ignored.
  state.decisions.push({ mission_id: 'm3', user_id: CAP, choice: 1 });
  state.collectibles.push({ code: 'alien_souvenir' });
  const journal = buildJournal(state);
  assert.equal(journalAvailable(state), false);
  assert.equal(journal.available, false);
  assert.deepEqual(journal.missions.map((m) => m.number), [1, 2]);
  assert.deepEqual(journal.collectibles.map((c) => c.code), ['emergency_chocolate', 'useless_compass']);
  assert.equal(journal.outcome, null);
  assert.equal(journal.destination, null);
});

test('hides a partner decision when the mission row is not revealed', () => {
  const state = fixture({ revealedUpTo: 1, status: 'active' });
  state.missions[0].revealed = false;
  const [row] = buildJournal(state).missions;
  assert.equal(row.captainText, null);
  assert.equal(row.copilotText, null);
  assert.equal(row.summary, null);
});

test('handles a room with no jokes and an unknown or missing ending code', () => {
  const none = buildJournal(fixture({ jokes: false }));
  assert.deepEqual(none.jokes, []);
  const noEnding = buildJournal(fixture({ ending: null }));
  assert.equal(noEnding.outcome, null);
  assert.equal(noEnding.destination, null);
  assert.equal(buildJournal(fixture({ ending: 'made_up' })).outcome, null);
});

test('tolerates an empty state', () => {
  const journal = buildJournal({});
  assert.equal(journal.available, false);
  assert.deepEqual(journal.missions, []);
  assert.deepEqual(journal.jokes, []);
});

test('a completed room is available even when only the room status says so', () => {
  assert.equal(journalAvailable({ room: { status: 'completed' }, missions: [] }), true);
});
