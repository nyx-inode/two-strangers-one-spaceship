// Static checks of the AIRLOCK migration files (sql/05 replay guard, the single atomic sql/08, its read-only preview).
// These read the SQL text only. They are not evidence that PostgreSQL accepts the file: that needs a live run, which is a
// separate owner-approved step (see the live verification plan in the correction record).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(`../../sql/${name}`, import.meta.url), 'utf8');
// Comments removed, so checks look at executable text only.
const code = (raw) => raw.split('\n').map((line) => line.replace(/--.*$/, '')).join('\n');
const at = (text, needle) => text.indexOf(needle);

const raw05 = read('05_after_hours.sql');
const sql05 = code(raw05);
const raw08 = read('08_after_hours_category_agreement.sql');
const sql08 = code(raw08);
const preview = code(read('08_after_hours_category_agreement_preview.sql'));

test('sql/09 is retired: the separate legacy-cleanup file no longer exists', () => {
  assert.equal(existsSync(new URL('../../sql/09_after_hours_legacy_spicy_void.sql', import.meta.url)), false);
});

test('sql/05 refuses to replay once sql/08 is installed, and the refusal runs before any DDL', () => {
  const guard = at(sql05, "raise exception 'sql/05 must not be re-applied");
  assert.notEqual(guard, -1, 'replay guard raises');
  assert.ok(guard < at(sql05, 'create table if not exists public.after_hours_sessions'), 'guard precedes the first table DDL');
  assert.match(sql05, /column_name in \('captain_spicy_consent', 'copilot_spicy_consent'\)/, 'guard looks for the Spicy columns');
  assert.match(sql05, /obj_description\(\(to_regclass\('public\.after_hours_sessions'\)\)::oid, 'pg_class'\)\s*= 'AIRLOCK category agreement v2'/, 'guard also looks for the v2 marker');
  assert.match(sql05.slice(0, guard), /^[\s\S]*\bbegin;/, 'the whole file is one transaction, opened before the guard');
  assert.match(sql05.trimEnd(), /commit;$/, 'the file ends by committing');
});

test('sql/05 header no longer claims it can run after the v2 functions, and states the apply order', () => {
  assert.match(raw05, /APPLY ONCE, before sql\/08_after_hours_category_agreement\.sql/);
  assert.match(raw05, /Never restore them on a migrated database/);
});

test('sql/08 is one transaction with a bounded lock taken before any check or change', () => {
  assert.equal(sql08.split(/\bbegin;/).length - 1, 1, 'exactly one begin');
  assert.equal(sql08.split(/\bcommit;/).length - 1, 1, 'exactly one commit');
  const begin = at(sql08, 'begin;');
  const timeout = at(sql08, "set local lock_timeout = '5s';");
  const lock = at(sql08, 'lock table public.after_hours_sessions, public.after_hours_rounds, public.after_hours_answers in access exclusive mode;');
  assert.ok(begin >= 0 && timeout > begin && lock > timeout, 'begin, then lock_timeout, then the table lock');
  assert.ok(lock < at(sql08, 'do $$'), 'the lock precedes every check and change');
  assert.ok(lock < at(sql08, 'alter table public.after_hours_sessions'), 'the lock precedes the schema change');
  assert.ok(at(sql08, 'commit;') > at(sql08, 'comment on table public.after_hours_sessions'), 'the marker is written before commit');
});

test('sql/08 checks the migration state and raises before any change for an unexpected state', () => {
  const state = at(sql08, 'v2 marker present but Spicy columns are missing');
  assert.notEqual(state, -1);
  assert.ok(state < at(sql08, 'alter table public.after_hours_sessions'), 'the state check precedes the schema change');
  assert.match(sql08, /Spicy columns exist without the v2 marker/);
  assert.match(sql08, /expected the sql\/05 two-argument set_after_hours_level/);
});

test('sql/08 closes legacy level-4 rounds only on a fresh migration (marker absent), and never by timestamp', () => {
  const cleanup = sql08.indexOf('delete from public.after_hours_answers a');
  assert.notEqual(cleanup, -1, 'cleanup deletes answers');
  const guardStart = sql08.lastIndexOf('do $$', cleanup);
  assert.match(sql08.slice(guardStart, cleanup), /if v_marked then/, 'the cleanup is skipped when the marker is present');
  assert.match(sql08.slice(guardStart, cleanup), /return;/);
  assert.match(sql08.slice(cleanup, cleanup + 400), /where level = 4 and not revealed and not skipped/, 'only unrevealed level-4 rounds');
  assert.doesNotMatch(sql08, /REPLACE_WITH|cutoff|::timestamptz/i, 'no timestamp to copy');
  assert.doesNotMatch(sql08, /\bsql\/09\b/, 'no reference to the retired file');
});

test('sql/08 drops every older RPC signature before creating the replacements', () => {
  const create = at(sql08, 'create or replace function public.set_after_hours_level(');
  for (const drop of [
    'drop function if exists public.set_after_hours_level(uuid, integer);',
    'drop function if exists public.set_after_hours_level(uuid, integer, boolean);',
    'drop function if exists public.set_after_hours_consent(uuid, boolean, integer);',
  ]) {
    assert.ok(at(sql08, drop) >= 0 && at(sql08, drop) < create, drop);
  }
});

test('sql/08 installs the four guard triggers, closed to client roles', () => {
  assert.match(sql08, /create trigger after_hours_rounds_spicy_guard\s+before insert on public\.after_hours_rounds/);
  assert.match(sql08, /create trigger after_hours_rounds_update_guard\s+before update on public\.after_hours_rounds/);
  assert.match(sql08, /create trigger after_hours_answers_guard\s+before insert on public\.after_hours_answers/);
  assert.match(sql08, /create trigger after_hours_sessions_spicy_guard\s+before update on public\.after_hours_sessions/);
  for (const fn of ['airlock_guard_round_insert', 'airlock_guard_session_spicy', 'airlock_guard_answer_insert', 'airlock_guard_round_update', 'airlock_void_interrupted_spicy']) {
    assert.match(sql08, new RegExp(`revoke all on function public\\.${fn}\\(\\)? from public, anon, authenticated;|revoke all on function public\\.${fn}\\(uuid\\) from public, anon, authenticated;`), `${fn} not callable by clients`);
    assert.doesNotMatch(sql08, new RegExp(`grant execute on function public\\.${fn}`), `${fn} has no client grant`);
    assert.match(sql08, new RegExp(`function public\\.${fn}\\([^)]*\\)\\s*returns[\\s\\S]*?security definer\\s+set search_path = public, pg_temp`), `${fn} definer with fixed search_path`);
  }
});

test('sql/08 Spicy flag invariant: a flag is true only while its pick is 4, and a flag that turns false voids', () => {
  const guard = sql08.slice(at(sql08, 'create or replace function public.airlock_guard_session_spicy()'));
  assert.match(guard, /new\.captain_spicy_consent := coalesce\(new\.captain_spicy_consent and new\.captain_level = 4, false\);/);
  assert.match(guard, /new\.copilot_spicy_consent := coalesce\(new\.copilot_spicy_consent and new\.copilot_level = 4, false\);/);
  assert.match(guard, /if \(old\.captain_spicy_consent and not new\.captain_spicy_consent\)\s+or \(old\.copilot_spicy_consent and not new\.copilot_spicy_consent\) then\s+new\.captain_spicy_consent := false;\s+new\.copilot_spicy_consent := false;\s+perform public\.airlock_void_interrupted_spicy\(new\.id\);/, 'a withdrawal clears both confirmations and voids');
  const roundGuard = sql08.slice(at(sql08, 'create or replace function public.airlock_guard_round_insert()'));
  assert.match(roundGuard, /if new\.level = 4 and not \(v_session\.captain_spicy_consent and v_session\.copilot_spicy_consent\) then/);
  assert.match(roundGuard, /raise exception 'no_consent';/);
});

test('sql/08 uses separate confirmations: p_confirm_spicy gates level 4, and p_confirm_adult never grants Spicy', () => {
  assert.match(sql08, /create or replace function public\.set_after_hours_consent\(\s*p_session uuid,\s*p_confirm_adult boolean,\s*p_level integer,\s*p_confirm_spicy boolean default null\s*\)/);
  assert.match(sql08, /create or replace function public\.set_after_hours_level\(\s*p_session uuid,\s*p_level integer,\s*p_confirm_adult boolean default null,\s*p_confirm_spicy boolean default null\s*\)/);
  assert.match(sql08, /if p_level = 4 and p_confirm_spicy is distinct from true then raise exception 'no_consent'; end if;/);
  assert.doesNotMatch(sql08, /p_level = 4 and p_confirm_adult/, 'no level-4 path reads the general confirmation');
  assert.match(sql08, /captain_spicy_consent = case when v_role = 'captain' then \(p_level = 4 and p_confirm_spicy is true\)/);
});

test('sql/08 keeps the security model for every client-callable RPC', () => {
  for (const fn of [
    'set_after_hours_consent(uuid, boolean, integer, boolean)',
    'set_after_hours_level(uuid, integer, boolean, boolean)',
    'open_round(uuid, integer, text, text, text)',
    'seal_answer(uuid, integer, text, integer, text)',
    'after_hours_reveal(uuid)',
  ]) {
    assert.match(sql08, new RegExp(`alter function public\\.${fn.replace(/[()]/g, '\\$&')} owner to postgres;`), `${fn} owner`);
    assert.match(sql08, new RegExp(`revoke all on function public\\.${fn.replace(/[()]/g, '\\$&')} from public, anon;`), `${fn} revoked`);
    assert.match(sql08, new RegExp(`grant execute on function public\\.${fn.replace(/[()]/g, '\\$&')} to authenticated;`), `${fn} granted`);
  }
  assert.doesNotMatch(sql08, /service_role|publication/i);
});

test('sql/08 voided rounds keep their override text (decision: history retained), and sealed answers are deleted', () => {
  const start = at(sql08, 'create or replace function public.airlock_void_interrupted_spicy(');
  const helper = sql08.slice(start, sql08.indexOf('create or replace function', start + 10));
  assert.match(helper, /delete from public\.after_hours_answers a/);
  assert.doesNotMatch(helper, /override_text/, 'the helper does not touch the authored question');
});

test('sql/08 notifies PostgREST only after the commit', () => {
  assert.ok(at(sql08, 'commit;') < at(sql08, "notify pgrst, 'reload schema';"));
});

test('sql/08 preview is read only: a begin read only transaction that always rolls back, and no write statements', () => {
  assert.match(preview, /^\s*begin read only;/m);
  assert.match(preview, /^\s*rollback;/m);
  assert.doesNotMatch(preview, /\b(insert|update|delete|alter|create|drop|grant|revoke|truncate|lock|comment)\b/i);
  assert.doesNotMatch(preview, /\bs\.(captain|copilot)_spicy_consent/, 'the session flags are not selected before the migration (the catalogue lookup in section 1 is allowed)');
});

test('client wrappers send the separate confirmation and never send p_confirm_adult with the level change', () => {
  const api = readFileSync(new URL('../../js/api.js', import.meta.url), 'utf8');
  assert.match(api, /p_confirm_spicy: confirmSpicy \?\? null/);
  const setLevel = api.slice(api.indexOf('export const setLevel'), api.indexOf('export const openRound'));
  assert.doesNotMatch(setLevel, /p_confirm_adult/);
});

// ---- Stale-writer invariants G1 to G5 (static: the text of each guard; runtime behaviour is covered by the live suites) ----
test('G1: a new round needs an active session, equal picks and the agreed category, and a fresh mutual Spicy confirmation at 4', () => {
  const body = sql08.slice(at(sql08, 'create or replace function public.airlock_guard_round_insert()'), at(sql08, 'create or replace function public.airlock_guard_session_spicy()'));
  assert.match(body, /if v_session\.status <> 'active' then raise exception 'no_consent';/);
  assert.match(body, /if v_session\.captain_level is null or v_session\.captain_level <> v_session\.copilot_level then\s+raise exception 'category_mismatch';/, 'any category needs equal picks');
  assert.match(body, /if new\.level is distinct from v_session\.captain_level then\s+raise exception 'category_mismatch';/, 'the stored category is the agreed one');
  assert.match(body, /if new\.level = 4 and not \(v_session\.captain_spicy_consent and v_session\.copilot_spicy_consent\) then\s+raise exception 'no_consent';/);
});

test('G2: activation only from consent with every condition; active never returns to consent', () => {
  const body = sql08.slice(at(sql08, 'create or replace function public.airlock_guard_session_spicy()'), at(sql08, 'create or replace function public.airlock_guard_answer_insert()'));
  assert.match(body, /if old\.status = 'active' and new\.status = 'consent' then raise exception 'bad_input'; end if;/);
  assert.match(body, /if new\.status = 'active' and old\.status <> 'active' then\s+if not \(new\.captain_consent and new\.copilot_consent\s+and new\.captain_level is not null and new\.captain_level = new\.copilot_level\s+and \(new\.captain_level <> 4 or \(new\.captain_spicy_consent and new\.copilot_spicy_consent\)\)\) then\s+raise exception 'no_consent';/);
});

test('G4: an answer needs an open round, and a level-4 answer needs both confirmations; non-Spicy open rounds stay usable', () => {
  const body = sql08.slice(at(sql08, 'create or replace function public.airlock_guard_answer_insert()'), at(sql08, 'create or replace function public.airlock_guard_round_update()'));
  assert.match(body, /if v_round\.revealed or v_round\.skipped then raise exception 'wrong_round'; end if;/);
  assert.match(body, /if v_round\.level = 4 then/);
  assert.match(body, /if not \(v_session\.captain_spicy_consent and v_session\.copilot_spicy_consent\) then\s+raise exception 'no_consent';/);
  assert.doesNotMatch(body, /captain_level|copilot_level/, 'no category-disagreement check on answers');
});

test('G5: a closed round never reopens and takes no new seal', () => {
  const body = sql08.slice(at(sql08, 'create or replace function public.airlock_guard_round_update()'), at(sql08, 'drop trigger if exists after_hours_rounds_spicy_guard'));
  assert.match(body, /if old\.skipped and not new\.skipped then raise exception 'wrong_round'; end if;/);
  assert.match(body, /if old\.revealed and not new\.revealed then raise exception 'wrong_round'; end if;/);
  assert.match(body, /if \(old\.revealed or old\.skipped\)\s+and \(\(new\.captain_sealed and not old\.captain_sealed\) or \(new\.copilot_sealed and not old\.copilot_sealed\)\) then/);
});

test('fresh mutual reconfirmation: a withdrawal in the level RPC clears both flags explicitly', () => {
  const body = sql08.slice(at(sql08, 'create or replace function public.set_after_hours_level('), at(sql08, 'create or replace function public.open_round('));
  assert.match(body, /captain_spicy_consent = case when v_withdraw then false/);
  assert.match(body, /copilot_spicy_consent = case when v_withdraw then false/);
});
