-- docs/release/production_preflight.sql
-- Read-only production preflight for the release checkpoint. Copy each labelled block separately into the
-- production Supabase SQL Editor. Every block starts with BEGIN READ ONLY and ends with ROLLBACK.
-- The repository does not contain the production project reference. Confirm the target first (see docs/PROJECT_RECORD.md).

-- =====================================================================================================================
-- PRODUCTION PREFLIGHT, STAGE 1 (schema-independent, READ ONLY). Run first, in the production SQL Editor.
-- Safe on a database where no AIRLOCK or Elysium migration has ever been applied: it names no feature table in FROM.
-- Makes no change: the transaction is READ ONLY and ends with ROLLBACK. Returns one labelled row per check.
-- =====================================================================================================================
begin read only;

with
-- 1. Migration markers and columns. to_regclass returns NULL for a missing table instead of an error.
mk as (
  select coalesce(obj_description((to_regclass('public.after_hours_sessions'))::oid, 'pg_class')
                  = 'AIRLOCK category agreement v2', false) as v2_marker,
         to_regclass('public.after_hours_sessions') is not null as airlock_05_tables,
         to_regclass('public.elysium_entitlements') is not null as elysium_06_tables,
         to_regclass('public.elysium_public_snapshots') is not null as elysium_07_table,
         to_regclass('public.rooms') is not null as core_01_tables,
         (select count(*) from information_schema.columns
           where table_schema = 'public' and table_name = 'after_hours_sessions'
             and column_name in ('captain_spicy_consent', 'copilot_spicy_consent')) as airlock_spicy_columns,
         to_regprocedure('public.set_after_hours_level(uuid,integer)') is not null as legacy_2arg_set_level
),
-- 2. Expected functions. Bodies are md5 of pg_proc.prosrc as installed by the committed SQL (validated locally).
--    pre_md5 = expected when the sql/08 marker is absent; post_md5 = expected when it is present; NULL = must not exist.
fx(sig, feature, pre_md5, post_md5, secdef, search_path, auth_exp, anon_exp) as (values
  ('add_inside_joke(uuid, text)', 'core', '9e0ceb552b2f0187407dccdfaedf5849', '9e0ceb552b2f0187407dccdfaedf5849', true, true, true, false),
  ('advance_mission(uuid, integer)', 'core', '087468778e998bb6e7de7cf89122244e', '087468778e998bb6e7de7cf89122244e', true, true, true, false),
  ('after_hours_reveal(uuid)', 'airlock', 'a7977c54db8f9313def9cf367b8ecaf8', '76a03b984f36aa7093db472c5f196a23', true, true, true, false),
  ('airlock_guard_answer_insert()', 'airlock', null, '48299bd9727841a485cd66bda3185cc8', true, true, false, false),
  ('airlock_guard_round_insert()', 'airlock', null, '9e6524bc3007e54b71053de5b96d51e2', true, true, false, false),
  ('airlock_guard_round_update()', 'airlock', null, 'c2d29b0f62238268cbec9c60d126303c', true, true, false, false),
  ('airlock_guard_session_spicy()', 'airlock', null, '66ff1e35b0387d6b63ca90484033534c', true, true, false, false),
  ('airlock_void_interrupted_spicy(uuid)', 'airlock', null, '5131ff12a68352e85ed61a3a4b958256', true, true, false, false),
  ('compute_ending(uuid)', 'core', 'e7efb2f7a57a36e9a44116c7c5c65a7b', 'e7efb2f7a57a36e9a44116c7c5c65a7b', true, true, false, false),
  ('create_elysium_public_snapshot(uuid)', 'elysium', 'a814f8b1be240f8363678a2526f8fb3f', 'a814f8b1be240f8363678a2526f8fb3f', true, true, true, false),
  ('create_room()', 'core', '0104072eee6459f0ae3bb9fc8a4a88ac', '0104072eee6459f0ae3bb9fc8a4a88ac', true, true, true, false),
  ('elysium_active_until(text, timestamptz)', 'elysium', '693fc47b135e9260f70bb4cb2655da31', '693fc47b135e9260f70bb4cb2655da31', true, true, false, false),
  ('elysium_assign_rewards(uuid)', 'elysium', '75230469e1d39ff5007a03553a7a9305', '75230469e1d39ff5007a03553a7a9305', true, true, false, false),
  ('elysium_assignment_version()', 'elysium', '101ae94b5c6da3fa9122a65a0470e525', '101ae94b5c6da3fa9122a65a0470e525', true, true, false, false),
  ('elysium_bank_version()', 'elysium', '6ebceba1516d1b8c52d508dc3039fc26', '6ebceba1516d1b8c52d508dc3039fc26', true, true, false, false),
  ('elysium_cancel(uuid, uuid)', 'elysium', 'dc29431eadca344abbf6ca2b4524819b', 'dc29431eadca344abbf6ca2b4524819b', true, true, true, false),
  ('elysium_discover(uuid, text)', 'elysium', '273327f136f799c3d2345b9c4d340b30', '273327f136f799c3d2345b9c4d340b30', true, true, true, false),
  ('elysium_fulfil(uuid, uuid)', 'elysium', 'e896a44e9903007ba85455856b61d7da', 'e896a44e9903007ba85455856b61d7da', true, true, true, false),
  ('elysium_fulfilment_deadline(text, timestamptz)', 'elysium', 'b472be782780bc7be8c6688a81a15664', 'b472be782780bc7be8c6688a81a15664', true, true, false, false),
  ('elysium_mul32(bigint, bigint)', 'elysium', '205e51cd9a2ed9dd58305e987c765480', '205e51cd9a2ed9dd58305e987c765480', true, true, false, false),
  ('elysium_request(uuid, uuid)', 'elysium', 'cdbb3924e30b53e1eaa1ba3a3b9790a0', 'cdbb3924e30b53e1eaa1ba3a3b9790a0', true, true, true, false),
  ('elysium_respond(uuid, uuid, text)', 'elysium', '9ee99a195e5df96e761e82b1fc4143e4', '9ee99a195e5df96e761e82b1fc4143e4', true, true, true, false),
  ('elysium_reward_rule(text)', 'elysium', '708fc0517df38301330e5657fae2c174', '708fc0517df38301330e5657fae2c174', true, true, false, false),
  ('elysium_treasure_mission(text)', 'elysium', 'f8942bb29faa25c6dd46327333e2ec42', 'f8942bb29faa25c6dd46327333e2ec42', true, true, false, false),
  ('end_after_hours(uuid)', 'airlock', 'abf3d27c1a523860ee6921ffd43f7f8b', 'abf3d27c1a523860ee6921ffd43f7f8b', true, true, true, false),
  ('is_room_member(uuid)', 'core', 'b2abf38f4d209cca60f741107c8d7f0d', 'b2abf38f4d209cca60f741107c8d7f0d', true, true, true, false),
  ('join_room(text)', 'core', '89e8dc18c72da78a8084105ea3a37aa7', '89e8dc18c72da78a8084105ea3a37aa7', true, true, true, false),
  ('open_round(uuid, integer, text, text, text)', 'airlock', 'd19e50a6ec2f92603ac8ef048cfa4959', 'fa7681e906b2c091ac05c1b4775b0e88', true, true, true, false),
  ('read_elysium_public_snapshot(text)', 'elysium', 'e1cb54d755bd7d5afcf8d03037de3eda', 'e1cb54d755bd7d5afcf8d03037de3eda', true, true, true, true),
  ('regenerate_invite(uuid)', 'core', '226131a626cd8d48e383d6f45307c8a8', '226131a626cd8d48e383d6f45307c8a8', true, true, true, false),
  ('revoke_elysium_public_snapshot(uuid)', 'elysium', '9f0769efcf1f5887efe00be5507e4470', '9f0769efcf1f5887efe00be5507e4470', true, true, true, false),
  ('seal_answer(uuid, integer, text, integer, text)', 'airlock', '17c7fa8918ba3fa69cf2c20d3830c3a9', 'd6607f4dfab3be9bb832f5eed6bc0aac', true, true, true, false),
  ('set_after_hours_consent(uuid, boolean, integer)', 'airlock', 'f172a8e65e00147457a4d8cf751d2b99', null, true, true, true, false),
  ('set_after_hours_consent(uuid, boolean, integer, boolean)', 'airlock', null, '65517a2d553f180c8b7b6fee4911b77a', true, true, true, false),
  ('set_after_hours_level(uuid, integer)', 'airlock', '9d10d47d452627ddd9f61c9e8674a4cd', null, true, true, true, false),
  ('set_after_hours_level(uuid, integer, boolean)', 'airlock', null, null, false, false, false, false),
  ('set_after_hours_level(uuid, integer, boolean, boolean)', 'airlock', null, '2d3b92b47c00ae94efaaab4250791cff', true, true, true, false),
  ('skip_round(uuid)', 'airlock', '467d92cac348c6641534e2659cd4a1c8', '467d92cac348c6641534e2659cd4a1c8', true, true, true, false),
  ('start_after_hours(uuid)', 'airlock', '236f1799bc7a7390f1456f35c7f37715', '236f1799bc7a7390f1456f35c7f37715', true, true, true, false),
  ('submit_decision(uuid, integer, integer)', 'core', '7f41fe3ad09132c9e2ad1179327bd110', '7f41fe3ad09132c9e2ad1179327bd110', true, true, true, false),
  ('touch_presence(uuid)', 'core', 'fcc6d7a0f72e8e35c9019f55aba9e153', 'fcc6d7a0f72e8e35c9019f55aba9e153', true, true, true, false)
),
fn as (
  select f.*, p.oid as oid,
         case when p.oid is null then null else pg_get_userbyid(p.proowner) end as owner,
         p.prosecdef as is_secdef,
         coalesce(exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%'), false) as has_sp,
         md5(p.prosrc) as actual_md5,
         has_function_privilege('authenticated', p.oid, 'execute') as auth_actual,
         has_function_privilege('anon', p.oid, 'execute') as anon_actual,
         exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                  where a.grantee = 0 and a.privilege_type = 'EXECUTE') as public_actual
    from fx f
    left join pg_proc p on p.oid = to_regprocedure('public.' || f.sig)::oid
),
fs as (
  select fn.*, mk.v2_marker,
         case when v2_marker then post_md5 else pre_md5 end as expected_md5,
         case
           when (case when v2_marker then post_md5 else pre_md5 end) is null then
             case when oid is null then 'ok' else 'unexpected_present' end
           when oid is null then 'missing'
           when actual_md5 <> (case when v2_marker then post_md5 else pre_md5 end) then 'body_mismatch'
           when owner <> 'postgres' or is_secdef <> secdef or has_sp <> search_path then 'owner_or_definer_mismatch'
           when auth_actual <> auth_exp or anon_actual <> anon_exp or public_actual then 'grant_mismatch'
           else 'ok' end as row_status,
         -- a feature is installed when its base table is present; only installed features are judged for mismatches
         case feature when 'airlock' then mk.airlock_05_tables when 'elysium' then mk.elysium_06_tables else mk.core_01_tables end as feature_installed
    from fn cross join mk
),
-- 3. Tables and policies, with RLS state.
tb(name, feature) as (values
  ('after_hours_answers', 'airlock'),
  ('after_hours_fingerprints', 'airlock'),
  ('after_hours_rounds', 'airlock'),
  ('after_hours_sessions', 'airlock'),
  ('collectibles', 'core'),
  ('decisions', 'core'),
  ('elysium_discoveries', 'elysium'),
  ('elysium_entitlements', 'elysium'),
  ('elysium_public_snapshots', 'elysium'),
  ('elysium_reward_assignments', 'elysium'),
  ('messages', 'core'),
  ('mission_outcomes', 'core'),
  ('missions', 'core'),
  ('players', 'core'),
  ('room_invites', 'core'),
  ('rooms', 'core'),
  ('ships_log_entries', 'core')
),
tb_state as (
  select tb.name, tb.feature, to_regclass('public.' || tb.name) is not null as present,
         coalesce((select relrowsecurity from pg_class where oid = to_regclass('public.' || tb.name)), false) as rls
    from tb
),
pl(name, tbl, feature) as (values
  ('after_hours_answers_select', 'after_hours_answers', 'airlock'),
  ('after_hours_fingerprints_select', 'after_hours_fingerprints', 'airlock'),
  ('after_hours_rounds_select', 'after_hours_rounds', 'airlock'),
  ('after_hours_sessions_select', 'after_hours_sessions', 'airlock'),
  ('collectibles_select', 'collectibles', 'core'),
  ('decisions_select', 'decisions', 'core'),
  ('elysium_assignments_select', 'elysium_reward_assignments', 'elysium'),
  ('elysium_discoveries_select', 'elysium_discoveries', 'elysium'),
  ('elysium_entitlements_select', 'elysium_entitlements', 'elysium'),
  ('log_select', 'ships_log_entries', 'core'),
  ('messages_select', 'messages', 'core'),
  ('missions_select', 'missions', 'core'),
  ('outcomes_select', 'mission_outcomes', 'core'),
  ('players_select', 'players', 'core'),
  ('rooms_select', 'rooms', 'core')
),
pl_state as (
  select pl.name, pl.feature, exists (select 1 from pg_policies pp where pp.schemaname = 'public'
         and pp.tablename = pl.tbl and pp.policyname = pl.name) as present
    from pl
),
tg(name) as (values
  ('after_hours_answers_guard'),
  ('after_hours_rounds_spicy_guard'),
  ('after_hours_rounds_update_guard'),
  ('after_hours_sessions_spicy_guard')
),
tg_state as (
  select tg.name, exists (select 1 from pg_trigger t where t.tgname = tg.name and not t.tgisinternal) as present from tg
),
-- 4. Realtime publication: exactly the five approved tables.
rt as (
  select coalesce(array_agg(tablename::text order by tablename), '{}') as tables
    from pg_publication_tables where pubname = 'supabase_realtime'
),
-- 5. Submit and ending: exact body equality plus the ordering contract, which needs BOTH markers to be found first.
sd as (
  select oid, actual_md5 = expected_md5 as body_ok,
         strpos(pg_get_functiondef(oid), 'select choice into v_stored_choice') > 0 as lookup_found,
         strpos(pg_get_functiondef(oid), 'room_not_active') > 0 as status_check_found
    from fs where sig = 'submit_decision(uuid, integer, integer)' and oid is not null
),
ce as (
  select oid, actual_md5 = expected_md5 as body_ok,
         strpos(pg_get_functiondef(oid), 'v_harmony >= 2') > 0 as harmony_rule_found,
         strpos(pg_get_functiondef(oid), 'v_special >= 2') > 0 as special_rule_found,
         strpos(pg_get_functiondef(oid), 'v_chaos >= 2') > 0 as chaos_rule_found,
         strpos(pg_get_functiondef(oid), 'collectible_code in (''emergency_chocolate'', ''golden_ticket'')') > 0 as special_metric_found
    from fs where sig = 'compute_ending(uuid)' and oid is not null
)
select 'S0_markers_and_columns' as check_id, jsonb_build_object(
    'airlock_sql08_marker_present', v2_marker,
    'airlock_sql05_tables_present', airlock_05_tables,
    'airlock_spicy_columns_present', airlock_spicy_columns,
    'airlock_legacy_2arg_set_level_present', legacy_2arg_set_level,
    'elysium_sql06_tables_present', elysium_06_tables,
    'elysium_sql07_table_present', elysium_07_table,
    'core_sql01_tables_present', core_01_tables) as result
  from mk
union all
select 'S1_tables_and_rls', jsonb_build_object(
    'expected_per_feature', jsonb_object_agg(feature, jsonb_build_object('tables_present', tp, 'tables_expected', te, 'rls_enabled', rl)),
    'missing_tables', coalesce((select jsonb_agg(name order by name) from tb_state where not present), '[]'::jsonb))
  from (select feature, count(*) filter (where present) tp, count(*) te, count(*) filter (where present and rls) rl
          from tb_state group by feature) g
union all
select 'S2_policies', jsonb_build_object(
    'per_feature', (select jsonb_object_agg(feature, jsonb_build_object('present', p, 'expected', e)) from
        (select feature, count(*) filter (where present) p, count(*) e from pl_state group by feature) x),
    'missing', coalesce((select jsonb_agg(name order by name) from pl_state where not present), '[]'::jsonb))
union all
select 'S3_realtime_publication', jsonb_build_object(
    'tables', rt.tables,
    'exactly_the_five_approved', rt.tables = array['collectibles', 'missions', 'players', 'rooms', 'ships_log_entries']::text[])
  from rt
union all
select 'S4_functions_by_feature', jsonb_build_object(
    'core_state', (select case when not core_01_tables then 'absent'
        when not exists (select 1 from fs where feature = 'core' and row_status <> 'ok') then 'complete' else 'partial' end from mk),
    'checked_features', (select jsonb_agg(distinct feature) from fs where feature_installed),
    'not_ok_in_installed_features', coalesce((select jsonb_agg(jsonb_build_object('sig', sig, 'feature', feature, 'status', row_status)
        order by feature, sig) from fs where row_status <> 'ok' and feature_installed), '[]'::jsonb),
    'ok_count', (select count(*) from fs where row_status = 'ok' and feature_installed),
    'installed_count', (select count(*) from fs where feature_installed),
    'absent_expected_features', (select coalesce(jsonb_agg(distinct feature), '[]'::jsonb) from fs
        where not feature_installed))
union all
select 'S5_airlock_migration_state', jsonb_build_object(
    'sql05_state', case when not (select airlock_05_tables from mk) then 'absent'
        when (select count(*) from tb_state where feature = 'airlock' and present) = 4 then 'tables_present (functions and policies: see S2 and S4)'
        else 'partial' end,
    'sql08_marker', (select v2_marker from mk),
    'sql08_spicy_columns', (select airlock_spicy_columns from mk),
    'sql08_triggers_present', (select count(*) from tg_state where present),
    'sql08_triggers_expected', (select count(*) from tg_state),
    'legacy_2arg_set_level_absent_required_after_08', not (select legacy_2arg_set_level from mk),
    'overall_reading', case
        when not (select airlock_05_tables from mk) and not (select v2_marker from mk) then 'AIRLOCK absent: sql/05 and sql/08 are both required'
        when (select v2_marker from mk) and (select count(*) from tg_state where present) = 4 and (select airlock_spicy_columns from mk) = 2
             and not (select legacy_2arg_set_level from mk) then 'AIRLOCK v2 marker, columns and triggers present: do NOT run sql/05 or sql/08'
        when (select airlock_05_tables from mk) and not (select v2_marker from mk) and (select airlock_spicy_columns from mk) = 0
             and (select count(*) from tg_state where present) = 0 then 'AIRLOCK sql/05 present, sql/08 not installed: quiesce, then run sql/08. Never run sql/05 again'
        else 'INCONSISTENT or partial AIRLOCK state: stop, do not apply anything, investigate' end)
union all
select 'S6_submit_decision', jsonb_build_object(
    'installed', (select oid is not null from fs where sig = 'submit_decision(uuid, integer, integer)'),
    'body_equals_repository_sql03_and_sql09', (select body_ok from sd),
    'both_ordering_markers_found', (select lookup_found and status_check_found from sd),
    'stored_lookup_precedes_room_status_check', (select case when lookup_found and status_check_found then
        strpos(pg_get_functiondef(oid), 'select choice into v_stored_choice') < strpos(pg_get_functiondef(oid), 'room_not_active')
        else false end from sd),
    'owner_security_definer_search_path_grants_ok', (select row_status = 'ok' from fs where sig = 'submit_decision(uuid, integer, integer)'),
    'reading', case when not (select oid is not null from fs where sig = 'submit_decision(uuid, integer, integer)')
        then 'submit_decision absent: sql/03 (core baseline) is required'
        when (select body_ok from sd) then 'sql/09 NOT needed (production body equals the repository body)'
        else 'production body differs from repository: sql/09 required (after the preflight is reviewed)' end)
union all
select 'S7_compute_ending', jsonb_build_object(
    'installed', (select oid is not null from fs where sig = 'compute_ending(uuid)'),
    'body_equals_repository_sql10_v2', (select body_ok from ce),
    'harmony_rule_found', (select harmony_rule_found from ce),
    'special_rule_found', (select special_rule_found from ce),
    'chaos_rule_found', (select chaos_rule_found from ce),
    'special_collectible_metric_found', (select special_metric_found from ce),
    'owner_security_definer_grants_ok', (select row_status = 'ok' from fs where sig = 'compute_ending(uuid)'),
    'reading', case when not (select oid is not null from fs where sig = 'compute_ending(uuid)')
        then 'compute_ending absent: sql/10 (V2) is required before any Mission 5 completion'
        when (select body_ok from ce) then 'sql/10 (V2) body installed; logic parity is checked by stage 2 block 2B'
        else 'production compute_ending differs from sql/10 (V2): review before any ending change; stored ending_code is unaffected' end)
union all
select 'S8_stage2_to_run', jsonb_build_object(
    '2A_core_counts', (select core_01_tables from mk),
    '2B_ending_logic_parity', (select core_01_tables from mk) and (select oid is not null from fs where sig = 'compute_ending(uuid)'),
    '2C_airlock_traffic', (select airlock_05_tables from mk),
    '2D_elysium_counts', (select elysium_06_tables from mk),
    '2E_seed_outcomes', (select core_01_tables from mk));

rollback;

-- =====================================================================================================================
-- PRODUCTION PREFLIGHT, STAGE 2. Run only the blocks whose flag is TRUE in stage 1 row S8_stage2_to_run.
-- Each block is independent and READ ONLY. Do not edit the SQL; if a block is marked false, do not run it.
-- =====================================================================================================================

-- 2A (run if S8 2A_core_counts is true): core row counts
begin read only;
select 'Q2A_core_counts' as check_id, jsonb_build_object(
  'database', current_database(),
  'rooms', (select count(*) from public.rooms),
  'completed_rooms', (select count(*) from public.rooms where status = 'completed'),
  'players', (select count(*) from public.players),
  'missions', (select count(*) from public.missions),
  'mission_outcomes', (select count(*) from public.mission_outcomes),
  'ships_log_entries', (select count(*) from public.ships_log_entries),
  'collectibles', (select count(*) from public.collectibles)) as result;
rollback;

-- 2B (run if S8 2B_ending_logic_parity is true): classifies each completed room's STORED ending against the V1 rule (sql/04)
-- and the V2 rule (sql/10), both recomputed from that room's own revealed missions and decisions. Read only.
-- Stored endings are never recomputed, changed or backfilled, and compute_ending() is not called here.
-- A stored V1 ending on a room completed before V2 is legitimate and is reported as matches_v1_historical.
-- Only matches_neither_defect and incomplete_data must be zero.
begin read only;
with rooms_done as (
  select r.id, r.ending_code as stored from public.rooms r where r.status = 'completed'
),
counts as (
  select m.room_id,
         count(*) filter (where m.revealed) as revealed_missions,
         count(*) filter (where m.revealed and m.outcome_category = 'harmony') as harmony,
         count(*) filter (where m.revealed and m.outcome_category = 'chaos') as chaos,
         count(*) filter (where m.revealed and m.collectible_code in ('emergency_chocolate', 'golden_ticket')) as special
    from public.missions m join rooms_done d on d.id = m.room_id
   group by m.room_id
),
points as (
  select m.room_id, count(*) as decision_rows, coalesce(sum(dc.choice), 0) + 10 as pts
    from public.decisions dc join public.missions m on m.id = dc.mission_id
    join rooms_done d on d.id = m.room_id
   where m.revealed
   group by m.room_id
),
v1 as (
  select d.id,
         case when c.harmony >= 3 then 'starlight_synchrony'
              when c.special >= 2 then 'glorious_detour'
              when c.chaos >= 3 then 'beautifully_unqualified'
              else 'questionable_success' end as v1_result
    from rooms_done d left join counts c on c.room_id = d.id
),
scored as (
  select d.id, d.stored, c.revealed_missions, p.decision_rows, p.pts % 4 as pick,
         c.harmony, c.chaos, c.special,
         case when c.harmony >= 2 then 112 * c.harmony + case when p.pts % 4 = 0 then 28 else 0 end end as s_sc,
         case when c.chaos >= 2 then 112 * c.chaos + case when p.pts % 4 = 1 then 28 else 0 end end as b_sc,
         case when c.special >= 2 then 64 * c.special + case when p.pts % 4 = 2 then 28 else 0 end end as g_sc,
         112 + case when p.pts % 4 = 3 then 28 else 0 end as q_sc
    from rooms_done d left join counts c on c.room_id = d.id left join points p on p.room_id = d.id
),
best as (
  select sc.*, greatest(coalesce(s_sc, -1), coalesce(b_sc, -1), coalesce(g_sc, -1), q_sc) as top from scored sc
),
v2 as (
  select b.id, b.stored, b.revealed_missions, b.decision_rows,
         case when coalesce(s_sc, -1) = top then 'starlight_synchrony'
              when coalesce(b_sc, -1) = top then 'beautifully_unqualified'
              when coalesce(g_sc, -1) = top then 'glorious_detour'
              else 'questionable_success' end as v2_result
    from best b
),
classified as (
  select v2.id, v2.stored, v1.v1_result, v2.v2_result,
         case when v2.revealed_missions is distinct from 5 or v2.decision_rows is distinct from 10 then 'incomplete_data'
              when v2.stored = v2.v2_result and v2.stored = v1.v1_result then 'same_under_v1_and_v2'
              when v2.stored = v2.v2_result then 'matches_v2_only'
              when v2.stored = v1.v1_result then 'matches_v1_historical'
              else 'matches_neither_defect' end as classification
    from v2 join v1 on v1.id = v2.id
)
select 'Q2B_historical_ending_compatibility' as check_id, jsonb_build_object(
  'completed_rooms', count(*),
  'same_under_v1_and_v2', count(*) filter (where classification = 'same_under_v1_and_v2'),
  'matches_v2_only', count(*) filter (where classification = 'matches_v2_only'),
  'matches_v1_historical', count(*) filter (where classification = 'matches_v1_historical'),
  'matches_neither_defect', count(*) filter (where classification = 'matches_neither_defect'),
  'incomplete_data', count(*) filter (where classification = 'incomplete_data'),
  'defect_room_ids', coalesce((select jsonb_agg(id order by id) from classified
       where classification in ('matches_neither_defect', 'incomplete_data')), '[]'::jsonb),
  'note', 'Stored endings are never recomputed or changed. matches_v1_historical is expected for rooms completed before V2. matches_neither_defect and incomplete_data must be zero.'
) as result
from classified;
rollback;

-- 2C (run if S8 2C_airlock_traffic is true): AIRLOCK traffic and open Spicy rounds, for the quiescence window.
-- A zero count is a point-in-time observation only. It does not block new requests (see the maintenance procedure).
begin read only;
select 'Q2C_airlock_traffic' as check_id, jsonb_build_object(
  'sessions_by_status', coalesce((select jsonb_object_agg(status, n) from
      (select status, count(*) n from public.after_hours_sessions group by status) s), '{}'::jsonb),
  'open_spicy_rounds', (select count(*) from public.after_hours_rounds r join public.after_hours_sessions s on s.id = r.session_id
      where s.status = 'active' and r.level = 4 and not r.revealed and not r.skipped),
  'answers_total', (select count(*) from public.after_hours_answers),
  'backends_running_airlock_rpcs', (select count(*) from pg_stat_activity
      where datname = current_database() and pid <> pg_backend_pid() and state <> 'idle'
        and (query ilike '%after_hours%' or query ilike '%seal_answer%' or query ilike '%open_round%'
             or query ilike '%after_hours_reveal%' or query ilike '%set_after_hours%' or query ilike '%skip_round%'))) as result;
rollback;

-- 2D (run if S8 2D_elysium_counts is true): Elysium row counts. Read only.
begin read only;
select 'Q2D_elysium_counts' as check_id, jsonb_build_object(
  'assignments', (select count(*) from public.elysium_reward_assignments),
  'discoveries', (select count(*) from public.elysium_discoveries),
  'entitlements_by_status', coalesce((select jsonb_object_agg(status, n) from
      (select status, count(*) n from public.elysium_entitlements group by status) s), '{}'::jsonb),
  'public_snapshots', (select count(*) from public.elysium_public_snapshots)) as result;
rollback;

-- 2E (run if S8 2E_seed_outcomes is true): mission outcomes. Expect 80 rows, all distinct (mission, captain, copilot).
-- Do not reseed unless this block shows a missing or duplicated set. sql/seed_outcomes.sql is idempotent (on conflict).
begin read only;
select 'Q2E_seed_outcomes' as check_id, jsonb_build_object(
  'rows', (select count(*) from public.mission_outcomes),
  'distinct_triples', (select count(*) from (select distinct mission_number, captain_choice, copilot_choice from public.mission_outcomes) d)) as result;
rollback;

-- =====================================================================================================================
-- PRE-08 CAPTURE (run only if AIRLOCK sql/05 is installed and before sql/08). Read only.
-- =====================================================================================================================

-- PRE-08 DEFINITION CAPTURE (READ ONLY). Run before sql/08 if AIRLOCK v1 (sql/05) is installed. Save the output
-- outside the repository. It is the rollback source for the sql/05 functions that sql/08 replaces. Returns source text only.
begin read only;
select 'PRE08_CAPTURE' as check_id, coalesce(jsonb_agg(jsonb_build_object(
         'signature', v.sig,
         'definition', pg_get_functiondef(to_regprocedure('public.' || v.sig)))
       order by v.sig), '[]'::jsonb) as result
  from (values
    ('start_after_hours(uuid)'),
    ('set_after_hours_consent(uuid, boolean, integer)'),
    ('set_after_hours_level(uuid, integer)'),
    ('open_round(uuid, integer, text, text, text)'),
    ('seal_answer(uuid, integer, text, integer, text)'),
    ('after_hours_reveal(uuid)'),
    ('submit_decision(uuid, integer, integer)'),
    ('compute_ending(uuid)')) v(sig)
 where to_regprocedure('public.' || v.sig) is not null;
rollback;
