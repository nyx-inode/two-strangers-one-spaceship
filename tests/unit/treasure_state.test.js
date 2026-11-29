import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { buildTreasureStates, discoveredCount } from '../../js/elysium/treasure_state.js';
import { assignRewards } from '../../js/content/reward_assignment.js';
import { SORTED_TREASURE_IDS } from '../../js/content/treasures.js';
import { ERROR_MESSAGES, mapError } from '../../js/api.js';

// **Validates: SD-14 Option A (shared discovery, independent entitlements) and the timing rules in reward_timing.js**
const ROOM = '11111111-2222-3333-4444-555555555555';
const CAPTAIN = 'u-captain';
const COPILOT = 'u-copilot';
const T0 = '2026-01-10T12:00:00.000Z';
const assigned = assignRewards({ adventureSeed: ROOM, treasureIds: [...SORTED_TREASURE_IDS] }).assignments;
const assignments = Object.entries(assigned).map(([treasure_id, reward_id]) => ({ room_id: ROOM, treasure_id, reward_id, assignment_version: 2, bank_version: 1 }));
let n = 0;
const ent = (treasure, owner, over = {}) => ({
  id: `e${n += 1}`, room_id: ROOM, treasure_id: treasure, owner_user_id: owner, reward_id: assigned[treasure], status: 'available',
  redemption_deadline: null, requested_at: null, deferred_at: null, accepted_at: null, fulfilment_deadline: null, active_until: null, redeemed_at: null, ...over,
});
const disc = (treasure, by = CAPTAIN, at = T0) => ({ room_id: ROOM, treasure_id: treasure, discovered_by: by, discovered_at: at });
const find = (states, id) => states.find((s) => s.id === id);

test('nine records in catalogue order; nothing discovered means no reward is exposed', () => {
  const states = buildTreasureStates({ rows: { assignments, discoveries: [], entitlements: [] }, userId: CAPTAIN, now: T0 });
  assert.equal(states.length, 9);
  assert.equal(discoveredCount(states), 0);
  for (const s of states) { assert.equal(s.discovered, false); assert.equal(s.rewardId, null); assert.equal(s.reward, null); assert.equal(s.mine, null); assert.equal(s.partner, null); }
});

test('shared discovery, independent entitlements: each player sees mine and the partner\'s, same reward', () => {
  const rows = { assignments, discoveries: [disc('babel_pearl')], entitlements: [ent('babel_pearl', CAPTAIN), ent('babel_pearl', COPILOT)] };
  const asCaptain = find(buildTreasureStates({ rows, userId: CAPTAIN, now: T0 }), 'babel_pearl');
  const asCopilot = find(buildTreasureStates({ rows, userId: COPILOT, now: T0 }), 'babel_pearl');
  assert.equal(asCaptain.discovered, true);
  assert.equal(asCopilot.discovered, true, 'the copilot sees the captain\'s discovery');
  assert.equal(asCaptain.rewardId, asCopilot.rewardId);
  assert.equal(asCaptain.mine.ownerUserId, CAPTAIN);
  assert.equal(asCaptain.partner.ownerUserId, COPILOT);
  assert.equal(asCopilot.mine.ownerUserId, COPILOT);
  assert.notEqual(asCaptain.mine.id, asCaptain.partner.id);
  assert.equal(asCaptain.reward.id, assigned.babel_pearl);
});

test('one player\'s redemption does not change the other\'s state', () => {
  const base = { assignments, discoveries: [disc('whispering_seed')] };
  const before = buildTreasureStates({ rows: { ...base, entitlements: [ent('whispering_seed', CAPTAIN), ent('whispering_seed', COPILOT)] }, userId: COPILOT, now: T0 });
  const after = buildTreasureStates({
    rows: { ...base, entitlements: [ent('whispering_seed', CAPTAIN, { status: 'redeemed', requested_at: T0, accepted_at: T0, redeemed_at: T0 }), ent('whispering_seed', COPILOT)] },
    userId: COPILOT, now: T0,
  });
  assert.equal(find(after, 'whispering_seed').partner.displayStatus, 'redeemed');
  assert.equal(find(after, 'whispering_seed').mine.displayStatus, 'available');
  assert.equal(find(before, 'whispering_seed').mine.displayStatus, find(after, 'whispering_seed').mine.displayStatus);
});

test('expiry: only reward 11 lapses, exactly at the deadline is still valid, one millisecond later is expired', () => {
  const deadline = '2026-02-09T12:00:00.000Z'; // 30 days after T0
  const rows = (status = 'available', extra = {}) => ({
    assignments, discoveries: [disc('magical_mushroom')],
    entitlements: [ent('magical_mushroom', CAPTAIN, { status, redemption_deadline: deadline, ...extra })],
  });
  const at = (now, r) => find(buildTreasureStates({ rows: r, userId: CAPTAIN, now }), 'magical_mushroom').mine;
  assert.equal(assigned.magical_mushroom, '11');
  assert.equal(at(deadline, rows()).displayStatus, 'available');
  assert.equal(at('2026-02-09T12:00:00.001Z', rows()).displayStatus, 'expired');
  // Requested and accepted before the deadline never expire because of it.
  assert.equal(at('2026-06-01T00:00:00Z', rows('requested', { requested_at: T0 })).displayStatus, 'requested');
  assert.equal(at('2026-06-01T00:00:00Z', rows('accepted', { requested_at: T0, accepted_at: T0 })).displayStatus, 'accepted');
  assert.equal(at('2026-06-01T00:00:00Z', rows('redeemed', { requested_at: T0, accepted_at: T0, redeemed_at: T0 })).displayStatus, 'redeemed');
  // Rewards without a redemption deadline never lapse.
  const open = { assignments, discoveries: [disc('dramatic_lightbulb')], entitlements: [ent('dramatic_lightbulb', CAPTAIN)] };
  assert.equal(find(buildTreasureStates({ rows: open, userId: CAPTAIN, now: '2040-01-01T00:00:00Z' }), 'dramatic_lightbulb').mine.displayStatus, 'available');
});

test('deferred flag, fulfilment and active windows come from the server row or the timing module', () => {
  const rows = { assignments, discoveries: [disc('confident_rock')], entitlements: [ent('confident_rock', CAPTAIN, { status: 'requested', requested_at: T0, deferred_at: T0 }), ent('confident_rock', COPILOT)] };
  const mine = find(buildTreasureStates({ rows, userId: CAPTAIN, now: T0 }), 'confident_rock').mine;
  assert.equal(mine.deferred, true);
  assert.equal(mine.displayStatus, 'requested');
  const pebble = { assignments, discoveries: [disc('autograph_pebble')], entitlements: [ent('autograph_pebble', CAPTAIN, { status: 'accepted', requested_at: T0, accepted_at: T0 })] };
  assert.equal(assigned.autograph_pebble, '02');
  assert.equal(find(buildTreasureStates({ rows: pebble, userId: CAPTAIN, now: T0 }), 'autograph_pebble').mine.timing.fulfilmentDeadline.kind, 'prompt');
});

test('property: nothing but the rows decides the result; unknown ids are ignored; discovery count equals discovered rows', () => {
  fc.assert(fc.property(fc.subarray([...SORTED_TREASURE_IDS]), (found) => {
    const rows = {
      assignments, discoveries: found.map((t) => disc(t)),
      entitlements: [...found.flatMap((t) => [ent(t, CAPTAIN), ent(t, COPILOT)]), ent('not_a_treasure', CAPTAIN)],
    };
    const a = buildTreasureStates({ rows, userId: CAPTAIN, now: T0 });
    assert.equal(discoveredCount(a), found.length);
    for (const s of a) assert.equal(Boolean(s.mine && s.partner), found.includes(s.id));
    assert.equal(JSON.stringify(a), JSON.stringify(buildTreasureStates({ rows, userId: CAPTAIN, now: T0 })), 'pure and repeatable');
  }));
});

test('new error codes map to in-tone messages', () => {
  for (const code of ['not_owner', 'not_copilot', 'bad_treasure', 'not_yet_reachable', 'expired', 'invalid_transition']) {
    assert.ok(ERROR_MESSAGES[code] && ERROR_MESSAGES[code].length < 120, code);
    assert.equal(mapError({ message: code }).code, code);
    assert.equal(mapError({ message: `P0001: ${code}` }).code, code);
  }
  assert.equal(mapError({ message: 'session_expired' }).code, 'session_expired');
});
