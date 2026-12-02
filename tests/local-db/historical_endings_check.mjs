// Isolated regression fixture for historical ending compatibility (V1 stored endings vs the V2 rule).
// Local throwaway cluster only. Builds a scratch database from preflight_core (sql/01 to 04 and seed, V1 installed) and
// creates completed rooms through the real RPCs:
//   A  V1 room whose journey gives a different V2 result        (completed while V1 is installed)
//   B  V2 room on the same journey as A                          (completed after sql/10)
//   C  V2 room on the Starlight sequence (V1 and V2 differ)      (completed after sql/10)
//   D  V1 room on journey A, after rollback to sql/04            (completed after rollback)
//   E  negative control: a V2 room whose stored code is corrupted to match neither rule
// Then runs the release preflight block 2B exactly as it is written in docs/release/production_preflight.sql.
// Exit 0 means: stored endings are classified correctly and only E is reported as a defect.
// Usage: AIRLOCK_TOOLS_DIR=... AIRLOCK_LOCAL_PG_PORT=54329 node tests/local-db/historical_endings_check.mjs
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { admin, asRole, connectDb, closeAll, runRepoFile } from './lib.mjs';
import { REPO } from './env.mjs';

const DB = 'hist_fixture';
const TEMPLATE = 'preflight_core';
const { getOutcome } = await import(pathToFileURL(join(REPO, 'js/content/outcomes.js')).href);
const { computeEnding } = await import(pathToFileURL(join(REPO, 'js/content/endings.js')).href);
const results = [];
const check = (id, label, ok, evidence = '') => {
  results.push({ id, ok: Boolean(ok) });
  console.log(`${id}\t${ok ? 'Pass' : 'FAIL'}\t${label}\t${String(evidence).slice(0, 200)}`);
};

// V1 (sql/04) rule, written from the committed SQL: harmony >= 3, then special >= 2, then chaos >= 3, else fallback.
function v1Ending(missions) {
  const h = missions.filter((m) => m.outcomeCategory === 'harmony').length;
  const c = missions.filter((m) => m.outcomeCategory === 'chaos').length;
  const s = missions.filter((m) => m.collectibleCode === 'emergency_chocolate' || m.collectibleCode === 'golden_ticket').length;
  if (h >= 3) return 'starlight_synchrony';
  if (s >= 2) return 'glorious_detour';
  if (c >= 3) return 'beautifully_unqualified';
  return 'questionable_success';
}
const journeyOf = (pairs) => pairs.map(([cc, pp], i) => { const o = getOutcome(i + 1, cc, pp); return { revealed: true, outcomeCategory: o.outcomeCategory, collectibleCode: o.collectibleCode }; });

// Find a journey where V1 and V2 differ (uniform enumeration; first hit).
let journeyA = null;
for (let n = 0; n < 16 ** 5 && !journeyA; n++) {
  let x = n; const pairs = [];
  for (let m = 0; m < 5; m++) { const pr = x % 16; x = Math.floor(x / 16); pairs.push([Math.floor(pr / 4), pr % 4]); }
  const missions = journeyOf(pairs);
  if (v1Ending(missions) !== computeEnding({ missions, choices: pairs })) journeyA = pairs;
}
const JOURNEY_STARLIGHT = [[3, 1], [0, 0], [0, 0], [0, 0], [0, 0]];   // V2 Starlight; V1 Glorious (differs)
console.log(`journey A (V1 != V2): ${JSON.stringify(journeyA)}; V1 ${v1Ending(journeyOf(journeyA))}, V2 ${computeEnding({ missions: journeyOf(journeyA), choices: journeyA })}`);

// ---- scratch database ----------------------------------------------------------------------------------------------
const a = await admin();
await a.query(`drop database if exists ${DB}`);
await a.query(`create database ${DB} template ${TEMPLATE}`);
await a.end();
const su = await connectDb(DB);
const captainId = randomUUID(); const copilotId = randomUUID();
const captain = await asRole('authenticated', captainId, DB);
const copilot = await asRole('authenticated', copilotId, DB);

async function play(pairs) {
  const created = (await captain.tx('select room_id, invite_token from public.create_room()')).rows[0];
  await copilot.tx('select public.join_room($1) as j', [created.invite_token]);
  let ending = null;
  for (let m = 1; m <= 5; m++) {
    const [cc, pp] = pairs[m - 1];
    await captain.tx('select public.submit_decision($1::uuid, $2::int, $3::int) as r', [created.room_id, m, cc]);
    const fin = (await copilot.tx('select public.submit_decision($1::uuid, $2::int, $3::int) as r', [created.room_id, m, pp])).rows[0].r;
    if (m < 5) await captain.tx('select public.advance_mission($1::uuid, $2::int) as m', [created.room_id, m]);
    else ending = fin.ending_code;
  }
  return { roomId: created.room_id, ending };
}
const storedOf = async (roomId) => (await su.query('select ending_code from public.rooms where id = $1', [roomId])).rows[0].ending_code;

// A: completed while V1 is installed.
const roomA = await play(journeyA);
check('H1', 'A: V1 room completes with the V1 ending (installed function is V1)', roomA.ending === v1Ending(journeyOf(journeyA)), roomA.ending);

// Install V2.
await runRepoFile(su, 'sql/10_compute_ending_v2.sql');
const roomB = await play(journeyA);
const roomC = await play(JOURNEY_STARLIGHT);
check('H2', 'B and C: V2 rooms complete with V2 endings on journeys where V1 differs',
  roomB.ending === computeEnding({ missions: journeyOf(journeyA), choices: journeyA }) && roomC.ending === 'starlight_synchrony',
  `B ${roomB.ending}, C ${roomC.ending}`);
check('H3', 'A (completed before V2) keeps its V1 stored ending after sql/10', (await storedOf(roomA.roomId)) === roomA.ending, await storedOf(roomA.roomId));

// E: negative control. Stored code matches neither rule for its journey.
const roomE = await play(JOURNEY_STARLIGHT);
const neither = ['questionable_success', 'glorious_detour', 'beautifully_unqualified', 'starlight_synchrony']
  .find((code) => code !== v1Ending(journeyOf(JOURNEY_STARLIGHT)) && code !== roomE.ending);
await su.query('update public.rooms set ending_code = $2 where id = $1', [roomE.roomId, neither]);

// Read the current block 2B from the release preflight (exactly as written).
const preflight = readFileSync(join(REPO, 'docs/release/production_preflight.sql'), 'utf8');
const block2B = preflight.slice(preflight.indexOf('-- 2B (run if'), preflight.indexOf('-- 2C (run if'));
const runBlock2B = async () => {
  const res = await su.query(block2B); // runs exactly as written (it contains its own BEGIN READ ONLY and ROLLBACK)
  return res.filter((r) => Array.isArray(r.rows) && r.rows.length).pop().rows[0].result;
};
const block2bRows = await runBlock2B();
console.log('block 2B output (V2 installed):', JSON.stringify(block2bRows));

// Rollback to V1 (historical sql/04), then a V1 room D on journey A.
await runRepoFile(su, 'sql/04_compute_ending.sql');
const roomD = await play(journeyA);
check('H4', 'D: V1 room after rollback completes with the V1 ending', roomD.ending === v1Ending(journeyOf(journeyA)), roomD.ending);

// ---- expected classification --------------------------------------------------------------------------------------
const v1A = v1Ending(journeyOf(journeyA));
const v2A = computeEnding({ missions: journeyOf(journeyA), choices: journeyA });
const v1S = v1Ending(journeyOf(JOURNEY_STARLIGHT));
const expected = { same_under_both: 0, matches_v2: 2, matches_v1_historical: 2, matches_neither_defect: 1 };
const finalRows = await runBlock2B().catch((e) => ({ error: e.message }));
console.log('block 2B output (V1 installed, after rollback):', JSON.stringify(finalRows));
check('H5', 'Block 2B classifies the fixture: V2-only 2, V1 historical 2, same 0, defect 1 (E)',
  finalRows.matches_v2_only === expected.matches_v2 && finalRows.matches_v1_historical === expected.matches_v1_historical
  && finalRows.same_under_v1_and_v2 === expected.same_under_both && finalRows.matches_neither_defect === expected.matches_neither_defect,
  JSON.stringify(finalRows).slice(0, 200));
check('H6', 'Block 2B reports only the corrupted room E as a defect', Array.isArray(finalRows.defect_room_ids) && finalRows.defect_room_ids.length === 1 && finalRows.defect_room_ids[0] === roomE.roomId, JSON.stringify(finalRows.defect_room_ids));
check('H7', 'Historical stored endings were never recomputed (A and D still hold their V1 codes)',
  (await storedOf(roomA.roomId)) === v1A && (await storedOf(roomD.roomId)) === v1A, `A ${await storedOf(roomA.roomId)} D ${await storedOf(roomD.roomId)}`);

// Clean up the scratch database.
await closeAll();
const drop = await admin();
await drop.query(`drop database if exists ${DB}`);
await drop.end();
const failed = results.filter((r) => !r.ok);
console.log(`historical ending fixture: ${results.length - failed.length}/${results.length} checks, exit ${failed.length ? 1 : 0}`);
process.exit(failed.length ? 1 : 0);
