import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { buildJournal } from '../../js/journal.js';

const CAP = 'u-cap';
const COP = 'u-cop';

// Valid revealed room state: missions 1..5, a subset revealed (always a prefix, as the game reveals in order),
// one mission log entry per revealed mission, decisions for every mission (unrevealed ones are hidden by RLS in
// real data, but are injected here to prove the journal never uses them), and inside jokes in shuffled order.
const stateArb = fc.record({
  revealedUpTo: fc.integer({ min: 1, max: 5 }),
  choices: fc.array(fc.tuple(fc.integer({ min: 0, max: 3 }), fc.integer({ min: 0, max: 3 })), { minLength: 5, maxLength: 5 }),
  logTexts: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { minLength: 5, maxLength: 5 }),
  jokeTexts: fc.array(fc.string({ minLength: 1, maxLength: 30 }), { maxLength: 8 }),
  jokeOrder: fc.infiniteStream(fc.nat()),
  logShuffle: fc.nat(),
}).map(({ revealedUpTo, choices, logTexts, jokeTexts, jokeOrder, logShuffle }) => {
  const missions = [];
  const decisions = [];
  const logEntries = [];
  for (let n = 1; n <= 5; n += 1) {
    const revealed = n <= revealedUpTo;
    missions.push({ id: `m${n}`, mission_number: n, revealed, outcome_category: null, collectible_code: null });
    decisions.push(
      { mission_id: `m${n}`, user_id: CAP, choice: choices[n - 1][0] },
      { mission_id: `m${n}`, user_id: COP, choice: choices[n - 1][1] },
    );
    if (revealed) {
      logEntries.push({ id: `l${n}`, kind: 'mission', mission_number: n, text: logTexts[n - 1], payload: {} });
    }
  }
  const jokes = jokeTexts.map((text, i) => ({
    id: `j${String(i).padStart(2, '0')}`, kind: 'inside_joke', author_id: i % 2 ? COP : CAP, text,
    created_at: `2024-01-01T00:00:${String(i).padStart(2, '0')}Z`,
  }));
  // Deterministic shuffle of insertion order (journal must sort by time, not rely on input order).
  const shuffled = [...jokes];
  const it = jokeOrder[Symbol.iterator]();
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = it.next().value % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const mixed = [...logEntries, ...shuffled];
  const rot = mixed.length ? logShuffle % mixed.length : 0;
  return {
    state: {
      userId: CAP,
      room: { id: 'r1', status: 'active', current_mission: revealedUpTo, ending_code: null },
      players: [{ user_id: CAP, role: 'captain' }, { user_id: COP, role: 'copilot' }],
      missions, decisions,
      logEntries: [...mixed.slice(rot), ...mixed.slice(0, rot)],
      collectibles: [],
    },
    revealedUpTo, choices, logTexts, jokes,
  };
});

test('Property 8: journal includes every log entry, in order, and no unrevealed decisions', () => {
  // **Validates: Requirements 11.1, 11.3, 8.2**
  fc.assert(
    fc.property(stateArb, ({ state, revealedUpTo, choices, logTexts, jokes }) => {
      const journal = buildJournal(state);

      // Every mission log entry appears once, in mission order.
      assert.deepEqual(journal.missions.map((m) => m.number), Array.from({ length: revealedUpTo }, (_, i) => i + 1));
      assert.deepEqual(journal.missions.map((m) => m.logText), logTexts.slice(0, revealedUpTo));

      // Every inside joke appears, oldest first, with its text.
      assert.deepEqual(journal.jokes.map((j) => j.id), jokes.map((j) => j.id));
      assert.deepEqual(journal.jokes.map((j) => j.text), jokes.map((j) => j.text));

      // Decisions are present for revealed missions; none for unrevealed ones.
      journal.missions.forEach((m) => {
        assert.equal(m.captainChoice, choices[m.number - 1][0]);
        assert.equal(m.copilotChoice, choices[m.number - 1][1]);
      });
      assert.ok(journal.missions.every((m) => m.number <= revealedUpTo));
    }),
    { numRuns: 300, seed: 4014 },
  );
});
