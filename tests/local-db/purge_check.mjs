// NT-1: 24-hour session expiry, verified with a timestamp fixture on the isolated database (no 24-hour wait).
import { randomUUID } from 'node:crypto';
import { toolRequire } from './env.mjs';
import { admin } from './lib.mjs';
import { PG_HOST, PG_PORT } from './env.mjs';

const pg = toolRequire()('pg');
const DB = 'purge_test';
const CONN = { host: PG_HOST, port: PG_PORT, user: 'postgres' };
const results = [];
const check = (id, label, ok, evidence = '') => { results.push({ id, label, ok: Boolean(ok), evidence }); };
const errMsg = (e) => (e && e.message) || String(e);
const clients = [];
async function conn(database, role = null, userId = null) {
  const c = new pg.Client({ ...CONN, database });
  await c.connect();
  clients.push(c);
  if (role) {
    await c.query('set role ' + role);
    if (userId) await c.query("select set_config('request.jwt.claim.sub', $1, false), set_config('request.jwt.claims', $2, false)",
      [userId, JSON.stringify({ sub: userId, role: 'authenticated' })]);
  }
  return c;
}

const a = await admin();
await a.query(`drop database if exists ${DB}`);
await a.query(`create database ${DB} template legacy_fresh`);
await a.end();

const capId = randomUUID();
const copId = randomUUID();
const cap = await conn(DB, 'authenticated', capId);
const cop = await conn(DB, 'authenticated', copId);
const room = (await cap.query('select * from public.create_room()')).rows[0];
await cop.query('select public.join_room($1)', [room.invite_token]);
for (let m = 1; m <= 5; m += 1) {
  await cap.query('select public.submit_decision($1,$2,$3)', [room.room_id, m, 0]);
  await cop.query('select public.submit_decision($1,$2,$3)', [room.room_id, m, 0]);
  if (m < 5) await cap.query('select public.advance_mission($1,$2)', [room.room_id, m]);
}
const sid = (await cap.query('select public.start_after_hours($1) as s', [room.room_id])).rows[0].s.id;
await cap.query('select public.set_after_hours_consent($1, true, 2, null)', [sid]);
await cop.query('select public.set_after_hours_consent($1, true, 2, null)', [sid]);
const round = (await cap.query('select public.open_round($1, 1, $2, $3, null) as r', [sid, 'fp:nt1-purge', 'standard'])).rows[0].r.round;
await cap.query('select public.seal_answer($1::uuid, 1, $2)', [round.id, 'nt1 private before expiry']);

// Age the session past 24 hours (owner fixture; the RPCs compare created_at with now()).
const owner = await conn(DB);
await owner.query("update after_hours_sessions set created_at = now() - interval '25 hours' where id = $1", [sid]);

const expectRefused = async (label, fn, pattern) => {
  try { await fn(); return `${label}: ACCEPTED`; } catch (e) { return pattern.test(errMsg(e)) ? null : `${label}: ${errMsg(e)}`; }
};
const bad = [];
for (const [label, fn] of [
  ['set_after_hours_level', () => cap.query('select public.set_after_hours_level($1, 3, null, null)', [sid])],
  ['open_round', () => cop.query('select public.open_round($1, 2, $2, $3, null)', [sid, 'fp:nt1-after', 'standard'])],
  ['seal_answer', () => cap.query('select public.seal_answer($1::uuid, 2, $2)', [round.id, 'late'])],
  ['after_hours_reveal', () => cop.query('select public.after_hours_reveal($1::uuid)', [round.id])],
  ['set_after_hours_consent', () => cap.query('select public.set_after_hours_consent($1, true, 2, null)', [sid])],
]) {
  const r = await expectRefused(label, fn, /session_ended/);
  if (r) bad.push(r);
}
check('NT1a', 'Every RPC refuses a session older than 24 hours with session_ended (level, round, seal, reveal, consent)', bad.length === 0, bad.join('; ') || 'all five refused with session_ended');

const visible = (await cop.query('select count(*)::int as n from after_hours_answers')).rows[0].n;
const ownVisible = (await cap.query('select count(*)::int as n from after_hours_answers')).rows[0].n;
check('NT1b', 'RLS hides the answers of an expired session from both players (own answers too)', visible === 0 && ownVisible === 0,
  `copilot sees ${visible}, captain sees ${ownVisible} answer rows`);

// Purge on the next start: the expired session is ended, its rounds and answers are deleted, a new session begins.
const restarted = (await cap.query('select public.start_after_hours($1) as s', [room.room_id])).rows[0].s;
const oldRow = (await owner.query('select status from after_hours_sessions where id = $1', [sid])).rows[0];
const roundsLeft = (await owner.query('select count(*)::int as n from after_hours_rounds where session_id = $1', [sid])).rows[0].n;
const answersLeft = (await owner.query('select count(*)::int as n from after_hours_answers where round_id = $1', [round.id])).rows[0].n;
const fpsLeft = (await owner.query("select count(*)::int as n from after_hours_fingerprints where fingerprint = 'fp:nt1-purge'")).rows[0].n;
check('NT1c', 'start_after_hours purges the expired session: status ended, rounds and answers deleted, fingerprint kept, a new session starts',
  oldRow.status === 'ended' && roundsLeft === 0 && answersLeft === 0 && restarted.id !== sid && restarted.status === 'consent' && fpsLeft === 1,
  `old status=${oldRow.status}; rounds=${roundsLeft}; answers=${answersLeft}; fingerprint kept=${fpsLeft === 1}; new session status=${restarted.status}`);

await owner.end();
for (const c of clients) await c.end().catch(() => {});

for (const r of results) console.log(`${r.id}\t${r.ok ? 'Pass' : 'FAIL'}\t${r.label}\t${r.evidence}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`PURGE (NT-1): ${failed === 0 ? 'PASSED' : 'NOT PASSED'} (${results.length - failed}/${results.length} checks)`);
process.exit(failed === 0 ? 0 : 1);
