import test from 'node:test';
import assert from 'node:assert/strict';
import { validateJoke, trimmedLength } from '../../js/validate.js';
import { canAddJoke, inventoryView, jokeEntries, logAvailable, missionEntries } from '../../js/log_view.js';
import { COLLECTIBLES } from '../../js/content/collectibles.js';

test('validateJoke edge cases', () => {
  assert.equal(validateJoke('').ok, false);
  assert.equal(validateJoke('   \t\n ').ok, false);
  assert.equal(validateJoke('a').ok, true);
  assert.equal(validateJoke('a'.repeat(140)).ok, true);
  assert.equal(validateJoke('a'.repeat(141)).ok, false);
  assert.equal(validateJoke(`  ${'a'.repeat(140)}  `).ok, true);
  assert.equal(validateJoke(`  ${'a'.repeat(140)}  `).text.length, 140);
  assert.equal(validateJoke('😀'.repeat(140)).ok, true);
  assert.equal(validateJoke(null).ok, false);
  assert.equal(validateJoke(undefined).reason, 'bad_length');
  assert.equal(trimmedLength('  hi  '), 2);
});

const state = {
  userId: 'u1',
  room: { status: 'active' },
  logEntries: [
    { id: 'j2', kind: 'inside_joke', author_id: 'u2', text: 'later', created_at: '2024-01-02' },
    { id: 'm2', kind: 'mission', mission_number: 2, text: 'Mission 2 revealed.', payload: { outcome_category: 'chaos', collectible_code: null } },
    { id: 'm1', kind: 'mission', mission_number: 1, text: 'Mission 1 revealed.', payload: { outcome_category: 'ok', collectible_code: 'golden_ticket' } },
    { id: 'j1', kind: 'inside_joke', author_id: 'u1', text: '<b>x</b>', created_at: '2024-01-01' },
  ],
  collectibles: [{ code: 'golden_ticket' }],
};

test('log helpers order and classify entries', () => {
  assert.equal(logAvailable(state), true);
  assert.equal(logAvailable({ logEntries: [{ kind: 'inside_joke' }] }), false);
  assert.deepEqual(missionEntries(state).map((m) => m.missionNumber), [1, 2]);
  assert.equal(missionEntries(state)[0].collectibleCode, 'golden_ticket');
  const jokes = jokeEntries(state);
  assert.deepEqual(jokes.map((j) => [j.id, j.mine]), [['j1', true], ['j2', false]]);
  assert.equal(jokes[0].text, '<b>x</b>');
});

test('inventoryView lists all six with collected marks', () => {
  const view = inventoryView(state);
  assert.equal(view.length, 6);
  assert.deepEqual(view.map((v) => v.code), COLLECTIBLES.map((c) => c.code));
  assert.deepEqual(view.filter((v) => v.collected).map((v) => v.code), ['golden_ticket']);
  assert.equal(inventoryView({}).every((v) => !v.collected), true);
});

test('canAddJoke only for active or completed rooms', () => {
  assert.equal(canAddJoke(state), true);
  assert.equal(canAddJoke({ room: { status: 'waiting' } }), false);
  assert.equal(canAddJoke({}), false);
});
test('Property 9: Inside_Joke validation', async () => {
  const fc = (await import('fast-check')).default;
  // **Validates: Requirements 8.3, 14.8**
  const expected = (s) => { const n = [...s.trim()].length; return n >= 1 && n <= 140; };
  const pad = fc.constantFrom('', ' ', '  ', '\t', '\n', '\u00a0');
  const body = fc.oneof(
    fc.string({ maxLength: 200 }),
    fc.fullUnicodeString({ maxLength: 200 }),
    fc.integer({ min: 0, max: 145 }).map((n) => 'a'.repeat(n)),
    fc.integer({ min: 0, max: 145 }).map((n) => '😀'.repeat(n)),
    fc.constantFrom('', ' ', ' \t\n ', 'a'.repeat(140), 'a'.repeat(141), '😀'.repeat(140), '😀'.repeat(141)),
  );
  fc.assert(
    fc.property(pad, body, pad, (a, b, c) => {
      const input = a + b + c;
      const r = validateJoke(input);
      assert.equal(r.ok, expected(input));
      assert.equal(r.reason, r.ok ? null : 'bad_length');
      assert.equal(r.text, input.trim());
    }),
    { numRuns: 300, seed: 4011 },
  );
});
