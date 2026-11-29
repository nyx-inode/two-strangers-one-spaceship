import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { assignRewards } from '../../js/content/reward_assignment.js';
import { SORTED_TREASURE_IDS, physicalTreasureById } from '../../js/content/treasures.js';
import { resolveTiming } from '../../js/content/reward_timing.js';

// Layer A for ELYSIUM treasures (sql/06_elysium_treasures.sql). The target guard below is a verbatim copy of
// the one in tests/sql/basic.test.js (that file's tests run on import, so it is duplicated, not
// loosened): only local hosts or the single approved throwaway project are accepted.

function readTestEnvironment() {
  const values = {};
  if (existsSync('.env.test')) {
    for (const line of readFileSync('.env.test', 'utf8').split(/\r?\n/)) {
      const match = line.trim().match(/^(SUPABASE_URL|SUPABASE_ANON_KEY)=(.*)$/);
      if (match) values[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  return {
    SUPABASE_URL: process.env.SUPABASE_URL || values.SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || values.SUPABASE_ANON_KEY,
  };
}

const APPROVED_HOSTED_HOSTNAME = 'dqzzmdwimuwdtpfpwhcp.supabase.co';
const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '::1', '[::1]'];

function isApprovedTarget(url) {
  if (typeof url !== 'string') return false;
  const schemeEnd = url.indexOf('://');
  if (schemeEnd !== -1) {
    const authority = url.slice(schemeEnd + 3).split(/[/?#]/, 1)[0];
    if (authority.includes('@')) return false;
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.username !== '' || parsed.password !== '') return false;
  if (parsed.search !== '' || parsed.hash !== '') return false;
  if (parsed.protocol === 'http:') return LOCAL_HOSTNAMES.includes(parsed.hostname);
  return parsed.protocol === 'https:' &&
    parsed.hostname === APPROVED_HOSTED_HOSTNAME &&
    parsed.port === '' &&
    (parsed.pathname === '/' || parsed.pathname === '');
}

const env = readTestEnvironment();
const hasCredentials = Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY &&
  !env.SUPABASE_URL.includes('your-') && !env.SUPABASE_ANON_KEY.includes('your-'));
const targetUrl = hasCredentials && isApprovedTarget(env.SUPABASE_URL) ? env.SUPABASE_URL : undefined;
const configured = Boolean(targetUrl);

const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
};
const makeClient = () => createClient(targetUrl, env.SUPABASE_ANON_KEY, options);
const first = (data) => Array.isArray(data) ? data[0] : data;
const ok = (result, label) => {
  assert.ifError(result.error && new Error(`${label}: ${result.error.message}`));
  return result.data;
};
const fails = (result, pattern, label) => {
  assert.ok(result.error, `${label} must fail`);
  assert.match(result.error.message, pattern, label);
};
const isMissingFunction = (error) => Boolean(error) &&
  (error.code === 'PGRST202' || /Could not find the function|does not exist/i.test(error.message || ''));

// **Validates: SD-14 Option A (shared discovery, independent entitlements), server-side assignment and the redemption state machine**
// Three anonymous users are created once and reused by every test in this file (anonymous sign-in is rate limited).
// Each test makes its own disposable room.
let actorsPromise;
function actors() {
  actorsPromise ??= (async () => {
    const [captain, copilot, outsider] = [makeClient(), makeClient(), makeClient()];
    const users = [];
    for (const client of [captain, copilot, outsider]) {
      const { data, error } = await client.auth.signInAnonymously();
      assert.ifError(error);
      users.push(data.session.user);
    }
    return { captain, copilot, outsider, captainUser: users[0], copilotUser: users[1], outsiderUser: users[2] };
  })();
  return actorsPromise;
}
after(async () => {
  if (!actorsPromise) return;
  const a = await actorsPromise;
  await Promise.allSettled([a.captain.auth.signOut(), a.copilot.auth.signOut(), a.outsider.auth.signOut()]);
});
async function newRoom(a) {
  const room = first(ok(await a.captain.rpc('create_room'), 'create_room'));
  ok(await a.copilot.rpc('join_room', { p_token: room.invite_token }), 'join_room');
  return room.room_id;
}
const TABLES = ['elysium_reward_assignments', 'elysium_discoveries', 'elysium_entitlements'];
const RPC_NAMES = ['elysium_discover', 'elysium_request', 'elysium_respond', 'elysium_cancel', 'elysium_fulfil'];
const DAY_MS = 86400000;

// **Validates: SD-14 Option A (shared discovery, independent entitlements), server-side assignment and the redemption state machine**
test('Layer A ELYSIUM treasures: discovery, entitlements, redemption roles, gating and assignment parity', { skip: !configured }, async (t) => {
  const { captain, copilot, outsider, captainUser, copilotUser } = await actors();
  const roomId = await newRoom({ captain, copilot });
  const discover = (client, treasure) => client.rpc('elysium_discover', { p_room_id: roomId, p_treasure_id: treasure });
  // Detect a database where sql/06_elysium_treasures.sql has not been applied yet.
  const early = await discover(captain, 'dramatic_lightbulb');
  if (isMissingFunction(early.error)) {
    t.skip('pending user SQL application: sql/06_elysium_treasures.sql is not applied on the target');
    return;
  }
  ok(early, 'first discover');
  const rows = async (client, table) => ok(await client.from(table).select('*').eq('room_id', roomId), `read ${table}`);
  const entitlementOf = async (client, owner, treasure) =>
    (await rows(client, 'elysium_entitlements')).find((e) => e.owner_user_id === owner.id && e.treasure_id === treasure);
  // Rejections
  fails(await discover(outsider, 'dramatic_lightbulb'), /not_member/, 'outsider discover');
  fails(await discover(captain, 'not_a_treasure'), /bad_treasure/, 'bad treasure');
  fails(await discover(captain, 'babel_pearl'), /not_yet_reachable/, 'Mission 2 treasure during Mission 1');
  assert.deepEqual(await rows(outsider, 'elysium_discoveries'), [], 'outsider reads nothing');
  // Concurrent and repeated discovery: exactly one discovery and two entitlements.
  const [a, b] = await Promise.all([discover(captain, 'magical_mushroom'), discover(copilot, 'magical_mushroom')]);
  const ra = ok(a, 'concurrent captain');
  const rb = ok(b, 'concurrent copilot');
  assert.equal(ra.reward_id, '11');
  assert.equal(rb.reward_id, '11');
  assert.equal(ra.discovery.discovered_by, rb.discovery.discovered_by, 'one shared discovery');
  ok(await discover(captain, 'magical_mushroom'), 'repeat discover');
  const found = (await rows(copilot, 'elysium_discoveries')).filter((d) => d.treasure_id === 'magical_mushroom');
  assert.equal(found.length, 1);
  const mush = (await rows(copilot, 'elysium_entitlements')).filter((e) => e.treasure_id === 'magical_mushroom');
  assert.equal(mush.length, 2);
  assert.deepEqual(mush.map((e) => e.owner_user_id).sort(), [captainUser.id, copilotUser.id].sort());
  assert.ok(mush.every((e) => e.status === 'available' && e.reward_id === '11' && e.redemption_deadline), 'Netflix pass has a 30 day deadline');
  // Discovery by the captain shows for the copilot; assignment equals the JS module.
  const seen = (await rows(copilot, 'elysium_discoveries')).find((d) => d.treasure_id === 'dramatic_lightbulb');
  assert.equal(seen.discovered_by, captainUser.id);
  const expected = assignRewards({ adventureSeed: roomId, treasureIds: [...SORTED_TREASURE_IDS] }).assignments;
  const stored = Object.fromEntries((await rows(copilot, 'elysium_reward_assignments')).map((r) => [r.treasure_id, r.reward_id]));
  assert.deepEqual(stored, expected, 'server assignment equals js/content/reward_assignment.js');
  assert.ok((await rows(copilot, 'elysium_reward_assignments')).every((r) => r.assignment_version === 2 && r.bank_version === 1));
  // Redemption flow on the captain's lightbulb entitlement (reward 01, no deadline).
  const mine = await entitlementOf(captain, captainUser, 'dramatic_lightbulb');
  const theirs = await entitlementOf(captain, copilotUser, 'dramatic_lightbulb');
  const call = (client, name, id, extra = {}) => client.rpc(name, { p_room_id: roomId, p_entitlement_id: id, ...extra });
  fails(await call(copilot, 'elysium_request', mine.id), /not_owner/, 'partner cannot request for the owner');
  fails(await call(outsider, 'elysium_request', mine.id), /not_member/, 'outsider request');
  fails(await call(captain, 'elysium_respond', mine.id, { p_action: 'accept' }), /not_copilot/, 'owner cannot answer own request');
  fails(await call(copilot, 'elysium_respond', mine.id, { p_action: 'accept' }), /invalid_transition/, 'accept before request');
  fails(await call(captain, 'elysium_fulfil', mine.id), /invalid_transition/, 'fulfil before accept');
  assert.equal(ok(await call(captain, 'elysium_request', mine.id), 'request').status, 'requested');
  assert.equal(ok(await call(captain, 'elysium_request', mine.id), 'repeat request').status, 'requested');
  const deferred = ok(await call(copilot, 'elysium_respond', mine.id, { p_action: 'defer' }), 'defer');
  assert.equal(deferred.status, 'requested');
  assert.ok(deferred.deferred_at, 'defer is recorded and does not consume');
  assert.equal(ok(await call(copilot, 'elysium_respond', mine.id, { p_action: 'decline' }), 'decline').status, 'available');
  assert.equal(ok(await call(captain, 'elysium_request', mine.id), 'request again').status, 'requested');
  assert.equal(ok(await call(captain, 'elysium_cancel', mine.id), 'cancel').status, 'available');
  ok(await call(captain, 'elysium_request', mine.id), 'request a third time');
  fails(await call(copilot, 'elysium_respond', mine.id, { p_action: 'maybe' }), /invalid_transition/, 'unknown action');
  const accepted = ok(await call(copilot, 'elysium_respond', mine.id, { p_action: 'accept' }), 'accept');
  assert.equal(accepted.status, 'accepted');
  assert.ok(accepted.accepted_at);
  assert.equal(ok(await call(copilot, 'elysium_respond', mine.id, { p_action: 'accept' }), 'repeat accept').status, 'accepted');
  fails(await call(copilot, 'elysium_fulfil', mine.id), /not_owner/, 'only the owner fulfils');
  fails(await call(captain, 'elysium_cancel', mine.id), /invalid_transition/, 'cannot cancel an accepted request');
  const done = ok(await call(captain, 'elysium_fulfil', mine.id), 'fulfil');
  assert.equal(done.status, 'redeemed');
  assert.ok(done.redeemed_at);
  fails(await call(captain, 'elysium_fulfil', mine.id), /invalid_transition/, 'double fulfil');
  // The other player's entitlement for the same discovery is untouched.
  const after = await entitlementOf(copilot, copilotUser, 'dramatic_lightbulb');
  assert.equal(after.id, theirs.id);
  assert.equal(after.status, 'available');
  assert.equal(after.requested_at, null);
  // Clients cannot write the tables directly.
  const direct = await captain.from('elysium_entitlements').update({ status: 'redeemed' }).eq('id', theirs.id);
  assert.ok(direct.error || (await entitlementOf(copilot, copilotUser, 'dramatic_lightbulb')).status === 'available', 'direct update has no effect');
  // After the adventure ends every treasure is obtainable.
  for (let m = 1; m <= 5; m += 1) {
    for (const client of [captain, copilot]) {
      ok(await client.rpc('submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 0 }), 'submit_decision');
    }
    if (m < 5) ok(await captain.rpc('advance_mission', { p_room_id: roomId, p_expected_mission: m }), 'advance_mission');
  }
  const late = ok(await discover(copilot, 'babel_pearl'), 'Mission 2 treasure after completion');
  assert.equal(late.reward_id, expected.babel_pearl);
  assert.equal(late.entitlements.length, 2);
  fails(await discover(outsider, 'babel_pearl'), /not_member/, 'outsider after completion');
});

// **Validates: SD-14 RLS (members read, outsiders read nothing, no client writes) and RPC grants**
test('Layer A ELYSIUM treasures: tables are member-readable only, clients cannot write, outsider cannot use the RPCs', { skip: !configured }, async () => {
  const { captain, copilot, outsider, captainUser } = await actors();
  const roomId = await newRoom({ captain, copilot });
  const discovered = await captain.rpc('elysium_discover', { p_room_id: roomId, p_treasure_id: 'dramatic_lightbulb' });
  ok(discovered, 'discover');
  for (const table of TABLES) {
    const member = ok(await copilot.from(table).select('*').eq('room_id', roomId), `member read ${table}`);
    assert.ok(member.length > 0, `${table} has rows for a member`);
    assert.deepEqual(ok(await outsider.from(table).select('*').eq('room_id', roomId), `outsider filtered ${table}`), [], `${table} filtered`);
    const unfiltered = ok(await outsider.from(table).select('*'), `outsider unfiltered ${table}`);
    assert.ok(unfiltered.every((row) => row.room_id !== roomId), `${table} unfiltered read never shows another room`);
    assert.deepEqual(unfiltered, [], `${table} unfiltered read is empty for a user with no room`);
  }
  // Direct writes from a client are refused on all three tables, for a member and for an outsider.
  const entitlement = ok(await captain.from('elysium_entitlements').select('*').eq('room_id', roomId), 'read').find((e) => e.owner_user_id === captainUser.id);
  const rowFor = {
    elysium_reward_assignments: { room_id: roomId, treasure_id: 'babel_pearl', reward_id: '40', assignment_version: 2, bank_version: 1 },
    elysium_discoveries: { room_id: roomId, treasure_id: 'babel_pearl', discovered_by: captainUser.id },
    elysium_entitlements: { room_id: roomId, treasure_id: 'dramatic_lightbulb', owner_user_id: captainUser.id, reward_id: '01' },
  };
  const patchFor = { elysium_reward_assignments: { reward_id: '40' }, elysium_discoveries: { discovered_by: captainUser.id }, elysium_entitlements: { status: 'redeemed' } };
  for (const table of TABLES) {
    for (const [who, client] of [['member', captain], ['outsider', outsider]]) {
      const ins = await client.from(table).insert(rowFor[table]);
      assert.ok(ins.error, `${who} INSERT into ${table} must fail`);
      const upd = await client.from(table).update(patchFor[table]).eq('room_id', roomId).select();
      assert.ok(upd.error || (upd.data ?? []).length === 0, `${who} UPDATE on ${table} must not change rows`);
      const del = await client.from(table).delete().eq('room_id', roomId).select();
      assert.ok(del.error || (del.data ?? []).length === 0, `${who} DELETE on ${table} must not remove rows`);
    }
  }
  // Nothing changed.
  const intact = ok(await captain.from('elysium_entitlements').select('*').eq('id', entitlement.id), 'reread');
  assert.equal(intact[0].status, 'available');
  assert.equal(ok(await captain.from('elysium_reward_assignments').select('*').eq('room_id', roomId), 'reread').length, 9);
  // All five RPCs exist and an outsider is refused on someone else's room.
  const probes = {
    elysium_discover: { p_room_id: roomId, p_treasure_id: 'dramatic_lightbulb' },
    elysium_request: { p_room_id: roomId, p_entitlement_id: entitlement.id },
    elysium_respond: { p_room_id: roomId, p_entitlement_id: entitlement.id, p_action: 'accept' },
    elysium_cancel: { p_room_id: roomId, p_entitlement_id: entitlement.id },
    elysium_fulfil: { p_room_id: roomId, p_entitlement_id: entitlement.id },
  };
  for (const name of RPC_NAMES) {
    const result = await outsider.rpc(name, probes[name]);
    assert.ok(!isMissingFunction(result.error), `${name} exists`);
    fails(result, /not_member/, `outsider ${name}`);
  }
  // Internal functions are not client-callable.
  for (const [name, args] of [['elysium_assign_rewards', { p_room_id: roomId }], ['elysium_reward_rule', { p_reward: '11' }]]) {
    const result = await captain.rpc(name, args);
    assert.ok(result.error, `${name} must not be callable by a client`);
    assert.match(result.error.message, /permission denied/i, `${name} is refused for lack of EXECUTE, not for a bad call`);
  }
});

// **Validates: SD-14 full collection (nine treasures, 18 entitlements), gating through real progress, assignment and timing parity**
test('Layer A ELYSIUM treasures: nine-treasure collection driven through the missions, assignment and timing parity', { skip: !configured }, async () => {
  const { captain, copilot, captainUser, copilotUser } = await actors();
  const roomId = await newRoom({ captain, copilot });
  const discover = (client, treasure) => client.rpc('elysium_discover', { p_room_id: roomId, p_treasure_id: treasure });
  const byMission = (m) => SORTED_TREASURE_IDS.filter((id) => physicalTreasureById(id).mission === m);
  const expected = assignRewards({ adventureSeed: roomId, treasureIds: [...SORTED_TREASURE_IDS] }).assignments;
  for (let m = 1; m <= 5; m += 1) {
    // Gating: every later-mission treasure is refused now, and this mission's are accepted.
    for (const id of SORTED_TREASURE_IDS.filter((x) => physicalTreasureById(x).mission > m)) {
      fails(await discover(captain, id), /not_yet_reachable/, `${id} before mission ${m}`);
    }
    for (const id of byMission(m)) {
      const [a, b] = await Promise.all([discover(captain, id), discover(copilot, id)]);
      assert.equal(ok(a, `${id} captain`).reward_id, expected[id]);
      assert.equal(ok(b, `${id} copilot`).reward_id, expected[id]);
      ok(await discover(captain, id), `${id} repeat`);
      ok(await discover(copilot, id), `${id} retry`);
    }
    for (const client of [captain, copilot]) {
      ok(await client.rpc('submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: m % 4 }), 'submit_decision');
    }
    if (m < 5) ok(await captain.rpc('advance_mission', { p_room_id: roomId, p_expected_mission: m }), 'advance_mission');
  }
  const read = async (table) => ok(await copilot.from(table).select('*').eq('room_id', roomId), `read ${table}`);
  const discoveries = await read('elysium_discoveries');
  const entitlements = await read('elysium_entitlements');
  const assignments = await read('elysium_reward_assignments');
  assert.equal(discoveries.length, 9, 'exactly 9 discoveries');
  assert.equal(entitlements.length, 18, '9 captain + 9 copilot entitlements');
  assert.equal(entitlements.filter((e) => e.owner_user_id === captainUser.id).length, 9);
  assert.equal(entitlements.filter((e) => e.owner_user_id === copilotUser.id).length, 9);
  assert.equal(new Set(entitlements.map((e) => e.reward_id)).size, 9, '9 unique reward ids');
  // Assignment parity: all nine, the five fixed mappings, deterministic on reread, others unique.
  const stored = Object.fromEntries(assignments.map((r) => [r.treasure_id, r.reward_id]));
  assert.deepEqual(stored, expected, 'server assignment equals assignRewards');
  assert.deepEqual(Object.keys(stored).sort(), [...SORTED_TREASURE_IDS].sort());
  const fixed = { dramatic_lightbulb: '01', magical_mushroom: '11', confident_rock: '21', whispering_seed: '31', autograph_pebble: '02' };
  for (const [id, reward] of Object.entries(fixed)) assert.equal(stored[id], reward, `fixed mapping ${id}`);
  assert.equal(new Set(Object.values(stored)).size, 9, 'rewards are unique');
  assert.deepEqual(Object.fromEntries((await read('elysium_reward_assignments')).map((r) => [r.treasure_id, r.reward_id])), stored, 'reread is identical');
  // Timing: Netflix Royalty Pass (11) has discovered_at + 30 days, Golden Ticket (31) has none; others have none.
  for (const e of entitlements) {
    const d = discoveries.find((x) => x.treasure_id === e.treasure_id);
    const client = resolveTiming(e.reward_id, { discoveredAt: d.discovered_at }).redemptionDeadline.at;
    if (e.reward_id === '11') {
      assert.ok(e.redemption_deadline, 'Netflix has a deadline');
      assert.equal(new Date(e.redemption_deadline).getTime() - new Date(d.discovered_at).getTime(), 30 * DAY_MS, 'exactly 30 days');
      assert.equal(new Date(e.redemption_deadline).getTime(), new Date(client).getTime(), 'server equals reward_timing');
    } else {
      assert.equal(e.redemption_deadline, null, `reward ${e.reward_id} has no redemption deadline`);
      assert.equal(client, null);
    }
  }
  assert.equal(entitlements.find((e) => e.reward_id === '31').redemption_deadline, null, 'Golden Ticket never expires');
  // The room is complete: the assignment is stable and a late discover is a no-op.
  ok(await discover(captain, 'whispering_seed'), 'late repeat');
  assert.equal((await read('elysium_entitlements')).length, 18);
  assert.equal((await read('elysium_discoveries')).length, 9);
});

// Fixture-dependent cases. The client cannot backdate server timestamps and there is no bypass, so these two cases need the user to
// run docs/sql_test_snippets/elysium_expiry_fixture.sql in the throwaway project's SQL Editor WHILE this test waits.
// Opt in with ELYSIUM_EXPIRY_FIXTURE=1 (optionally ELYSIUM_EXPIRY_WAIT_SECONDS, default 300). The test prints the ids to paste.
const expiryFixtureEnabled = process.env.ELYSIUM_EXPIRY_FIXTURE === '1';
// **Validates: SD-14 timing: an available entitlement past its redemption deadline cannot be requested; an accepted one stays fulfillable**
test('Layer A ELYSIUM treasures: expired request refused; accepted request past the deadline stays fulfillable',
  { skip: !configured ? 'no approved target' : !expiryFixtureEnabled ? 'pending user action: set ELYSIUM_EXPIRY_FIXTURE=1 and run docs/sql_test_snippets/elysium_expiry_fixture.sql while the test waits' : false },
  async () => {
    const { captain, copilot, captainUser, copilotUser } = await actors();
    const roomId = await newRoom({ captain, copilot });
    ok(await captain.rpc('elysium_discover', { p_room_id: roomId, p_treasure_id: 'magical_mushroom' }), 'discover Netflix pass');
    const list = ok(await captain.from('elysium_entitlements').select('*').eq('room_id', roomId), 'read');
    const expiring = list.find((e) => e.owner_user_id === captainUser.id); // stays available
    const accepted = list.find((e) => e.owner_user_id === copilotUser.id); // request + accept before backdating
    ok(await copilot.rpc('elysium_request', { p_room_id: roomId, p_entitlement_id: accepted.id }), 'request');
    ok(await captain.rpc('elysium_respond', { p_room_id: roomId, p_entitlement_id: accepted.id, p_action: 'accept' }), 'accept');
    console.log(`ELYSIUM_EXPIRY_FIXTURE expiring_available_id=${expiring.id} accepted_id=${accepted.id}`);
    const deadline = Date.now() + 1000 * Number(process.env.ELYSIUM_EXPIRY_WAIT_SECONDS || 300);
    let backdated = false;
    while (Date.now() < deadline && !backdated) {
      const now = ok(await captain.from('elysium_entitlements').select('id,redemption_deadline').in('id', [expiring.id, accepted.id]), 'poll');
      backdated = now.length === 2 && now.every((e) => new Date(e.redemption_deadline).getTime() < Date.now());
      if (!backdated) await new Promise((resolve) => setTimeout(resolve, 5000));
    }
    assert.ok(backdated, 'fixture not detected before the wait ended: run docs/sql_test_snippets/elysium_expiry_fixture.sql with the printed ids');
    fails(await captain.rpc('elysium_request', { p_room_id: roomId, p_entitlement_id: expiring.id }), /expired/, 'request after the deadline');
    const unchanged = ok(await captain.from('elysium_entitlements').select('status').eq('id', expiring.id), 'reread');
    assert.equal(unchanged[0].status, 'available');
    const done = ok(await copilot.rpc('elysium_fulfil', { p_room_id: roomId, p_entitlement_id: accepted.id }), 'fulfil accepted past deadline');
    assert.equal(done.status, 'redeemed');
  });
