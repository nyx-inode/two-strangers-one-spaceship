import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { probePrerequisites } from './airlock_live_prereq.js';

// Layer A for After Hours (sql/05_after_hours.sql). The target guard below is a verbatim copy of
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
// Acceptance mode. With AIRLOCK_LIVE_ACCEPTANCE=1 a missing target or prerequisite fails the run (NOT RUN). Without it, the
// same condition is reported as a skip whose name starts with NOT RUN. A skip is never an acceptance pass.
const REQUIRED = process.env.AIRLOCK_LIVE_ACCEPTANCE === '1';
const notRun = (t, reason) => {
  console.log(`AIRLOCK LAYER A: NOT RUN. ${reason}`);
  if (REQUIRED) assert.fail(`NOT RUN (required): ${reason}`);
  t.skip(`NOT RUN: ${reason}`);
};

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

// **Validates: Requirements 14.2, 14.3, 14.4 (SD-12 privacy model)**
test('Layer A After Hours (category agreement needs sql/08): privacy, consent, reveal, black box, skip and end', { skip: configured || REQUIRED ? false : 'NOT RUN: no approved live target' }, async (t) => {
  if (!configured) assert.fail('NOT RUN (required): no approved live target is configured');
  // Prerequisites first. An anonymous probe with no sign-in and no writes decides whether any fixture may exist.
  const prereq = await probePrerequisites(makeClient());
  if (!prereq.ok) {
    notRun(t, prereq.reason);
    return;
  }
  // Prerequisites are present. Anonymous users and rooms are created only in acceptance mode.
  if (!REQUIRED) {
    notRun(t, 'prerequisites are present; fixtures are created only when AIRLOCK_LIVE_ACCEPTANCE=1');
    return;
  }
  const captain = makeClient();
  const copilot = makeClient();
  const outsider = makeClient();
  t.after(async () => {
    await Promise.allSettled([captain.auth.signOut(), copilot.auth.signOut(), outsider.auth.signOut()]);
  });
  const users = await Promise.all([captain, copilot, outsider].map(async (client) => {
    const { data, error } = await client.auth.signInAnonymously();
    assert.ifError(error);
    return data.session.user;
  }));
  const [captainUser] = users;

  const room = first(ok(await captain.rpc('create_room'), 'create_room'));
  ok(await copilot.rpc('join_room', { p_token: room.invite_token }), 'join_room');
  fails(await captain.rpc('start_after_hours', { p_room_id: room.room_id }), /room_not_completed/, 'start before Mission 5');

  for (let m = 1; m <= 5; m += 1) {
    for (const client of [captain, copilot]) {
      ok(await client.rpc('submit_decision', { p_room_id: room.room_id, p_mission_number: m, p_choice: 0 }), 'submit_decision');
    }
    if (m < 5) ok(await captain.rpc('advance_mission', { p_room_id: room.room_id, p_expected_mission: m }), 'advance_mission');
  }

  fails(await outsider.rpc('start_after_hours', { p_room_id: room.room_id }), /not_member/, 'outsider start');
  const session = ok(await captain.rpc('start_after_hours', { p_room_id: room.room_id }), 'start_after_hours');
  assert.equal(session.status, 'consent');
  const again = ok(await copilot.rpc('start_after_hours', { p_room_id: room.room_id }), 'start (copilot)');
  assert.equal(again.id, session.id, 'one open session per room');
  const sid = session.id;

  // Consent and levels
  fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: 'fp:standard-one', p_kind: 'standard' }), /no_consent/, 'open before consent');
  fails(await captain.rpc('set_after_hours_consent', { p_session: sid, p_confirm_adult: false, p_level: 2 }), /no_consent/, 'no adult confirm');
  fails(await captain.rpc('set_after_hours_consent', { p_session: sid, p_confirm_adult: true, p_level: 5 }), /bad_level/, 'level 5');
  fails(await outsider.rpc('set_after_hours_consent', { p_session: sid, p_confirm_adult: true, p_level: 2 }), /not_member/, 'outsider consent');
  let s = ok(await captain.rpc('set_after_hours_consent', { p_session: sid, p_confirm_adult: true, p_level: 4, p_confirm_spicy: true }), 'captain consent');
  assert.equal(s.status, 'consent');
  assert.equal(s.captain_spicy_consent, true, 'the captain confirmed Spicy 18+');
  // Strict category agreement (sql/08): a mismatched consent is stored, not rejected. Both general consents stand.
  s = ok(await copilot.rpc('set_after_hours_consent', { p_session: sid, p_confirm_adult: true, p_level: 2 }), 'copilot consent at another level');
  assert.equal(s.status, 'consent', 'a mismatch does not activate the session');
  assert.equal(s.captain_level, 4, 'the captain keeps their own pick');
  assert.equal(s.copilot_level, 2, 'the copilot keeps their own pick');
  assert.equal(s.copilot_consent, true, 'general consent is kept');
  assert.equal(s.copilot_spicy_consent, false);
  fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: 'fp:standard-one', p_kind: 'standard' }), /no_consent/, 'no round before the session is active');
  // A pick change never goes through a second consent call (bad_input). Level 4 needs an explicit confirmation.
  fails(await copilot.rpc('set_after_hours_consent', { p_session: sid, p_confirm_adult: true, p_level: 4, p_confirm_spicy: true }), /bad_input/, 'consent cannot change a standing pick');
  fails(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 4 }), /no_consent/, 'Spicy without the confirmation');
  fails(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 4, p_confirm_spicy: false }), /no_consent/, 'Spicy with a false Spicy confirmation');
  // General adult confirmation alone never grants Spicy (separate p_confirm_spicy), through either RPC.
  fails(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 4, p_confirm_adult: true }), /no_consent/, 'general confirmation does not grant Spicy (level change)');
  s = ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 4, p_confirm_spicy: true }), 'copilot Spicy with confirmation');
  assert.equal(s.status, 'active', 'both picks are 4 and both confirmed Spicy');
  assert.equal(s.copilot_spicy_consent, true);
  // Leaving Spicy keeps general consent and the status. An ordinary mismatch does not change the status.
  s = ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 3 }), 'copilot leaves Spicy');
  assert.equal(s.status, 'active', 'an ordinary mismatch keeps the session active');
  assert.equal(s.copilot_consent, true, 'leaving Spicy keeps general consent');
  assert.equal(s.copilot_spicy_consent, false, 'the own Spicy confirmation is cleared');
  assert.equal(s.captain_spicy_consent, false, 'a withdrawal clears the partner confirmation too (fresh mutual reconfirmation)');
  fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: 'fp:standard-one', p_kind: 'standard' }), /category_mismatch/, 'no round while the picks differ');
  // Either player resolves the mismatch. The captain steps down to 3 as well. No re-consent is needed.
  s = ok(await captain.rpc('set_after_hours_level', { p_session: sid, p_level: 3 }), 'captain matches the copilot');
  assert.equal(s.status, 'active');
  assert.equal(s.captain_level, 3);
  assert.equal(s.copilot_level, 3);
  assert.equal(s.captain_spicy_consent, false, 'still cleared: neither player has reconfirmed');

  // Round 1 (standard): privacy before reveal
  const r1 = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: 'fp:standard-one', p_kind: 'standard' }), 'open_round 1').round;
  assert.equal(r1.round_number, 1);
  const r1again = ok(await copilot.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: 'fp:other-print', p_kind: 'standard' }), 'open_round idempotent');
  assert.equal(r1again.round.id, r1.id);
  assert.equal(r1again.already_open, true);
  fails(await outsider.rpc('seal_answer', { p_round: r1.id, p_answer_choice: 0 }), /not_member/, 'outsider seal');
  fails(await captain.rpc('seal_answer', { p_round: r1.id }), /bad_input/, 'empty seal');
  fails(await captain.rpc('seal_answer', { p_round: r1.id, p_answer_choice: 9 }), /bad_input/, 'bad choice');
  fails(await captain.rpc('seal_answer', { p_round: r1.id, p_answer_text: 'x'.repeat(501) }), /bad_input/, 'long text');

  const sealed = ok(await captain.rpc('seal_answer', {
    p_round: r1.id, p_answer_choice: 1, p_answer_text: 'captain secret',
    // Legacy prediction inputs are accepted for deployed AIRLOCK 1.x clients, but ignored in 2.0.
    p_prediction_choice: 2,
  }), 'captain seal');
  assert.equal(sealed.already_locked, false);
  assert.equal(sealed.revealed, false);
  assert.equal(sealed.partner_answer, null);
  const repeat = ok(await captain.rpc('seal_answer', { p_round: r1.id, p_answer_choice: 3 }), 'captain repeat');
  assert.equal(repeat.already_locked, true);
  assert.equal(repeat.my_answer.answer_choice, 1, 'first seal wins');

  const own = ok(await captain.from('after_hours_answers').select('*').eq('round_id', r1.id), 'captain own read');
  assert.equal(own.length, 1);
  assert.equal(own[0].user_id, captainUser.id);
  assert.equal(ok(await copilot.from('after_hours_answers').select('*').eq('round_id', r1.id), 'filtered').length, 0);
  assert.equal(ok(await copilot.from('after_hours_answers').select('*'), 'unfiltered').length, 0);
  for (const table of ['after_hours_sessions', 'after_hours_rounds', 'after_hours_answers', 'after_hours_fingerprints']) {
    assert.equal(ok(await outsider.from(table).select('*'), `outsider ${table}`).length, 0, `outsider reads nothing from ${table}`);
  }

  // Direct writes are rejected on every new table
  const directWrites = [
    ['after_hours_sessions', 'id', { room_id: room.room_id, seed: 1 }, { pressure: 9 }],
    ['after_hours_rounds', 'id', { session_id: sid, room_id: room.room_id, round_number: 99, fingerprint: 'fp:direct-write', kind: 'standard' }, { revealed: true }],
    ['after_hours_answers', 'round_id', { round_id: r1.id, user_id: captainUser.id, answer_choice: 0 }, { answer_choice: 0 }],
    ['after_hours_fingerprints', 'room_id', { room_id: room.room_id, fingerprint: 'fp:direct-write' }, { fingerprint: 'fp:changed-it' }],
  ];
  for (const [table, column, row, patch] of directWrites) {
    const target = { id: sid, round_id: r1.id, room_id: room.room_id }[column];
    assert.ok((await captain.from(table).insert(row)).error, `${table} INSERT rejected`);
    assert.ok((await captain.from(table).update(patch).eq(column, target)).error, `${table} UPDATE rejected`);
    assert.ok((await captain.from(table).delete().eq(column, target)).error, `${table} DELETE rejected`);
  }
  assert.equal(ok(await captain.from('after_hours_answers').select('*').eq('round_id', r1.id), 'still there').length, 1);

  // Reveal (standard): legacy prediction inputs are accepted but do not affect AIRLOCK 2.0 pressure.
  const copilotSeal = ok(await copilot.rpc('seal_answer', {
    p_round: r1.id, p_answer_choice: 2, p_answer_text: 'copilot secret', p_prediction_choice: 1,
  }), 'copilot seal');
  assert.equal(copilotSeal.revealed, true);
  assert.equal(copilotSeal.partner_answer.answer_text, 'captain secret');
  const persisted = ok(await captain.from('after_hours_answers').select('*').eq('round_id', r1.id), 'persisted answers');
  // Hard assertions, no skip: a regression that stores predictions or moves pressure must fail this run.
  assert.equal(copilotSeal.pressure, 0, 'AIRLOCK 2.0 does not derive pressure from predictions');
  const storedPressure = ok(await captain.from('after_hours_sessions').select('pressure').eq('id', sid).single(), 'stored pressure');
  assert.equal(storedPressure.pressure, 0, 'stored pressure stays zero');
  assert.equal(persisted.length, 2);
  assert.ok(persisted.every((row) => row.prediction_choice === null && row.prediction_text === null),
    'new seals leave legacy prediction columns empty');
  assert.equal(ok(await outsider.from('after_hours_answers').select('*').eq('round_id', r1.id), 'outsider after reveal').length, 0);

  // Duplicate fingerprint and numbering
  fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 2, p_fingerprint: 'fp:standard-one', p_kind: 'standard' }), /duplicate_prompt/, 'duplicate fingerprint');
  fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 3, p_fingerprint: 'fp:skip-ahead', p_kind: 'standard' }), /wrong_round/, 'skip a number');
  fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 2, p_fingerprint: 'BAD', p_kind: 'standard' }), /bad_input/, 'bad fingerprint');
  assert.ok(ok(await copilot.from('after_hours_fingerprints').select('*').eq('room_id', room.room_id), 'fingerprints').some((f) => f.fingerprint === 'fp:standard-one'));

  // Round 2: black box hides authorship
  const r2 = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 2, p_fingerprint: 'fp:black-box-two', p_kind: 'black_box' }), 'open_round 2').round;
  fails(await captain.rpc('seal_answer', { p_round: r2.id, p_answer_choice: 1 }), /bad_input/, 'black box needs text');
  ok(await captain.rpc('seal_answer', { p_round: r2.id, p_answer_text: 'captain confession' }), 'captain confesses');
  fails(await captain.rpc('after_hours_reveal', { p_round: r2.id }), /wrong_round/, 'reveal before both sealed');
  const bb = ok(await copilot.rpc('seal_answer', { p_round: r2.id, p_answer_text: 'copilot confession' }), 'copilot confesses');
  assert.equal(bb.revealed, true);
  assert.equal(bb.partner_answer, null);
  assert.deepEqual([...bb.texts].sort(), ['captain confession', 'copilot confession']);
  const revealed = ok(await captain.rpc('after_hours_reveal', { p_round: r2.id }), 'after_hours_reveal');
  assert.deepEqual([...revealed.texts].sort(), ['captain confession', 'copilot confession']);
  const flat = JSON.stringify(revealed);
  assert.ok(!flat.includes(captainUser.id) && !flat.includes('user_id') && !flat.includes('role'), 'no authorship in reveal');
  fails(await outsider.rpc('after_hours_reveal', { p_round: r2.id }), /not_member/, 'outsider reveal');
  const bbRows = ok(await copilot.from('after_hours_answers').select('*').eq('round_id', r2.id), 'copilot black box rows');
  assert.equal(bbRows.length, 1, 'partner black box row is not selectable');
  assert.equal(bbRows[0].answer_text, 'copilot confession');

  // Round 3: Manual Override then skip
  fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 3, p_fingerprint: 'fp:override-three', p_kind: 'override' }), /bad_input/, 'override needs text');
  const r3 = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 3, p_fingerprint: 'fp:override-three', p_kind: 'override', p_override_text: '  Your question here?  ' }), 'open override').round;
  assert.equal(r3.override_text, 'Your question here?');
  assert.equal(r3.override_author_role, 'captain');
  ok(await captain.rpc('seal_answer', { p_round: r3.id, p_answer_text: 'will be deleted' }), 'seal before skip');
  ok(await copilot.rpc('skip_round', { p_round: r3.id }), 'skip_round');
  ok(await copilot.rpc('skip_round', { p_round: r3.id }), 'skip_round again');
  assert.equal(ok(await captain.from('after_hours_answers').select('*').eq('round_id', r3.id), 'after skip').length, 0);
  const skipped = ok(await captain.from('after_hours_rounds').select('*').eq('id', r3.id).single(), 'skipped round');
  assert.equal(skipped.skipped, true);
  assert.equal(skipped.revealed, true);

  // The private void helper is not callable by a member or by an anonymous client (no client grant).
  const anon = makeClient();
  const helperDenied = /permission denied|could not find|does not exist|PGRST202/i;
  fails(await captain.rpc('airlock_void_interrupted_spicy', { p_session: sid }), helperDenied, 'member calls the private helper');
  fails(await anon.rpc('airlock_void_interrupted_spicy', { p_session: sid }), helperDenied, 'anonymous client calls the private helper');
  await anon.auth.signOut();

  // End: all answers and rounds go, fingerprints stay
  fails(await outsider.rpc('end_after_hours', { p_session: sid }), /not_member/, 'outsider end');
  const ended = ok(await copilot.rpc('end_after_hours', { p_session: sid }), 'end_after_hours');
  assert.equal(ended.status, 'ended');
  ok(await captain.rpc('end_after_hours', { p_session: sid }), 'end again');
  assert.equal(ok(await captain.from('after_hours_answers').select('*'), 'answers after end').length, 0);
  assert.equal(ok(await captain.from('after_hours_rounds').select('*').eq('session_id', sid), 'rounds after end').length, 0);
  const prints = ok(await captain.from('after_hours_fingerprints').select('*').eq('room_id', room.room_id), 'fingerprints after end');
  assert.ok(['fp:standard-one', 'fp:black-box-two', 'fp:override-three'].every((p) => prints.some((f) => f.fingerprint === p)));
  fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 4, p_fingerprint: 'fp:after-end-four', p_kind: 'standard' }), /session_ended/, 'open after end');

  const next = ok(await captain.rpc('start_after_hours', { p_room_id: room.room_id }), 'start a new session');
  assert.notEqual(next.id, sid);
  assert.equal(next.status, 'consent');
  ok(await captain.rpc('end_after_hours', { p_session: next.id }), 'cleanup');
});

test('After Hours Layer A does not run mutating checks without an approved target', { skip: configured }, () => {
  assert.ok(true);
});
