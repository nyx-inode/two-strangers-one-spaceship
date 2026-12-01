// Static guard on the live AIRLOCK suites. It reads the test source only and runs no network call. It keeps the acceptance
// rules in place: a missing prerequisite is NOT RUN (never a silent skip that reads as a pass), Blocked fails the run, and
// the legacy-skip branch that masked prediction and pressure regressions stays removed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const acceptance = readFileSync(new URL('../sql/after_hours_acceptance.test.js', import.meta.url), 'utf8');
const layerA = readFileSync(new URL('../sql/after_hours.test.js', import.meta.url), 'utf8');

test('no live suite uses a bare pending skip for a missing prerequisite (it must say NOT RUN)', () => {
  for (const source of [acceptance, layerA]) {
    assert.doesNotMatch(source, /t\.skip\('pending user SQL application/);
    assert.match(source, /notRun\(t, /);
  }
});

test('AIRLOCK_LIVE_ACCEPTANCE=1 turns a missing target or prerequisite into a failure', () => {
  for (const source of [acceptance, layerA]) {
    assert.match(source, /const REQUIRED = process\.env\.AIRLOCK_LIVE_ACCEPTANCE === '1';/);
    assert.match(source, /if \(REQUIRED\) assert\.fail\(`NOT RUN \(required\)/);
  }
  assert.match(acceptance, /if \(!configured\) assert\.fail\('NOT RUN \(required\): no approved live target is configured'\);/);
  assert.match(layerA, /if \(!configured\) assert\.fail\('NOT RUN \(required\): no approved live target is configured'\);/);
});

test('the acceptance verdict fails on Fail, Blocked and NOT RUN, and never counts a skip as a pass', () => {
  assert.match(acceptance, /const notPassed = matrix\.filter\(\(row\) => row\.status !== 'Pass' && row\.status !== 'Not Tested'\);/);
  assert.match(acceptance, /assert\.deepEqual\(\s*notPassed\.map/);
  assert.doesNotMatch(acceptance, /status === 'Fail'\)\.map/, 'the old fail-only filter is gone');
});

test('the legacy skip that masked prediction and pressure regressions is removed', () => {
  assert.doesNotMatch(layerA, /legacyStillActive/);
  assert.match(layerA, /assert\.equal\(copilotSeal\.pressure, 0/);
  assert.match(layerA, /assert\.equal\(storedPressure\.pressure, 0/);
  assert.match(layerA, /assert\.ok\(persisted\.every\(\(row\) => row\.prediction_choice === null && row\.prediction_text === null\)/);
});

test('B13 keeps the positive control on its own channel: own user, own room, a ten second window, the throttle, and refusal plus zero events for AIRLOCK', () => {
  assert.match(acceptance, /captain\.realtime\.setAuth\(token\)/, 'authenticated subscription context');
  assert.match(acceptance, /const positive = captain\.channel/, 'the positive control has its own channel');
  assert.match(acceptance, /const negatives = AIRLOCK_TABLES\.map/, 'each AIRLOCK table has its own negative channel');
  assert.match(acceptance, /filter: `room_id=eq\.\$\{roomId\}`/, 'the positive binding is limited to this room');
  assert.match(acceptance, /entry\.payload\.new\?\.user_id === captainUser\.id/, 'the event must belong to this captain');
  assert.match(acceptance, /entry\.payload\.new\?\.room_id === roomId/, 'the event must belong to this room');
  assert.match(acceptance, /Math\.abs\(Date\.parse\(entry\.payload\.new\?\.last_seen\) - Date\.parse\(seenAfter\)\) <= 1/, 'the new last_seen is matched to the millisecond');
  assert.match(acceptance, /const deadline = touchAt \+ 10000;/, 'a ten second delivery window');
  assert.match(acceptance, /await sleep\(11000\);\s+ok\(await captain\.rpc\('touch_presence'/, 'the heartbeat throttle is respected before the touch');
  assert.match(acceptance, /touch_presence did not change last_seen/, 'a no-op touch is reported, not passed');
  assert.match(acceptance, /transitions\.push\(`\$\{Date\.now\(\) - started\} ms \$\{name\} \$\{status\}/, 'every status transition is recorded with a timestamp');
  assert.match(acceptance, /text\.includes\(`table: \$\{table\},`\)/, 'a refusal is recorded for each AIRLOCK table');
  assert.match(acceptance, /if \(notRefused\.length\) throw blocked/, 'missing refusal evidence is Blocked');
  assert.match(acceptance, /assert\.equal\(airlockEvents\.length, 0,/, 'zero AIRLOCK events during real AIRLOCK writes');
});

