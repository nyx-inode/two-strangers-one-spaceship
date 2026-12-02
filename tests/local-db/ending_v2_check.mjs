// Isolated verification of the V2 ending (sql/10). Local throwaway cluster only; nothing touches a remote project.
// 1. Copies legacy_fresh (sql/01 to 08 installed, six completed rooms) into a scratch database and records stored endings.
// 2. Applies sql/10 and checks the function identity (signature, owner, security, search path, grants, body hash).
// 3. Checks stored endings of completed rooms are unchanged.
// 4. Plays one real room per reachable (harmony, chaos, special, preference) class through the RPCs and compares the
//    database ending with the JavaScript mirror, reading missions and decisions back from the database.
// 5. Checks duplicate submissions, sealed-decision privacy, the Ship's Log entry, and the invariant guard.
// 6. Drops the scratch database.
// Usage: AIRLOCK_TOOLS_DIR=... AIRLOCK_LOCAL_PG_PORT=54329 node tests/local-db/ending_v2_check.mjs
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { admin, asRole, connectDb, closeAll, runRepoFile } from './lib.mjs';
import { REPO } from './env.mjs';

const SOURCE = 'legacy_fresh';
const DB = 'ending_v2_check';
const { getOutcome } = await import(pathToFileURL(join(REPO, 'js/content/outcomes.js')).href);
const { computeEnding } = await import(pathToFileURL(join(REPO, 'js/content/endings.js')).href);
const results = [];
const check = (id, label, ok, evidence = '') => {
  results.push({ id, ok: Boolean(ok) });
  console.log(`${id}\t${ok ? 'Pass' : 'FAIL'}\t${label}\t${String(evidence).slice(0, 160)}`);
};
const bodyMd5 = (file) => {
  const text = readFileSync(join(REPO, file), 'utf8');
  const start = text.indexOf('as $$') + 'as $$'.length;
  const end = text.indexOf('$$;', start);
  return createHash('md5').update(text.slice(start, end)).digest('hex');
};

async function q(who, sql, params = []) {
  try { const r = await who.tx(sql, params); return { ok: true, rows: r.rows, error: null }; } catch (error) { return { ok: false, rows: [], error: error.message }; }
}
const submit = (who, room, mission, choice) =>
  q(who, 'select public.submit_decision($1::uuid, $2::int, $3::int) as r', [room, mission, choice]).then((r) => ({ ...r, data: r.rows[0]?.r ?? null }));

// ---- 1. scratch database and stored endings ------------------------------------------------------------------------
const a = await admin();
await a.query(`drop database if exists ${DB}`);
await a.query(`create database ${DB} template ${SOURCE}`);
await a.end();
const su = await connectDb(DB);
const before = await su.query("select id, ending_code from public.rooms where status = 'completed' order by id");
console.log(`source ${SOURCE}: ${before.rowCount} completed rooms with stored endings`);

// ---- 2. apply sql/10 and check the function -----------------------------------------------------------------------
await runRepoFile(su, 'sql/10_compute_ending_v2.sql');
const meta = await su.query(`select p.prosecdef, p.proconfig, pg_get_userbyid(p.proowner) as owner,
    has_function_privilege('anon', p.oid, 'execute') as anon_exec,
    has_function_privilege('authenticated', p.oid, 'execute') as auth_exec,
    p.provolatile, md5(p.prosrc) as body
  from pg_proc p where p.oid = 'public.compute_ending(uuid)'::regprocedure`);
const m0 = meta.rows[0];
check('F1', 'Function identity: SECURITY DEFINER, fixed search_path, owner postgres, STABLE',
  m0.prosecdef && m0.owner === 'postgres' && m0.proconfig.some((c) => c.startsWith('search_path=')) && m0.provolatile === 's',
  `owner=${m0.owner} volatility=${m0.provolatile}`);
check('F2', 'Grants: anon and authenticated cannot execute compute_ending', !m0.anon_exec && !m0.auth_exec, `anon=${m0.anon_exec} auth=${m0.auth_exec}`);
check('F3', 'Installed body equals the sql/10 body (md5 of prosrc)', m0.body === bodyMd5('sql/10_compute_ending_v2.sql'), m0.body);
const replay = await runRepoFile(su, 'sql/10_compute_ending_v2.sql').then(() => 'ok', (e) => e.message);
const bodyAfterReplay = (await su.query("select md5(prosrc) as b from pg_proc where oid = 'public.compute_ending(uuid)'::regprocedure")).rows[0].b;
check('F4', 'Replay of sql/10 is safe: same body after a second run', replay === 'ok' && bodyAfterReplay === m0.body, replay);

// ---- 3. completed legacy rooms keep their stored endings ----------------------------------------------------------
const after = await su.query("select id, ending_code from public.rooms where status = 'completed' order by id");
check('P1', 'Completed rooms (before sql/10) keep their stored ending_code', JSON.stringify(before.rows) === JSON.stringify(after.rows), `${after.rowCount} rooms`);

// ---- 4. reachable classes through the real RPCs ------------------------------------------------------------------
const table = [];
for (let m = 1; m <= 5; m++) { table.push([]); for (let c = 0; c < 4; c++) for (let p = 0; p < 4; p++) table[m - 1][c * 4 + p] = getOutcome(m, c, p); }
const classes = new Map();
for (let n = 0; n < 16 ** 5; n++) {
  let x = n, h = 0, c = 0, s = 0, sum = 0; const pairs = [];
  for (let m = 0; m < 5; m++) {
    const pair = x % 16; x = Math.floor(x / 16); const cc = Math.floor(pair / 4), pp = pair % 4;
    pairs.push([cc, pp]); sum += cc + pp;
    const o = table[m][pair];
    if (o.outcomeCategory === 'harmony') h++;
    if (o.outcomeCategory === 'chaos') c++;
    if (o.collectibleCode === 'emergency_chocolate' || o.collectibleCode === 'golden_ticket') s++;
  }
  const key = `${h}-${c}-${s}-${(sum + 10) % 4}`;
  if (!classes.has(key)) classes.set(key, pairs);
}
console.log(`reachable (harmony, chaos, special, preference) classes: ${classes.size}`);

const captainId = randomUUID(); const copilotId = randomUUID();
const captain = await asRole('authenticated', captainId, DB);
const copilot = await asRole('authenticated', copilotId, DB);
let mismatches = 0, playedRooms = 0, rulesFailures = 0;
const failures = [];
const firstRoom = { id: null };
for (const [key, pairs] of classes) {
  const created = await q(captain, 'select room_id, invite_token from public.create_room()');
  if (!created.ok) { failures.push(`create ${key}: ${created.error}`); continue; }
  const roomId = created.rows[0].room_id;
  if (!firstRoom.id) firstRoom.id = roomId;
  const joined = await q(copilot, 'select public.join_room($1) as j', [created.rows[0].invite_token]);
  if (!joined.ok) { failures.push(`join ${key}: ${joined.error}`); continue; }
  let ending = null;
  for (let m = 1; m <= 5; m++) {
    const [cc, pp] = pairs[m - 1];
    await submit(captain, roomId, m, cc);
    const fin = await submit(copilot, roomId, m, pp);
    if (!fin.data || fin.data.revealed !== true) { failures.push(`reveal ${key} m${m}: ${fin.error}`); break; }
    if (m < 5) { const adv = await q(captain, 'select public.advance_mission($1::uuid, $2::int) as m', [roomId, m]); if (!adv.ok) failures.push(`advance ${key}: ${adv.error}`); }
    else ending = fin.data.ending_code;
  }
  playedRooms++;
  // Read back from the database: missions (outcome fields) and decisions (choices), then recompute in JavaScript.
  const missions = (await q(captain, 'select mission_number, outcome_category, collectible_code, revealed from public.missions where room_id = $1 order by mission_number', [roomId])).rows;
  const decisions = (await q(captain, 'select m.mission_number, d.choice, d.user_id from public.decisions d join public.missions m on m.id = d.mission_id where m.room_id = $1 order by m.mission_number', [roomId])).rows;
  const stored = (await q(captain, 'select ending_code from public.rooms where id = $1', [roomId])).rows[0]?.ending_code;
  const byMission = new Map();
  for (const row of decisions) {
    if (!byMission.has(row.mission_number)) byMission.set(row.mission_number, []);
    byMission.get(row.mission_number).push(row.choice);
  }
  const readChoices = [1, 2, 3, 4, 5].map((n) => byMission.get(n) ?? []);
  const expectedRows = missions.map((r) => ({ revealed: r.revealed, outcomeCategory: r.outcome_category, collectibleCode: r.collectible_code }));
  const js = computeEnding({ missions: expectedRows, choices: readChoices.map((c) => (c.length === 2 ? [c[0], c[1]] : [-1, -1])) });
  const expectedFromPairs = computeEnding({ missions: [1, 2, 3, 4, 5].map((n) => { const o = getOutcome(n, pairs[n - 1][0], pairs[n - 1][1]); return { revealed: true, outcomeCategory: o.outcomeCategory, collectibleCode: o.collectibleCode }; }), choices: pairs });
  if (stored !== js) mismatches++;
  if (js !== expectedFromPairs) rulesFailures++;
  if (stored !== ending) failures.push(`${key}: stored ${stored} vs returned ${ending}`);
}
check('R1', `Database ending equals the JavaScript V2 result, for all ${playedRooms} reachable classes`, mismatches === 0 && failures.length === 0,
  `mismatches ${mismatches}; failures ${failures.length} ${failures.slice(0, 2).join(' | ')}`);
check('R2', 'Database retrieval: stored choices and outcomes reproduce the representative choices', rulesFailures === 0, `rule failures ${rulesFailures}`);

// ---- 4b. the four verified manual sequences, played through the RPCs --------------------------------------------
const MANUAL = [
  ['starlight_synchrony', [[3, 1], [0, 0], [0, 0], [0, 0], [0, 0]]],
  ['glorious_detour', [[3, 0], [0, 0], [0, 0], [0, 0], [0, 0]]],
  ['beautifully_unqualified', [[0, 0], [3, 1], [0, 0], [0, 0], [0, 0]]],
  ['questionable_success', [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]]],
];
for (const [expectedCode, pairs] of MANUAL) {
  const created = await q(captain, 'select room_id, invite_token from public.create_room()');
  const roomId = created.rows[0].room_id;
  await q(copilot, 'select public.join_room($1) as j', [created.rows[0].invite_token]);
  let ending = null;
  for (let m = 1; m <= 5; m++) {
    const [cc, pp] = pairs[m - 1];
    await submit(captain, roomId, m, cc);
    const fin = await submit(copilot, roomId, m, pp);
    if (m < 5) await q(captain, 'select public.advance_mission($1::uuid, $2::int) as m', [roomId, m]);
    else ending = fin.data?.ending_code ?? null;
  }
  check(`M-${expectedCode}`, `Manual sequence through RPCs gives ${expectedCode}`, ending === expectedCode, ending);
}

// ---- 5. duplicates, privacy, log, invariant ------------------------------------------------------------------------
const roomD = await q(captain, 'select room_id, invite_token from public.create_room()');
await q(copilot, 'select public.join_room($1) as j', [roomD.rows[0].invite_token]);
const first = await submit(captain, roomD.rows[0].room_id, 1, 1);
const repeat = await submit(captain, roomD.rows[0].room_id, 1, 3);
const count1 = (await su.query('select count(*)::int as n from public.decisions d join public.missions m on m.id = d.mission_id where m.room_id = $1 and d.user_id = $2', [roomD.rows[0].room_id, captainId])).rows[0].n;
check('D1', 'Duplicate submission returns the stored decision and keeps one row', first.data?.already_locked === false && repeat.data?.already_locked === true && repeat.data?.my_choice === 1 && count1 === 1,
  `repeat already_locked=${repeat.data?.already_locked} my_choice=${repeat.data?.my_choice} rows=${count1}`);
const visible = await q(copilot, 'select d.choice from public.decisions d join public.missions m on m.id = d.mission_id where m.room_id = $1 and m.mission_number = 1', [roomD.rows[0].room_id]);
check('S1', 'Sealed-answer privacy: the copilot cannot read the captain\'s unrevealed choice', visible.rows.length === 0, `rows visible to copilot ${visible.rows.length}`);
const guardRoom = firstRoom.id;
const delDec = await su.query("delete from public.decisions d using public.missions m where m.id = d.mission_id and m.room_id = $1 and m.mission_number = 3 and d.user_id = $2 returning d.choice", [guardRoom, captainId]);
let guardError = null;
try { await su.query('select public.compute_ending($1::uuid)', [guardRoom]); } catch (error) { guardError = error.message; }
check('G1', 'Invariant guard: a missing decision raises instead of producing an ending', delDec.rowCount === 1 && guardError !== null && /expected two decisions/.test(guardError), guardError ?? 'no error');
const log = (await su.query("select count(*)::int as n from public.ships_log_entries where room_id = $1 and kind = 'mission' and mission_number = 5", [firstRoom.id])).rows[0].n;
check('L1', 'Ship\'s Log records Mission 5 for a completed room', log === 1, `log entries ${log}`);

// ---- 6. cleanup -----------------------------------------------------------------------------------------------------
await closeAll();
const drop = await admin();
await drop.query(`drop database if exists ${DB}`);
await drop.end();
const failed = results.filter((r) => !r.ok);
console.log(`ending V2 local verification: ${results.length - failed.length}/${results.length} checks, exit ${failed.length ? 1 : 0}`);
process.exit(failed.length ? 1 : 0);
