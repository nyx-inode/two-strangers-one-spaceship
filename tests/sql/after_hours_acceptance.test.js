import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { probePrerequisites } from './airlock_live_prereq.js';

// LIVE (task 12.5, part 1): database-level AIRLOCK acceptance checks against the approved throwaway project only.
// Every check uses real anonymous sessions (captain, copilot, outsider) and an anon client with no session.
// The target guard below is a verbatim copy of tests/sql/after_hours.test.js, which itself copies basic.test.js.
// It is not loosened. Each run creates one disposable room and tags its fingerprints with a random run id.
// Results are printed as a matrix. A check that fails is reported as Fail and the test fails.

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
// Acceptance mode. With AIRLOCK_LIVE_ACCEPTANCE=1 a missing target or prerequisite FAILS the run (NOT RUN). Without it the
// same condition is a skip named NOT RUN. Neither is ever reported as an acceptance pass; see the final assertion.
const REQUIRED = process.env.AIRLOCK_LIVE_ACCEPTANCE === '1';
const notRun = (t, reason) => {
  console.log(`AIRLOCK LIVE ACCEPTANCE: NOT RUN. ${reason}`);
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
const readsNothing = (result) => Boolean(result.error) || (result.data ?? []).length === 0;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const blocked = (message) => Object.assign(new Error(message), { blocked: true });
const withTimeout = (promise, ms, label) => Promise.race([
  promise,
  new Promise((_, reject) => setTimeout(() => reject(blocked(`${label} timed out`)), ms)),
]);

const RUN = Math.random().toString(36).slice(2, 8);
const fp = (name) => `fp:acc-${RUN}-${name}`;
// Volatile heartbeat column is excluded from the before/after comparison (touch_presence only writes last_seen).
const normalise = (rows) => (rows || []).map((row) => {
  const { last_seen: _ignored, ...stable } = row;
  return JSON.stringify(stable, Object.keys(stable).sort());
}).sort();

// **Validates: Requirements 14.2, 14.3, 14.4 (SD-12 privacy model), task 12.5 acceptance**
test('LIVE AIRLOCK 12.5 part 1: database-level acceptance on the approved throwaway project', { skip: configured || REQUIRED ? false : 'NOT RUN: no approved live target' }, async (t) => {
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
  const anon = makeClient();
  t.after(async () => {
    await Promise.allSettled([captain, copilot, outsider, anon].map((client) => client.auth.signOut()));
  });
  const [captainUser, copilotUser] = await Promise.all([captain, copilot, outsider].map(async (client) => {
    const { data, error } = await client.auth.signInAnonymously();
    assert.ifError(error);
    return data.session.user;
  }));

  const room = first(ok(await captain.rpc('create_room'), 'create_room'));
  const roomId = room.room_id;
  ok(await copilot.rpc('join_room', { p_token: room.invite_token }), 'join_room');
  fails(await captain.rpc('start_after_hours', { p_room_id: roomId }), /room_not_completed/, 'start before Mission 5');
  for (let m = 1; m <= 5; m += 1) {
    for (const client of [captain, copilot]) {
      ok(await client.rpc('submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 0 }), 'submit_decision');
    }
    if (m < 5) ok(await captain.rpc('advance_mission', { p_room_id: roomId, p_expected_mission: m }), 'advance_mission');
  }

  const readState = async (client) => {
    const reads = {
      rooms: client.from('rooms').select('*').eq('id', roomId),
      players: client.from('players').select('*').eq('room_id', roomId),
      missions: client.from('missions').select('*').eq('room_id', roomId),
      collectibles: client.from('collectibles').select('*').eq('room_id', roomId),
      ships_log_entries: client.from('ships_log_entries').select('*').eq('room_id', roomId),
      elysium_reward_assignments: client.from('elysium_reward_assignments').select('*').eq('room_id', roomId),
      elysium_discoveries: client.from('elysium_discoveries').select('*').eq('room_id', roomId),
      elysium_entitlements: client.from('elysium_entitlements').select('*').eq('room_id', roomId),
    };
    const out = {};
    for (const [name, query] of Object.entries(reads)) {
      const result = await query;
      if (result.error) throw new Error(`snapshot ${name}: ${result.error.message}`);
      out[name] = normalise(result.data);
    }
    return out;
  };
  const before = await readState(captain);
  assert.deepEqual(await readState(copilot), before, 'both players see the same snapshot before AIRLOCK');

  const matrix = [];
  const check = async (id, label, fn) => {
    try {
      const evidence = await fn();
      matrix.push({ id, label, status: 'Pass', evidence: evidence || '' });
    } catch (error) {
      matrix.push({
        id,
        label,
        status: error?.blocked ? 'Blocked' : 'Fail',
        evidence: String(error?.message || error).slice(0, 400),
      });
    }
  };

  const freshSession = async () => {
    const existing = ok(await captain.rpc('start_after_hours', { p_room_id: roomId }), 'start (reset)');
    ok(await captain.rpc('end_after_hours', { p_session: existing.id }), 'end (reset)');
    return ok(await captain.rpc('start_after_hours', { p_room_id: roomId }), 'start');
  };
  const matchedSession = async (level) => {
    const session = await freshSession();
    ok(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: level, p_confirm_spicy: level === 4 ? true : null }), 'captain consent');
    const active = ok(await copilot.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: level, p_confirm_spicy: level === 4 ? true : null }), 'copilot consent');
    assert.equal(active.status, 'active');
    activeSid = session.id;
    return active;
  };
  // A matched, active session at one category. Returns its id and leaves activeSid and spicySid alone.
  const matchedActive = async (level) => {
    const session = await freshSession();
    ok(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: level, p_confirm_spicy: level === 4 ? true : null }), 'captain consent');
    const active = ok(await copilot.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: level, p_confirm_spicy: level === 4 ? true : null }), 'copilot consent');
    assert.equal(active.status, 'active');
    return session.id;
  };
  let activeSid = null;
  let spicySid = null;
  let round1 = null;
  let round2 = null;
  let round5 = null;

  // B1: category agreement (sql/08). A mismatch is stored, never rejected. It blocks only new rounds.
  await check('B1a', 'Mismatched consent is stored, not rejected: the session stays in consent and both picks are kept', async () => {
    const session = await freshSession();
    ok(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 4, p_confirm_spicy: true }), 'captain consent 4');
    const stored = ok(await copilot.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 2 }), 'copilot consent 2');
    assert.equal(stored.status, 'consent', 'a mismatch must not activate the session');
    assert.equal(stored.captain_level, 4, 'captain pick kept');
    assert.equal(stored.copilot_level, 2, 'copilot pick kept');
    return 'copilot L2 accepted: status=consent, captain_level=4, copilot_level=2';
  });

  await check('B1b', 'open_round under a mismatch: no_consent while in consent, category_mismatch once active', async () => {
    const session = await freshSession();
    ok(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 3 }), 'captain consent 3');
    ok(await copilot.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 2 }), 'copilot consent 2');
    fails(await captain.rpc('open_round', { p_session: session.id, p_expected_round: 1, p_fingerprint: fp('b1b-consent'), p_kind: 'standard' }), /no_consent/, 'open_round while in consent');
    ok(await captain.rpc('set_after_hours_level', { p_session: session.id, p_level: 2, p_confirm_adult: null }), 'captain matches (activates)');
    ok(await copilot.rpc('set_after_hours_level', { p_session: session.id, p_level: 1, p_confirm_adult: null }), 'copilot moves away');
    const result = await captain.rpc('open_round', { p_session: session.id, p_expected_round: 1, p_fingerprint: fp('b1b-mismatch'), p_kind: 'standard' });
    fails(result, /category_mismatch/, 'open_round under an active mismatch');
    return 'consent state: no_consent; active mismatch (captain 2, copilot 1): category_mismatch';
  });

  // B2: Spicy (level 4) needs explicit agreement from both
  await check('B2a', 'One-sided Spicy agreement does not start the session at Spicy', async () => {
    const session = await freshSession();
    const solo = ok(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 4, p_confirm_spicy: true }), 'captain Spicy');
    assert.equal(solo.status, 'consent');
    fails(await captain.rpc('open_round', { p_session: session.id, p_expected_round: 1, p_fingerprint: fp('b2a-one-side'), p_kind: 'standard' }), /no_consent/, 'open_round one-sided');
    const partner = ok(await copilot.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 1 }), 'copilot L1 consent');
    assert.equal(partner.status, 'consent', 'the mismatch keeps the session in consent');
    assert.equal(partner.captain_level, 4, 'captain Spicy pick kept');
    assert.equal(partner.captain_spicy_consent, true);
    fails(await copilot.rpc('open_round', { p_session: session.id, p_expected_round: 1, p_fingerprint: fp('b2a-mismatch'), p_kind: 'standard' }), /no_consent/, 'open_round in consent with a mismatch');
    return 'captain alone: status=consent, open_round -> no_consent; copilot L1: status=consent, captain_level=4 kept, open_round -> no_consent';
  });

  await check('B2b', 'Spicy starts only when both players choose it', async () => {
    const session = await freshSession();
    ok(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 4, p_confirm_spicy: true }), 'captain Spicy');
    const active = ok(await copilot.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 4, p_confirm_spicy: true }), 'copilot Spicy');
    assert.equal(active.status, 'active');
    assert.equal(active.effective_level, 4);
    const round = ok(await captain.rpc('open_round', { p_session: session.id, p_expected_round: 1, p_fingerprint: fp('b2b-spicy-both'), p_kind: 'standard' }), 'open Spicy round').round;
    assert.equal(round.level, 4);
    spicySid = session.id;
    return 'both L4: status=active, effective=4, round level=4';
  });

  await check('B2c', 'One player leaving Spicy keeps the partner pick, general consent and the active status; the open Spicy round is voided', async () => {
    assert.ok(spicySid, 'B2b did not establish a Spicy session');
    const lowered = ok(await copilot.rpc('set_after_hours_level', { p_session: spicySid, p_level: 1 }), 'copilot leaves Spicy');
    assert.equal(lowered.status, 'active', 'an ordinary mismatch keeps the session active');
    assert.equal(lowered.captain_level, 4, 'partner pick untouched');
    assert.equal(lowered.copilot_level, 1);
    assert.equal(lowered.copilot_consent, true, 'general consent kept');
    assert.equal(lowered.copilot_spicy_consent, false);
    assert.equal(lowered.captain_spicy_consent, false, 'a withdrawal clears the partner confirmation too');
    const seen = ok(await captain.from('after_hours_sessions').select('*').eq('id', spicySid).single(), 'captain session read');
    assert.equal(seen.captain_level, 4, 'captain pick must stay 4');
    assert.equal(seen.copilot_level, 1);
    assert.equal(seen.status, 'active');
    const rounds = ok(await captain.from('after_hours_rounds').select('skipped, revealed').eq('session_id', spicySid), 'rounds after withdrawal');
    assert.ok(rounds.length > 0 && rounds.every((r) => r.skipped && r.revealed), 'the open Spicy round from B2b was voided');
    return 'copilot L1: status=active, captain_level=4 kept, copilot Spicy flag cleared, general consent kept, open Spicy round voided';
  });

  // B12: legacy numeric level contract
  await check('B12', 'Numeric level contract: integers 1..4 accepted, 0 and 5 rejected', async () => {
    const session = await freshSession();
    fails(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 0 }), /bad_level/, 'level 0');
    fails(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 5 }), /bad_level/, 'level 5');
    const ok2 = ok(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 2 }), 'level 2');
    assert.equal(ok2.captain_level, 2);
    return 'level 0 and 5 -> bad_level; level 2 stored as captain_level=2';
  });

  // B3: each player submits only their own answer
  await check('B3', 'Each player seals only their own answer; the partner row is not written', async () => {
    const session = await matchedSession(2);
    round1 = ok(await captain.rpc('open_round', { p_session: session.id, p_expected_round: 1, p_fingerprint: fp('r1-own'), p_kind: 'standard' }), 'open round 1').round.id;
    const sealed = ok(await captain.rpc('seal_answer', { p_round: round1, p_answer_choice: 1, p_answer_text: 'captain private note' }), 'captain seal');
    assert.equal(sealed.revealed, false);
    const mine = ok(await captain.from('after_hours_answers').select('*').eq('round_id', round1), 'captain own rows');
    assert.equal(mine.length, 1);
    assert.equal(mine[0].user_id, captainUser.id);
    return 'captain seal: one row with captain user_id; revealed=false; seal RPC has no user argument (server uses auth.uid())';
  });

  // B4: both see the same current question and state
  await check('B4', 'Both players read the same current round and session state', async () => {
    const [capRounds, copRounds] = await Promise.all([
      captain.from('after_hours_rounds').select('*').eq('session_id', activeSid).order('round_number'),
      copilot.from('after_hours_rounds').select('*').eq('session_id', activeSid).order('round_number'),
    ]);
    ok(capRounds, 'captain rounds');
    ok(copRounds, 'copilot rounds');
    assert.deepEqual(copRounds.data, capRounds.data);
    const [capSession, copSession] = await Promise.all([
      captain.from('after_hours_sessions').select('*').eq('id', activeSid).single(),
      copilot.from('after_hours_sessions').select('*').eq('id', activeSid).single(),
    ]);
    assert.deepEqual(copSession.data, capSession.data);
    return `rounds=${capRounds.data.length}, fingerprint=${capRounds.data[0].fingerprint}; session rows identical`;
  });

  // B5: partner sealed answer unreadable before reveal
  await check('B5', 'Partner sealed answer is unreadable before reveal (table, filter, RPC, anon); own answer readable', async () => {
    const copilotRead = ok(await copilot.from('after_hours_answers').select('*').eq('round_id', round1), 'copilot round read');
    assert.equal(copilotRead.length, 0, 'copilot sees the captain row before reveal');
    const copilotAll = ok(await copilot.from('after_hours_answers').select('*'), 'copilot unfiltered');
    assert.equal(copilotAll.length, 0);
    const copilotByUser = ok(await copilot.from('after_hours_answers').select('*').eq('user_id', captainUser.id), 'copilot by user');
    assert.equal(copilotByUser.length, 0);
    fails(await copilot.rpc('after_hours_reveal', { p_round: round1 }), /wrong_round/, 'reveal before both sealed');
    assert.ok(readsNothing(await anon.from('after_hours_answers').select('*')), 'anon read returned rows');
    const captainRepeat = ok(await captain.rpc('seal_answer', { p_round: round1, p_answer_choice: 1, p_answer_text: 'captain private note' }), 'captain repeat');
    assert.equal(captainRepeat.partner_answer, null);
    assert.equal(captainRepeat.revealed, false);
    const own = ok(await captain.from('after_hours_answers').select('*').eq('round_id', round1), 'captain own');
    assert.equal(own.length, 1);
    return 'copilot: table, filter and unfiltered 0 rows; reveal -> wrong_round; anon: none; captain repeat partner_answer=null; captain own row=1';
  });

  // B6: reveal only after both sealed; both answers correct after
  await check('B6', 'Reveal happens only after both have sealed; both answers then read correctly', async () => {
    const sealed = ok(await copilot.rpc('seal_answer', { p_round: round1, p_answer_choice: 2, p_answer_text: 'copilot private note' }), 'copilot seal');
    assert.equal(sealed.revealed, true);
    assert.equal(sealed.partner_answer.answer_text, 'captain private note');
    assert.equal(sealed.partner_answer.answer_choice, 1);
    const rows = ok(await captain.from('after_hours_answers').select('*').eq('round_id', round1), 'captain after reveal');
    assert.equal(rows.length, 2);
    const byUser = Object.fromEntries(rows.map((row) => [row.user_id, row]));
    assert.equal(byUser[captainUser.id].answer_choice, 1);
    assert.equal(byUser[copilotUser.id].answer_choice, 2);
    assert.equal(byUser[copilotUser.id].answer_text, 'copilot private note');
    const reveal = ok(await captain.rpc('after_hours_reveal', { p_round: round1 }), 'after_hours_reveal');
    assert.deepEqual(reveal.answers.map((a) => a.role).sort(), ['captain', 'copilot']);
    return 'copilot seal -> revealed=true, partner_answer matches; both rows readable; reveal RPC returns both roles';
  });

  // B7: rapid and simultaneous submissions
  await check('B7', 'Rapid and simultaneous submissions do not corrupt round state (10 concurrent opens, 10 concurrent seals)', async () => {
    const openers = [
      ...Array.from({ length: 5 }, (_, i) => captain.rpc('open_round', { p_session: activeSid, p_expected_round: 2, p_fingerprint: fp(`b7a-c${i}`), p_kind: 'standard' })),
      ...Array.from({ length: 5 }, (_, i) => copilot.rpc('open_round', { p_session: activeSid, p_expected_round: 2, p_fingerprint: fp(`b7a-p${i}`), p_kind: 'standard' })),
    ];
    const opened = (await Promise.allSettled(openers)).map((o) => (o.status === 'fulfilled' ? o.value : { error: { message: String(o.reason) } }));
    const openErrors = opened.filter((r) => r.error).map((r) => r.error.message);
    assert.deepEqual(openErrors, [], `open_round errors: ${openErrors.join('; ')}`);
    assert.equal(new Set(opened.map((r) => r.data.round.id)).size, 1, 'concurrent opens resolved to different rounds');
    const rounds2 = ok(await captain.from('after_hours_rounds').select('*').eq('session_id', activeSid).eq('round_number', 2), 'round 2 rows');
    assert.equal(rounds2.length, 1, 'exactly one round row for round 2');
    const prints = ok(await captain.from('after_hours_fingerprints').select('fingerprint').like('fingerprint', `fp:acc-${RUN}-b7a%`), 'fingerprints');
    assert.equal(prints.length, 1, 'exactly one fingerprint recorded for the winning open');
    round2 = rounds2[0].id;

    const sealers = [
      ...Array.from({ length: 5 }, () => captain.rpc('seal_answer', { p_round: round2, p_answer_choice: 1, p_answer_text: 'rapid captain' })),
      ...Array.from({ length: 5 }, () => copilot.rpc('seal_answer', { p_round: round2, p_answer_choice: 2, p_answer_text: 'rapid copilot' })),
    ];
    const sealed = (await Promise.allSettled(sealers)).map((o) => (o.status === 'fulfilled' ? o.value : { error: { message: String(o.reason) } }));
    const sealErrors = sealed.filter((r) => r.error).map((r) => r.error.message);
    assert.deepEqual(sealErrors, [], `seal_answer errors: ${sealErrors.join('; ')}`);
    const rows = ok(await captain.from('after_hours_answers').select('*').eq('round_id', round2), 'round 2 answers');
    assert.equal(rows.length, 2, 'exactly one answer row per player');
    const row = Object.fromEntries(rows.map((r) => [r.user_id, r.answer_choice]));
    assert.equal(row[captainUser.id], 1);
    assert.equal(row[copilotUser.id], 2);
    const state = ok(await captain.from('after_hours_rounds').select('*').eq('id', round2).single(), 'round 2 state');
    assert.equal(state.revealed, true);
    assert.equal(state.skipped, false);
    return `10 opens -> 1 round row, 1 fingerprint; 10 seals -> 2 answer rows (captain 1, copilot 2), revealed=true`;
  });

  // B8: simultaneous and reversed-order seals give the same final state
  let round5Id = null;
  await check('B8', 'Simultaneous and reversed-order seals give the same final state', async () => {
    const summarise = async (roundId) => {
      const round = ok(await captain.from('after_hours_rounds').select('revealed, skipped, captain_sealed, copilot_sealed, kind').eq('id', roundId).single(), 'round summary');
      const rows = ok(await captain.from('after_hours_answers').select('answer_choice, answer_text').eq('round_id', roundId), 'answers summary');
      return { ...round, rows: rows.map((r) => `${r.answer_choice}|${r.answer_text}`).sort() };
    };
    const open = async (n, name) => ok(await captain.rpc('open_round', { p_session: activeSid, p_expected_round: n, p_fingerprint: fp(name), p_kind: 'standard' }), `open ${n}`).round.id;

    const round3 = await open(3, 'b8-r3');
    const simultaneous = await Promise.all([
      captain.rpc('seal_answer', { p_round: round3, p_answer_choice: 1, p_answer_text: 'order captain' }),
      copilot.rpc('seal_answer', { p_round: round3, p_answer_choice: 2, p_answer_text: 'order copilot' }),
    ]);
    ok(simultaneous[0], 'simultaneous captain');
    ok(simultaneous[1], 'simultaneous copilot');

    const round4 = await open(4, 'b8-r4');
    ok(await copilot.rpc('seal_answer', { p_round: round4, p_answer_choice: 2, p_answer_text: 'order copilot' }), 'copilot first');
    ok(await captain.rpc('seal_answer', { p_round: round4, p_answer_choice: 1, p_answer_text: 'order captain' }), 'captain second');

    round5Id = await open(5, 'b8-r5');
    ok(await captain.rpc('seal_answer', { p_round: round5Id, p_answer_choice: 1, p_answer_text: 'order captain' }), 'captain first');
    ok(await copilot.rpc('seal_answer', { p_round: round5Id, p_answer_choice: 2, p_answer_text: 'order copilot' }), 'copilot second');

    const s3 = await summarise(round3);
    const s4 = await summarise(round4);
    const s5 = await summarise(round5Id);
    assert.deepEqual(s4, s3, 'copilot-first order differs from simultaneous');
    assert.deepEqual(s5, s3, 'captain-first order differs from simultaneous');
    return JSON.stringify(s3);
  });

  // B9: unauthorised users
  await check('B9', 'Outsider and anonymous (no session) cannot read or mutate AIRLOCK private data; room_invites stays closed', async () => {
    const outsiderRpcs = await Promise.all([
      outsider.rpc('seal_answer', { p_round: round5Id, p_answer_choice: 0 }),
      outsider.rpc('after_hours_reveal', { p_round: round5Id }),
      outsider.rpc('skip_round', { p_round: round5Id }),
      outsider.rpc('end_after_hours', { p_session: activeSid }),
      outsider.rpc('start_after_hours', { p_room_id: roomId }),
    ]);
    outsiderRpcs.forEach((result, i) => fails(result, /not_member/, `outsider rpc ${i}`));
    const tables = ['after_hours_sessions', 'after_hours_rounds', 'after_hours_answers', 'after_hours_fingerprints', 'room_invites'];
    for (const table of tables) {
      assert.ok(readsNothing(await outsider.from(table).select('*')), `outsider reads ${table}`);
      assert.ok(readsNothing(await anon.from(table).select('*')), `anon reads ${table}`);
    }
    assert.ok((await anon.rpc('seal_answer', { p_round: round5Id, p_answer_choice: 0 })).error, 'anon seal must fail');
    assert.ok((await anon.rpc('start_after_hours', { p_room_id: roomId })).error, 'anon start must fail');
    for (const table of ['room_invites']) {
      assert.ok(readsNothing(await captain.from(table).select('*')), `captain reads ${table}`);
      assert.ok(readsNothing(await copilot.from(table).select('*')), `copilot reads ${table}`);
    }
    return 'outsider: 5 RPCs not_member, 5 tables empty; anon: RPC errors and tables empty; room_invites empty for members';
  });

  // B10: session end purge
  await check('B10', 'Ending a session deletes its rounds and answers; fingerprints remain', async () => {
    const answersBefore = ok(await captain.from('after_hours_answers').select('*'), 'answers before end');
    assert.ok(answersBefore.length > 0, 'expected sealed answers before end');
    const ended = ok(await copilot.rpc('end_after_hours', { p_session: activeSid }), 'end_after_hours');
    assert.equal(ended.status, 'ended');
    assert.equal(ok(await captain.from('after_hours_answers').select('*'), 'answers after end').length, 0);
    assert.equal(ok(await captain.from('after_hours_rounds').select('*').eq('session_id', activeSid), 'rounds after end').length, 0);
    const prints = ok(await captain.from('after_hours_fingerprints').select('fingerprint').like('fingerprint', `fp:acc-${RUN}%`), 'fingerprints after end');
    assert.ok(prints.some((p) => p.fingerprint === fp('r1-own')), 'round 1 fingerprint was purged');
    return `answers ${answersBefore.length} -> 0; rounds -> 0; run fingerprints kept: ${prints.length}`;
  });

  // B13: Realtime does not publish AIRLOCK tables. The positive control has its own channel, bound only to this room's
  // players rows. Each AIRLOCK table has its own negative channel, because the server reports a refused binding for one table
  // per channel. Negative evidence is (a) the server's refusal for each AIRLOCK table, which names it as not subscribable
  // because Realtime is not enabled for it, and (b) zero AIRLOCK events while real AIRLOCK rows change. Without the four
  // refusals the zero is not evidence, so B13 is Blocked. The publication is never modified.
  await check('B13', 'Realtime: AIRLOCK tables are not published (positive control on its own channel; per-table refusal and zero events)', async () => {
    const AIRLOCK_TABLES = ['after_hours_sessions', 'after_hours_rounds', 'after_hours_answers', 'after_hours_fingerprints'];
    const transitions = [];
    const system = [];
    const playerEvents = [];
    const airlockEvents = [];
    const refused = new Set();
    const started = Date.now();
    const { data: sessionData } = await captain.auth.getSession();
    const token = sessionData?.session?.access_token;
    if (!token) throw blocked('no access token on the captain client');
    // Authenticated subscription context: the captain's own JWT is set on the realtime socket, so RLS applies to this user.
    captain.realtime.setAuth(token);

    const positive = captain.channel(`airlock-pos-${RUN}`);
    positive.on('postgres_changes', { event: '*', schema: 'public', table: 'players', filter: `room_id=eq.${roomId}` }, (payload) => {
      playerEvents.push({ at: Date.now(), payload });
    });
    positive.on('system', {}, (msg) => system.push(`positive ${JSON.stringify(msg).slice(0, 200)}`));

    const negatives = AIRLOCK_TABLES.map((table) => {
      const channel = captain.channel(`airlock-neg-${table}-${RUN}`);
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, (payload) => {
        airlockEvents.push({ table, type: payload.eventType });
      });
      channel.on('system', {}, (msg) => {
        const text = String(msg?.message || '');
        system.push(`negative ${table} ${text.slice(0, 200)}`);
        if (text.includes(`table: ${table},`)) refused.add(table);
      });
      return { table, channel };
    });

    const subscribe = (channel, name) => withTimeout(new Promise((resolve) => {
      channel.subscribe((status, error) => {
        transitions.push(`${Date.now() - started} ms ${name} ${status}${error ? ` (${error.message || error})` : ''}`);
        if (['SUBSCRIBED', 'CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(status)) resolve(status);
      });
    }), 15000, `subscribe ${name}`).catch((error) => error.message);

    try {
      const positiveStatus = await subscribe(positive, 'positive');
      if (positiveStatus !== 'SUBSCRIBED') throw blocked(`positive channel did not reach SUBSCRIBED (${transitions.join('; ')})`);
      for (const { table, channel } of negatives) await subscribe(channel, `negative ${table}`);
      const refusalDeadline = Date.now() + 5000;
      while (refused.size < AIRLOCK_TABLES.length && Date.now() < refusalDeadline) await sleep(200);
      const notRefused = AIRLOCK_TABLES.filter((table) => !refused.has(table));
      if (notRefused.length) throw blocked(`no refusal observed for ${notRefused.join(', ')}; negative evidence incomplete`);

      const readSeen = async () => ok(
        await captain.from('players').select('last_seen').eq('room_id', roomId).eq('user_id', captainUser.id).single(),
        'last_seen',
      ).last_seen;
      const seenBefore = await readSeen();
      // touch_presence writes only when last_seen is older than 10 s (sql/03). Wait past that window first.
      await sleep(11000);
      ok(await captain.rpc('touch_presence', { p_room_id: roomId }), 'touch_presence');
      const seenAfter = await readSeen();
      if (seenAfter === seenBefore) {
        throw blocked(`touch_presence did not change last_seen (before ${seenBefore}, after ${seenAfter}); no positive control is possible`);
      }
      // The event must be this captain, in this room, with the new last_seen. Timestamps are compared to the millisecond:
      // Date.parse truncates the microseconds that both the table and the payload carry.
      const touchAt = Date.now();
      const matches = (entry) => entry.payload.new?.user_id === captainUser.id
        && entry.payload.new?.room_id === roomId
        && Math.abs(Date.parse(entry.payload.new?.last_seen) - Date.parse(seenAfter)) <= 1;
      const deadline = touchAt + 10000;
      while (!playerEvents.some(matches) && Date.now() < deadline) await sleep(250);
      const control = playerEvents.find(matches);
      if (!control) {
        throw blocked(`positive control not received within 10 s (players events on the channel: ${playerEvents.length}; ${transitions.join('; ')}; ${system.join(' | ')})`);
      }
      const controlMs = control.at - touchAt;

      // AIRLOCK activity while every negative channel is subscribed. The writes below must leave all of them silent.
      const session = await matchedSession(1);
      const round = ok(await captain.rpc('open_round', { p_session: session.id, p_expected_round: 1, p_fingerprint: fp('b13-rt'), p_kind: 'standard' }), 'open rt').round;
      ok(await captain.rpc('seal_answer', { p_round: round.id, p_answer_choice: 0 }), 'captain seal rt');
      ok(await copilot.rpc('seal_answer', { p_round: round.id, p_answer_choice: 3 }), 'copilot seal rt');
      await sleep(5000);
      assert.equal(airlockEvents.length, 0, `AIRLOCK realtime events received on the negative channels: ${JSON.stringify(airlockEvents)}`);
      return `positive: ${transitions.join('; ')}; refusals for ${AIRLOCK_TABLES.length} of ${AIRLOCK_TABLES.length} AIRLOCK tables (not subscribable); touch changed last_seen; positive control (own user, own room) after ${controlMs} ms; AIRLOCK events 0 during real AIRLOCK writes`;
    } finally {
      await captain.removeChannel(positive);
      for (const { channel } of negatives) await captain.removeChannel(channel);
      const left = ok(await captain.rpc('start_after_hours', { p_room_id: roomId }), 'start (rt cleanup)');
      ok(await captain.rpc('end_after_hours', { p_session: left.id }), 'end (rt cleanup)');
    }
  });

  // B11: no unintended effects on missions, ending, treasures, redemption
  await check('B11', 'No unintended change to rooms, missions, collectibles, treasures or redemption state', async () => {
    const after = await readState(captain);
    assert.deepEqual(after, before, 'captain view changed');
    assert.deepEqual(await readState(copilot), before, 'copilot view changed');
    return `compared ${Object.keys(before).join(', ')} before vs after; last_seen heartbeat excluded`;
  });

  // B14-B17 (task 12.5, sql/08): agreement rules during a session, Spicy withdrawal, and concurrent category changes.
  await check('B1c', 'Either player resolves a mismatch with no re-consent: the copilot resolves a captain change', async () => {
    const sid = await matchedActive(3);
    ok(await captain.rpc('set_after_hours_level', { p_session: sid, p_level: 2, p_confirm_adult: null }), 'captain moves to 2');
    fails(await copilot.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: fp('b1c-blocked'), p_kind: 'standard' }), /category_mismatch/, 'blocked while mismatched');
    ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 2, p_confirm_adult: null }), 'copilot resolves');
    const round = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: fp('b1c-open'), p_kind: 'standard' }), 'open after resolution').round;
    assert.equal(round.level, 2);
    return 'captain 2 vs copilot 3 -> category_mismatch; copilot steps to 2 -> open_round ok at level 2';
  });

  await check('B14', 'Mid-session mismatch keeps an open non-Spicy round sealable and revealable; the next round waits for agreement', async () => {
    const sid = await matchedActive(3);
    const round = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: fp('b14-open'), p_kind: 'standard' }), 'open round 1').round;
    ok(await captain.rpc('seal_answer', { p_round: round.id, p_answer_choice: 1, p_answer_text: 'b14 captain' }), 'captain seals');
    ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 2, p_confirm_adult: null }), 'copilot moves mid-round');
    const sealed = ok(await copilot.rpc('seal_answer', { p_round: round.id, p_answer_choice: 2, p_answer_text: 'b14 copilot' }), 'copilot seals during the mismatch');
    assert.equal(sealed.revealed, true, 'the open round reveals during the mismatch');
    assert.equal(sealed.partner_answer.answer_choice, 1, 'the partner answer is visible after reveal');
    fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 2, p_fingerprint: fp('b14-blocked'), p_kind: 'standard' }), /category_mismatch/, 'next round blocked by the mismatch');
    ok(await captain.rpc('set_after_hours_level', { p_session: sid, p_level: 2, p_confirm_adult: null }), 'captain resolves');
    const next = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 2, p_fingerprint: fp('b14-next'), p_kind: 'standard' }), 'next round after agreement').round;
    assert.equal(next.level, 2);
    return 'round 1 (level 3): sealed by copilot during the mismatch -> revealed; round 2 category_mismatch until resolved, then level 2';
  });

  await check('B15', 'Spicy 18+ needs an explicit adult confirmation from both players', async () => {
    const session = await freshSession();
    fails(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: false, p_level: 4, p_confirm_spicy: true }), /no_consent/, 'captain Spicy without adult confirm');
    fails(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 4 }), /no_consent/, 'general 18+ alone does not grant Spicy');
    ok(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 4, p_confirm_spicy: true }), 'captain Spicy confirmed');
    const mismatch = ok(await copilot.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 3 }), 'copilot consent at 3');
    assert.equal(mismatch.status, 'consent');
    fails(await copilot.rpc('set_after_hours_level', { p_session: session.id, p_level: 4, p_confirm_spicy: false }), /no_consent/, 'copilot Spicy with false confirm');
    fails(await copilot.rpc('set_after_hours_level', { p_session: session.id, p_level: 4 }), /no_consent/, 'copilot Spicy without confirm');
    const still = ok(await captain.from('after_hours_sessions').select('*').eq('id', session.id).single(), 'session after refusals');
    assert.equal(still.status, 'consent', 'refused Spicy does not activate the session');
    assert.equal(still.copilot_spicy_consent, false);
    const active = ok(await copilot.rpc('set_after_hours_level', { p_session: session.id, p_level: 4, p_confirm_spicy: true }), 'copilot Spicy confirmed');
    assert.equal(active.status, 'active');
    return 'captain 4 without confirm -> no_consent; copilot 4 with false or no confirm -> no_consent; copilot confirmed -> active';
  });

  await check('B16', 'Withdrawal voids the unrevealed Spicy round; it stays unrevealable after re-consent', async () => {
    const sid = await matchedActive(4);
    const round = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: fp('b16-spicy'), p_kind: 'standard' }), 'open Spicy round').round;
    assert.equal(round.level, 4);
    ok(await captain.rpc('seal_answer', { p_round: round.id, p_answer_choice: 0, p_answer_text: 'b16 captain' }), 'captain seals Spicy');
    ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 3, p_confirm_adult: null }), 'copilot withdraws');
    const voided = ok(await captain.from('after_hours_rounds').select('*').eq('id', round.id).single(), 'voided round');
    assert.equal(voided.skipped, true);
    assert.equal(voided.revealed, true);
    assert.equal(ok(await captain.from('after_hours_answers').select('*').eq('round_id', round.id), 'answers after withdrawal').length, 0, 'sealed answers deleted');
    ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 4, p_confirm_spicy: true }), 'copilot re-confirms Spicy');
    // Fresh mutual reconfirmation: the withdrawal cleared the captain confirmation too, so the captain reconfirms.
    fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 2, p_fingerprint: fp('b16-early'), p_kind: 'standard' }), /no_consent/, 'one confirmation does not open a Spicy round');
    ok(await captain.rpc('set_after_hours_level', { p_session: sid, p_level: 4, p_confirm_spicy: true }), 'captain re-confirms Spicy');
    fails(await captain.rpc('seal_answer', { p_round: round.id, p_answer_choice: 1 }), /wrong_round/, 'captain cannot seal the voided round after re-consent');
    fails(await copilot.rpc('seal_answer', { p_round: round.id, p_answer_choice: 2 }), /wrong_round/, 'copilot cannot seal the voided round after re-consent');
    fails(await captain.rpc('after_hours_reveal', { p_round: round.id }), /wrong_round/, 'the voided round never reveals');
    assert.equal(ok(await captain.from('after_hours_answers').select('*').eq('round_id', round.id), 'answers after re-consent').length, 0);
    const still = ok(await captain.from('after_hours_rounds').select('*').eq('id', round.id).single(), 'voided round after re-consent');
    assert.equal(still.revealed && still.skipped, true);
    const next = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 2, p_fingerprint: fp('b16-next'), p_kind: 'standard' }), 'next Spicy round').round;
    assert.equal(next.level, 4);
    return 'withdrawal: round skipped and revealed, 0 answers; after re-consent: seal and reveal -> wrong_round; round 2 opens at level 4';
  });

  await check('B17', 'Concurrent category changes and open_round attempts end in one consistent state (16 concurrent calls)', async () => {
    const sid = await matchedActive(3);
    const outcomes = await Promise.allSettled([
      ...Array.from({ length: 3 }, () => captain.rpc('set_after_hours_level', { p_session: sid, p_level: 2, p_confirm_adult: null })),
      ...Array.from({ length: 3 }, () => copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 1, p_confirm_adult: null })),
      ...Array.from({ length: 5 }, (_, i) => captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: fp(`b17-c${i}`), p_kind: 'standard' })),
      ...Array.from({ length: 5 }, (_, i) => copilot.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: fp(`b17-p${i}`), p_kind: 'standard' })),
    ]);
    const transport = outcomes.filter((o) => o.status === 'rejected').map((o) => String(o.reason?.message || o.reason));
    assert.deepEqual(transport, [], `transport failures: ${transport.join('; ')}`);
    const errors = outcomes.filter((o) => o.value.error).map((o) => o.value.error.message);
    const unexpected = errors.filter((message) => !/category_mismatch/.test(message));
    assert.deepEqual(unexpected, [], `unexpected errors: ${unexpected.join('; ')}`);
    const final = ok(await captain.from('after_hours_sessions').select('*').eq('id', sid).single(), 'final session');
    assert.equal(final.captain_level, 2, 'every captain write sent 2');
    assert.equal(final.copilot_level, 1, 'every copilot write sent 1');
    assert.equal(final.status, 'active', 'a mismatch keeps the session active');
    const rounds = ok(await captain.from('after_hours_rounds').select('*').eq('session_id', sid).eq('round_number', 1), 'round 1 rows');
    assert.ok(rounds.length <= 1, 'at most one round row for round 1');
    if (rounds.length === 1) assert.equal(rounds[0].level, 3, 'a round can only open while both picks were still 3');
    const prints = ok(await captain.from('after_hours_fingerprints').select('fingerprint').like('fingerprint', `fp:acc-${RUN}-b17%`), 'fingerprints');
    assert.equal(prints.length, rounds.length, 'one fingerprint per round row');
    return `16 concurrent calls: ${errors.length} category_mismatch, no other errors; final captain=2, copilot=1, status=active; round 1 rows=${rounds.length}`;
  });

  // B18: parallel-request smoke test. A withdrawal, a seal and a reveal are sent together on one Spicy round. The outcome is
  // deterministic: only one player seals, so the round can never reveal, and the withdrawal always closes it. This is not
  // evidence of database interleaving; it shows that concurrent requests end in the same closed state.
  await check('B18', 'Withdrawal racing a seal and a reveal on one Spicy round: each round ends closed with no answer kept (3 rounds)', async () => {
    const sid = await matchedActive(4);
    const outcomes = [];
    for (let i = 0; i < 3; i += 1) {
      const roundNumber = i + 1;
      const round = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: roundNumber, p_fingerprint: fp(`b18-${i}`), p_kind: 'standard' }), `open ${roundNumber}`).round;
      const settled = await Promise.allSettled([
        captain.rpc('seal_answer', { p_round: round.id, p_answer_choice: 0, p_answer_text: `b18 ${i}` }),
        copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 3 }),
        captain.rpc('after_hours_reveal', { p_round: round.id }),
      ]);
      const transport = settled.filter((o) => o.status === 'rejected').map((o) => String(o.reason));
      assert.deepEqual(transport, [], 'no transport failures');
      assert.equal(settled[1].value.error, null, 'the withdrawal itself succeeds');
      const state = ok(await captain.from('after_hours_rounds').select('skipped, revealed').eq('id', round.id).single(), 'round state');
      assert.equal(state.skipped, true, 'round closed');
      assert.equal(state.revealed, true, 'round closed');
      assert.equal(ok(await captain.from('after_hours_answers').select('*').eq('round_id', round.id), 'answers').length, 0, 'no answer kept');
      outcomes.push(settled.map((o) => (o.value?.error ? o.value.error.message.slice(0, 40) : 'ok')));
      ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 4, p_confirm_spicy: true }), 're-enter Spicy');
      ok(await captain.rpc('set_after_hours_level', { p_session: sid, p_level: 4, p_confirm_spicy: true }), 'captain reconfirms Spicy');
    }
    return `3 rounds closed (skipped and revealed), 0 answers kept; parallel outcomes ${JSON.stringify(outcomes)}`;
  });

  // B19: every round kind is refused on a category mismatch, so no kind bypasses the agreement rule.
  await check('B19', 'Every round kind (standard, Black Box, Hold Breath, Override) is refused on a category mismatch', async () => {
    const sid = await matchedActive(3);
    ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 2 }), 'copilot moves to 2');
    const kinds = [['standard', null], ['black_box', null], ['hold_breath', null], ['override', 'Ask me one honest question about our first week?']];
    for (const [kind, text] of kinds) {
      fails(await captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: fp(`b19-${kind}`), p_kind: kind, p_override_text: text }), /category_mismatch/, `${kind} on a mismatch`);
    }
    assert.equal(ok(await captain.from('after_hours_rounds').select('id').eq('session_id', sid), 'rounds').length, 0, 'no round row was created');
    return 'standard, black_box, hold_breath, override: category_mismatch each; no round row';
  });

  // B20: stale callers. The old general-confirmation form cannot enter Spicy, and the old two-argument level change still
  // works for levels 1 to 3.
  await check('B20', 'Stale callers: old general-confirmation form at level 4 is refused; old two-argument level change works below 4', async () => {
    const session = await freshSession();
    fails(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 4 }), /no_consent/, 'old form at level 4');
    const untouched = ok(await captain.from('after_hours_sessions').select('captain_consent, captain_level').eq('id', session.id).single(), 'after refusal');
    assert.equal(untouched.captain_consent, false, 'the refusal writes nothing');
    ok(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 2 }), 'captain consent 2');
    ok(await copilot.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: 2 }), 'copilot consent 2');
    fails(await copilot.rpc('set_after_hours_level', { p_session: session.id, p_level: 4 }), /no_consent/, 'old two-argument level change to 4');
    const moved = ok(await copilot.rpc('set_after_hours_level', { p_session: session.id, p_level: 1 }), 'old two-argument level change to 1');
    assert.equal(moved.copilot_level, 1);
    return 'old form at level 4 -> no_consent with no write; old two-argument change to 4 -> no_consent; to 1 -> ok';
  });

  // B21: strict category agreement at each of the four categories. A session activates only when both picks agree, and a
  // round opens only at the agreed category. Each category is checked with a real mismatch first.
  await check('B21', 'Strict agreement at all four categories: no activation or round while the picks differ; the round takes the agreed category', async () => {
    const agreed = [];
    for (const level of [1, 2, 3, 4]) {
      const session = await freshSession();
      const other = level === 1 ? 2 : level - 1;
      const captainPick = level === 4 ? { p_confirm_spicy: true } : {};
      ok(await captain.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: level, ...captainPick }), `captain ${level}`);
      const stored = ok(await copilot.rpc('set_after_hours_consent', { p_session: session.id, p_confirm_adult: true, p_level: other }), `copilot ${other}`);
      assert.equal(stored.status, 'consent', `picks ${level}/${other} do not activate`);
      fails(await captain.rpc('open_round', { p_session: session.id, p_expected_round: 1, p_fingerprint: fp(`b21-${level}-a`), p_kind: 'standard' }), /no_consent/, `no round while in consent (${level})`);
      const copilotPick = level === 4 ? { p_confirm_spicy: true } : {};
      const active = ok(await copilot.rpc('set_after_hours_level', { p_session: session.id, p_level: level, ...copilotPick }), `copilot to ${level}`);
      assert.equal(active.status, 'active', `agreement at ${level} activates`);
      const round = ok(await captain.rpc('open_round', { p_session: session.id, p_expected_round: 1, p_fingerprint: fp(`b21-${level}`), p_kind: 'standard' }), `open at ${level}`).round;
      assert.equal(round.level, level, `the round takes the agreed category ${level}`);
      // Disagreement after activation blocks the next round at every category.
      const moved = level === 4 ? 3 : level + 1;
      const movedPick = moved === 4 ? { p_confirm_spicy: true } : {};
      ok(await captain.rpc('set_after_hours_level', { p_session: session.id, p_level: moved, ...movedPick }), `captain moves to ${moved}`);
      fails(await copilot.rpc('open_round', { p_session: session.id, p_expected_round: 2, p_fingerprint: fp(`b21-${level}-b`), p_kind: 'standard' }), /category_mismatch/, `category_mismatch at ${level}`);
      agreed.push(`${level}: activation only on agreement, round at ${level}, mismatch blocks`);
    }
    return agreed.join('; ');
  });

  // B22: withdrawal by the captain (the other role) invalidates both Spicy confirmations, closes the open Spicy round, and both
  // must reconfirm before another Spicy round opens.
  await check('B22', 'Withdrawal by the captain clears both Spicy confirmations; the open Spicy round closes; both must reconfirm', async () => {
    const sid = await matchedActive(4);
    const round = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: fp('b22-open'), p_kind: 'standard' }), 'open Spicy round').round;
    ok(await captain.rpc('seal_answer', { p_round: round.id, p_answer_choice: 1, p_answer_text: 'b22 captain' }), 'captain seals');
    ok(await captain.rpc('set_after_hours_level', { p_session: sid, p_level: 3 }), 'captain withdraws');
    const s = ok(await copilot.from('after_hours_sessions').select('*').eq('id', sid).single(), 'session after withdrawal');
    assert.equal(s.captain_spicy_consent, false, 'captain confirmation cleared');
    assert.equal(s.copilot_spicy_consent, false, 'copilot confirmation cleared too');
    assert.equal(s.captain_consent && s.copilot_consent, true, 'general consent kept');
    assert.equal(s.status, 'active', 'status kept');
    const closed = ok(await copilot.from('after_hours_rounds').select('skipped, revealed').eq('id', round.id).single(), 'closed round');
    assert.equal(closed.skipped && closed.revealed, true, 'the open Spicy round is closed');
    assert.equal(ok(await captain.from('after_hours_answers').select('*').eq('round_id', round.id), 'answers').length, 0, 'the sealed answer is deleted');
    ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 4, p_confirm_spicy: true }), 'copilot reconfirms');
    fails(await copilot.rpc('open_round', { p_session: sid, p_expected_round: 2, p_fingerprint: fp('b22-early'), p_kind: 'standard' }), /category_mismatch/, 'copilot alone at 4 with the captain at 3 is a mismatch');
    ok(await captain.rpc('set_after_hours_level', { p_session: sid, p_level: 4, p_confirm_spicy: true }), 'captain re-enters Spicy');
    const next = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 2, p_fingerprint: fp('b22-next'), p_kind: 'standard' }), 'next Spicy round').round;
    assert.equal(next.level, 4);
    return 'captain withdrawal cleared both flags, closed round 1 (0 answers); copilot alone -> category_mismatch; both reconfirmed -> round 2 at level 4';
  });

  // B23: revealed Spicy answers keep their visibility after a withdrawal. Both players then continue on an agreed non-Spicy
  // category without restarting the session and without new general consent.
  await check('B23', 'Revealed Spicy answers stay visible after a withdrawal; both continue at an agreed non-Spicy category without restart', async () => {
    const sid = await matchedActive(4);
    const session0 = ok(await captain.from('after_hours_sessions').select('id, created_at').eq('id', sid).single(), 'session before');
    const round = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 1, p_fingerprint: fp('b23-open'), p_kind: 'standard' }), 'open Spicy round').round;
    ok(await captain.rpc('seal_answer', { p_round: round.id, p_answer_choice: 0, p_answer_text: 'b23 captain' }), 'captain seals');
    const revealed = ok(await copilot.rpc('seal_answer', { p_round: round.id, p_answer_choice: 2, p_answer_text: 'b23 copilot' }), 'copilot seals and reveals');
    assert.equal(revealed.revealed, true, 'both sealed: revealed');
    ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 3 }), 'copilot withdraws after the reveal');
    const state = ok(await captain.from('after_hours_rounds').select('skipped, revealed').eq('id', round.id).single(), 'round after withdrawal');
    assert.equal(state.revealed && !state.skipped, true, 'a revealed round is not voided');
    const visibleToCaptain = ok(await captain.from('after_hours_answers').select('answer_text').eq('round_id', round.id), 'captain view');
    const visibleToCopilot = ok(await copilot.from('after_hours_answers').select('answer_text').eq('round_id', round.id), 'copilot view');
    assert.equal(visibleToCaptain.length, 2, 'captain still sees both revealed answers');
    assert.equal(visibleToCopilot.length, 2, 'copilot still sees both revealed answers');
    // Agreed non-Spicy continuation: captain 4 to 3 to 2, copilot 3 to 2. No restart, no new general consent.
    ok(await captain.rpc('set_after_hours_level', { p_session: sid, p_level: 3 }), 'captain to 3');
    ok(await captain.rpc('set_after_hours_level', { p_session: sid, p_level: 2 }), 'captain to 2');
    ok(await copilot.rpc('set_after_hours_level', { p_session: sid, p_level: 2 }), 'copilot to 2');
    const same = ok(await captain.from('after_hours_sessions').select('id, status, captain_consent, copilot_consent').eq('id', sid).single(), 'session after continuation');
    assert.equal(same.id, session0.id, 'the same session continues');
    assert.equal(same.status, 'active');
    assert.equal(same.captain_consent && same.copilot_consent, true, 'general consent not renewed or removed');
    const next = ok(await captain.rpc('open_round', { p_session: sid, p_expected_round: 2, p_fingerprint: fp('b23-next'), p_kind: 'standard' }), 'open at agreed category 2').round;
    assert.equal(next.level, 2, 'the agreed non-Spicy category');
    return 'revealed round 1 kept both answers for both players after copilot withdrew; both at 2 -> round 2 opened at level 2 in the same session';
  });

  matrix.push({
    id: 'NT-3',
    label: 'Legacy level-4 session without Spicy flags cannot seal Spicy (pre-sql/08 row)',
    status: 'Not Tested',
    evidence: 'Needs a session row written before sql/08 (level 4, both Spicy flags false). Every RPC sets the flag together with the pick, so no live client path creates that state. sql/08 seal_answer returns no_consent for it. A live check needs a pre-08 fixture.',
  });

  matrix.push({
    id: 'NT-1',
    label: 'Stale-session purge (older than 24 h) on live rows',
    status: 'Not Tested',
    evidence: 'No client path can age a session; needs a privileged time change, not run.',
  });
  matrix.push({
    id: 'NT-2',
    label: 'Publication definition read from the live catalogue (pg_publication_tables)',
    status: 'Not Tested',
    evidence: 'Anon/authenticated roles cannot read the catalogue. The static definition is in sql/02_rls.sql lines 93-100 (five tables); B13 is the live observation.',
  });

  console.log('\nAIRLOCK LIVE ACCEPTANCE MATRIX (database level)');
  for (const row of matrix) console.log(`${row.id}\t${row.status}\t${row.label}\t${row.evidence}`);
  // Only Pass counts as passed. Not Tested rows are listed by design and are not claimed as run. Fail, Blocked and NOT RUN
  // all fail this assertion, so a run with a blocked control is never reported as an acceptance pass.
  const notPassed = matrix.filter((row) => row.status !== 'Pass' && row.status !== 'Not Tested');
  const notTested = matrix.filter((row) => row.status === 'Not Tested').map((row) => row.id);
  console.log(`AIRLOCK LIVE ACCEPTANCE: ${notPassed.length === 0 ? 'PASSED' : 'NOT PASSED'}. Not Tested by design: ${notTested.join(', ') || 'none'}.`);
  assert.deepEqual(
    notPassed.map((row) => `${row.id}:${row.status}`),
    [],
    'AIRLOCK acceptance NOT PASSED: a Fail, Blocked or NOT RUN check remains (see the matrix above)',
  );
});

test('LIVE AIRLOCK acceptance does not run mutating checks without an approved target', { skip: configured }, () => {
  assert.ok(true, hasCredentials
    ? 'Configured target is not approved; live AIRLOCK acceptance is skipped.'
    : 'Create .env.test from .env.test.example with an approved target.');
});
