-- TWO STRANGERS, ONE SPACESHIP: P0 SECURITY DEFINER write API
-- Run after 01_schema.sql and 02_rls.sql. Run 04_compute_ending.sql before Mission 5.
-- Supabase installs pgcrypto helpers in the extensions schema; keep these calls qualified.

create or replace function public.create_room()
returns table (room_id uuid, invite_token text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room_id uuid;
  v_token text;
  v_count integer;
begin
  if auth.uid() is null then raise exception 'not_member'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));
  select count(*) into v_count from public.rooms
   where captain_user_id = auth.uid() and status = 'waiting';
  if v_count >= 3 then raise exception 'too_many_waiting_rooms'; end if;

  v_token := encode(extensions.gen_random_bytes(16), 'hex');
  insert into public.rooms (captain_user_id) values (auth.uid()) returning id into v_room_id;
  insert into public.players (room_id, user_id, role) values (v_room_id, auth.uid(), 'captain');
  insert into public.room_invites (room_id, invite_hash) values (v_room_id, extensions.digest(v_token, 'sha256'));
  return query select v_room_id, v_token;
end;
$$;
alter function public.create_room() owner to postgres;
revoke all on function public.create_room() from public, anon;
grant execute on function public.create_room() to authenticated;

create or replace function public.join_room(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room_id uuid;
  v_room public.rooms%rowtype;
  v_player public.players%rowtype;
  v_count integer;
begin
  if auth.uid() is null or p_token is null or p_token !~ '^[0-9a-fA-F]{32}$' then
    raise exception 'invalid_invite';
  end if;
  select room_id into v_room_id
    from public.room_invites
   where invite_hash = extensions.digest(lower(p_token), 'sha256');
  if v_room_id is null then raise exception 'invalid_invite'; end if;

  select * into v_room from public.rooms where id = v_room_id for update;
  -- Recheck after locking the room so a token invalidated by a concurrent
  -- regenerate_invite call cannot still claim the waiting seat.
  if not exists (
    select 1 from public.room_invites
     where room_id = v_room_id
       and invite_hash = extensions.digest(lower(p_token), 'sha256')
  ) then
    raise exception 'invalid_invite';
  end if;
  select * into v_player from public.players
   where room_id = v_room_id and user_id = auth.uid();
  if found then
    return jsonb_build_object('room_id', v_room_id, 'role', v_player.role);
  end if;

  select count(*) into v_count from public.players where room_id = v_room_id;
  if v_room.status <> 'waiting' then raise exception 'room_not_waiting'; end if;
  if v_count >= 2 then raise exception 'room_full'; end if;
  if v_count <> 1 then raise exception 'room_not_waiting'; end if;

  insert into public.players (room_id, user_id, role)
  values (v_room_id, auth.uid(), 'copilot');
  update public.rooms set status = 'active' where id = v_room_id;
  insert into public.missions (room_id, mission_number) values (v_room_id, 1)
    on conflict (room_id, mission_number) do nothing;
  return jsonb_build_object('room_id', v_room_id, 'role', 'copilot');
end;
$$;
alter function public.join_room(text) owner to postgres;
revoke all on function public.join_room(text) from public, anon;
grant execute on function public.join_room(text) to authenticated;

create or replace function public.regenerate_invite(p_room_id uuid)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room public.rooms%rowtype;
  v_token text;
  v_role text;
begin
  select role into v_role from public.players
   where room_id = p_room_id and user_id = auth.uid();
  if not found then raise exception 'not_member'; end if;
  if v_role <> 'captain' then raise exception 'not_captain'; end if;
  select * into v_room from public.rooms where id = p_room_id for update;
  if v_room.status <> 'waiting' then raise exception 'room_not_waiting'; end if;
  v_token := encode(extensions.gen_random_bytes(16), 'hex');
  update public.room_invites set invite_hash = extensions.digest(v_token, 'sha256'), created_at = now()
   where room_id = p_room_id;
  if not found then
    insert into public.room_invites (room_id, invite_hash)
    values (p_room_id, extensions.digest(v_token, 'sha256'));
  end if;
  return v_token;
end;
$$;
alter function public.regenerate_invite(uuid) owner to postgres;
revoke all on function public.regenerate_invite(uuid) from public, anon;
grant execute on function public.regenerate_invite(uuid) to authenticated;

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

create or replace function public.advance_mission(p_room_id uuid, p_expected_mission integer)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room public.rooms%rowtype;
  v_mission public.missions%rowtype;
  v_next_mission integer;
begin
  if not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then raise exception 'not_member'; end if;
  if p_expected_mission is null or p_expected_mission not between 1 and 4 then raise exception 'wrong_mission'; end if;
  select * into v_room from public.rooms where id = p_room_id for update;
  if v_room.current_mission = p_expected_mission + 1 then return v_room.current_mission; end if;
  if v_room.current_mission <> p_expected_mission then raise exception 'wrong_mission'; end if;
  if v_room.status <> 'active' then raise exception 'room_not_active'; end if;
  select * into v_mission from public.missions where room_id = p_room_id and mission_number = p_expected_mission;
  if not found or not v_mission.revealed then raise exception 'not_revealed'; end if;
  v_next_mission := p_expected_mission + 1;
  update public.rooms set current_mission = v_next_mission
   where id = p_room_id returning current_mission into v_next_mission;
  insert into public.missions (room_id, mission_number)
   values (p_room_id, p_expected_mission + 1)
   on conflict (room_id, mission_number) do nothing;
  return v_next_mission;
end;
$$;
alter function public.advance_mission(uuid, integer) owner to postgres;
revoke all on function public.advance_mission(uuid, integer) from public, anon;
grant execute on function public.advance_mission(uuid, integer) to authenticated;

create or replace function public.add_inside_joke(p_room_id uuid, p_text text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room public.rooms%rowtype;
  v_text text := btrim(coalesce(p_text, ''));
  v_joke_id uuid;
  v_count integer;
begin
  if not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then raise exception 'not_member'; end if;
  if char_length(v_text) not between 1 and 140 or octet_length(v_text) > 1024 then raise exception 'bad_length'; end if;
  select * into v_room from public.rooms where id = p_room_id for update;
  if v_room.status not in ('active', 'completed') then raise exception 'room_not_active'; end if;
  select count(*) into v_count from public.ships_log_entries
   where room_id = p_room_id and author_id = auth.uid() and kind = 'inside_joke';
  if v_count >= 20 then raise exception 'too_many_jokes'; end if;
  insert into public.ships_log_entries (room_id, kind, author_id, text)
   values (p_room_id, 'inside_joke', auth.uid(), v_text) returning id into v_joke_id;
  return v_joke_id;
end;
$$;
alter function public.add_inside_joke(uuid, text) owner to postgres;
revoke all on function public.add_inside_joke(uuid, text) from public, anon;
grant execute on function public.add_inside_joke(uuid, text) to authenticated;

create or replace function public.touch_presence(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.players set last_seen = now()
   where room_id = p_room_id and user_id = auth.uid()
     and last_seen < now() - interval '10 seconds';
  if not found and not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;
end;
$$;
alter function public.touch_presence(uuid) owner to postgres;
revoke all on function public.touch_presence(uuid) from public, anon;
grant execute on function public.touch_presence(uuid) to authenticated;
