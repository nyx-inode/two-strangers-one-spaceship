import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { assignRewards, ASSIGNMENT_VERSION, FIXED_REWARD_MAPPINGS } from '../../js/content/reward_assignment.js';
import { BANK_VERSION, REWARDS } from '../../js/content/rewards.js';
import { resolveTiming } from '../../js/content/reward_timing.js';
import { TREASURE_CATALOGUE, SORTED_TREASURE_IDS } from '../../js/content/treasures.js';

// JS/SQL parity for sql/06_elysium_treasures.sql (static; no database). The SQL assignment is ported line by line below using BigInt
// (the same 32-bit arithmetic the SQL does in bigint), with every constant PARSED from the SQL file, then compared with assignRewards.
// **Validates: SD-14 Option A (server-side assignment) and the server mirror of reward_timing.js**
const sql = readFileSync(new URL('../../sql/06_elysium_treasures.sql', import.meta.url), 'utf8')
  .split('\n').map((l) => l.replace(/--.*$/, '')).join('\n');
const fn = (name) => {
  const start = sql.indexOf(`create or replace function public.${name}(`);
  assert.ok(start >= 0, name);
  const next = sql.indexOf('create or replace function public.', start + 10);
  return sql.slice(start, next === -1 ? undefined : next);
};
const strArray = (body, name) => {
  const m = body.match(new RegExp(`${name} text\\[\\] := array\\[([^\\]]*)\\]`));
  assert.ok(m, name);
  return [...m[1].matchAll(/'([^']*)'/g)].map((x) => x[1]);
};
const assignBody = fn('elysium_assign_rewards');
const fixedIds = strArray(assignBody, 'v_fixed_ids');
const fixedRewards = strArray(assignBody, 'v_fixed_rewards');
const ranked = strArray(assignBody, 'v_ranked');
const num = (re, body = assignBody) => { const m = body.match(re); assert.ok(m, String(re)); return BigInt(m[1]); };
const FNV_OFFSET = num(/v_h := (\d+);/);
const FNV_PRIME = num(/elysium_mul32\(v_h # ascii\(substr\(v_seed, v_i, 1\)\), (\d+)\)/);
const GAMMA = num(/v_a := \(v_a \+ (\d+)\) % 4294967296/);
const ZERO_SEED = num(/if v_h = 0 then v_h := (\d+);/);
const versionOf = (name) => Number(fn(name).match(/as \$\$ select (\d+) \$\$/)[1]);

const M32 = 4294967296n;
// elysium_mul32, verbatim
const mul32 = (a, b) => (((((a >> 16n) * b) % M32) << 16n) + ((a & 65535n) * b)) % M32;
/** Line-by-line port of public.elysium_assign_rewards(p_room_id). */
function sqlAssign(roomId) {
  const pool = [];
  for (let g = 1; g <= 50; g += 1) { const id = String(g).padStart(2, '0'); if (!fixedRewards.includes(id)) pool.push(id); }
  const seed = `${roomId}|rewards|a${versionOf('elysium_assignment_version')}|b${versionOf('elysium_bank_version')}`;
  let h = FNV_OFFSET;
  for (let i = 0; i < seed.length; i += 1) h = mul32(h ^ BigInt(seed.charCodeAt(i)), FNV_PRIME);
  if (h === 0n) h = ZERO_SEED;
  let a = h;
  for (let i = pool.length - 1; i >= 1; i -= 1) {
    a = (a + GAMMA) % M32;
    let t = mul32(a ^ (a >> 15n), a | 1n);
    t = ((t + mul32(t ^ (t >> 7n), t | 61n)) % M32) ^ t;
    const r = t ^ (t >> 14n);
    const j = Number((r * BigInt(i + 1)) >> 32n);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const out = {};
  fixedIds.forEach((id, k) => { out[id] = fixedRewards[k]; });
  ranked.forEach((id, k) => { out[id] = pool[k % pool.length]; });
  return Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
}

test('SQL constants equal the JS module (versions, fixed mappings, ranked ids, treasure and mission lists)', () => {
  assert.equal(versionOf('elysium_assignment_version'), ASSIGNMENT_VERSION);
  assert.equal(versionOf('elysium_bank_version'), BANK_VERSION);
  assert.equal(GAMMA, 0x6d2b79f5n);
  assert.equal(ZERO_SEED, 0x6d2b79f5n);
  assert.equal(FNV_OFFSET, 2166136261n);
  assert.equal(FNV_PRIME, 16777619n);
  assert.deepEqual(Object.fromEntries(fixedIds.map((id, k) => [id, fixedRewards[k]])), FIXED_REWARD_MAPPINGS);
  assert.deepEqual(fixedIds, [...fixedIds].sort(), 'fixed ids are listed in sorted order');
  assert.deepEqual(ranked, SORTED_TREASURE_IDS.filter((id) => !Object.hasOwn(FIXED_REWARD_MAPPINGS, id)));
  const missions = [...fn('elysium_treasure_mission').matchAll(/\('(\w+)', (\d)\)/g)].map((m) => [m[1], Number(m[2])]);
  assert.deepEqual(missions, TREASURE_CATALOGUE.map((t) => [t.id, t.mission]));
  assert.deepEqual([...new Set([...fixedIds, ...ranked])].sort(), [...SORTED_TREASURE_IDS]);
});

test('the SQL assignment port equals assignRewards for 300 sample rooms (uuid-shaped and edge seeds)', () => {
  const uuids = fc.sample(fc.uuid(), 300);
  for (const id of uuids) {
    const expected = assignRewards({ adventureSeed: id, treasureIds: [...SORTED_TREASURE_IDS] }).assignments;
    assert.deepEqual(sqlAssign(id), expected, id);
  }
  const rewards = Object.values(sqlAssign('00000000-0000-0000-0000-000000000000'));
  assert.equal(new Set(rewards).size, 9);
});

test('property: SQL port and JS agree for any uuid', () => {
  fc.assert(fc.property(fc.uuid(), (id) => {
    assert.deepEqual(sqlAssign(id), assignRewards({ adventureSeed: id, treasureIds: [...SORTED_TREASURE_IDS] }).assignments);
  }), { numRuns: 200 });
});

// ---- timing ----
const ruleRows = [...fn('elysium_reward_rule').matchAll(/\('(\d\d)', (null::integer|\d+), '(\w+)', (\d+)\)/g)]
  .map((m) => ({ id: m[1], days: m[2].startsWith('null') ? null : Number(m[2]), kind: m[3], value: Number(m[4]) }));
const HOUR = 3600000;
const sqlRule = (id) => ruleRows.find((r) => r.id === id) ?? { id, days: null, kind: 'none', value: 0 };
/** JS model of elysium_fulfilment_deadline / elysium_active_until / the redemption_deadline in elysium_discover. */
function sqlTiming(rewardId, discoveredMs, acceptedMs, redeemedMs) {
  const r = sqlRule(rewardId);
  const iso = (ms) => new Date(ms).toISOString();
  const out = { redemption: r.days === null ? null : iso(discoveredMs + r.days * 24 * HOUR), fulfilment: null, active: null };
  if (r.kind === 'within_hours') out.fulfilment = iso(acceptedMs + r.value * HOUR);
  else if (r.kind === 'within_days' || r.kind === 'open_after_days') out.fulfilment = iso(acceptedMs + r.value * 24 * HOUR);
  else if (r.kind === 'morning_after') {
    const d = new Date(acceptedMs);
    out.fulfilment = iso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 12));
  }
  if (r.kind === 'active_for_days') out.active = iso(redeemedMs + r.value * 24 * HOUR);
  else if (r.kind === 'active_for_hours') out.active = iso(redeemedMs + r.value * HOUR);
  return out;
}

test('SQL reward rules list exactly the ten rewards with timing in the JS bank, with the same numbers', () => {
  const special = REWARDS.filter((r) => r.validity.kind !== 'anytime' || r.fulfilment.kind !== 'none');
  assert.deepEqual(special.map((r) => r.id).sort(), ruleRows.map((r) => r.id).sort());
  for (const r of REWARDS) {
    const row = sqlRule(r.id);
    assert.equal(row.days, r.validity.kind === 'within_days_of_discovery' ? r.validity.days : null, `${r.id} validity`);
    assert.equal(row.kind, r.fulfilment.kind, `${r.id} fulfilment kind`);
    assert.equal(row.value, r.fulfilment.value ?? 0, `${r.id} fulfilment value`);
  }
  assert.equal(ruleRows.find((r) => r.id === '11').days, 30);
});

test('property: server timing model equals resolveTiming for every reward and timestamp', () => {
  const instant = fc.integer({ min: Date.UTC(2025, 0, 1), max: Date.UTC(2032, 11, 31) });
  fc.assert(fc.property(fc.constantFrom(...REWARDS.map((r) => r.id)), instant, fc.integer({ min: 0, max: 400 * 24 * 60 }), fc.integer({ min: 0, max: 400 * 24 * 60 }), (id, d, accAfterMin, redAfterMin) => {
    const accepted = d + accAfterMin * 60000;
    const redeemed = accepted + redAfterMin * 60000;
    const js = resolveTiming(id, { discoveredAt: new Date(d).toISOString(), acceptedAt: new Date(accepted).toISOString(), redeemedAt: new Date(redeemed).toISOString() });
    const model = sqlTiming(id, d, accepted, redeemed);
    assert.equal(model.redemption, js.redemptionDeadline.at, 'redemption');
    assert.equal(model.fulfilment, js.fulfilmentDeadline?.at ?? null, 'fulfilment');
    assert.equal(model.active, js.activeDuration?.until ?? null, 'active');
  }), { numRuns: 400 });
});

test('expiry rule in SQL: only an available entitlement is checked, and only by elysium_request', () => {
  const request = fn('elysium_request');
  assert.ok(request.indexOf("v_e.status = 'requested' then return") < request.indexOf("raise exception 'expired'"), 'a requested entitlement returns before the expiry check');
  assert.ok(request.indexOf("v_e.status <> 'available'") < request.indexOf("raise exception 'expired'"));
  assert.match(request, /now\(\) > v_e\.redemption_deadline/);
  for (const name of ['elysium_respond', 'elysium_cancel', 'elysium_fulfil']) assert.doesNotMatch(fn(name), /redemption_deadline|'expired'/, `${name} never expires an accepted request`);
});
