// Live check of the deployed submit_decision repeat-submit contract and completed-room behaviour, on the approved
// disposable project only. Creates one room and two anonymous users, then completes the five missions.
// Gated: runs only with LIVE_SUBMIT_CHECK=1 (it writes). Prints PASS/FAIL per check, exits 0 only when all pass.
// Usage: LIVE_SUBMIT_CHECK=1 node tests/sql/live_submit_repeat_check.mjs
import { approvedPublicConfig, repoRequire, makeRecorder, EVIDENCE_DIR } from '../browser/browser_env.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

if (process.env.LIVE_SUBMIT_CHECK !== '1') {
  console.error('Refusing to write: set LIVE_SUBMIT_CHECK=1 to run this live check.');
  process.exit(2);
}
const { url, anon } = approvedPublicConfig(); // throws unless the approved disposable project is configured
const { createClient } = repoRequire()('@supabase/supabase-js');
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const { rows, record } = makeRecorder();
const log = [];

async function actor(label) {
  const client = createClient(url, anon, options);
  const { error } = await client.auth.signInAnonymously();
  if (error) throw new Error(`${label} sign-in failed: ${error.message}`);
  return client;
}
const rpc = async (client, fn, args) => {
  const { data, error } = await client.rpc(fn, args);
  // Only decision-shape fields are logged. create_room and join_room responses carry invite material, so they are never logged.
  const keepData = fn === 'submit_decision' || fn === 'advance_mission';
  log.push({ fn, ok: !error, data: keepData && !error ? data : null, error: error?.message ?? null });
  return { data, error };
};

async function main() {
  const captain = await actor('captain');
  const copilot = await actor('copilot');
  const created = await rpc(captain, 'create_room', {});
  if (created.error) throw new Error(`create_room: ${created.error.message}`);
  const room = Array.isArray(created.data) ? created.data[0] : created.data;
  const joined = await rpc(copilot, 'join_room', { p_token: room.invite_token });
  record('S0', 'Fixture: one room, two anonymous players joined', !joined.error, joined.error?.message ?? 'joined');
  const roomId = room.room_id;

  let repeatOk = true;
  let repeatEvidence = [];
  for (let m = 1; m <= 5; m += 1) {
    const first = await rpc(captain, 'submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 0 });
    const repeatUnrevealed = await rpc(captain, 'submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 2 });
    const partner = await rpc(copilot, 'submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 1 });
    const repeatRevealed = await rpc(captain, 'submit_decision', { p_room_id: roomId, p_mission_number: m, p_choice: 3 });
    const shapes = [first, repeatUnrevealed, partner, repeatRevealed];
    const noErrors = shapes.every((r) => !r.error);
    const repeatLocked = repeatUnrevealed.data?.already_locked === true && repeatRevealed.data?.already_locked === true;
    repeatOk = repeatOk && noErrors && repeatLocked;
    repeatEvidence.push({ mission: m, keys: Object.keys(repeatUnrevealed.data ?? {}), revealedKeys: Object.keys(repeatRevealed.data ?? {}) });
    if (m < 5) {
      const adv = await rpc(captain, 'advance_mission', { p_room_id: roomId, p_expected_mission: m });
      if (adv.error) throw new Error(`advance_mission ${m}: ${adv.error.message}`);
    }
  }
  record('S1', 'Repeat submit (unrevealed and after reveal) returns already_locked without error, every mission',
    repeatOk, JSON.stringify(repeatEvidence).slice(0, 300));

  // Completed room: a repeat for the revealed final mission is the expected already_locked path, not a defect.
  const finalRepeat = await rpc(copilot, 'submit_decision', { p_room_id: roomId, p_mission_number: 5, p_choice: 0 });
  record('S2', 'Completed room: repeat submit for revealed mission 5 returns already_locked (not an error)',
    !finalRepeat.error && finalRepeat.data?.already_locked === true, finalRepeat.error?.message ?? JSON.stringify(finalRepeat.data));

  // Completed room: a new mission number is an invalid operation and should be rejected.
  const invalid = await rpc(captain, 'submit_decision', { p_room_id: roomId, p_mission_number: 6, p_choice: 0 });
  record('S3', 'Completed room: out-of-range new mission is rejected (expected invalid operation)',
    Boolean(invalid.error), invalid.error?.message ?? 'no error returned');

  const dir = join(EVIDENCE_DIR, 'submit-repeat');
  mkdirSync(dir, { recursive: true });
  // The log holds RPC names and result shapes only (no tokens, keys or room secrets).
  writeFileSync(join(dir, 'results.json'), JSON.stringify({ roomIdPrefix: String(roomId).slice(0, 8), rows, log }, null, 2));
  console.log(`evidence: ${join(dir, 'results.json')}`);
  console.log(`room prefix ${String(roomId).slice(0, 8)}; checks ${rows.length}; pass ${rows.filter((r) => r.ok).length}`);
  return rows.every((r) => r.ok === true) ? 0 : 1;
}

main().then((code) => process.exit(code), (error) => {
  console.error('harness error:', error.message);
  process.exit(2);
});
