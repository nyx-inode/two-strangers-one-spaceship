// Isolated verification of the submit_decision idempotency correction (sql/09). Local throwaway cluster only.
// 1. Builds a copy of the baseline database and reproduces the reported defect with a reconstructed pre-correction body:
//    the approved sql/03 function with its room-status check moved ahead of the stored-decision lookup. This reconstruction
//    matches the observed live behaviour (room_not_active on a repeat after completion). The deployed body itself was never
//    available to the repository, so this is an approximation of it, and the report says so.
// 2. Applies sql/09 twice (replay) and runs the same scenario on a new room.
// 3. Checks repeats, authorization, invalid submissions, completed-room preservation, ending parity and function metadata.
// Usage: AIRLOCK_TOOLS_DIR=... AIRLOCK_LOCAL_PG_PORT=54329 node tests/local-db/submit_idempotency_check.mjs
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { admin, asRole, connectDb, closeAll } from './lib.mjs';
import { REPO } from './env.mjs';

const TEMPLATE = 'airlock_test';
const DB = 'submit_fix_test';
const STATUS_LINE = "  if v_room.status <> 'active' then raise exception 'room_not_active'; end if;\n";
const STORED_ANCHOR = '  select choice into v_stored_choice from public.decisions';
const GRANT_LINE_PREFIX = 'grant execute on function public.submit_decision';

function fnRange(text) {
  const start = text.indexOf('create or replace function public.submit_decision(');
  const grantAt = text.indexOf(GRANT_LINE_PREFIX);
  if (start < 0 || grantAt < 0) throw new Error('submit_decision range not found');
  return text.slice(start, text.indexOf('\n', grantAt) + 1);
}
const sql03 = readFileSync(`${REPO}/sql/03_rpc.sql`, 'utf8');
const sql09Text = readFileSync(`${REPO}/sql/09_submit_decision_idempotency.sql`, 'utf8');
const approvedBody = fnRange(sql03);
if (fnRange(sql09Text) !== approvedBody) throw new Error('sql/09 embedded body differs from sql/03');
if (approvedBody.split(STATUS_LINE).length !== 2) throw new Error('status line is not unique in sql/03');
const withoutStatus = approvedBody.replace(STATUS_LINE, '');
const preCorrectionBody = withoutStatus.replace(STORED_ANCHOR, STATUS_LINE + STORED_ANCHOR);
if (preCorrectionBody === withoutStatus) throw new Error('could not place the status check ahead of the lookup');

const results = [];
const check = (id, label, ok, evidence = '') => {
  results.push({ id, label, ok: Boolean(ok), evidence: String(evidence).slice(0, 240) });
  console.log(`${id}\t${ok ? 'Pass' : 'FAIL'}\t${label}\t${String(evidence).slice(0, 160)}`);
};

async function q(who, sql, params = []) {
  try {
    const r = await who.tx(sql, params);
    return { ok: true, rows: r.rows, error: null };
  } catch (error) {
    return { ok: false, rows: [], error: error.message };
  }
}
const submit = (who, room, mission, choice) =>
  q(who, 'select public.submit_decision($1::uuid, $2::int, $3::int) as r', [room, mission, choice])
    .then((r) => ({ ...r, data: r.rows[0]?.r ?? null }));

async function snapshot(su, roomId) {
  const room = await su.query('select status, current_mission, ending_code from public.rooms where id = $1', [roomId]);
  const missions = await su.query(
    'select mission_number, captain_submitted, copilot_submitted, revealed, outcome_category, collectible_code from public.missions where room_id = $1 order by mission_number',
    [roomId]);
  const decisions = await su.query(
    'select m.mission_number, d.user_id, d.choice from public.decisions d join public.missions m on m.id = d.mission_id where m.room_id = $1 order by 1, 2',
    [roomId]);
  const collectibles = await su.query('select code from public.collectibles where room_id = $1 order by 1', [roomId]);
  const log = await su.query('select count(*)::int as n from public.ships_log_entries where room_id = $1', [roomId]);
  return JSON.stringify({ room: room.rows[0], missions: missions.rows, decisions: decisions.rows,
    collectibles: collectibles.rows, log: log.rows[0].n });
}

// Plays a complete five-mission room. Captain always chooses 0 and copilot 1, so both variants reach the same ending.
async function playRoom(label, su, actors) {
  const { C, P } = actors;
  const created = await q(C, 'select room_id, invite_token from public.create_room()');
  const roomId = created.rows[0].room_id;
  const joined = await q(P, 'select public.join_room($1) as j', [created.rows[0].invite_token]);
  if (!joined.ok) throw new Error(`${label}: join_room failed: ${joined.error}`);
  const seen = {};
  for (let m = 1; m <= 5; m += 1) {
    seen[m] = {
      first: await submit(C, roomId, m, 0),
      repeatBeforeReveal: await submit(C, roomId, m, 2),
      partner: await submit(P, roomId, m, 1),
      repeatAfterReveal: await submit(C, roomId, m, 3),
    };
    if (m < 5) {
      const adv = await q(C, 'select public.advance_mission($1::uuid, $2::int) as m', [roomId, m]);
      if (!adv.ok) throw new Error(`${label}: advance_mission ${m} failed: ${adv.error}`);
    }
  }
  const completedRepeatCaptain = await submit(C, roomId, 5, 3);
  const completedRepeatCopilot = await submit(P, roomId, 5, 1);
  const newMissionAfterCompletion = await submit(C, roomId, 6, 0);
  const ending = await su.query('select ending_code, status from public.rooms where id = $1', [roomId]);
  return { roomId, seen, completedRepeatCaptain, completedRepeatCopilot, newMissionAfterCompletion,
    ending: ending.rows[0] };
}

let fail = false;
try {
  const a = await admin();
  await a.query(`drop database if exists ${DB}`);
  await a.query(`create database ${DB} template ${TEMPLATE}`);
  await a.end();
  const owner = await connectDb(DB);
  // ---- Reproduction with the reconstructed pre-correction body.
  await owner.query(preCorrectionBody);
  const actors = await makeActors();
  const roomA = await playRoom('pre-correction room', owner, actors);
  const actorsB = await makeActors(); // fresh players for room B, so no user is in two rooms
  check('R0', 'Reproduction: a repeat before reveal returns already_locked on the pre-correction body',
    roomA.seen[1].repeatBeforeReveal.data?.already_locked === true);
  check('R1', 'Reproduction: a repeat after completion fails with room_not_active (the reported defect)',
    roomA.completedRepeatCaptain.error === 'room_not_active' && roomA.completedRepeatCopilot.error === 'room_not_active',
    `captain=${roomA.completedRepeatCaptain.error} copilot=${roomA.completedRepeatCopilot.error}`);
  const snapBeforeFix = await snapshot(owner, roomA.roomId);

  // ---- Apply sql/09 (twice: replay safety).
  await owner.query(sql09Text);
  const defAfterFirst = await owner.query("select md5(pg_get_functiondef('public.submit_decision(uuid,integer,integer)'::regprocedure)) as h");
  await owner.query(sql09Text);
  const defAfterSecond = await owner.query("select md5(pg_get_functiondef('public.submit_decision(uuid,integer,integer)'::regprocedure)) as h");
  check('M1', 'Migration replay: sql/09 applied twice leaves the same function definition',
    defAfterFirst.rows[0].h === defAfterSecond.rows[0].h, defAfterSecond.rows[0].h);

  // ---- Metadata and grants (the same as sql/03).
  const meta = await owner.query(`select p.prosecdef, p.proconfig, pg_get_userbyid(p.proowner) as owner,
      has_function_privilege('anon', 'public.submit_decision(uuid,integer,integer)', 'EXECUTE') as anon_exec,
      has_function_privilege('authenticated', 'public.submit_decision(uuid,integer,integer)', 'EXECUTE') as auth_exec,
      has_function_privilege('public', 'public.submit_decision(uuid,integer,integer)', 'EXECUTE') as public_exec
    from pg_proc p where p.oid = 'public.submit_decision(uuid,integer,integer)'::regprocedure`);
  const m0 = meta.rows[0];
  check('G1', 'Metadata: SECURITY DEFINER, fixed search_path, owner postgres',
    m0.prosecdef && m0.owner === 'postgres' && m0.proconfig.some((c) => c.startsWith('search_path=')), `owner=${m0.owner}`);
  check('G2', 'Grants: authenticated may execute; anon and public may not', m0.auth_exec && !m0.anon_exec && !m0.public_exec,
    `authenticated=${m0.auth_exec} anon=${m0.anon_exec} public=${m0.public_exec}`);

  // ---- Completed-room preservation: the earlier completed room is unchanged by the correction and by repeats after it.
  const repeatsAfterFix = {
    captain: await submit(actors.C, roomA.roomId, 5, 3),
    copilot: await submit(actors.P, roomA.roomId, 5, 1),
  };
  const snapAfterFix = await snapshot(owner, roomA.roomId);
  check('C1', 'Completed room preserved: rooms, missions, decisions, collectibles and log unchanged by the correction',
    snapBeforeFix === snapAfterFix);
  check('C2', 'Repeat after completion on the corrected function returns already_locked for both players',
    repeatsAfterFix.captain.data?.already_locked === true && repeatsAfterFix.copilot.data?.already_locked === true,
    `captain=${repeatsAfterFix.captain.error ?? 'ok'} copilot=${repeatsAfterFix.copilot.error ?? 'ok'}`);

  // ---- Scenario on a new room with the corrected function.
  const roomB = await playRoom('corrected room', owner, actorsB);
  const pre = [1, 2, 3, 4, 5].every((m) => roomB.seen[m].first.data?.already_locked === false
    && roomB.seen[m].repeatBeforeReveal.data?.already_locked === true
    && roomB.seen[m].partner.data?.revealed === true
    && roomB.seen[m].repeatAfterReveal.data?.already_locked === true
    && roomB.seen[m].repeatAfterReveal.data?.my_choice === 0);
  check('K1', 'Repeats before reveal and after reveal return the stored decision for all five missions', pre);
  check('K2', 'Repeat after Mission 5 completion returns already_locked, not room_not_active (both players)',
    roomB.completedRepeatCaptain.data?.already_locked === true && roomB.completedRepeatCopilot.data?.already_locked === true,
    `captain=${roomB.completedRepeatCaptain.error ?? 'ok'} copilot=${roomB.completedRepeatCopilot.error ?? 'ok'}`);
  check('K3', 'Completion still happens: room completed with an ending code', roomB.ending?.status === 'completed' && Boolean(roomB.ending?.ending_code),
    `status=${roomB.ending?.status} ending=${roomB.ending?.ending_code}`);
  check('K4', 'Ending parity between the corrected room and the pre-correction room for identical choices',
    roomA.ending?.ending_code === roomB.ending?.ending_code, `${roomA.ending?.ending_code} vs ${roomB.ending?.ending_code}`);

  // ---- Authorization and invalid submissions.
  const snapBeforeInvalid = await snapshot(owner, roomB.roomId);
  const outsider = await asRole('authenticated', randomUUID(), DB);
  const outsiderSubmit = await submit(outsider, roomB.roomId, 5, 0);
  const outsiderRepeat = await submit(outsider, roomB.roomId, 1, 0);
  check('U1', 'Unauthorized: a non-member cannot submit or read a repeat (not_member)',
    outsiderSubmit.error?.includes('not_member') && outsiderRepeat.error?.includes('not_member'),
    `${outsiderSubmit.error} / ${outsiderRepeat.error}`);
  await outsider.close();
  const anonCaller = await asRole('anon', null, DB);
  const anonSubmit = await submit(anonCaller, roomB.roomId, 5, 0);
  check('U2', 'Unauthorized: anon role cannot execute submit_decision', Boolean(anonSubmit.error) && /permission denied/i.test(anonSubmit.error ?? ''),
    anonSubmit.error ?? 'no error');
  await anonCaller.close();
  const newAfterCompletion = roomB.newMissionAfterCompletion;
  check('I1', 'Invalid new submission after completion (mission 6) is rejected as wrong_mission (expected)',
    newAfterCompletion.error?.includes('wrong_mission'), newAfterCompletion.error ?? 'no error');
  const badChoice = await submit(actorsB.C, roomB.roomId, 5, 7); // room B's captain (a member of room B)
  check('I2', 'Invalid choice is rejected (bad_choice)', badChoice.error?.includes('bad_choice'), badChoice.error ?? 'no error');
  check('I3', 'Rejected invalid submissions left the completed room unchanged',
    snapBeforeInvalid === await snapshot(owner, roomB.roomId));
} catch (error) {
  fail = true;
  console.error('harness error:', error.message);
} finally {
  await closeAll();
}
const failed = results.filter((r) => !r.ok);
console.log(`submit_decision idempotency (local): ${results.length - failed.length}/${results.length} checks, exit ${failed.length || fail ? 1 : 0}`);
process.exit(failed.length || fail ? 1 : 0);

async function makeActors() {
  const cap = randomUUID();
  const cop = randomUUID();
  return { C: await asRole('authenticated', cap, DB), P: await asRole('authenticated', cop, DB) };
}
