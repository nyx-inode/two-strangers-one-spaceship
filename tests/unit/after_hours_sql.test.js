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
