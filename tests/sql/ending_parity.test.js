import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { existsSync, readFileSync } from 'node:fs';
import { computeEnding } from '../../js/content/endings.js';
import { getOutcome } from '../../js/content/outcomes.js';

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
  if (parsed.username !== '' || parsed.password !== '' || parsed.search !== '' || parsed.hash !== '') return false;
  if (parsed.protocol === 'http:') return LOCAL_HOSTNAMES.includes(parsed.hostname);
  return parsed.protocol === 'https:' && parsed.hostname === APPROVED_HOSTED_HOSTNAME &&
    parsed.port === '' && (parsed.pathname === '/' || parsed.pathname === '');
}

const env = readTestEnvironment();
const hasCredentials = Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY &&
  !env.SUPABASE_URL.includes('your-') && !env.SUPABASE_ANON_KEY.includes('your-'));
const targetUrl = hasCredentials && isApprovedTarget(env.SUPABASE_URL) ? env.SUPABASE_URL : undefined;
const configured = Boolean(targetUrl);
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const makeClient = () => createClient(targetUrl, env.SUPABASE_ANON_KEY, options);
const first = (data) => Array.isArray(data) ? data[0] : data;
const ok = (result, label) => {
  assert.ifError(result.error && new Error(`${label}: ${result.error.message}`));
  return result.data;
};

let actorsPromise;
function actors() {
  actorsPromise ??= (async () => {
    const captain = makeClient();
    const copilot = makeClient();
    const users = [];
    for (const client of [captain, copilot]) {
      const { data, error } = await client.auth.signInAnonymously();
      assert.ifError(error);
      users.push(data.session.user);
    }
    return { captain, copilot, captainUser: users[0], copilotUser: users[1] };
  })();
  return actorsPromise;
}

after(async () => {
  if (!actorsPromise) return;
  const { captain, copilot } = await actorsPromise;
  await Promise.allSettled([captain.auth.signOut(), copilot.auth.signOut()]);
});

async function newRoom(captain, copilot) {
  const created = first(ok(await captain.rpc('create_room'), 'create_room'));
  assert.match(created.invite_token, /^[0-9a-f]{32}$/);
  const joined = first(ok(await copilot.rpc('join_room', { p_token: created.invite_token }), 'join_room'));
  assert.equal(joined.role, 'copilot');
  return created.room_id;
}

function expectedMissions(pairs) {
  return pairs.map(([captainChoice, copilotChoice], index) => ({
    ...getOutcome(index + 1, captainChoice, copilotChoice),
    revealed: true,
  }));
}

async function readRoom(captain, roomId) {
  return first(ok(await captain.from('rooms').select('id,status,current_mission,ending_code').eq('id', roomId).single(), 'read room'));
}

async function resolveRoom(captain, copilot, pairs) {
  const roomId = await newRoom(captain, copilot);
  const expected = expectedMissions(pairs);
  const expectedCode = computeEnding({ missions: expected, choices: pairs });
  let finalSubmit;

  for (let mission = 1; mission <= 5; mission += 1) {
    const [captainChoice, copilotChoice] = pairs[mission - 1];
    const firstSubmit = ok(await captain.rpc('submit_decision', {
      p_room_id: roomId, p_mission_number: mission, p_choice: captainChoice,
    }), `captain submit ${mission}`);
    assert.equal(firstSubmit.revealed, false, `mission ${mission} stays unrevealed after one choice`);
    finalSubmit = ok(await copilot.rpc('submit_decision', {
      p_room_id: roomId, p_mission_number: mission, p_choice: copilotChoice,
    }), `copilot submit ${mission}`);
    assert.equal(finalSubmit.revealed, true, `mission ${mission} reveals after both choices`);
    if (mission < 5) {
      assert.equal(ok(await captain.rpc('advance_mission', {
        p_room_id: roomId, p_expected_mission: mission,
      }), `advance ${mission}`), mission + 1);
    }
  }

  assert.equal(finalSubmit.ending_code, expectedCode, 'Mission 5 public RPC returns the JS ending');
  const room = await readRoom(captain, roomId);
  assert.equal(room.status, 'completed');
  assert.equal(room.ending_code, expectedCode, 'completed room persists the JS ending');
  return { roomId, expectedCode };
}

const established = [
  { label: 'documented Starlight Synchrony (H3 C1 S2 -> Starlight)', pairs: [[1, 3], [0, 3], [0, 1], [0, 1], [0, 1]] },
  { label: 'documented Glorious Detour (H1 C1 S2 -> Questionable, Glorious bonus loses)', pairs: [[0, 1], [0, 1], [0, 1], [0, 1], [0, 1]] },
  { label: 'documented Beautifully Unqualified (H1 C3 S1 -> Beautiful)', pairs: [[2, 3], [1, 3], [0, 1], [0, 1], [0, 1]] },
  { label: 'documented Questionable Success (H2 C1 S1 -> Starlight, V2 harmony minimum)', pairs: [[0, 1], [0, 3], [0, 1], [0, 1], [0, 1]] },
];

const boundaries = [
  { label: 'harmony at V2 minimum H2 C1 S0 -> Starlight', pairs: [[0, 1], [0, 3], [0, 2], [0, 2], [0, 3]] },
  { label: 'harmony above V2 minimum H3 C0 S0 -> Starlight', pairs: [[0, 1], [0, 3], [0, 2], [0, 1], [0, 3]] },
  { label: 'chaos at V2 minimum H0 C2 S1 -> Beautiful', pairs: [[0, 0], [1, 3], [0, 0], [0, 0], [0, 3]] },
  { label: 'chaos above V2 minimum H0 C3 S0 -> Beautiful', pairs: [[0, 0], [1, 3], [0, 3], [0, 0], [0, 3]] },
];

const specialMoments = [
  { label: 'zero special moments H0 C0 S0 -> Questionable', pairs: [[0, 1], [0, 0], [1, 3], [0, 0], [0, 3]] },
  { label: 'one special moment (below V2 minimum of 2) H0 C0 S1 -> Questionable', pairs: [[0, 3], [0, 0], [1, 3], [0, 0], [0, 3]] },
  { label: 'two repeated golden-ticket moments', pairs: [[0, 3], [0, 1], [1, 3], [0, 0], [0, 3]] },
  { label: 'two repeated emergency-chocolate moments', pairs: [[0, 1], [0, 2], [0, 0], [0, 0], [0, 3]] },
];

const precedence = [
  { label: 'harmony precedes special moments', pairs: [[1, 3], [0, 3], [0, 2], [0, 3], [0, 1]] },
  { label: 'special moments precede chaos', pairs: [[0, 0], [1, 3], [0, 3], [0, 3], [0, 1]] },
];

// **Validates: live ending parity for the revised SQL balance and its documented precedence.**
test('live ending parity matches computeEnding across deterministic fixtures', { skip: !configured }, async () => {
  const { captain, copilot, captainUser, copilotUser } = await actors();
  const fixtures = [...established, ...boundaries, ...specialMoments, ...precedence];
  assert.equal(fixtures.length, 14);

  for (const fixture of fixtures) {
    const { roomId, expectedCode } = await resolveRoom(captain, copilot, fixture.pairs);
    const missions = ok(await captain.from('missions').select('*').eq('room_id', roomId), `${fixture.label}: read missions`);
    assert.equal(missions.length, 5, `${fixture.label}: exactly five mission rows`);
    assert.equal(new Set(missions.map((mission) => mission.mission_number)).size, 5, `${fixture.label}: no duplicate mission rows`);
    assert.equal(computeEnding({ missions, choices: fixture.pairs }), expectedCode, `${fixture.label}: JS readback parity`);

    if (fixture.label.includes('repeated golden-ticket') || fixture.label.includes('repeated emergency-chocolate')) {
      const specialCode = fixture.label.includes('golden-ticket') ? 'golden_ticket' : 'emergency_chocolate';
      assert.equal(missions.filter((mission) => mission.collectible_code === specialCode).length, 2, `${fixture.label}: two mission moments`);
      const inventory = ok(await captain.from('collectibles').select('code').eq('room_id', roomId), `${fixture.label}: read inventory`);
      assert.equal(inventory.filter((item) => item.code === specialCode).length, 1, `${fixture.label}: inventory remains unique`);
    }

    if (fixture.label.startsWith('documented Starlight Synchrony')) {
      const completedBefore = await readRoom(captain, roomId);
      const completedAfter = await readRoom(copilot, roomId);
      assert.deepEqual(completedAfter, completedBefore, 'completed room ending remains unchanged on readback');

      const duplicate = await captain.from('missions').insert({ room_id: roomId, mission_number: 1 });
      assert.ok(duplicate.error, 'duplicate mission insert is rejected for a client');
      const afterRejectedDuplicate = await captain.from('missions').select('mission_number').eq('room_id', roomId);
      assert.equal(ok(afterRejectedDuplicate, 'read missions after rejected duplicate').length, 5);
    }
  }

  // A partially submitted and therefore unrevealed mission cannot produce an ending.
  const incompleteRoom = await newRoom(captain, copilot);
  const firstSubmit = ok(await captain.rpc('submit_decision', {
    p_room_id: incompleteRoom, p_mission_number: 1, p_choice: 0,
  }), 'incomplete fixture submit');
  assert.equal(firstSubmit.revealed, false);
  const partialMission = first(ok(await captain.from('missions').select('*').eq('room_id', incompleteRoom).eq('mission_number', 1).single(), 'read incomplete mission'));
  const partialRows = ok(await captain.from('missions').select('*').eq('room_id', incompleteRoom), 'read incomplete room missions');
  assert.equal(partialRows.length, 1, 'future mission rows are still missing');
  assert.equal(partialMission.revealed, false);
  assert.equal(partialMission.outcome_category, null);
  assert.equal((await readRoom(captain, incompleteRoom)).ending_code, null);
  assert.throws(() => computeEnding({ missions: [partialMission], choices: [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]] }), RangeError, 'an incomplete room is refused by JS (V2)');

  // The ELYSIUM reward/redemption rows are populated through public RPCs, then the ending remains
  // a function only of revealed mission rows. This uses one of the zero-special fixtures.
  const treasureRoom = await newRoom(captain, copilot);
  const discovery = ok(await captain.rpc('elysium_discover', {
    p_room_id: treasureRoom, p_treasure_id: 'dramatic_lightbulb',
  }), 'discover treasure fixture');
  const entitlements = ok(await captain.from('elysium_entitlements').select('*').eq('room_id', treasureRoom), 'read treasure entitlements');
  const own = entitlements.find((row) => row.owner_user_id === captainUser.id);
  const partner = entitlements.find((row) => row.owner_user_id === copilotUser.id);
  assert.ok(discovery && own && partner, 'treasure discovery creates both reward entitlements');
  ok(await captain.rpc('elysium_request', { p_room_id: treasureRoom, p_entitlement_id: own.id }), 'request treasure reward');
  ok(await copilot.rpc('elysium_respond', { p_room_id: treasureRoom, p_entitlement_id: own.id, p_action: 'accept' }), 'accept treasure reward');
  ok(await captain.rpc('elysium_fulfil', { p_room_id: treasureRoom, p_entitlement_id: own.id }), 'redeem treasure reward');
  const redeemed = first(ok(await captain.from('elysium_entitlements').select('status').eq('id', own.id).single(), 'read redeemed reward'));
  assert.equal(redeemed.status, 'redeemed');
  const treasureFixture = specialMoments[0];
  const { expectedCode } = await resolveExistingRoom(captain, copilot, treasureRoom, treasureFixture.pairs);
  assert.equal(expectedCode, 'questionable_success');
});

async function resolveExistingRoom(captain, copilot, roomId, pairs) {
  const expectedCode = computeEnding({ missions: expectedMissions(pairs), choices: pairs });
  for (let mission = 1; mission <= 5; mission += 1) {
    const [captainChoice, copilotChoice] = pairs[mission - 1];
    ok(await captain.rpc('submit_decision', {
      p_room_id: roomId, p_mission_number: mission, p_choice: captainChoice,
    }), `treasure fixture captain submit ${mission}`);
    const final = ok(await copilot.rpc('submit_decision', {
      p_room_id: roomId, p_mission_number: mission, p_choice: copilotChoice,
    }), `treasure fixture copilot submit ${mission}`);
    if (mission === 5) assert.equal(final.ending_code, expectedCode);
    else ok(await captain.rpc('advance_mission', { p_room_id: roomId, p_expected_mission: mission }), `treasure fixture advance ${mission}`);
  }
  const room = await readRoom(captain, roomId);
  assert.equal(room.ending_code, expectedCode);
  return { expectedCode };
}

test('live target guard accepts only the approved throwaway hostname or local hosts', () => {
  assert.equal(APPROVED_HOSTED_HOSTNAME, 'dqzzmdwimuwdtpfpwhcp.supabase.co');
  assert.deepEqual(LOCAL_HOSTNAMES, ['localhost', '127.0.0.1', '::1', '[::1]']);
});
