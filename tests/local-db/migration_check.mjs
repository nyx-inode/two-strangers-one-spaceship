// Isolated migration runtime verification (A fresh migration, B legacy cleanup, C replay and sql/05 refusal, D partial state).
// Every database here is a scratch copy of airlock_base on the local throwaway cluster. Nothing touches the remote project.
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { admin, connectDb, asRole, runRepoFile, closeAll } from './lib.mjs';
import { REPO } from './env.mjs';

const results = [];
const check = (id, label, ok, evidence = '') => results.push({ id, label, ok: Boolean(ok), evidence });
const errMsg = (e) => (e && e.message) || String(e);

const FUNCS = ['set_after_hours_consent', 'set_after_hours_level', 'open_round', 'seal_answer', 'skip_round', 'end_after_hours',
  'start_after_hours', 'after_hours_reveal', 'airlock_void_interrupted_spicy', 'airlock_guard_round_insert',
  'airlock_guard_session_spicy', 'airlock_guard_answer_insert', 'airlock_guard_round_update'];
const FN_LIST = FUNCS.map((f) => `'${f}'`).join(',');

async function freshDb(name) {
  const a = await admin();
  await a.query(`drop database if exists ${name}`);
  await a.query(`create database ${name} template airlock_base`);
  await a.end();
  return name;
}

async function snapshot(db) {
  const c = await connectDb(db);
  const q = async (sql) => (await c.query(sql)).rows;
  const s = {};
  s.sessions = await q(`select id, room_id, status, captain_level, copilot_level, captain_consent, copilot_consent, pressure, round_number,
    ended_at is not null as ended from after_hours_sessions order by id`);
  s.rounds = await q(`select id, session_id, round_number, level, kind, fingerprint, captain_sealed, copilot_sealed, revealed, skipped,
    override_text from after_hours_rounds order by id`);
  s.answers = await q(`select round_id, user_id, answer_choice, answer_text, prediction_choice, prediction_text from after_hours_answers order by round_id, user_id`);
  s.players = await q(`select room_id, user_id, role from players order by room_id, role`);
  s.fingerprints = await q(`select room_id, fingerprint from after_hours_fingerprints order by 1, 2`);
  s.functions = await q(`select p.proname, pg_get_function_identity_arguments(p.oid) as args, md5(pg_get_functiondef(p.oid)) as def
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname in (${FN_LIST}) order by 1, 2`);
  s.grants = await q(`select routine_name, grantee, privilege_type from information_schema.routine_privileges
    where routine_schema = 'public' and routine_name in (${FN_LIST}) order by 1, 2, 3`);
  s.triggers = await q(`select t.tgname, c.relname as tbl, t.tgenabled from pg_trigger t join pg_class c on c.oid = t.tgrelid
    where not t.tgisinternal and c.relname like 'after_hours%' order by 1`);
  s.marker = (await q(`select obj_description('public.after_hours_sessions'::regclass, 'pg_class') as m`))[0].m;
  s.columns = await q(`select column_name from information_schema.columns where table_schema = 'public' and table_name = 'after_hours_sessions' order by 1`);
  await c.end();
  return s;
}
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);

// ---- legacy fixtures through the sql/05 RPCs (the pre-migration surface) ----
async function completeRoom(captain, copilot, roomId) {
  for (let m = 1; m <= 5; m += 1) {
    await captain.tx('select public.submit_decision($1, $2, $3)', [roomId, m, 0]);
    await copilot.tx('select public.submit_decision($1, $2, $3)', [roomId, m, 0]);
    if (m < 5) await captain.tx('select public.advance_mission($1, $2)', [roomId, m]);
  }
}
async function legacyRoom(db, label) {
  const capId = randomUUID();
  const copId = randomUUID();
  const captain = await asRole('authenticated', capId, db);
  const copilot = await asRole('authenticated', copId, db);
  const room = (await captain.tx('select * from public.create_room()')).rows[0];
  await copilot.tx('select public.join_room($1)', [room.invite_token]);
  await completeRoom(captain, copilot, room.room_id);
  const session = (await captain.tx('select public.start_after_hours($1) as s', [room.room_id])).rows[0].s;
  return { label, roomId: room.room_id, sessionId: session.id, captain, copilot };
}
const consent = (p, level) => p.tx('select public.set_after_hours_consent($1, true, $2)', [p.sid, level]);

async function main() {
  step('create legacy_fresh');
  const db = await freshDb('legacy_fresh');
  const rooms = {};

  step('legacy rooms');
  // R1: unrevealed Spicy round with a sealed answer (the case the cleanup must close)
  rooms.R1 = await legacyRoom(db, 'unrevealed Spicy, one sealed answer');
  // R2: revealed Spicy round (both sealed under sql/05)
  rooms.R2 = await legacyRoom(db, 'revealed Spicy');
  // R3: unrevealed non-Spicy round at level 3 with a sealed answer
  rooms.R3 = await legacyRoom(db, 'unrevealed level 3');
  // R4: mismatched picks, 4 and 2 (sql/05 accepted it; its round takes the lower level)
  rooms.R4 = await legacyRoom(db, 'mismatch 4 vs 2');
  // R5: session ended by the owner after an unrevealed Spicy round was sealed (rounds kept by the fixture)
  rooms.R5 = await legacyRoom(db, 'ended session with unrevealed Spicy round');
  // R6: no rounds, agreed level 2
  rooms.R6 = await legacyRoom(db, 'agreed level 2, no rounds');

  const sid = (r) => r.sessionId;
  for (const r of Object.values(rooms)) { r.captain.sid = sid(r); r.copilot.sid = sid(r); }

  step('consent');
  // Sessions: both players give general consent under sql/05 (no Spicy flags exist before sql/08).
  const pick = { R1: [4, 4], R2: [4, 4], R3: [3, 3], R4: [4, 2], R5: [4, 4], R6: [2, 2] };
  for (const [name, r] of Object.entries(rooms)) {
    await r.captain.tx('select public.set_after_hours_consent($1, true, $2)', [r.sessionId, pick[name][0]]);
    await r.copilot.tx('select public.set_after_hours_consent($1, true, $2)', [r.sessionId, pick[name][1]]);
  }
  // Rounds and answers.
  const open = (r, n, fp, kind = 'standard') => r.captain.tx('select public.open_round($1, $2, $3, $4, null)', [r.sessionId, n, fp, kind]);
  await open(rooms.R1, 1, 'fp:legacy-r1-spicy');
  await rooms.R1.captain.tx('select public.seal_answer(($1)::uuid, 1, $2)', [(await roundOf(db, rooms.R1)), 'legacy private A']);
  await open(rooms.R2, 1, 'fp:legacy-r2-revealed');
  await rooms.R2.captain.tx('select public.seal_answer(($1)::uuid, 0, $2)', [(await roundOf(db, rooms.R2)), 'legacy revealed A']);
  await rooms.R2.copilot.tx('select public.seal_answer(($1)::uuid, 2, $2)', [(await roundOf(db, rooms.R2)), 'legacy revealed B']);
  await open(rooms.R3, 1, 'fp:legacy-r3-level3');
  await rooms.R3.copilot.tx('select public.seal_answer(($1)::uuid, 3, $2)', [(await roundOf(db, rooms.R3)), 'legacy level three B']);
  await open(rooms.R4, 1, 'fp:legacy-r4-mismatch');
  await rooms.R4.copilot.tx('select public.seal_answer(($1)::uuid, 1, $2)', [(await roundOf(db, rooms.R4)), 'legacy mismatch B']);
  await open(rooms.R5, 1, 'fp:legacy-r5-ended');
  await rooms.R5.captain.tx('select public.seal_answer(($1)::uuid, 0, $2)', [(await roundOf(db, rooms.R5)), 'legacy ended A']);
  const c0 = await connectDb(db);
  await c0.query("update after_hours_sessions set status = 'ended', ended_at = now() where id = $1", [rooms.R5.sessionId]);
  await c0.end();
  // R6: no round.

  step('pre snapshot');
  // ---- A. Capture pre-migration state ----
  const pre = await snapshot(db);
  const rowsOf = (list, id) => list.filter((x) => x.room_id === id || x.session_id === id);
  const expectedClosed = pre.rounds.filter((r) => r.level === 4 && !r.revealed && !r.skipped).map((r) => r.id);
  const expectedAnswersDeleted = pre.answers.filter((a) => expectedClosed.includes(a.round_id));
  check('A1', 'Pre-migration fixture: six legacy rooms, one unrevealed Spicy round and one ended-session Spicy round with sealed answers, and revealed, non-Spicy and mismatched rounds',
    pre.rounds.length === 5 && expectedClosed.length === 2 && expectedAnswersDeleted.length === 2 && pre.marker === null && !pre.columns.some((c) => c.column_name === 'captain_spicy_consent'),
    `rounds ${pre.rounds.length}, unrevealed level-4 ${expectedClosed.length}, their sealed answers ${expectedAnswersDeleted.length}, marker ${pre.marker}, Spicy columns absent: ${!pre.columns.some((c) => c.column_name === 'captain_spicy_consent')}`);

  step('apply sql/08');
  // ---- A. Apply the final consolidated sql/08 ----
  const c1 = await connectDb(db);
  let applyError = null;
  try { await runRepoFile(c1, 'sql/08_after_hours_category_agreement.sql'); } catch (e) { applyError = errMsg(e); }
  await c1.end();
  check('A2', 'Final consolidated sql/08 applies in one transaction without error', !applyError, applyError || 'applied');
  if (applyError) return report();

  const post = await snapshot(db);
  check('A3', 'Migration marker, Spicy columns, four guard triggers and the RPC signatures are present',
    post.marker === 'AIRLOCK category agreement v2'
      && post.columns.some((x) => x.column_name === 'captain_spicy_consent') && post.columns.some((x) => x.column_name === 'copilot_spicy_consent')
      && post.triggers.length === 4
      && post.functions.find((f) => f.proname === 'set_after_hours_level' && f.args === 'p_session uuid, p_level integer, p_confirm_adult boolean, p_confirm_spicy boolean')
      && post.functions.find((f) => f.proname === 'set_after_hours_consent' && f.args === 'p_session uuid, p_confirm_adult boolean, p_level integer, p_confirm_spicy boolean')
      && post.functions.filter((f) => f.proname === 'set_after_hours_level').length === 1
      && post.functions.filter((f) => f.proname === 'set_after_hours_consent').length === 1,
    `marker ok, triggers ${post.triggers.map((t) => t.tgname).join(', ')}, one overload each for set_after_hours_level and set_after_hours_consent`);

  // Grants: client roles execute only the RPCs; the private helper and the guards have no client grant.
  const granted = (name, grantee) => post.grants.some((g) => g.routine_name === name && g.grantee === grantee && g.privilege_type === 'EXECUTE');
  const rpcs = ['set_after_hours_consent', 'set_after_hours_level', 'open_round', 'seal_answer', 'after_hours_reveal', 'skip_round', 'end_after_hours', 'start_after_hours'];
  const privateFns = ['airlock_void_interrupted_spicy', 'airlock_guard_round_insert', 'airlock_guard_session_spicy', 'airlock_guard_answer_insert', 'airlock_guard_round_update'];
  const grantsOk = rpcs.every((r) => granted(r, 'authenticated')) && rpcs.every((r) => !post.grants.some((g) => g.routine_name === r && (g.grantee === 'anon' || g.grantee === 'PUBLIC')))
    && privateFns.every((f) => !post.grants.some((g) => g.routine_name === f && (g.grantee === 'authenticated' || g.grantee === 'anon' || g.grantee === 'PUBLIC')));
  check('A4', 'Grants: RPCs executable by authenticated only; private helper and guards have no client grant', grantsOk,
    `authenticated EXECUTE on ${rpcs.length} RPCs; no anon/PUBLIC on RPCs; no client grant on ${privateFns.length} private functions`);

  // ---- B. Legacy cleanup ----
  const closedNow = post.rounds.filter((r) => r.skipped && r.revealed && expectedClosed.includes(r.id)).map((r) => r.id).sort();
  const changedRounds = pre.rounds.filter((r) => {
    const p = post.rounds.find((x) => x.id === r.id);
    return !same(p, { ...r, ...(expectedClosed.includes(r.id) ? { captain_sealed: false, copilot_sealed: false, revealed: true, skipped: true } : {}) });
  });
  check('B1', 'Only unrevealed, unskipped level-4 legacy rounds are closed; every other round row is byte-identical',
    same(closedNow, [...expectedClosed].sort()) && changedRounds.length === 0,
    `closed ${closedNow.length} (expected ${expectedClosed.length}); other round rows changed: ${changedRounds.length}`);
  const expectedAnswersLeft = pre.answers.filter((a) => !expectedClosed.includes(a.round_id));
  check('B2', 'Sealed answers of the closed rounds are deleted; every other answer row is unchanged',
    same(post.answers, expectedAnswersLeft) && post.answers.every((a) => !expectedClosed.includes(a.round_id)),
    `answers before ${pre.answers.length}, after ${post.answers.length}, deleted ${pre.answers.length - post.answers.length}`);
  check('B3', 'Revealed rounds (R2) and non-Spicy rounds (R3, R4 at level 2 and 3) are unchanged',
    ['fp:legacy-r2-revealed', 'fp:legacy-r3-level3', 'fp:legacy-r4-mismatch'].every((fp) => same(
      post.rounds.find((r) => r.fingerprint === fp), pre.rounds.find((r) => r.fingerprint === fp))),
    'revealed and non-Spicy rounds compared field by field');
  check('B4', 'General consent, picks, memberships, fingerprints, session status and round counters are unchanged',
    same(post.sessions.map(({ id, ...x }) => x), pre.sessions.map(({ id, ...x }) => x)) && same(post.players, pre.players) && same(post.fingerprints, pre.fingerprints),
    `${post.sessions.length} sessions, ${post.players.length} memberships, ${post.fingerprints.length} fingerprints compared`);
  check('B5', 'The ended-session round (R5) is closed and its answer deleted, and the session status stays ended',
    post.sessions.find((s) => s.id === rooms.R5.sessionId).status === 'ended' && post.rounds.find((r) => r.fingerprint === 'fp:legacy-r5-ended').skipped === true,
    'status ended retained; the closed round keeps its row');

  // Reconfirmation cannot resurrect a closed legacy round.
  const r1Round = post.rounds.find((r) => r.fingerprint === 'fp:legacy-r1-spicy');
  const r1 = rooms.R1;
  await r1.captain.tx('select public.set_after_hours_level($1, 4, null, true)', [r1.sessionId]);
  await r1.copilot.tx('select public.set_after_hours_level($1, 4, null, true)', [r1.sessionId]);
  let sealAfter = null;
  try { await r1.captain.tx('select public.seal_answer($1::uuid, 1, $2)', [r1Round.id, 'resurrect attempt']); } catch (e) { sealAfter = errMsg(e); }
  let revealAfter = null;
  try { await r1.copilot.tx('select public.after_hours_reveal($1::uuid)', [r1Round.id]); } catch (e) { revealAfter = errMsg(e); }
  const answersAfterReconfirm = (await snapshot(db)).answers.filter((a) => a.round_id === r1Round.id).length;
  check('B6', 'After both players reconfirm Spicy, the closed legacy round cannot be sealed or revealed and gets no answer',
    /wrong_round/.test(sealAfter || '') && /wrong_round/.test(revealAfter || '') && answersAfterReconfirm === 0,
    `seal: ${sealAfter}; reveal: ${revealAfter}; answers on the closed round: ${answersAfterReconfirm}`);
  const next = await r1.captain.tx('select public.open_round($1, 2, $2, $3, null) as r', [r1.sessionId, 'fp:legacy-r1-next', 'standard']);
  check('B7', 'After reconfirmation the session continues: a new Spicy round opens with a fresh round number', next.rows[0].r.round.round_number === 2 && next.rows[0].r.round.level === 4,
    `new round ${next.rows[0].r.round.round_number} at level ${next.rows[0].r.round.level}`);

  // ---- C. Replay ----
  // A legitimate post-migration Spicy round in R6 (both reconfirm, then a round and a sealed answer under the new rules).
  const r6 = rooms.R6;
  await r6.captain.tx('select public.set_after_hours_level($1, 4, null, true)', [r6.sessionId]);
  await r6.copilot.tx('select public.set_after_hours_level($1, 4, null, true)', [r6.sessionId]);
  const legit = await r6.captain.tx('select public.open_round($1, 1, $2, $3, null) as r', [r6.sessionId, 'fp:legit-post-migration', 'standard']);
  await r6.captain.tx('select public.seal_answer(($1)::uuid, 2, $2)', [legit.rows[0].r.round.id, 'legit post-migration private']);
  const beforeReplay = await snapshot(db);
  const legitRoundBefore = beforeReplay.rounds.find((r) => r.id === legit.rows[0].r.round.id);
  const legitAnswersBefore = beforeReplay.answers.filter((a) => a.round_id === legit.rows[0].r.round.id);
  check('C0', 'A legitimate post-migration Spicy round exists with one sealed answer before replay', legitRoundBefore.level === 4 && !legitRoundBefore.skipped && legitAnswersBefore.length === 1,
    `level ${legitRoundBefore.level}, sealed answers ${legitAnswersBefore.length}`);

  const c2 = await connectDb(db);
  const notices = [];
  c2.on('notice', (n) => notices.push(n.message));
  let replayError = null;
  try { await runRepoFile(c2, 'sql/08_after_hours_category_agreement.sql'); } catch (e) { replayError = errMsg(e); }
  await c2.end();
  const afterReplay = await snapshot(db);
  check('C1', 'Repeat application of sql/08 succeeds and does not void the legitimate post-migration round',
    !replayError && same(afterReplay, beforeReplay), replayError || `notices: ${notices.join(' | ') || '(none)'}; state identical to before the replay`);
  check('C2', 'Repeat application creates no duplicate triggers or RPC overloads',
    afterReplay.triggers.length === 4 && afterReplay.functions.filter((f) => f.proname === 'set_after_hours_level').length === 1
      && afterReplay.functions.filter((f) => f.proname === 'set_after_hours_consent').length === 1,
    `triggers ${afterReplay.triggers.length}, set_after_hours_level overloads ${afterReplay.functions.filter((f) => f.proname === 'set_after_hours_level').length}`);

  // sql/05 replay: must refuse before any change.
  const c3 = await connectDb(db);
  let sql05Refusal = null;
  try { await runRepoFile(c3, 'sql/05_after_hours.sql'); } catch (e) { sql05Refusal = errMsg(e); }
  await c3.query('rollback').catch(() => {});
  await c3.end();
  const afterSql05 = await snapshot(db);
  check('C3', 'sql/05 replay is refused before any change: the refusal is raised and the state is identical',
    /must not be re-applied after sql\/08/.test(sql05Refusal || '') && same(afterSql05, afterReplay),
    `refusal: ${sql05Refusal ? sql05Refusal.slice(0, 90) : 'NONE'}; function definitions, grants, triggers and data compared`);

  // ---- D. Partial state ----
  await partialCase('partial_cols', 'Spicy columns present without the marker', async (c) => {
    await c.query('alter table after_hours_sessions add column if not exists captain_spicy_consent boolean not null default false, add column if not exists copilot_spicy_consent boolean not null default false');
  }, /Spicy columns exist without the v2 marker/);
  await partialCase('partial_marker', 'marker present without the Spicy columns', async (c) => {
    await c.query("comment on table after_hours_sessions is 'AIRLOCK category agreement v2'");
  }, /v2 marker present but Spicy columns are missing/);

  return report();
}

async function roundOf(db, room) {
  const c = await connectDb(db);
  const r = await c.query('select id from after_hours_rounds where session_id = $1 and round_number = 1', [room.sessionId]);
  await c.end();
  return r.rows[0].id;
}

async function partialCase(name, label, prepare, expected) {
  const a = await admin();
  await a.query(`drop database if exists ${name}`);
  await a.query(`create database ${name} template airlock_base`);
  await a.end();
  const c = await connectDb(name);
  await prepare(c);
  await c.end();
  const before = await snapshot(name);
  const c2 = await connectDb(name);
  let error = null;
  try { await runRepoFile(c2, 'sql/08_after_hours_category_agreement.sql'); } catch (e) { error = errMsg(e); }
  await c2.query('rollback').catch(() => {});
  await c2.end();
  const after = await snapshot(name);
  check(`D-${name}`, `Partial state (${label}) is refused before any change`, expected.test(error || '') && same(before, after),
    `refusal: ${error ? error.slice(0, 100) : 'NONE'}; state identical: ${same(before, after)}`);
}

function report() {
  const failed = results.filter((r) => !r.ok);
  for (const r of results) console.log(`${r.id}\t${r.ok ? 'Pass' : 'FAIL'}\t${r.label}\t${r.evidence}`);
  console.log(`MIGRATION RUNTIME: ${failed.length === 0 ? 'PASSED' : 'NOT PASSED'} (${results.length - failed.length}/${results.length} checks)`);
  process.exitCode = failed.length === 0 ? 0 : 1;
}
function step(name) { console.error(new Date().toISOString().slice(11,19), name); }

try { await main(); } finally { await closeAll(); }
console.error("done");
process.exit(process.exitCode || 0);
