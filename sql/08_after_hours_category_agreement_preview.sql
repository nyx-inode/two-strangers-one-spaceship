-- TWO STRANGERS, ONE SPACESHIP: read-only impact preview for sql/08_after_hours_category_agreement.sql (task 12.5)
--
-- Read only. Every statement runs inside begin read only ... rollback. It changes nothing and has no cutoff to copy.
-- Run it before sql/08 and again after. Send the output to the owner with the catalogue results.
-- Run with: psql -v ON_ERROR_STOP=1 -f sql/08_after_hours_category_agreement_preview.sql

begin read only;

-- 1. Migration state. Expected: fresh = (marker false, columns false); migrated = (marker true, columns true).
select
  coalesce(obj_description((to_regclass('public.after_hours_sessions'))::oid, 'pg_class')
             = 'AIRLOCK category agreement v2', false) as v2_marker_present,
  exists (select 1 from information_schema.columns
           where table_schema = 'public' and table_name = 'after_hours_sessions'
             and column_name = 'captain_spicy_consent') as spicy_columns_present,
  case
    when coalesce(obj_description((to_regclass('public.after_hours_sessions'))::oid, 'pg_class')
                    = 'AIRLOCK category agreement v2', false)
      then 'migrated: sql/08 would skip legacy cleanup'
    when exists (select 1 from information_schema.columns
                  where table_schema = 'public' and table_name = 'after_hours_sessions'
                    and column_name = 'captain_spicy_consent')
      then 'UNEXPECTED partial state: sql/08 would stop without changes'
    else 'fresh: sql/08 would run legacy cleanup'
  end as migration_state;

-- 2. RPC signatures and guard functions. Expected after sql/08: one set_after_hours_consent (4 args), one
--    set_after_hours_level (4 args), and the four guard functions.
select p.proname, pg_get_function_identity_arguments(p.oid) as arguments
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public'
   and p.proname in ('set_after_hours_consent', 'set_after_hours_level', 'open_round', 'seal_answer',
                     'after_hours_reveal', 'airlock_void_interrupted_spicy',
                     'airlock_guard_round_insert', 'airlock_guard_session_spicy',
                     'airlock_guard_answer_insert', 'airlock_guard_round_update')
 order by 1, 2;

-- 3. Guard triggers. Expected after sql/08: all four present and enabled (tgenabled = 'O').
select tgname, tgrelid::regclass as on_table, tgenabled
  from pg_trigger
 where tgname in ('after_hours_rounds_spicy_guard', 'after_hours_rounds_update_guard',
                  'after_hours_answers_guard', 'after_hours_sessions_spicy_guard') and not tgisinternal
 order by 1;

-- 4. Rounds the first run would close: unrevealed level-4 rounds, with the sealed answers it would delete.
select r.session_id, s.status as session_status, r.round_number, r.created_at,
       count(a.user_id) as sealed_answers_to_delete
  from public.after_hours_rounds r
  join public.after_hours_sessions s on s.id = r.session_id
  left join public.after_hours_answers a on a.round_id = r.id
 where r.level = 4 and not r.revealed and not r.skipped
 group by r.session_id, s.status, r.round_number, r.created_at
 order by r.created_at, r.session_id, r.round_number;

-- 5. Rows the first run leaves alone: revealed rounds, closed rounds, levels 1 to 3 that are still open, and all sessions.
select
  count(*) filter (where revealed) as revealed_rounds,
  count(*) filter (where skipped) as skipped_rounds,
  count(*) filter (where level between 1 and 3 and not revealed and not skipped) as open_non_spicy_rounds,
  (select count(*) from public.after_hours_sessions) as sessions,
  (select count(*) from public.after_hours_sessions where status <> 'ended') as open_sessions
  from public.after_hours_rounds;

-- 6. Sessions whose picks are both 4 (the only sessions the legacy gap could affect). Flags shown for review.
-- Spicy flags are read only after the migration (they do not exist before it), so this query selects the picks only.
select s.id, s.status, s.captain_level, s.copilot_level
  from public.after_hours_sessions s
 where s.captain_level = 4 or s.copilot_level = 4
 order by s.created_at desc;

rollback;
