import test from 'node:test';
import assert from 'node:assert/strict';
import { computeEnding } from '../../js/content/endings.js';

// Hand-worked V2 cases. Scores are on the 140 scale: harmony 112 each, chaos 112 each, special 64 each, fallback 112,
// preference bonus 28. Points = sum of zero-based choices + 10; pick = points mod 4 (0 S, 1 B, 2 G, 3 Q).
const m = (category, code = null) => ({ revealed: true, outcomeCategory: category, collectibleCode: code });
const ZERO = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]; // points 10, pick Glorious (2)
const SUM_ONE = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 1]]; // points 11, pick Questionable (3)
const SUM_THREE = [[0, 0], [0, 0], [0, 0], [0, 0], [1, 2]]; // points 13, pick Beautiful (1)
const SPECIAL = 'emergency_chocolate';
const TICKET = 'golden_ticket';

test('two harmony outcomes qualify Starlight: 224 beats fallback 112', () => {
  // H=2, C=0, S=0. Starlight 224 (no bonus, pick Glorious). Fallback 112. Winner Starlight.
  const missions = [m('harmony'), m('harmony'), m('mischief'), m('standoff'), m('blunder')];
  assert.equal(computeEnding({ missions, choices: ZERO }), 'starlight_synchrony');
});

test('exact tie Starlight vs Beautiful goes to Starlight (order breaks the tie)', () => {
  // H=2, C=2, S=0. Starlight 224, Beautiful 224. Pick Glorious (no bonus). Tie: Starlight first.
  const missions = [m('harmony'), m('harmony'), m('chaos'), m('chaos'), m('mischief')];
  assert.equal(computeEnding({ missions, choices: ZERO }), 'starlight_synchrony');
});

test('the preference bonus decides an exact tie: Beautiful 252 beats Starlight 224', () => {
  // Same journey as above, pick Beautiful (sum 3). Beautiful 224+28 = 252 > 224.
  const missions = [m('harmony'), m('harmony'), m('chaos'), m('chaos'), m('mischief')];
  assert.equal(computeEnding({ missions, choices: SUM_THREE }), 'beautifully_unqualified');
});

test('the preference bonus flips a near-tie: Glorious 128 loses to Questionable 112+28 = 140', () => {
  // S=2 (two special moments, H=0, C=0). Glorious 128. Pick Questionable (sum 1): fallback 140 > 128.
  const missions = [m('mischief', SPECIAL), m('standoff', TICKET), m('blunder'), m('mischief'), m('standoff')];
  assert.equal(computeEnding({ missions, choices: SUM_ONE }), 'questionable_success');
});

test('without the bonus the same journey is Glorious: 128 beats 112', () => {
  const missions = [m('mischief', SPECIAL), m('standoff', TICKET), m('blunder'), m('mischief'), m('standoff')];
  assert.equal(computeEnding({ missions, choices: ZERO }), 'glorious_detour');
});

test('one special moment never qualifies Glorious Detour', () => {
  const missions = [m('mischief', SPECIAL), m('standoff'), m('blunder'), m('mischief'), m('standoff')];
  assert.equal(computeEnding({ missions, choices: ZERO }), 'questionable_success');
});

test('one chaos outcome does not qualify Beautiful; one harmony outcome does not qualify Starlight', () => {
  const missions = [m('chaos'), m('harmony'), m('mischief'), m('standoff'), m('blunder')];
  assert.equal(computeEnding({ missions, choices: ZERO }), 'questionable_success');
});

test('five harmony outcomes: Starlight 560 wins regardless of preference', () => {
  const missions = Array.from({ length: 5 }, () => m('harmony'));
  for (const choices of [ZERO, SUM_ONE, SUM_THREE]) {
    assert.equal(computeEnding({ missions, choices }), 'starlight_synchrony');
  }
});

test('a journey with no threshold reached is Questionable Success', () => {
  const missions = [m('mischief'), m('standoff'), m('blunder'), m('harmony'), m('chaos', TICKET)];
  assert.equal(computeEnding({ missions, choices: ZERO }), 'questionable_success');
});
