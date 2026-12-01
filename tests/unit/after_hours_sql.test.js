import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Static review of sql/05_after_hours.sql. No network, no database.
const raw = readFileSync(new URL('../../sql/05_after_hours.sql', import.meta.url), 'utf8');
const sql = raw.split('\n').map((l) => l.replace(/--.*$/, '')).join('\n');
const statements = sql.split(';').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);

const tables = [...sql.matchAll(/create table if not exists public\.(\w+)/g)].map((m) => m[1]);
const functions = [...sql.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]);

test('05_after_hours.sql defines the four tables and the expected RPCs', () => {
  assert.deepEqual(tables.sort(), [
    'after_hours_answers', 'after_hours_fingerprints', 'after_hours_rounds', 'after_hours_sessions',
  ]);
  assert.deepEqual(functions.sort(), [
    'after_hours_reveal', 'end_after_hours', 'open_round', 'seal_answer',
    'set_after_hours_consent', 'set_after_hours_level', 'skip_round', 'start_after_hours',
  ]);
});

test('RLS is enabled, client roles are closed, and only SELECT is granted on every new table', () => {
  for (const t of tables) {
    assert.ok(statements.includes(`alter table public.${t} enable row level security`), `RLS on ${t}`);
    assert.ok(
      statements.some((s) => /^revoke all on table /.test(s) && s.includes(`public.${t}`) &&
        /from public, anon, authenticated$/.test(s)),
      `revoke on ${t}`);
    assert.ok(
      statements.some((s) => /^grant select on /.test(s) && s.includes(`public.${t}`) && /to authenticated$/.test(s)),
      `select grant on ${t}`);
    assert.ok(new RegExp(`create policy \\w+ on public\\.${t} for select to authenticated`).test(sql), `policy on ${t}`);
  }
  assert.doesNotMatch(sql, /grant\s+(all|insert|update|delete|truncate|references|trigger)/i);
  assert.doesNotMatch(sql, /create policy \w+ on public\.\w+ for (insert|update|delete|all)/i);
});

test('every function is SECURITY DEFINER with a fixed search_path, owned by postgres, closed to anon', () => {
  for (const f of functions) {
    const start = sql.indexOf(`create or replace function public.${f}(`);
    const next = sql.indexOf('create or replace function public.', start + 10);
    const body = sql.slice(start, next === -1 ? undefined : next);
    assert.match(body, /security definer/, `${f} security definer`);
    assert.match(body, /set search_path = public, pg_temp/, `${f} search_path`);
    assert.match(body, new RegExp(`alter function public\\.${f}\\([^)]*\\) owner to postgres`), `${f} owner`);
    assert.match(body, new RegExp(`revoke all on function public\\.${f}\\([^)]*\\) from public, anon;`), `${f} revoke`);
    assert.match(body, new RegExp(`grant execute on function public\\.${f}\\([^)]*\\) to authenticated;`), `${f} grant`);
  }
});

test('Realtime publication and privileged keys are untouched', () => {
  assert.doesNotMatch(sql, /publication/i);
  assert.doesNotMatch(raw, /service_role/);
  assert.doesNotMatch(sql, /compute_ending/);
});

test('answers are never readable by the partner for black_box rounds or before reveal', () => {
  const policy = sql.slice(sql.indexOf('create policy after_hours_answers_select'));
  const end = policy.indexOf(';');
  const text = policy.slice(0, end);
  assert.match(text, /user_id = auth\.uid\(\)/);
  assert.match(text, /r\.revealed and not r\.skipped and r\.kind <> 'black_box'/);
  assert.match(text, /is_room_member/);
});

test('AIRLOCK 2.0 keeps prediction columns only as non-destructive legacy storage', () => {
  const sealStart = sql.indexOf('create or replace function public.seal_answer(');
  const sealEnd = sql.indexOf('alter function public.seal_answer', sealStart);
  const seal = sql.slice(sealStart, sealEnd);
  assert.match(raw, /AIRLOCK 1\.x compatibility columns/);
  assert.match(seal, /p_prediction_choice integer default null/);
  assert.match(seal, /p_prediction_text text default null/);
  assert.match(raw, /not copied into the new row/);
  assert.doesNotMatch(seal, /insert into public\.after_hours_answers\s*\([^)]*prediction_(?:choice|text)/i);
  assert.doesNotMatch(seal, /v_(?:cap|cop)\.prediction_|prediction_choice = v_|prediction_text = v_/i);
  assert.doesNotMatch(raw, /drop\\s+(?:column|table|function)/i);
});

test('AIRLOCK 2.0 does not add a separate category contract or alter Realtime', () => {
  assert.match(raw, /current contract has no separate round category/);
  assert.doesNotMatch(sql, /alter publication|create publication|drop publication/i);
});

// ---- sql/08_after_hours_category_agreement.sql (task 12.5, pass 1c): static checks of the category agreement contract ----
// sql/05 still defines the old two-argument set_after_hours_level. sql/08 drops it and replaces it with a three-argument
// version. The checks below read sql/08 only; sql/05 is left as it is.
const raw08 = readFileSync(new URL('../../sql/08_after_hours_category_agreement.sql', import.meta.url), 'utf8');
const sql08 = raw08.split('\n').map((l) => l.replace(/--.*$/, '')).join('\n');
// The code of one function: from its create statement to the next create statement (owner, revoke and grant included).
const fnChunk08 = (name) => {
  const start = sql08.indexOf(`create or replace function public.${name}(`);
  assert.notEqual(start, -1, `${name} is defined in sql/08`);
  const next = sql08.indexOf('create or replace function public.', start + 10);
  return sql08.slice(start, next === -1 ? undefined : next);
};

test('sql/08 adds one Spicy consent flag per player as an additive column with default false', () => {
  assert.match(sql08, /alter table public\.after_hours_sessions\s+add column if not exists captain_spicy_consent boolean not null default false,\s+add column if not exists copilot_spicy_consent boolean not null default false;/);
  assert.doesNotMatch(sql08, /drop column/i);
  assert.doesNotMatch(sql08, /create table/i);
  assert.doesNotMatch(sql08, /create policy|alter policy|drop policy/i);
  assert.doesNotMatch(sql08, /publication/i);
  assert.doesNotMatch(sql08, /grant\s+(select|insert|update|delete|all)\s+on/i);
});

test('sql/08 drops every older RPC signature before creating the replacements, which take trailing defaults', () => {
  assert.match(raw, /create or replace function public\.set_after_hours_level\(p_session uuid, p_level integer\)/, 'the sql/05 signature being replaced');
  const create = sql08.indexOf('create or replace function public.set_after_hours_level(');
  for (const drop of [
    'drop function if exists public.set_after_hours_level(uuid, integer);',
    'drop function if exists public.set_after_hours_level(uuid, integer, boolean);',
    'drop function if exists public.set_after_hours_consent(uuid, boolean, integer);',
  ]) {
    const at = sql08.indexOf(drop);
    assert.notEqual(at, -1, drop);
    assert.ok(at < create, 'each drop precedes the new definitions: ' + drop);
  }
  assert.match(sql08, /create or replace function public\.set_after_hours_level\(\s*p_session uuid,\s*p_level integer,\s*p_confirm_adult boolean default null,\s*p_confirm_spicy boolean default null\s*\)/);
  assert.match(sql08, /create or replace function public\.set_after_hours_consent\(\s*p_session uuid,\s*p_confirm_adult boolean,\s*p_level integer,\s*p_confirm_spicy boolean default null\s*\)/);
});

test('sql/08 open_round and the activation paths decide on the independent picks, never on least()', () => {
  assert.doesNotMatch(sql08, /least\(/, 'no least() rule anywhere in the code (effective_level keeps its informational generated column)');
  for (const name of ['open_round', 'set_after_hours_consent', 'set_after_hours_level']) {
    assert.doesNotMatch(fnChunk08(name), /least\(/, `${name} has no least() rule`);
  }
  assert.match(fnChunk08('open_round'), /if not \(v_session\.captain_level is not null and v_session\.copilot_level is not null\s+and v_session\.captain_level = v_session\.copilot_level\) then\s+raise exception 'category_mismatch';/);
  assert.match(fnChunk08('set_after_hours_consent'), /v_session\.captain_level = v_session\.copilot_level/);
  assert.match(fnChunk08('set_after_hours_level'), /v_session\.captain_level = v_session\.copilot_level/);
});

test('sql/08 consent, withdrawal and Spicy gates: pick change is bad_input, level 4 needs confirm, leaving 4 voids Spicy rounds', () => {
  assert.match(fnChunk08('set_after_hours_consent'), /if v_flag and v_was is distinct from p_level then raise exception 'bad_input'; end if;/);
  assert.match(fnChunk08('set_after_hours_level'), /if p_level = 4 and p_confirm_spicy is distinct from true then raise exception 'no_consent'; end if;/);
  assert.match(fnChunk08('set_after_hours_consent'), /if p_level = 4 and p_confirm_spicy is distinct from true then raise exception 'no_consent'; end if;/);
  assert.match(fnChunk08('set_after_hours_level'), /if v_withdraw then\s+perform public\.airlock_void_interrupted_spicy\(p_session\);/);
  assert.match(fnChunk08('open_round'), /v_session\.captain_level = 4\s+and not \(v_session\.captain_spicy_consent and v_session\.copilot_spicy_consent\)/);
  assert.match(fnChunk08('seal_answer'), /v_round\.level = 4 and not \(v_session\.captain_spicy_consent and v_session\.copilot_spicy_consent\)/);
  assert.match(fnChunk08('airlock_void_interrupted_spicy'), /update public\.after_hours_rounds\s+set skipped = true, revealed = true/);
});

test('sql/08 keeps the security model: definer, fixed search_path, postgres owner, revoked from anon, helper not granted', () => {
  for (const name of ['set_after_hours_consent', 'set_after_hours_level', 'open_round', 'seal_answer', 'after_hours_reveal']) {
    const body = fnChunk08(name);
    assert.match(body, /security definer/, `${name} is security definer`);
    assert.match(body, /set search_path = public, pg_temp/, `${name} has a fixed search_path`);
    assert.match(body, new RegExp(`alter function public\\.${name}\\([^)]*\\) owner to postgres;`), `${name} owner`);
    assert.match(body, new RegExp(`revoke all on function public\\.${name}\\([^)]*\\) from public, anon;`), `${name} revoked from anon`);
    assert.match(body, new RegExp(`grant execute on function public\\.${name}\\([^)]*\\) to authenticated;`), `${name} granted to authenticated`);
  }
  assert.match(fnChunk08('airlock_void_interrupted_spicy'), /revoke all on function public\.airlock_void_interrupted_spicy\(uuid\) from public, anon, authenticated;/);
  assert.doesNotMatch(sql08, /grant execute on function public\.airlock_void_interrupted_spicy/);
});
