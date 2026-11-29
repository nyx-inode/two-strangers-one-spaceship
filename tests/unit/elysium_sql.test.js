import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SORTED_TREASURE_IDS } from '../../js/content/treasures.js';
import { REWARDS } from '../../js/content/rewards.js';

// Static review of sql/06_elysium_treasures.sql. No network, no database.
const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const strip = (text) => text.split('\n').map((l) => l.replace(/--.*$/, '')).join('\n');
const raw = read('sql/06_elysium_treasures.sql');
const sql = strip(raw);
const statements = sql.split(';').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
const tables = [...sql.matchAll(/create table if not exists public\.(\w+)/g)].map((m) => m[1]);
const functions = [...sql.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]);
const CLIENT_RPCS = ['elysium_cancel', 'elysium_discover', 'elysium_fulfil', 'elysium_request', 'elysium_respond'];
const body = (f) => {
  const start = sql.indexOf(`create or replace function public.${f}(`);
  const next = sql.indexOf('create or replace function public.', start + 10);
  return sql.slice(start, next === -1 ? undefined : next);
};
const tableDef = (t) => {
  const start = sql.indexOf(`create table if not exists public.${t}`);
  return sql.slice(start, sql.indexOf(');\n', start));
};

test('defines the three tables and the expected functions', () => {
  assert.deepEqual([...tables].sort(), ['elysium_discoveries', 'elysium_entitlements', 'elysium_reward_assignments']);
  assert.deepEqual(functions.filter((f) => CLIENT_RPCS.includes(f)).sort(), CLIENT_RPCS);
  assert.ok(functions.includes('elysium_assign_rewards'));
});
test('RLS on, client roles closed, SELECT only, members read the whole room', () => {
  for (const t of tables) {
    assert.ok(statements.includes(`alter table public.${t} enable row level security`), `RLS on ${t}`);
    assert.ok(statements.some((s) => /^revoke all on table /.test(s) && s.includes(`public.${t}`) && /from public, anon, authenticated$/.test(s)), `revoke ${t}`);
    assert.ok(statements.some((s) => /^grant select on /.test(s) && s.includes(`public.${t}`) && /to authenticated$/.test(s)), `select grant ${t}`);
    assert.match(sql, new RegExp(`create policy \\w+ on public\\.${t} for select to authenticated\\s+using \\(public\\.is_room_member\\(room_id\\)\\)`), `policy ${t}`);
  }
  assert.doesNotMatch(sql, /grant\s+(all|insert|update|delete|truncate|references|trigger)/i);
  assert.doesNotMatch(sql, /create policy \w+ on public\.\w+ for (insert|update|delete|all)/i);
});
test('every function is SECURITY DEFINER with a fixed search_path, owned by postgres, closed to anon; only the five RPCs are granted', () => {
  for (const f of functions) {
    const b = body(f);
    assert.match(b, /security definer/, `${f} security definer`);
    assert.match(b, /set search_path = public, pg_temp/, `${f} search_path`);
    assert.match(b, new RegExp(`alter function public\\.${f}\\([^)]*\\) owner to postgres`), `${f} owner`);
    if (CLIENT_RPCS.includes(f)) {
      assert.match(b, new RegExp(`revoke all on function public\\.${f}\\([^)]*\\) from public, anon;`), `${f} revoke`);
      assert.match(b, new RegExp(`grant execute on function public\\.${f}\\([^)]*\\) to authenticated;`), `${f} grant`);
      assert.match(b, /auth\.uid\(\) is null/, `${f} checks the caller`);
      assert.match(b, /raise exception 'not_member'/, `${f} membership`);
      assert.match(b, /p_room_id uuid/, `${f} explicit room id`);
    } else {
      assert.match(b, new RegExp(`revoke all on function public\\.${f}\\([^)]*\\) from public, anon, authenticated;`), `${f} helper is closed`);
      assert.doesNotMatch(b, /grant execute/, `${f} helper has no grant`);
    }
  }
});
test('state-changing RPCs take row locks and use server time only', () => {
  for (const f of ['elysium_request', 'elysium_respond', 'elysium_cancel', 'elysium_fulfil']) assert.match(body(f), /for update;/, `${f} locks`);
  assert.match(body('elysium_discover'), /on conflict \(room_id, treasure_id\) do nothing/);
  assert.match(body('elysium_discover'), /on conflict \(room_id, treasure_id, owner_user_id\) do nothing/);
  for (const f of CLIENT_RPCS) assert.doesNotMatch(body(f), /p_(now|deadline|reward|owner|status)\b/, `${f} takes no client time, reward or owner`);
  assert.doesNotMatch(body('elysium_discover'), /\bp_reward/);
});
test('error codes are the named set', () => {
  const codes = new Set([...sql.matchAll(/raise exception '(\w+)'/g)].map((m) => m[1]));
  assert.deepEqual([...codes].sort(), ['bad_treasure', 'expired', 'invalid_transition', 'not_copilot', 'not_member', 'not_owner', 'not_yet_reachable']);
});
test('CHECK lists equal the JS catalogue and the reward ids; unique constraints and one-request-per-entitlement guard exist', () => {
  const list = tableDef('elysium_reward_assignments').match(/treasure_id in \(([^)]*)\)/)[1];
  assert.deepEqual([...list.matchAll(/'(\w+)'/g)].map((m) => m[1]).sort(), [...SORTED_TREASURE_IDS]);
  const rewardCheck = /reward_id ~ '\^\(0\[1-9\]\|\[1-4\]\[0-9\]\|50\)\$'/;
  assert.match(tableDef('elysium_reward_assignments'), rewardCheck);
  assert.match(tableDef('elysium_entitlements'), rewardCheck);
  const regex = new RegExp('^(0[1-9]|[1-4][0-9]|50)$');
  assert.deepEqual(REWARDS.map((r) => r.id).filter((id) => !regex.test(id)), [], 'every bank id passes the CHECK');
  assert.equal(['00', '51', '5', '100'].filter((id) => regex.test(id)).length, 0);
  assert.match(tableDef('elysium_reward_assignments'), /primary key \(room_id, treasure_id\)/);
  assert.match(tableDef('elysium_discoveries'), /primary key \(room_id, treasure_id\)/);
  assert.match(tableDef('elysium_entitlements'), /unique \(room_id, treasure_id, owner_user_id\)/);
  assert.match(tableDef('elysium_entitlements'), /status in \('available', 'requested', 'accepted', 'redeemed'\)/);
  // The treasure ids of discoveries and entitlements are constrained through the composite foreign keys to the assignment table.
  assert.match(tableDef('elysium_discoveries'), /foreign key \(room_id, treasure_id\) references public\.elysium_reward_assignments/);
  assert.match(tableDef('elysium_entitlements'), /foreign key \(room_id, treasure_id\) references public\.elysium_discoveries/);
  for (const t of tables) assert.match(tableDef(t), /room_id uuid not null references public\.rooms\(id\) on delete cascade/, `${t} FK to rooms`);
});
test('non-destructive: nothing existing is altered, dropped, published or touched', () => {
  assert.doesNotMatch(sql, /publication/i);
  assert.doesNotMatch(raw, /service_role/);
  assert.doesNotMatch(sql, /compute_ending|collectibles|mission_outcomes|ships_log|missions|decisions|messages/);
  assert.doesNotMatch(sql, /drop (table|function|schema|column|index)/i);
  assert.doesNotMatch(sql, /truncate|delete from/i);
  for (const s of statements.filter((x) => /^alter table /.test(x))) assert.match(s, /^alter table public\.elysium_\w+ enable row level security$/);
  assert.ok(statements.filter((x) => /^create table/.test(x)).every((x) => /^create table if not exists public\.elysium_/.test(x)));
  for (const s of statements.filter((x) => /^(update|insert into) public\./.test(x))) assert.match(s, /^(update|insert into) public\.elysium_/);
});
test('the existing SQL files do not mention the new tables, and the ending inputs stay free of treasures', () => {
  for (const f of ['01_schema', '02_rls', '03_rpc', '04_compute_ending', '05_after_hours']) assert.doesNotMatch(read(`sql/${f}.sql`), /elysium/i, f);
  assert.doesNotMatch(read('sql/04_compute_ending.sql'), /treasure|reward|entitlement/i);
});
test('Realtime nudge list in the client is unchanged (five tables, no ELYSIUM tables)', () => {
  const api = read('js/api.js');
  const m = api.match(/const tables = \[([^\]]*)\]/)[1];
  assert.deepEqual([...m.matchAll(/'(\w+)'/g)].map((x) => x[1]), ['rooms', 'players', 'missions', 'ships_log_entries', 'collectibles']);
});
