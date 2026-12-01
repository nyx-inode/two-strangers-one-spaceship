import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';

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

// Hard-coded approved hosted throwaway project. Never read from env.
const APPROVED_HOSTED_URL = 'https://dqzzmdwimuwdtpfpwhcp.supabase.co';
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
// The same effective URL that is validated here is the one passed to createClient.
const targetUrl = hasCredentials && isApprovedTarget(env.SUPABASE_URL) ? env.SUPABASE_URL : undefined;
const configured = Boolean(targetUrl);

const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
};
const makeClient = () => createClient(targetUrl, env.SUPABASE_ANON_KEY, options);
const first = (data) => Array.isArray(data) ? data[0] : data;

// **Validates: Requirements 5.3, 14.2, 14.3, 14.4, 14.6**
test('Layer A keeps unrevealed decisions private and rejects client writes and third players', { skip: !configured }, async (t) => {
  const captain = makeClient();
  const copilot = makeClient();
  const outsider = makeClient();
  t.after(async () => {
    await Promise.allSettled([
      captain.auth.signOut(),
      copilot.auth.signOut(),
      outsider.auth.signOut(),
    ]);
  });

  const sessions = await Promise.all([captain, copilot, outsider].map(async (client) => {
    const { data, error } = await client.auth.signInAnonymously();
    assert.ifError(error);
    assert.ok(data.session?.user?.id);
    return data.session.user;
  }));
  const captainUser = sessions[0];

  const created = await captain.rpc('create_room');
  assert.ifError(created.error);
  const room = first(created.data);
  assert.ok(room.room_id);
  assert.match(room.invite_token, /^[0-9a-f]{32}$/);

  const joined = await copilot.rpc('join_room', { p_token: room.invite_token });
  assert.ifError(joined.error);
  assert.equal(first(joined.data).role, 'copilot');

  const outsiderRoomReads = await Promise.all([
    outsider.from('rooms').select('*').eq('id', room.room_id),
    outsider.from('players').select('*').eq('room_id', room.room_id),
    outsider.from('missions').select('*').eq('room_id', room.room_id),
    outsider.from('decisions').select('*'),
  ]);
  for (const result of outsiderRoomReads) assert.ifError(result.error);
  assert.equal(outsiderRoomReads[0].data.length, 0);
  assert.equal(outsiderRoomReads[1].data.length, 0);
  assert.equal(outsiderRoomReads[2].data.length, 0);
  assert.equal(outsiderRoomReads[3].data.length, 0);

  const missions = await captain.from('missions')
    .select('*')
    .eq('room_id', room.room_id)
    .eq('mission_number', 1)
    .single();
  assert.ifError(missions.error);
  const mission = missions.data;

  const captainSubmit = await captain.rpc('submit_decision', {
    p_room_id: room.room_id,
    p_mission_number: 1,
    p_choice: 0,
  });
  assert.ifError(captainSubmit.error);
  assert.equal(captainSubmit.data.revealed, false);

  const captainDecision = await captain.from('decisions')
    .select('*')
    .eq('mission_id', mission.id)
    .eq('user_id', captainUser.id);
  assert.ifError(captainDecision.error);
  assert.equal(captainDecision.data.length, 1);

  const filtered = await copilot.from('decisions').select('*').eq('mission_id', mission.id);
  assert.ifError(filtered.error);
  assert.equal(filtered.data.length, 0);
  const unfiltered = await copilot.from('decisions').select('*');
  assert.ifError(unfiltered.error);
  assert.equal(unfiltered.data.length, 0);

  const forbiddenMissionInsert = await captain.from('missions').insert({
    room_id: room.room_id,
    mission_number: 2,
  });
  assert.ok(forbiddenMissionInsert.error, 'direct mission INSERT must be rejected');
  const forbiddenMissionUpdate = await captain.from('missions')
    .update({ revealed: true })
    .eq('id', mission.id);
  assert.ok(forbiddenMissionUpdate.error, 'direct mission UPDATE must be rejected');
  const forbiddenDecisionInsert = await captain.from('decisions').insert({
    mission_id: mission.id,
    user_id: captainUser.id,
    choice: 1,
  });
  assert.ok(forbiddenDecisionInsert.error, 'direct decision INSERT must be rejected');
  const forbiddenDecisionUpdate = await captain.from('decisions')
    .update({ choice: 1 })
    .eq('mission_id', mission.id)
    .eq('user_id', captainUser.id);
  assert.ok(forbiddenDecisionUpdate.error, 'direct decision UPDATE must be rejected');

  const thirdJoin = await outsider.rpc('join_room', { p_token: room.invite_token });
  assert.ok(thirdJoin.error, 'a third player must be rejected');
  assert.match(thirdJoin.error.message, /room_full|room_not_waiting/);
});

test('target guard accepts only local hosts and the approved hosted project', () => {
  const accepted = [
    APPROVED_HOSTED_URL,
    APPROVED_HOSTED_URL + '/',
    'http://localhost:54321',
    'http://127.0.0.1:54321',
    'http://[::1]:54321',
  ];
  const rejected = [
    'https://fictitious-example-project.supabase.co',
    'https://other-project.supabase.co',
    'https://supabase.co',
    'http://dqzzmdwimuwdtpfpwhcp.supabase.co',
    'https://dqzzmdwimuwdtpfpwhcp.supabase.co.evil.com',
    'https://evil.com/dqzzmdwimuwdtpfpwhcp.supabase.co',
    'https://evil.com?dqzzmdwimuwdtpfpwhcp.supabase.co',
    'https://dqzzmdwimuwdtpfpwhcp.supabase.co@evil.com',
    'https://@dqzzmdwimuwdtpfpwhcp.supabase.co',
    'https://dqzzmdwimuwdtpfpwhcp.supabase.co.',
    'https://user@dqzzmdwimuwdtpfpwhcp.supabase.co',
    'https://user:pass@dqzzmdwimuwdtpfpwhcp.supabase.co',
    'https://dqzzmdwimuwdtpfpwhcp.supabase.co:8443',
    'https://dqzzmdwimuwdtpfpwhcp.supabase.co/rest/v1',
    'https://dqzzmdwimuwdtpfpwhcp.supabase.co/?x=1',
    'https://dqzzmdwimuwdtpfpwhcp.supabase.co/#x',
    'https://localhost:54321',
    'http://evil.com',
    'not a url',
    '',
    undefined,
  ];
  accepted.forEach((url, i) => assert.equal(isApprovedTarget(url), true, `accepted case ${i}`));
  rejected.forEach((url, i) => assert.equal(isApprovedTarget(url), false, `rejected case ${i}`));
});

test('Layer A does not run mutating checks without an approved target and credentials', { skip: configured }, () => {
  assert.ok(true, hasCredentials
    ? 'Configured target is not approved; live validation is skipped.'
    : 'Create .env.test from .env.test.example with an approved target.');
});
