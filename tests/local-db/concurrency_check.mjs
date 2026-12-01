// Controlled concurrency on the isolated database. Each scenario holds one transaction open on a session row lock while a
// second request starts, then confirms the second request is really waiting (pg_stat_activity wait_event_type = 'Lock' and
// pg_blocking_pids) before the first transaction commits. The evidence is recorded, not assumed.
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { toolRequire } from './env.mjs';
import { admin } from './lib.mjs';
import { REPO, PG_HOST, PG_PORT } from './env.mjs';

const pg = toolRequire()('pg');
const DB = 'conc_test';
const CONN = { host: PG_HOST, port: PG_PORT, user: 'postgres', database: DB };
const results = [];
const opened = [];
const check = (id, label, ok, evidence = '') => { results.push({ id, label, ok: Boolean(ok), evidence }); console.error(id, ok ? 'pass' : 'FAIL'); };
const errMsg = (e) => (e instanceof Error ? e.message : (e && e.message) || '');

async function conn(role = null, userId = null) {
  const c = new pg.Client(CONN);
  await c.connect();
  opened.push(c);
  if (role) {
    await c.query('set role ' + role);
    if (userId) await c.query("select set_config('request.jwt.claim.sub', $1, false), set_config('request.jwt.claims', $2, false)",
      [userId, JSON.stringify({ sub: userId, role: 'authenticated' })]);
  }
  return c;
}
async function fresh() {
  const a = new pg.Client({ ...CONN, database: 'postgres' });
  await a.connect();
  await a.query(`drop database if exists ${DB}`);
  await a.query(`create database ${DB} template legacy_fresh`);
  await a.end();
}
const pidOf = async (c) => (await c.query('select pg_backend_pid() as p')).rows[0].p;
async function waitingOn(monitor, pid, blockerPid, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const r = await monitor.query('select wait_event_type, wait_event, pg_blocking_pids($1) as blockers from pg_stat_activity where pid = $1', [pid]);
    if (r.rows[0] && r.rows[0].wait_event_type === 'Lock' && r.rows[0].blockers.includes(blockerPid)) return r.rows[0];
    await new Promise((res) => setTimeout(res, 20));
  }
  return null;
}
async function userOf(roomId, role) {
  const c = await conn();
  const r = (await c.query('select user_id from players where room_id = $1 and role = $2', [roomId, role])).rows[0].user_id;
  return r;
}
async function room() {
  const capId = randomUUID();
  const copId = randomUUID();
  const cap = await conn('authenticated', capId);
  const cop = await conn('authenticated', copId);
  const r = (await cap.query('select * from public.create_room()')).rows[0];
  await cop.query('select public.join_room($1)', [r.invite_token]);
  for (let m = 1; m <= 5; m += 1) {
    await cap.query('select public.submit_decision($1,$2,$3)', [r.room_id, m, 0]);
    await cop.query('select public.submit_decision($1,$2,$3)', [r.room_id, m, 0]);
    if (m < 5) await cap.query('select public.advance_mission($1,$2)', [r.room_id, m]);
  }
  return { roomId: r.room_id, capId, copId, cap, cop };
}
// Post-migration session: both players confirm at a shared level (Spicy needs p_confirm_spicy).
async function activeSession(p, level) {
  const s = (await p.cap.query('select public.start_after_hours($1) as s', [p.roomId])).rows[0].s;
  const conf = level === 4 ? true : null;
  await p.cap.query('select public.set_after_hours_consent($1, true, $2, $3)', [s.id, level, conf]);
  await p.cop.query('select public.set_after_hours_consent($1, true, $2, $3)', [s.id, level, conf]);
  return s.id;
}
async function openRound(c, sid, n, fp, kind = 'standard') {
  return (await c.query('select public.open_round($1,$2,$3,$4,null) as r', [sid, n, fp, kind])).rows[0].r;
}
async function snapState(sid, roundId) {
  const c = await conn();
  const s = (await c.query('select status, captain_level, copilot_level, captain_spicy_consent, copilot_spicy_consent from after_hours_sessions where id = $1', [sid])).rows[0];
  const r = roundId ? (await c.query('select level, revealed, skipped, captain_sealed, copilot_sealed from after_hours_rounds where id = $1', [roundId])).rows[0] : null;
  const answers = roundId ? (await c.query('select count(*)::int as n from after_hours_answers where round_id = $1', [roundId])).rows[0].n : 0;
  return { s, r, answers };
}

// C1. Withdrawal holds the session lock first; the final seal waits for it and then runs.
async function c1() {
  const p = await room();
  const sid = await activeSession(p, 4);
  const round = await openRound(p.cap, sid, 1, 'fp:c1-round');
  await p.cap.query('select public.seal_answer($1::uuid, 1, $2)', [round.round.id, 'c1 captain private']);
  const withdraw = await conn('authenticated', p.copId);
  const seal = await conn('authenticated', p.copId);
  const wpid = await pidOf(withdraw);
  const spid = await pidOf(seal);
  const monitor = await conn();
  await withdraw.query('begin');
  await withdraw.query('select public.set_after_hours_level($1, 3)', [sid]);
  let sealResult = null;
  const pending = seal.query('select public.seal_answer($1::uuid, 2, $2)', [round.round.id, 'c1 copilot final'])
    .then((r) => { sealResult = { ok: true, r: r.rows[0] }; }, (e) => { sealResult = { ok: false, error: errMsg(e) }; });
  const wait = await waitingOn(monitor, spid, wpid);
  const evidence = wait ? `final seal (pid ${spid}) waits on the withdrawal (pid ${wpid}), wait_event_type=${wait.wait_event_type}` : 'no lock wait observed';
  await withdraw.query('commit');
  await pending;
  const after = await snapState(sid, round.round.id);
  check('C1', 'Withdrawal locks first: the final seal really waits, then is refused (wrong_round); the round closes, no answer survives and no reveal happens',
    !!wait && !sealResult.ok && /wrong_round/.test(sealResult.error) && after.r.skipped === true && after.r.revealed === true && after.answers === 0,
    `${evidence}; seal after commit: ${sealResult.ok ? 'ok' : sealResult.error}; round skipped=${after.r.skipped} revealed=${after.r.revealed} answers=${after.answers}`);
}

// C2. The final seal holds the session lock and completes the reveal first; the withdrawal then waits and runs after it.
async function c2() {
  const p = await room();
  const sid = await activeSession(p, 4);
  const round = await openRound(p.cap, sid, 1, 'fp:c2-round');
  await p.cap.query('select public.seal_answer($1::uuid, 1, $2)', [round.round.id, 'c2 captain private']);
  const seal = await conn('authenticated', p.copId);
  const withdraw = await conn('authenticated', p.copId);
  const spid = await pidOf(seal);
  const wpid = await pidOf(withdraw);
  const monitor = await conn();
  await seal.query('begin');
  const finalSeal = await seal.query('select public.seal_answer($1::uuid, 2, $2) as r', [round.round.id, 'c2 copilot final']);
  let withdrawResult = null;
  const pending = withdraw.query('select public.set_after_hours_level($1, 3)', [sid])
    .then(() => { withdrawResult = { ok: true }; }, (e) => { withdrawResult = { ok: false, error: errMsg(e) }; });
  const wait = await waitingOn(monitor, wpid, spid);
  const evidence = wait ? `withdrawal (pid ${wpid}) waits on the final seal (pid ${spid}), wait_event_type=${wait.wait_event_type}` : 'no lock wait observed';
  await seal.query('commit');
  await pending;
  const after = await snapState(sid, round.round.id);
  check('C2', 'Final seal first: it reveals the round; the withdrawal then waits and runs; the revealed round keeps both answers and its visibility',
    !!wait && withdrawResult.ok === true && finalSeal.rows[0].r.revealed === true && after.r.revealed === true && after.r.skipped === false
      && after.answers === 2 && after.s.captain_spicy_consent === false && after.s.copilot_spicy_consent === false,
    `${evidence}; reveal committed by the seal (revealed=${finalSeal.rows[0].r.revealed}); after the withdrawal: revealed=${after.r.revealed} skipped=${after.r.skipped} answers=${after.answers}; both flags cleared=${after.s.captain_spicy_consent === false && after.s.copilot_spicy_consent === false}`);
}

// C3. Category change and round creation on one session, in both orders.
async function c3(order) {
  const p = await room();
  const sid = await activeSession(p, 2);
  const change = await conn('authenticated', p.capId);
  const cpid = await pidOf(change);
  const opid = await pidOf(p.cop);
  const monitor = await conn();
  let line;
  if (order === 'change-first') {
    await change.query('begin');
    await change.query('select public.set_after_hours_level($1, 3)', [sid]);
    let opened0 = null;
    const pending = p.cop.query('select public.open_round($1, 1, $2, $3, null)', [sid, 'fp:c3-change-first', 'standard'])
      .then(() => { opened0 = { ok: true }; }, (e) => { opened0 = { ok: false, error: errMsg(e) }; });
    const wait = await waitingOn(monitor, opid, cpid);
    await change.query('commit');
    await pending;
    const rounds = (await (await conn()).query('select count(*)::int as n from after_hours_rounds where session_id = $1', [sid])).rows[0].n;
    check('C3a', 'Category change first: a concurrent round open waits, then is refused with category_mismatch; no round is created',
      !!wait && !opened0.ok && /category_mismatch/.test(opened0.error) && rounds === 0,
      `${wait ? `open (pid ${opid}) waits on the change (pid ${cpid}), wait_event_type=${wait.wait_event_type}` : 'no lock wait observed'}; open after commit: ${opened0.ok ? 'ok' : opened0.error}; rounds=${rounds}`);
  } else {
    await p.cop.query('begin');
    const created = await p.cop.query('select public.open_round($1, 1, $2, $3, null) as r', [sid, 'fp:c3-open-first', 'standard']);
    let changed = null;
    const pending = change.query('select public.set_after_hours_level($1, 3)', [sid])
      .then(() => { changed = { ok: true }; }, (e) => { changed = { ok: false, error: errMsg(e) }; });
    const wait = await waitingOn(monitor, cpid, opid);
    await p.cop.query('commit');
    await pending;
    const round = (await (await conn()).query('select level from after_hours_rounds where session_id = $1 and round_number = 1', [sid])).rows[0];
    check('C3b', 'Round open first: the concurrent category change waits, then succeeds; the round keeps the agreed category it was opened with',
      !!wait && created.rows[0].r.round.level === 2 && round.level === 2 && changed.ok === true,
      `${wait ? `change (pid ${cpid}) waits on the open (pid ${opid}), wait_event_type=${wait.wait_event_type}` : 'no lock wait observed'}; round level=${round.level}; change after commit: ${changed.ok ? 'ok' : changed.error}`);
  }
  await change.end();
  await monitor.end();
}

// C4. Duplicate concurrent opens and seals stay idempotent. Lock waits are sampled during the burst.
async function c4() {
  const p = await room();
  const sid = await activeSession(p, 2);
  const monitor = await conn();
  let maxWaiting = 0;
  let sampling = true;
  const sampler = (async () => {
    while (sampling) {
      const r = await monitor.query("select count(*)::int as n from pg_stat_activity where datname = $1 and wait_event_type = 'Lock'", [DB]);
      maxWaiting = Math.max(maxWaiting, r.rows[0].n);
      await new Promise((res) => setTimeout(res, 2));
    }
  })();
  const burst = (n, fn) => Promise.all(Array.from({ length: n }, (_, i) => (async () => {
    const c = await conn('authenticated', i % 2 ? p.capId : p.copId);
    try { return { ok: true, r: await fn(c, i) }; } catch (e) { return { ok: false, error: errMsg(e) }; } finally { await c.end(); }
  })()));
  const opens = await burst(8, (c) => c.query('select public.open_round($1, 1, $2, $3, null) as r', [sid, 'fp:c4-dup', 'standard']).then((x) => x.rows[0].r));
  const rounds = (await (await conn()).query('select count(*)::int as n from after_hours_rounds where session_id = $1 and round_number = 1', [sid])).rows[0].n;
  const fps = (await (await conn()).query("select count(*)::int as n from after_hours_fingerprints where fingerprint = 'fp:c4-dup'")).rows[0].n;
  const rid = (await (await conn()).query('select id from after_hours_rounds where session_id = $1 and round_number = 1', [sid])).rows[0].id;
  const seals = await burst(6, (c) => c.query('select public.seal_answer($1::uuid, 1, $2) as r', [rid, 'c4 captain dup']).then((x) => x.rows[0].r));
  sampling = false;
  await sampler;
  const answers = (await (await conn()).query('select count(*)::int as n from after_hours_answers where round_id = $1', [rid])).rows[0].n;
  const openErrors = opens.filter((x) => !x.ok).map((x) => x.error);
  const sealErrors = seals.filter((x) => !x.ok).map((x) => x.error);
  check('C4', 'Duplicate concurrent opens (8) and seals (6) keep one round, one fingerprint and one answer per player; lock contention observed',
    rounds === 1 && fps === 1 && answers === 2 && openErrors.every((e) => /duplicate_prompt|wrong_round/.test(e)) && sealErrors.every((e) => /wrong_round|already/.test(e) || e === '')
      && maxWaiting >= 1,
    `opens: ${opens.length - openErrors.length} ok, refused ${openErrors.length} (${[...new Set(openErrors)].join(',') || 'none'}); rounds=${rounds} fingerprints=${fps}; seals: ${seals.length - sealErrors.length} ok, refused ${sealErrors.length}; answers=${answers}; max sessions waiting on a Lock during the bursts=${maxWaiting}`);
  await monitor.end();
}

// C5. Stale pre-migration writers. The exact sql/05 function text is reinstated under stale_* names in this scratch database
// only. This runs the old bodies after the migration. It does not reproduce a call that loaded its body before commit.
function staleBody(name) {
  const text = readFileSync(`${REPO}/sql/05_after_hours.sql`, 'utf8');
  const start = text.indexOf(`create or replace function public.${name}(`);
  if (start < 0) throw new Error(`no ${name} in sql/05`);
  const end = text.indexOf('$$;', text.indexOf('as $$', start)) + 3;
  const renamed = text.slice(start, end).replaceAll(`public.${name}(`, `public.stale_${name}(`);
  return renamed + `\ngrant execute on function public.stale_${name}(${name === 'set_after_hours_level' ? 'uuid, integer' : name === 'set_after_hours_consent' ? 'uuid, boolean, integer' : name === 'open_round' ? 'uuid, integer, text, text, text' : 'uuid, integer, text, integer, text'}) to authenticated;`;
}
async function c5() {
  const admin0 = await conn();
  for (const name of ['set_after_hours_consent', 'set_after_hours_level', 'open_round', 'seal_answer']) await admin0.query(staleBody(name));

  // S1 (room A): a stale consent cannot activate a Spicy session that lacks both confirmations.
  const a = await room();
  const sa = (await a.cap.query('select public.start_after_hours($1) as s', [a.roomId])).rows[0].s;
  await a.cap.query('select public.stale_set_after_hours_consent($1, true, 4)', [sa.id]);
  let activateErr = null;
  try { await a.cop.query('select public.stale_set_after_hours_consent($1, true, 4)', [sa.id]); } catch (e) { activateErr = errMsg(e); }
  const stA = await snapState(sa.id, null);
  check('C5a', 'Stale sql/05 consent cannot activate a Spicy session without both confirmations (G2)',
    /no_consent/.test(activateErr || '') && stA.s.status === 'consent', `stale activation: ${activateErr}; status after: ${stA.s.status}`);
  let openErr = null;
  try { await a.cap.query('select public.stale_open_round($1, 1, $2, $3, null)', [sa.id, 'fp:c5-stale-open', 'standard']); } catch (e) { openErr = errMsg(e); }
  check('C5b', 'Stale open_round cannot create a round in a session that is not active (G1)',
    /no_consent/.test(openErr || '') && (await admin0.query('select count(*)::int as n from after_hours_rounds where session_id = $1', [sa.id])).rows[0].n === 0,
    `stale open: ${openErr}`);

  // S2 (room B): picks 3 and 2 on an active session. A stale open must not create a round (G1, any category).
  const b = await room();
  const sbid = await activeSession(b, 2);
  await b.cap.query('select public.set_after_hours_level($1, 3)', [sbid]);
  let mismatchErr = null;
  try { await b.cop.query('select public.stale_open_round($1, 1, $2, $3, null)', [sbid, 'fp:c5-stale-mismatch', 'standard']); } catch (e) { mismatchErr = errMsg(e); }
  check('C5c', 'Stale open_round cannot create a round while the picks differ (G1, non-Spicy category)',
    /category_mismatch/.test(mismatchErr || '') && (await admin0.query('select count(*)::int as n from after_hours_rounds where session_id = $1', [sbid])).rows[0].n === 0,
    `stale open with picks 3 and 2: ${mismatchErr}`);

  // S3 (room C): a Spicy round with an answer, then a stale two-argument level change. Flags clear and the round closes (G3).
  const c = await room();
  const sc = await activeSession(c, 4);
  const roundC = await openRound(c.cap, sc, 1, 'fp:c5-spicy');
  await c.cap.query('select public.seal_answer($1::uuid, 1, $2)', [roundC.round.id, 'c5 private']);
  await c.cop.query('select public.stale_set_after_hours_level($1, 1)', [sc]);
  const stC = await snapState(sc, roundC.round.id);
  check('C5d', 'Stale two-argument level change away from 4 clears both Spicy flags and closes the unrevealed round with its answer (G3)',
    stC.s.captain_spicy_consent === false && stC.s.copilot_spicy_consent === false && stC.r.skipped === true && stC.answers === 0,
    `flags ${stC.s.captain_spicy_consent}/${stC.s.copilot_spicy_consent}; round skipped=${stC.r.skipped}; answers=${stC.answers}`);
  let staleSeal = null;
  try { await c.cap.query('select public.stale_seal_answer($1::uuid, 2, $2)', [roundC.round.id, 'late stale seal']); } catch (e) { staleSeal = errMsg(e); }
  check('C5e', 'A stale seal on the closed round is refused and adds no answer', /wrong_round/.test(staleSeal || '') && (await snapState(sc, roundC.round.id)).answers === 0,
    `stale seal: ${staleSeal}`);
  let staleOpen = null;
  try { await c.cop.query('select public.stale_open_round($1, 2, $2, $3, null)', [sc, 'fp:c5-after-withdrawal', 'standard']); } catch (e) { staleOpen = errMsg(e); }
  check('C5f', 'A stale open after the withdrawal is refused (the picks differ and the flags are off)',
    /category_mismatch|no_consent/.test(staleOpen || '') && (await admin0.query('select count(*)::int as n from after_hours_rounds where session_id = $1', [sc])).rows[0].n === 1,
    `stale open: ${staleOpen}`);
  await admin0.end();
}

// C6. A writer running as the table owner (what any stale definer body would do). Closed rounds must stay closed.
async function c6() {
  const owner = await conn();
  const row = (await owner.query('select id from after_hours_rounds where skipped = true and revealed = true limit 1')).rows[0];
  const probes = {
    'G5 un-skip': () => owner.query('update after_hours_rounds set skipped = false where id = $1', [row.id]),
    'G5 un-reveal': () => owner.query('update after_hours_rounds set revealed = false where id = $1', [row.id]),
    'G5 seal flag on a closed round': () => owner.query('update after_hours_rounds set captain_sealed = true where id = $1', [row.id]),
    'G4 answer into a closed round': () => owner.query('insert into after_hours_answers (round_id, user_id, answer_choice) values ($1, $2, 0)', [row.id, randomUUID()]),
  };
  const outcome = {};
  for (const [label, fn] of Object.entries(probes)) {
    try { await fn(); outcome[label] = 'ACCEPTED'; } catch (e) { outcome[label] = errMsg(e); }
  }
  check('C6', 'A closed round cannot reopen or receive a seal or answer, even from a writer running as the table owner (G4, G5)',
    Object.values(outcome).every((v) => v !== 'ACCEPTED'), JSON.stringify(outcome));
  await owner.end();
}

async function main() {
  await fresh();
  await c1();
  await c2();
  await c3('change-first');
  await c3('open-first');
  await c4();
  await c5();
  await c6();
  console.log('ID\tRESULT\tLABEL\tEVIDENCE');
  for (const r of results) console.log(`${r.id}\t${r.ok ? 'Pass' : 'FAIL'}\t${r.label}\t${r.evidence}`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`CONCURRENCY AND STALE WRITERS: ${failed === 0 ? 'PASSED' : 'NOT PASSED'} (${results.length - failed}/${results.length} checks)`);
  return failed === 0 ? 0 : 1;
}

main().then((code) => process.exit(code), (e) => { console.error('harness error:', errMsg(e) || e); process.exit(2); });
