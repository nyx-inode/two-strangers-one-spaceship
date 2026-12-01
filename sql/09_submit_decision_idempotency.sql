-- sql/09_submit_decision_idempotency.sql
-- Targeted correction: submit_decision repeat-submit idempotency.
--
-- Why: the deployed submit_decision checked the room status before it looked up the caller's stored decision. After Mission 5
-- completed, a repeat submit by either player was rejected with room_not_active instead of returning the stored decision with
-- already_locked = true, which is the contract in sql/03_rpc.sql. This file restores that contract.
--
-- What it does: replaces ONLY public.submit_decision(uuid, integer, integer) with the approved definition copied verbatim from
-- sql/03_rpc.sql (the lines between the function header and its grants). Ownership (postgres), SECURITY DEFINER, the fixed
-- search_path, revoke from public/anon and grant execute to authenticated are restated for this function.
--
-- What it does NOT change: the RPC signature and return contract, mission decisions, reveal and outcome logic, compute_ending,
-- rooms/missions/decisions/collectibles rows, RLS, any other function, table, policy, grant or the Realtime publication.
-- It does not reapply sql/03_rpc.sql.
--
-- Preconditions: sql/01 to sql/04 applied (the function body refers to rooms, missions, decisions, mission_outcomes,
-- collectibles, ships_log_entries, players and compute_ending). This file is not AIRLOCK SQL and needs no AIRLOCK migration.
--
-- Replay safety: create or replace plus restated grants and owner. Running it twice leaves the same definition.
--
-- Rollback: this file keeps no copy of the previous deployed definition, because the repository never held it. Before applying,
-- save it outside the repository:
--   select pg_get_functiondef('public.submit_decision(uuid,integer,integer)'::regprocedure);
-- To roll back, re-run that saved definition in the SQL Editor.
--
-- Apply: see docs/PROJECT_RECORD.md (task 13.4 checkpoint, "Migration sql/09 application"). Do not apply it remotely without owner
-- approval.

begin;
set local lock_timeout = '5s';

create or replace function public.submit_decision(
  p_room_id uuid,
  p_mission_number integer,
  p_choice integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room public.rooms%rowtype;
  v_player public.players%rowtype;
  v_mission public.missions%rowtype;
  v_out public.mission_outcomes%rowtype;
  v_captain_id uuid;
  v_copilot_id uuid;
  v_stored_choice integer;
  v_partner_choice integer;
  v_log_payload jsonb;
begin
  select * into v_player from public.players
   where room_id = p_room_id and user_id = auth.uid();
  if not found then raise exception 'not_member'; end if;
  if p_choice is null or p_choice not between 0 and 3 then raise exception 'bad_choice'; end if;
  if p_mission_number is null or p_mission_number not between 1 and 5 then raise exception 'wrong_mission'; end if;
  select * into v_room from public.rooms where id = p_room_id for update;
  if v_room.current_mission <> p_mission_number then raise exception 'wrong_mission'; end if;
  select * into v_mission from public.missions
   where room_id = p_room_id and mission_number = p_mission_number for update;
  if not found then raise exception 'wrong_mission'; end if;

  select choice into v_stored_choice from public.decisions
   where mission_id = v_mission.id and user_id = auth.uid();
  if found then
    if v_mission.revealed then
      select choice into v_partner_choice from public.decisions
       where mission_id = v_mission.id and user_id <> auth.uid();
    end if;
    return jsonb_build_object(
      'mission_number', v_mission.mission_number,
      'my_choice', v_stored_choice,
      'already_locked', true,
      'revealed', v_mission.revealed,
      'outcome_category', v_mission.outcome_category,
      'collectible_code', v_mission.collectible_code,
      'ending_code', v_room.ending_code,
      'partner_choice', case when v_mission.revealed then v_partner_choice else null end
    );
  end if;

  -- A repeat submit remains idempotent even after Mission 5 completes. New
  -- writes still require an active room, while the stored decision can be read
  -- back with already_locked after the final reveal.
  if v_room.status <> 'active' then raise exception 'room_not_active'; end if;

  insert into public.decisions (mission_id, user_id, choice)
  values (v_mission.id, auth.uid(), p_choice);
  update public.missions set
    captain_submitted = captain_submitted or (v_player.role = 'captain'),
    copilot_submitted = copilot_submitted or (v_player.role = 'copilot')
   where id = v_mission.id returning * into v_mission;

  select user_id into v_captain_id from public.players where room_id = p_room_id and role = 'captain';
  select user_id into v_copilot_id from public.players where room_id = p_room_id and role = 'copilot';
  if v_mission.captain_submitted and v_mission.copilot_submitted
     and not v_mission.revealed
     and (select count(*) from public.players where room_id = p_room_id) = 2 then
    select o.* into v_out
      from public.mission_outcomes o
      join public.decisions dc on dc.mission_id = v_mission.id and dc.user_id = v_captain_id
      join public.decisions dp on dp.mission_id = v_mission.id and dp.user_id = v_copilot_id
     where o.mission_number = p_mission_number
       and o.captain_choice = dc.choice
       and o.copilot_choice = dp.choice;
    if not found then raise exception 'outcome_missing'; end if;

    update public.missions set revealed = true,
      outcome_category = v_out.outcome_category,
      collectible_code = v_out.collectible_code
     where id = v_mission.id returning * into v_mission;
    v_log_payload := jsonb_build_object(
      'mission_number', p_mission_number,
      'captain_choice', (select choice from public.decisions where mission_id = v_mission.id and user_id = v_captain_id),
      'copilot_choice', (select choice from public.decisions where mission_id = v_mission.id and user_id = v_copilot_id),
      'outcome_category', v_mission.outcome_category,
      'collectible_code', v_mission.collectible_code
    );
    insert into public.ships_log_entries (room_id, kind, mission_number, text, payload)
    values (p_room_id, 'mission', p_mission_number, 'Mission ' || p_mission_number || ' revealed.', v_log_payload)
    on conflict do nothing;
    if v_out.collectible_code is not null then
      insert into public.collectibles (room_id, code) values (p_room_id, v_out.collectible_code)
      on conflict do nothing;
    end if;
    if p_mission_number = 5 then
      update public.rooms set ending_code = public.compute_ending(p_room_id), status = 'completed'
       where id = p_room_id returning * into v_room;
    end if;
  end if;

  if v_mission.revealed then
    select choice into v_partner_choice from public.decisions
     where mission_id = v_mission.id and user_id <> auth.uid();
  end if;
  return jsonb_build_object(
    'mission_number', v_mission.mission_number,
    'my_choice', p_choice,
    'already_locked', false,
    'revealed', v_mission.revealed,
    'outcome_category', v_mission.outcome_category,
    'collectible_code', v_mission.collectible_code,
    'ending_code', v_room.ending_code,
    'partner_choice', case when v_mission.revealed then v_partner_choice else null end
  );
exception
  when unique_violation then
    return jsonb_build_object('already_locked', true, 'revealed', false);
end;
$$;
alter function public.submit_decision(uuid, integer, integer) owner to postgres;
revoke all on function public.submit_decision(uuid, integer, integer) from public, anon;
grant execute on function public.submit_decision(uuid, integer, integer) to authenticated;

-- Self-check: the function must exist, be SECURITY DEFINER with the fixed search_path, and be owned by postgres.
do $$
declare v record;
begin
  select p.prosecdef, p.proconfig, pg_get_userbyid(p.proowner) as owner
    into v
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'submit_decision';
  if not found then raise exception 'sql/09: public.submit_decision is missing'; end if;
  if not v.prosecdef then raise exception 'sql/09: submit_decision is not SECURITY DEFINER'; end if;
  if v.owner <> 'postgres' then raise exception 'sql/09: submit_decision owner is %, expected postgres', v.owner; end if;
  if not exists (select 1 from unnest(v.proconfig) c where c like 'search_path=%') then
    raise exception 'sql/09: submit_decision has no fixed search_path';
  end if;
end $$;

commit;
