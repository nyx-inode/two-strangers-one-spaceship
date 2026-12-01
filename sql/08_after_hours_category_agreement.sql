-- TWO STRANGERS, ONE SPACESHIP: AIRLOCK category agreement, separate Spicy consent and legacy cleanup (task 12.5)
--
-- STATUS: PREPARED, NOT APPLIED. This ONE file replaces the former sql/08 and sql/09 pair. sql/09 is retired.
-- Apply only to the approved throwaway project dqzzmdwimuwdtpfpwhcp.supabase.co, and never to production.
--
-- APPLY ORDER
--   1. sql/01_schema.sql, 02_rls.sql, 03_rpc.sql, 04_compute_ending.sql, seed_outcomes.sql (existing order).
--   2. sql/05_after_hours.sql, once. It refuses to run after this file (see its guard).
--   3. sql/08_after_hours_category_agreement.sql (this file). One transaction. Nothing else is needed.
--   Read-only check before step 3: sql/08_after_hours_category_agreement_preview.sql (begin read only, rollback).
--
-- ONE TRANSACTION, FAIL-CLOSED
--   The whole file is BEGIN ... COMMIT. Any error rolls back every change, including the legacy cleanup.
--   The first statement takes an ACCESS EXCLUSIVE lock on the three AIRLOCK tables with lock_timeout = 5 s. If the lock
--   cannot be taken, or a deadlock aborts the transaction, nothing changed. Re-run the file after the cause is gone.
--   Lock order: this file locks the tables before any row lock. Existing RPCs take a table lock, then the session row
--   lock, then round rows. Because this file holds no row lock before its table locks, it cannot wait on a row lock
--   that an RPC holds. A cycle is still possible when an RPC already holds a round-table lock and waits on the session
--   table. PostgreSQL then aborts one side, and the migration failure path above applies. Retry the file.
--
-- MIGRATION STATE (checked after the lock, before any change)
--   Marker: the comment on public.after_hours_sessions is 'AIRLOCK category agreement v2'. It is written in the same
--   transaction as the rest of the file, so it exists if and only if the file committed.
--   a. Marker absent and no Spicy columns: fresh migration from sql/05. Legacy cleanup runs (below).
--   b. Marker present and both Spicy columns present: repeat application. Legacy cleanup is skipped, so legitimate
--      post-migration rounds are never voided. The DDL below is idempotent and re-applies the same definitions.
--   c. Anything else (Spicy columns without the marker, or the marker without the columns): the file raises and changes
--      nothing. This is a partial state that needs inspection. The read-only preview shows which case applies.
--
-- LEGACY CLEANUP (case a only, same transaction, no timestamp, no cutoff)
--   Under the table lock, every unrevealed level-4 round is legacy: sql/05 had no Spicy gate, and this file has not
--   committed yet, so no gated round can exist. Those rounds are closed (skipped = true, revealed = true), their
--   sealed answers are deleted, and revealed rounds and levels 1 to 3 are untouched.
--
-- SEPARATE CONFIRMATIONS (no implicit Spicy consent)
--   p_confirm_adult: general adult confirmation. Required by set_after_hours_consent. It never grants Spicy consent.
--   p_confirm_spicy: Spicy 18+ confirmation. Required (= true) whenever a player's pick is 4. Stored per player in
--     captain_spicy_consent / copilot_spicy_consent.
--   set_after_hours_level ignores p_confirm_adult (general consent already stands) and needs p_confirm_spicy for level 4.
--
-- COMPATIBILITY (no overloads)
--   The three-argument and two-argument older signatures are dropped in this transaction, and each replacement has
--   defaults on the trailing arguments, so the name resolves to one function for PostgREST.
--   * set_after_hours_consent(p_session, p_confirm_adult, p_level, p_confirm_spicy default null)
--   * set_after_hours_level(p_session, p_level, p_confirm_adult default null, p_confirm_spicy default null)
--   A stale client that calls the old two-argument or three-argument form still works for levels 1 to 3. For level 4 it
--   sends no p_confirm_spicy, so the server refuses with no_consent. An old client cannot enter Spicy 18+.
--
-- CONSENT MODEL (flags are never set without an explicit Spicy confirmation)
--   captain_consent / copilot_consent: general adult consent to the session. Set once, never cleared.
--   captain_spicy_consent / copilot_spicy_consent: true only while that player's pick is 4 and they sent p_confirm_spicy.
--   FRESH MUTUAL RECONFIRMATION: a withdrawal (a player's pick leaves 4) clears BOTH Spicy flags, closes the session's
--   unrevealed Spicy rounds permanently, and leaves general consent and status unchanged. Before another Spicy round can
--   open, BOTH players must send p_confirm_spicy = true again. The remaining player at 4 reconfirms with set_after_hours_level.
--   Invariants, enforced by triggers (section 5), so every writer is covered, including stale pre-migration bodies:
--     G1 a new round needs an active session, equal picks, the stored category equal to the agreed category, and for level 4
--        both fresh Spicy flags. Non-Spicy categories need the same agreement.
--     G2 status moves to 'active' only from 'consent' with every activation condition; 'active' never returns to 'consent'.
--     G3 a Spicy flag is true only while its pick is 4; a flag that turns false clears both flags and voids Spicy rounds.
--     G4 an answer needs an unrevealed, unskipped round; a level-4 answer needs both Spicy flags.
--     G5 a closed round never reopens; no seal is added to a closed round.
--   Ordinary category disagreement does not close a round: an open non-Spicy round can still be answered, revealed or skipped.
--
-- STALE PRE-MIGRATION WRITERS (checked: every sql/05 RPC, and the case it leaves open)
--   open_round (sql/05): inserts a level-4 round with no flag check. Closed by after_hours_rounds_spicy_guard, which
--     raises no_consent before the row is written.
--   set_after_hours_level two-argument (sql/05): can change a pick away from 4 without voiding. Dropped here. A call
--     that was already running sets the pick only. After commit, after_hours_sessions_spicy_guard clears the flag and
--     voids the rounds on the same statement, so the void is not skipped.
--   set_after_hours_consent three-argument (sql/05): sets consent and pick, no Spicy flag. Dropped here. Its in-flight
--     form cannot set a Spicy flag, and the session guard clears any flag that its pick change would leave stale.
--   seal_answer (sql/05): only inserts into an existing round. An unrevealed level-4 round has both flags true (invariant
--     above), so a stale seal cannot bypass the gate. A voided round is revealed, so a stale seal gets wrong_round.
--   after_hours_reveal (sql/05): returns data only for revealed, not skipped rounds. It cannot reveal a round.
--   skip_round and end_after_hours (sql/05): unchanged. They never check consent and always work.
--   start_after_hours (sql/05): creates a session with both flags false. No change.
--
-- VOIDED ROUNDS
--   A voided round keeps its round row, round_number, fingerprint and authored override_text (decision: retain the
--   question). It is revealed and skipped, so it can never be sealed or revealed again. Its sealed answers are deleted.
--   Revealed rounds keep their existing visibility.
--
-- CONCURRENCY (RPC writers: session row lock first, then round rows)
--   set_after_hours_consent, set_after_hours_level, open_round, seal_answer, skip_round and end_after_hours take
--   FOR UPDATE on the session. after_hours_reveal takes FOR SHARE. The void runs under the session lock.
--
-- ERROR CODES (no new codes)
--   category_mismatch: open_round while the picks differ on an active session.
--   no_consent: missing general consent, a level-4 pick without p_confirm_spicy, or a Spicy round without both flags.
--   wrong_round: a voided or revealed round, or an out-of-order open.
--   bad_level, bad_input, not_member, session_ended, duplicate_prompt keep their meaning from sql/05.
--
-- KNOWN LIMITS
--   - Revealed Spicy rounds stay readable after a withdrawal (RLS unchanged).
--   - effective_level is still least(captain_level, copilot_level). No function here reads it.
--   - pressure is not changed by any function (AIRLOCK 2.0). The column is kept for compatibility.

begin;

-- Serialise against every AIRLOCK RPC before any check or change. Bounded wait: fail, do not queue.
set local lock_timeout = '5s';
lock table public.after_hours_sessions, public.after_hours_rounds, public.after_hours_answers in access exclusive mode;

-- ---------------------------------------------------------------------------------------------------------------------
-- 0. State check. Raises before any change if the database is in an unexpected state.
-- ---------------------------------------------------------------------------------------------------------------------
do $$
declare
  v_marked boolean := coalesce(
    obj_description((to_regclass('public.after_hours_sessions'))::oid, 'pg_class') = 'AIRLOCK category agreement v2', false);
  v_columns integer := (select count(*) from information_schema.columns
                         where table_schema = 'public' and table_name = 'after_hours_sessions'
                           and column_name in ('captain_spicy_consent', 'copilot_spicy_consent'));
  v_legacy integer := (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                        where n.nspname = 'public' and p.proname = 'set_after_hours_level' and p.pronargs = 2);
begin
  if v_marked and v_columns <> 2 then
    raise exception 'airlock migration: v2 marker present but Spicy columns are missing. Nothing changed. Inspect manually.';
  end if;
  if not v_marked and v_columns <> 0 then
    raise exception 'airlock migration: Spicy columns exist without the v2 marker (partial or earlier sql/08). Nothing changed. Inspect manually.';
  end if;
  if not v_marked and v_legacy <> 1 then
    raise exception 'airlock migration: expected the sql/05 two-argument set_after_hours_level. Nothing changed.';
  end if;
end $$;

-- ---------------------------------------------------------------------------------------------------------------------
-- 1. Legacy cleanup. First application only (marker absent). Closes unrevealed level-4 rounds, deletes their answers.
-- ---------------------------------------------------------------------------------------------------------------------
do $$
declare
  v_marked boolean := coalesce(
    obj_description((to_regclass('public.after_hours_sessions'))::oid, 'pg_class') = 'AIRLOCK category agreement v2', false);
  v_answers integer;
  v_rounds integer;
begin
  if v_marked then
    raise notice 'sql/08: already migrated (marker present). Legacy cleanup skipped.';
    return;
  end if;
  delete from public.after_hours_answers a
   using public.after_hours_rounds r
   where a.round_id = r.id and r.level = 4 and not r.revealed and not r.skipped;
  get diagnostics v_answers = row_count;
  update public.after_hours_rounds
     set skipped = true, revealed = true, captain_sealed = false, copilot_sealed = false
   where level = 4 and not revealed and not skipped;
  get diagnostics v_rounds = row_count;
  raise notice 'sql/08: legacy level-4 rounds closed: %, sealed answers deleted: %', v_rounds, v_answers;
end $$;

-- ---------------------------------------------------------------------------------------------------------------------
-- 2. Schema: the only additive change. Both flags default to false, so existing sessions start unconfirmed.
-- ---------------------------------------------------------------------------------------------------------------------
alter table public.after_hours_sessions
  add column if not exists captain_spicy_consent boolean not null default false,
  add column if not exists copilot_spicy_consent boolean not null default false;

-- ---------------------------------------------------------------------------------------------------------------------
-- 3. Drop every older signature, so each name resolves to exactly one function.
-- ---------------------------------------------------------------------------------------------------------------------
drop function if exists public.set_after_hours_level(uuid, integer);
drop function if exists public.set_after_hours_level(uuid, integer, boolean);
drop function if exists public.set_after_hours_consent(uuid, boolean, integer);

-- ---------------------------------------------------------------------------------------------------------------------
-- 4. Private helper: closes every unrevealed level-4 round of one session. Not granted to any client role.
--    Keeps the question text (override_text) and round history; deletes sealed answers.
-- ---------------------------------------------------------------------------------------------------------------------
create or replace function public.airlock_void_interrupted_spicy(p_session uuid)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_count integer;
begin
  select count(*) into v_count from public.after_hours_rounds
   where session_id = p_session and level = 4 and not revealed and not skipped;
  delete from public.after_hours_answers a
   using public.after_hours_rounds r
   where a.round_id = r.id and r.session_id = p_session and r.level = 4
     and not r.revealed and not r.skipped;
  update public.after_hours_rounds
     set skipped = true, revealed = true, captain_sealed = false, copilot_sealed = false
   where session_id = p_session and level = 4 and not revealed and not skipped;
  return v_count;
end;
$$;
alter function public.airlock_void_interrupted_spicy(uuid) owner to postgres;
revoke all on function public.airlock_void_interrupted_spicy(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------------------------------------------------
-- 5. Guards (triggers). They protect every writer, including stale pre-migration RPC bodies that are already running.
--    Each guard states an invariant the database enforces, whichever function wrote the row:
--    G1 a new round needs an active session, equal picks, and the stored category equal to the agreed category;
--       a level-4 round also needs both Spicy confirmations (fresh: they are cleared on every withdrawal).
--    G2 a session moves to 'active' only from 'consent', with both general consents, equal picks and, at 4, both Spicy
--       confirmations; 'active' never returns to 'consent'.
--    G3 a Spicy confirmation is true only while its pick is 4. A withdrawal (either flag turning false) clears BOTH
--       confirmations and voids the session's unrevealed Spicy rounds, permanently.
--    G4 an answer may be inserted only into an unrevealed, unskipped round; a level-4 answer also needs both confirmations.
--    G5 a closed round (revealed or skipped) never reopens: skipped and revealed cannot go back to false, and no seal flag
--       can be set on it. Ordinary category disagreement does not close a round, so an open non-Spicy round stays usable.
-- ---------------------------------------------------------------------------------------------------------------------
create or replace function public.airlock_guard_round_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.after_hours_sessions%rowtype;
begin
  select * into v_session from public.after_hours_sessions where id = new.session_id;
  if not found then raise exception 'not_member'; end if;                      -- G1: a round belongs to a session
  if v_session.status <> 'active' then raise exception 'no_consent'; end if;   -- G1: rounds need an active session
  if v_session.captain_level is null or v_session.captain_level <> v_session.copilot_level then
    raise exception 'category_mismatch';                                       -- G1: picks must agree for any category
  end if;
  if new.level is distinct from v_session.captain_level then
    raise exception 'category_mismatch';                                       -- G1: stored category is the agreed category
  end if;
  if new.level = 4 and not (v_session.captain_spicy_consent and v_session.copilot_spicy_consent) then
    raise exception 'no_consent';                                              -- G1: fresh mutual Spicy confirmation
  end if;
  return new;
end;
$$;
alter function public.airlock_guard_round_insert() owner to postgres;
revoke all on function public.airlock_guard_round_insert() from public, anon, authenticated;

create or replace function public.airlock_guard_session_spicy()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.status = 'ended' and new.status <> 'ended' then raise exception 'session_ended'; end if;
  -- G2: 'active' never returns to 'consent', and activation needs every condition at the moment it happens.
  if old.status = 'active' and new.status = 'consent' then raise exception 'bad_input'; end if;
  if new.status = 'active' and old.status <> 'active' then
    if not (new.captain_consent and new.copilot_consent
            and new.captain_level is not null and new.captain_level = new.copilot_level
            and (new.captain_level <> 4 or (new.captain_spicy_consent and new.copilot_spicy_consent))) then
      raise exception 'no_consent';
    end if;
  end if;
  -- G3: a Spicy confirmation exists only while its pick is 4.
  new.captain_spicy_consent := coalesce(new.captain_spicy_consent and new.captain_level = 4, false);
  new.copilot_spicy_consent := coalesce(new.copilot_spicy_consent and new.copilot_level = 4, false);
  -- G3: a withdrawal by either player clears both confirmations and closes the unrevealed Spicy rounds.
  if (old.captain_spicy_consent and not new.captain_spicy_consent)
     or (old.copilot_spicy_consent and not new.copilot_spicy_consent) then
    new.captain_spicy_consent := false;
    new.copilot_spicy_consent := false;
    perform public.airlock_void_interrupted_spicy(new.id);
  end if;
  return new;
end;
$$;
alter function public.airlock_guard_session_spicy() owner to postgres;
revoke all on function public.airlock_guard_session_spicy() from public, anon, authenticated;

create or replace function public.airlock_guard_answer_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_round public.after_hours_rounds%rowtype;
  v_session public.after_hours_sessions%rowtype;
begin
  select * into v_round from public.after_hours_rounds where id = new.round_id;
  if not found then raise exception 'wrong_round'; end if;
  if v_round.revealed or v_round.skipped then raise exception 'wrong_round'; end if;   -- G4: a closed round takes no answer
  if v_round.level = 4 then                                                            -- G4: Spicy needs both confirmations
    select * into v_session from public.after_hours_sessions where id = v_round.session_id;
    if not (v_session.captain_spicy_consent and v_session.copilot_spicy_consent) then
      raise exception 'no_consent';
    end if;
  end if;
  return new;
end;
$$;
alter function public.airlock_guard_answer_insert() owner to postgres;
revoke all on function public.airlock_guard_answer_insert() from public, anon, authenticated;

create or replace function public.airlock_guard_round_update()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.skipped and not new.skipped then raise exception 'wrong_round'; end if;   -- G5: a skipped round never reopens
  if old.revealed and not new.revealed then raise exception 'wrong_round'; end if; -- G5: a revealed round never unreveals
  if (old.revealed or old.skipped)
     and ((new.captain_sealed and not old.captain_sealed) or (new.copilot_sealed and not old.copilot_sealed)) then
    raise exception 'wrong_round';                                                  -- G5: no seal on a closed round
  end if;
  return new;
end;
$$;
alter function public.airlock_guard_round_update() owner to postgres;
revoke all on function public.airlock_guard_round_update() from public, anon, authenticated;

drop trigger if exists after_hours_rounds_spicy_guard on public.after_hours_rounds;
create trigger after_hours_rounds_spicy_guard
  before insert on public.after_hours_rounds
  for each row execute function public.airlock_guard_round_insert();

drop trigger if exists after_hours_rounds_update_guard on public.after_hours_rounds;
create trigger after_hours_rounds_update_guard
  before update on public.after_hours_rounds
  for each row execute function public.airlock_guard_round_update();

drop trigger if exists after_hours_answers_guard on public.after_hours_answers;
create trigger after_hours_answers_guard
  before insert on public.after_hours_answers
  for each row execute function public.airlock_guard_answer_insert();

drop trigger if exists after_hours_sessions_spicy_guard on public.after_hours_sessions;
create trigger after_hours_sessions_spicy_guard
  before update on public.after_hours_sessions
  for each row execute function public.airlock_guard_session_spicy();

-- ---------------------------------------------------------------------------------------------------------------------
-- 6. set_after_hours_consent: general consent and the first pick. A standing pick is never changed here.
-- ---------------------------------------------------------------------------------------------------------------------
create or replace function public.set_after_hours_consent(
  p_session uuid,
  p_confirm_adult boolean,
  p_level integer,
  p_confirm_spicy boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.after_hours_sessions%rowtype;
  v_role text;
  v_flag boolean;
  v_was integer;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_session from public.after_hours_sessions where id = p_session;
  if not found then raise exception 'not_member'; end if;
  select role into v_role from public.players
   where room_id = v_session.room_id and user_id = auth.uid();
  if not found then raise exception 'not_member'; end if;
  if p_confirm_adult is distinct from true then raise exception 'no_consent'; end if;
  if p_level is null or p_level not between 1 and 4 then raise exception 'bad_level'; end if;

  select * into v_session from public.after_hours_sessions where id = p_session for update;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;
  v_flag := case when v_role = 'captain' then v_session.captain_consent else v_session.copilot_consent end;
  v_was := case when v_role = 'captain' then v_session.captain_level else v_session.copilot_level end;
  -- While general consent stands, a different pick must go through set_after_hours_level (it handles withdrawal).
  if v_flag and v_was is distinct from p_level then raise exception 'bad_input'; end if;
  -- Spicy 18+ needs its own confirmation. General adult confirmation alone is refused at level 4.
  if p_level = 4 and p_confirm_spicy is distinct from true then raise exception 'no_consent'; end if;

  update public.after_hours_sessions set
    captain_consent = captain_consent or v_role = 'captain',
    copilot_consent = copilot_consent or v_role = 'copilot',
    captain_level = case when v_role = 'captain' then p_level else captain_level end,
    copilot_level = case when v_role = 'copilot' then p_level else copilot_level end,
    captain_spicy_consent = case when v_role = 'captain' then (p_level = 4 and p_confirm_spicy is true)
                                 else captain_spicy_consent end,
    copilot_spicy_consent = case when v_role = 'copilot' then (p_level = 4 and p_confirm_spicy is true)
                                 else copilot_spicy_consent end
   where id = p_session returning * into v_session;

  -- Activation: both general consents, matching picks, and both Spicy flags when the shared pick is 4.
  if v_session.status = 'consent' and v_session.captain_consent and v_session.copilot_consent
     and v_session.captain_level = v_session.copilot_level
     and (v_session.captain_level <> 4 or (v_session.captain_spicy_consent and v_session.copilot_spicy_consent)) then
    update public.after_hours_sessions set status = 'active'
     where id = p_session returning * into v_session;
  end if;
  return to_jsonb(v_session);
end;
$$;
alter function public.set_after_hours_consent(uuid, boolean, integer, boolean) owner to postgres;
revoke all on function public.set_after_hours_consent(uuid, boolean, integer, boolean) from public, anon;
grant execute on function public.set_after_hours_consent(uuid, boolean, integer, boolean) to authenticated;

-- ---------------------------------------------------------------------------------------------------------------------
-- 7. set_after_hours_level: a player changes only their own pick. Level 4 needs p_confirm_spicy = true. p_confirm_adult
--    is accepted for compatibility and never grants Spicy consent. A move from 4 to 1..3 is a withdrawal.
-- ---------------------------------------------------------------------------------------------------------------------
create or replace function public.set_after_hours_level(
  p_session uuid,
  p_level integer,
  p_confirm_adult boolean default null,
  p_confirm_spicy boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.after_hours_sessions%rowtype;
  v_role text;
  v_flag boolean;
  v_was integer;
  v_withdraw boolean;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_session from public.after_hours_sessions where id = p_session;
  if not found then raise exception 'not_member'; end if;
  select role into v_role from public.players
   where room_id = v_session.room_id and user_id = auth.uid();
  if not found then raise exception 'not_member'; end if;
  if p_level is null or p_level not between 1 and 4 then raise exception 'bad_level'; end if;

  select * into v_session from public.after_hours_sessions where id = p_session for update;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;
  v_flag := case when v_role = 'captain' then v_session.captain_consent else v_session.copilot_consent end;
  v_was := case when v_role = 'captain' then v_session.captain_level else v_session.copilot_level end;
  if not v_flag then raise exception 'no_consent'; end if;
  if p_level = 4 and p_confirm_spicy is distinct from true then raise exception 'no_consent'; end if;
  v_withdraw := coalesce(v_was = 4, false) and p_level <> 4;

  -- A withdrawal by either player clears BOTH Spicy confirmations. Each player must reconfirm (fresh, explicit) before
  -- another Spicy round can open. General consent and the session status are unchanged.
  update public.after_hours_sessions set
    captain_level = case when v_role = 'captain' then p_level else captain_level end,
    copilot_level = case when v_role = 'copilot' then p_level else copilot_level end,
    captain_spicy_consent = case when v_withdraw then false
                                 when v_role = 'captain' then (p_level = 4 and p_confirm_spicy is true)
                                 else captain_spicy_consent end,
    copilot_spicy_consent = case when v_withdraw then false
                                 when v_role = 'copilot' then (p_level = 4 and p_confirm_spicy is true)
                                 else copilot_spicy_consent end
   where id = p_session returning * into v_session;

  if v_withdraw then
    perform public.airlock_void_interrupted_spicy(p_session);
  end if;

  -- Activation (status 'consent' only): both general consents, matching picks, and both Spicy flags when the pick is 4.
  if v_session.status = 'consent' and v_session.captain_consent and v_session.copilot_consent
     and v_session.captain_level = v_session.copilot_level
     and (v_session.captain_level <> 4 or (v_session.captain_spicy_consent and v_session.copilot_spicy_consent)) then
    update public.after_hours_sessions set status = 'active'
     where id = p_session returning * into v_session;
  end if;
  return to_jsonb(v_session);
end;
$$;
alter function public.set_after_hours_level(uuid, integer, boolean, boolean) owner to postgres;
revoke all on function public.set_after_hours_level(uuid, integer, boolean, boolean) from public, anon;
grant execute on function public.set_after_hours_level(uuid, integer, boolean, boolean) to authenticated;

-- ---------------------------------------------------------------------------------------------------------------------
-- 8. open_round: the already-open path comes first, so a retry returns the open round. A new round needs active
--    consent, matching picks (category_mismatch), and both Spicy flags when the category is 4 (no_consent).
-- ---------------------------------------------------------------------------------------------------------------------
create or replace function public.open_round(
  p_session uuid,
  p_expected_round integer,
  p_fingerprint text,
  p_kind text,
  p_override_text text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.after_hours_sessions%rowtype;
  v_round public.after_hours_rounds%rowtype;
  v_prev public.after_hours_rounds%rowtype;
  v_role text;
  v_override text;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_session from public.after_hours_sessions where id = p_session;
  if not found then raise exception 'not_member'; end if;
  select role into v_role from public.players
   where room_id = v_session.room_id and user_id = auth.uid();
  if not found then raise exception 'not_member'; end if;

  select * into v_session from public.after_hours_sessions where id = p_session for update;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;
  if v_session.status <> 'active' then raise exception 'no_consent'; end if;
  if p_expected_round is null or p_expected_round not between 1 and 200 then
    raise exception 'wrong_round';
  end if;

  if v_session.round_number = p_expected_round then
    select * into v_round from public.after_hours_rounds
     where session_id = p_session and round_number = p_expected_round;
    return jsonb_build_object('round', to_jsonb(v_round), 'already_open', true);
  end if;

  -- Matched-pick check first. Once both picks match, captain_level is the round category.
  if not (v_session.captain_level is not null and v_session.copilot_level is not null
          and v_session.captain_level = v_session.copilot_level) then
    raise exception 'category_mismatch';
  end if;
  if v_session.captain_level = 4
     and not (v_session.captain_spicy_consent and v_session.copilot_spicy_consent) then
    raise exception 'no_consent';
  end if;

  if v_session.round_number + 1 <> p_expected_round then raise exception 'wrong_round'; end if;
  if v_session.round_number > 0 then
    select * into v_prev from public.after_hours_rounds
     where session_id = p_session and round_number = v_session.round_number;
    if found and not v_prev.revealed then raise exception 'wrong_round'; end if;
  end if;

  if p_fingerprint is null or p_fingerprint !~ '^[a-z0-9:_-]{8,128}$' then raise exception 'bad_input'; end if;
  if p_kind is null or p_kind not in ('standard', 'override', 'black_box', 'hold_breath') then
    raise exception 'bad_input';
  end if;
  if p_kind = 'override' then
    v_override := btrim(coalesce(p_override_text, ''));
    if char_length(v_override) not between 1 and 280 or octet_length(v_override) > 1024 then
      raise exception 'bad_input';
    end if;
  elsif p_override_text is not null then
    raise exception 'bad_input';
  end if;

  -- Purge ended or stale sessions of this room (never the open one, checked above).
  update public.after_hours_sessions
     set status = 'ended', ended_at = coalesce(ended_at, now())
   where room_id = v_session.room_id and status <> 'ended' and id <> p_session
     and created_at < now() - interval '24 hours';
  delete from public.after_hours_rounds r
   using public.after_hours_sessions s
   where s.id = r.session_id and s.room_id = v_session.room_id
     and s.status = 'ended' and s.id <> p_session;

  if exists (select 1 from public.after_hours_fingerprints
              where room_id = v_session.room_id and fingerprint = p_fingerprint) then
    raise exception 'duplicate_prompt';
  end if;
  insert into public.after_hours_fingerprints (room_id, fingerprint)
  values (v_session.room_id, p_fingerprint);
  insert into public.after_hours_rounds (
    session_id, room_id, round_number, fingerprint, kind, level, override_author_role, override_text
  ) values (
    p_session, v_session.room_id, p_expected_round, p_fingerprint, p_kind, v_session.captain_level,
    case when p_kind = 'override' then v_role end, v_override
  ) returning * into v_round;
  update public.after_hours_sessions set round_number = p_expected_round
   where id = p_session returning * into v_session;
  return jsonb_build_object('round', to_jsonb(v_round), 'already_open', false);
exception
  when unique_violation then
    raise exception 'duplicate_prompt';
end;
$$;
alter function public.open_round(uuid, integer, text, text, text) owner to postgres;
revoke all on function public.open_round(uuid, integer, text, text, text) from public, anon;
grant execute on function public.open_round(uuid, integer, text, text, text) to authenticated;

-- ---------------------------------------------------------------------------------------------------------------------
-- 9. seal_answer: locks the session row, then the round. A voided round is revealed, so it raises wrong_round. A
--    level-4 round takes a seal only while both Spicy flags are true. Partner text is returned only for a round that
--    is revealed and not skipped (the same condition as the table policy).
-- ---------------------------------------------------------------------------------------------------------------------
create or replace function public.seal_answer(
  p_round uuid,
  p_answer_choice integer default null,
  p_answer_text text default null,
  p_prediction_choice integer default null, -- legacy, accepted but ignored
  p_prediction_text text default null        -- legacy, accepted but ignored
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_round public.after_hours_rounds%rowtype;
  v_session public.after_hours_sessions%rowtype;
  v_mine public.after_hours_answers%rowtype;
  v_partner public.after_hours_answers%rowtype;
  v_role text;
  v_locked boolean;
  v_answer text := case when p_answer_text is null then null else btrim(p_answer_text) end;
  v_texts jsonb := null;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_round from public.after_hours_rounds where id = p_round;
  if not found then raise exception 'wrong_round'; end if;
  select role into v_role from public.players
   where room_id = v_round.room_id and user_id = auth.uid();
  if not found then raise exception 'not_member'; end if;

  select * into v_session from public.after_hours_sessions where id = v_round.session_id for update;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;
  select * into v_round from public.after_hours_rounds where id = p_round for update;
  if not found then raise exception 'wrong_round'; end if;

  select * into v_mine from public.after_hours_answers
   where round_id = p_round and user_id = auth.uid();
  v_locked := found;

  if not v_locked then
    if v_round.revealed then raise exception 'wrong_round'; end if;
    if v_round.level = 4 and not (v_session.captain_spicy_consent and v_session.copilot_spicy_consent) then
      raise exception 'no_consent';
    end if;
    if p_answer_choice is not null and p_answer_choice not between 0 and 3 then raise exception 'bad_input'; end if;
    if v_answer is not null and (char_length(v_answer) not between 1 and 500 or octet_length(v_answer) > 1024) then
      raise exception 'bad_input';
    end if;
    if p_answer_choice is null and v_answer is null then raise exception 'bad_input'; end if;
    if v_round.kind = 'black_box' and (v_answer is null or p_answer_choice is not null) then
      raise exception 'bad_input';
    end if;

    -- Prediction arguments are accepted for deployed AIRLOCK 1.x callers but are not copied into the new row.
    insert into public.after_hours_answers
      (round_id, user_id, answer_choice, answer_text)
    values (p_round, auth.uid(), p_answer_choice, v_answer)
    returning * into v_mine;
    update public.after_hours_rounds set
      captain_sealed = captain_sealed or v_role = 'captain',
      copilot_sealed = copilot_sealed or v_role = 'copilot'
     where id = p_round returning * into v_round;

    if v_round.captain_sealed and v_round.copilot_sealed then
      update public.after_hours_rounds set revealed = true
       where id = p_round returning * into v_round;
    end if;
  end if;

  if v_round.revealed and not v_round.skipped then
    if v_round.kind = 'black_box' then
      select coalesce(jsonb_agg(x.answer_text order by x.k), '[]'::jsonb) into v_texts
        from (select a.answer_text, md5(a.answer_text || p_round::text) as k
                from public.after_hours_answers a where a.round_id = p_round) x;
    else
      select * into v_partner from public.after_hours_answers
       where round_id = p_round and user_id <> auth.uid();
    end if;
  end if;

  return jsonb_build_object(
    'round_id', p_round,
    'already_locked', v_locked,
    'revealed', v_round.revealed,
    'pressure', v_session.pressure,
    'my_answer', jsonb_build_object(
      'answer_choice', v_mine.answer_choice, 'answer_text', v_mine.answer_text,
      'prediction_choice', v_mine.prediction_choice, 'prediction_text', v_mine.prediction_text),
    'partner_answer', case
      when v_round.revealed and not v_round.skipped and v_round.kind <> 'black_box' then
        jsonb_build_object(
          'answer_choice', v_partner.answer_choice, 'answer_text', v_partner.answer_text,
          'prediction_choice', v_partner.prediction_choice, 'prediction_text', v_partner.prediction_text)
      else null end,
    'texts', v_texts
  );
end;
$$;
alter function public.seal_answer(uuid, integer, text, integer, text) owner to postgres;
revoke all on function public.seal_answer(uuid, integer, text, integer, text) from public, anon;
grant execute on function public.seal_answer(uuid, integer, text, integer, text) to authenticated;

-- ---------------------------------------------------------------------------------------------------------------------
-- 10. after_hours_reveal: reads only. It locks the session FOR SHARE, so a withdrawal cannot void a round between the
--     check and the read. An unrevealed or voided round raises wrong_round. It never sets revealed.
-- ---------------------------------------------------------------------------------------------------------------------
create or replace function public.after_hours_reveal(p_round uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_round public.after_hours_rounds%rowtype;
  v_session public.after_hours_sessions%rowtype;
  v_out jsonb;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  select * into v_round from public.after_hours_rounds where id = p_round;
  if not found then raise exception 'wrong_round'; end if;
  if not exists (select 1 from public.players
                  where room_id = v_round.room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;
  select * into v_session from public.after_hours_sessions where id = v_round.session_id for share;
  if v_session.status = 'ended' or v_session.created_at < now() - interval '24 hours' then
    raise exception 'session_ended';
  end if;
  select * into v_round from public.after_hours_rounds where id = p_round;
  if not found or not v_round.revealed or v_round.skipped then raise exception 'wrong_round'; end if;

  if v_round.kind = 'black_box' then
    select coalesce(jsonb_agg(x.answer_text order by x.k), '[]'::jsonb) into v_out
      from (select a.answer_text, md5(a.answer_text || p_round::text) as k
              from public.after_hours_answers a where a.round_id = p_round) x;
    return jsonb_build_object('round_id', p_round, 'kind', v_round.kind, 'texts', v_out);
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'role', p.role, 'answer_choice', a.answer_choice, 'answer_text', a.answer_text,
           'prediction_choice', a.prediction_choice, 'prediction_text', a.prediction_text)
           order by p.role), '[]'::jsonb) into v_out
    from public.after_hours_answers a
    join public.players p on p.user_id = a.user_id and p.room_id = v_round.room_id
   where a.round_id = p_round;
  return jsonb_build_object('round_id', p_round, 'kind', v_round.kind, 'answers', v_out);
end;
$$;
alter function public.after_hours_reveal(uuid) owner to postgres;
revoke all on function public.after_hours_reveal(uuid) from public, anon;
grant execute on function public.after_hours_reveal(uuid) to authenticated;

-- ---------------------------------------------------------------------------------------------------------------------
-- 11. Marker. Written last, inside the transaction. Its presence means this file committed.
-- ---------------------------------------------------------------------------------------------------------------------
comment on table public.after_hours_sessions is 'AIRLOCK category agreement v2';

commit;

-- Ask PostgREST to reload its schema cache so the single signature of each RPC is visible.
notify pgrst, 'reload schema';
