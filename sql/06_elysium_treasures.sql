-- TWO STRANGERS, ONE SPACESHIP: ELYSIUM treasures and redeemable favours (SD-14, task 13.3 step 1)
-- Run after 01_schema.sql, 02_rls.sql, 03_rpc.sql, 04_compute_ending.sql, 05_after_hours.sql and seed_outcomes.sql, as the
-- database owner. It only ADDS objects (non-destructive, idempotent: safe to run again). It does not change existing tables, RPCs,
-- compute_ending, the six mission collectibles, grants on existing tables or the Realtime publication.
--
-- OWNERSHIP (approved Option A)
--   One shared discovery per room and treasure (elysium_discoveries), plus one independent entitlement per player and treasure
--   (elysium_entitlements, captain and copilot), both pointing at the same assigned reward. Redeeming one player's entitlement never
--   changes the other's.
--
-- SCHEMA
--   elysium_reward_assignments  the persisted room assignment: treasure -> reward, with assignment_version and bank_version.
--   elysium_discoveries         who found which treasure first (unique per room and treasure).
--   elysium_entitlements        status available -> requested -> accepted -> redeemed. At most ONE active request per entitlement
--                               because there is one row per (room, treasure, owner) and the request is its status, changed only
--                               under a row lock. "Expired" is NOT stored: it is derived (available and now() > redemption_deadline).
--
-- SERVER-SIDE ASSIGNMENT (mirrors js/content/reward_assignment.js, ASSIGNMENT_VERSION 2, BANK_VERSION 1)
--   elysium_assign_rewards(room) = five fixed mappings + a seeded Fisher-Yates shuffle of the other 45 rewards (FNV-1a hash of
--   '<room id>|rewards|a2|b1', mulberry32, 32-bit arithmetic done in bigint). The client never supplies reward ids, deadlines or
--   ownership. tests/unit/elysium_parity.test.js runs a line-by-line JS port of this function against assignRewards and the live
--   test compares the database result with assignRewards for a real room.
--
-- TIMING (mirrors js/content/reward_timing.js)
--   redemption_deadline  discovered_at + N days (only reward 11, Netflix Royalty Pass, 30 days). Only an available entitlement can
--                        lapse; a request or acceptance made before the deadline never expires because of it.
--   fulfilment_deadline  from accepted_at: 17 Surprise Date +30 days, 05 Good Morning VIP next day 12:00 UTC, 26 Compliment Ambush
--                        +24 h, 49 Mystery Message +48 h, 50 Time Capsule opens +30 days, 02 Love Letter: prompt (no deadline).
--   active_until         from redeemed_at: 09 Nickname Licence 7 days, 28 Profile Picture Privilege 24 h (as the JS module does).
--
-- MISSION GATING
--   A treasure can be discovered only when its mission <= rooms.current_mission, or once rooms.status = 'completed'. Future-mission
--   treasures cannot be grabbed early; every treasure stays obtainable after the adventure ends.
--
-- ERROR CODES
--   not_member, not_owner, not_copilot, bad_treasure, not_yet_reachable, expired, invalid_transition.
--   Repeated identical calls are no-ops that return the current state, except a second elysium_fulfil, which raises
--   invalid_transition (a favour is consumed once).
--
-- REALTIME: the publication is not touched; clients poll.

-- ---------------------------------------------------------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------------------------------------------------------
create table if not exists public.elysium_reward_assignments (
  room_id uuid not null references public.rooms(id) on delete cascade,
  treasure_id text not null check (treasure_id in (
    'babel_pearl', 'confident_rock', 'dramatic_lightbulb', 'autograph_pebble', 'frozen_memory_shard',
    'heart_of_the_cosmos', 'magical_mushroom', 'starlight_compass', 'whispering_seed'
  )),
  reward_id text not null check (reward_id ~ '^(0[1-9]|[1-4][0-9]|50)$'),
  assignment_version integer not null,
  bank_version integer not null,
  created_at timestamptz not null default now(),
  primary key (room_id, treasure_id),
  unique (room_id, reward_id)
);
create table if not exists public.elysium_discoveries (
  room_id uuid not null references public.rooms(id) on delete cascade,
  treasure_id text not null,
  discovered_by uuid not null,
  discovered_at timestamptz not null default now(),
  primary key (room_id, treasure_id),
  foreign key (room_id, treasure_id) references public.elysium_reward_assignments (room_id, treasure_id) on delete cascade
);
create table if not exists public.elysium_entitlements (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  treasure_id text not null,
  owner_user_id uuid not null,
  reward_id text not null check (reward_id ~ '^(0[1-9]|[1-4][0-9]|50)$'),
  status text not null default 'available' check (status in ('available', 'requested', 'accepted', 'redeemed')),
  redemption_deadline timestamptz,
  requested_at timestamptz,
  deferred_at timestamptz,
  accepted_at timestamptz,
  fulfilment_deadline timestamptz,
  active_until timestamptz,
  redeemed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (room_id, treasure_id, owner_user_id),
  foreign key (room_id, treasure_id) references public.elysium_discoveries (room_id, treasure_id) on delete cascade,
  check ((status in ('requested', 'accepted', 'redeemed')) = (requested_at is not null)),
  check ((status in ('accepted', 'redeemed')) = (accepted_at is not null)),
  check ((status = 'redeemed') = (redeemed_at is not null))
);
create index if not exists elysium_entitlements_room_idx on public.elysium_entitlements (room_id);
alter table public.elysium_reward_assignments enable row level security;
alter table public.elysium_discoveries enable row level security;
alter table public.elysium_entitlements enable row level security;
-- Supabase default privileges may grant new tables to client roles; close them explicitly. Clients get SELECT only.
revoke all on table public.elysium_reward_assignments, public.elysium_discoveries, public.elysium_entitlements
  from public, anon, authenticated;
grant select on public.elysium_reward_assignments, public.elysium_discoveries, public.elysium_entitlements to authenticated;
drop policy if exists elysium_assignments_select on public.elysium_reward_assignments;
create policy elysium_assignments_select on public.elysium_reward_assignments for select to authenticated
  using (public.is_room_member(room_id));
drop policy if exists elysium_discoveries_select on public.elysium_discoveries;
create policy elysium_discoveries_select on public.elysium_discoveries for select to authenticated
  using (public.is_room_member(room_id));
-- Both players read BOTH players' entitlements so each can see the other's redemption state.
drop policy if exists elysium_entitlements_select on public.elysium_entitlements;
create policy elysium_entitlements_select on public.elysium_entitlements for select to authenticated
  using (public.is_room_member(room_id));

-- ---------------------------------------------------------------------------------------------------------------------------
-- Internal helpers (no client grant)
-- ---------------------------------------------------------------------------------------------------------------------------
create or replace function public.elysium_assignment_version()
returns integer
language sql
immutable
security definer
set search_path = public, pg_temp
as $$ select 2 $$;
alter function public.elysium_assignment_version() owner to postgres;
revoke all on function public.elysium_assignment_version() from public, anon, authenticated;
create or replace function public.elysium_bank_version()
returns integer
language sql
immutable
security definer
set search_path = public, pg_temp
as $$ select 1 $$;
alter function public.elysium_bank_version() owner to postgres;
revoke all on function public.elysium_bank_version() from public, anon, authenticated;
-- Mission in which each treasure is found (js/content/treasures.js TREASURE_CATALOGUE[].mission). Null for an unknown id.
create or replace function public.elysium_treasure_mission(p_treasure text)
returns integer
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select t.mission
    from (values
      ('dramatic_lightbulb', 1),
      ('magical_mushroom', 1),
      ('babel_pearl', 2),
      ('autograph_pebble', 2),
      ('starlight_compass', 3),
      ('confident_rock', 3),
      ('frozen_memory_shard', 4),
      ('heart_of_the_cosmos', 4),
      ('whispering_seed', 5)
    ) as t(treasure_id, mission)
   where t.treasure_id = p_treasure
$$;
alter function public.elysium_treasure_mission(text) owner to postgres;
revoke all on function public.elysium_treasure_mission(text) from public, anon, authenticated;
-- 32-bit unsigned multiply (Math.imul semantics, unsigned). a and b are in [0, 2^32).
create or replace function public.elysium_mul32(a bigint, b bigint)
returns bigint
language sql
immutable
security definer
set search_path = public, pg_temp
as $$
  select (((((a >> 16) * b) % 4294967296) << 16) + ((a & 65535) * b)) % 4294967296
$$;
alter function public.elysium_mul32(bigint, bigint) owner to postgres;
revoke all on function public.elysium_mul32(bigint, bigint) from public, anon, authenticated;
-- The room's full assignment, computed deterministically from the room id. Mirrors assignRewards() in
-- js/content/reward_assignment.js. Rank among the non-fixed treasures is the sorted order of their ids (hard-coded in v_ranked,
-- checked against SORTED_TREASURE_IDS by the parity test).
create or replace function public.elysium_assign_rewards(p_room_id uuid)
returns table (treasure_id text, reward_id text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_fixed_ids text[] := array['autograph_pebble', 'confident_rock', 'dramatic_lightbulb', 'magical_mushroom', 'whispering_seed'];
  v_fixed_rewards text[] := array['02', '21', '01', '11', '31'];
  v_ranked text[] := array['babel_pearl', 'frozen_memory_shard', 'heart_of_the_cosmos', 'starlight_compass'];
  v_pool text[];
  v_seed text;
  v_h bigint;
  v_a bigint;
  v_t bigint;
  v_r bigint;
  v_i integer;
  v_j integer;
  v_tmp text;
begin
  v_pool := array(
    select lpad(g::text, 2, '0') from generate_series(1, 50) g
     where lpad(g::text, 2, '0') <> all (v_fixed_rewards)
     order by g
  );
  v_seed := p_room_id::text || '|rewards|a' || public.elysium_assignment_version() || '|b' || public.elysium_bank_version();
  -- FNV-1a, 32 bit
  v_h := 2166136261;
  for v_i in 1 .. char_length(v_seed) loop
    v_h := public.elysium_mul32(v_h # ascii(substr(v_seed, v_i, 1)), 16777619);
  end loop;
  if v_h = 0 then v_h := 1831565813; end if; -- 0x6d2b79f5
  -- mulberry32 driving a Fisher-Yates shuffle from the end
  v_a := v_h;
  for v_i in reverse array_length(v_pool, 1) - 1 .. 1 loop
    v_a := (v_a + 1831565813) % 4294967296; -- 0x6d2b79f5
    v_t := public.elysium_mul32(v_a # (v_a >> 15), v_a | 1);
    v_t := ((v_t + public.elysium_mul32(v_t # (v_t >> 7), v_t | 61)) % 4294967296) # v_t;
    v_r := v_t # (v_t >> 14);
    v_j := ((v_r * (v_i + 1)) >> 32)::integer; -- floor(random * (i + 1))
    v_tmp := v_pool[v_i + 1];
    v_pool[v_i + 1] := v_pool[v_j + 1];
    v_pool[v_j + 1] := v_tmp;
  end loop;
  return query select f.id, f.reward from unnest(v_fixed_ids, v_fixed_rewards) as f(id, reward);
  return query select v_ranked[k], v_pool[((k - 1) % array_length(v_pool, 1)) + 1]
    from generate_series(1, array_length(v_ranked, 1)) k;
end;
$$;
alter function public.elysium_assign_rewards(uuid) owner to postgres;
revoke all on function public.elysium_assign_rewards(uuid) from public, anon, authenticated;
-- Per-reward timing rule (js/content/rewards.js validity and fulfilment). Rewards not listed have no deadline and no schedule.
-- ful_kind: none | prompt | within_hours | within_days | morning_after | open_after_days | active_for_days | active_for_hours
create or replace function public.elysium_reward_rule(p_reward text)
returns table (validity_days integer, ful_kind text, ful_value integer)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  return query
    select r.validity_days, r.ful_kind, r.ful_value
      from (values
        ('02', null::integer, 'prompt', 0),
        ('05', null::integer, 'morning_after', 0),
        ('09', null::integer, 'active_for_days', 7),
        ('11', 30, 'none', 0),
        ('17', null::integer, 'within_days', 30),
        ('26', null::integer, 'within_hours', 24),
        ('28', null::integer, 'active_for_hours', 24),
        ('31', null::integer, 'none', 0),
        ('49', null::integer, 'within_hours', 48),
        ('50', null::integer, 'open_after_days', 30)
      ) as r(reward_id, validity_days, ful_kind, ful_value)
     where r.reward_id = p_reward;
  if not found then
    return query select null::integer, 'none'::text, 0;
  end if;
end;
$$;
alter function public.elysium_reward_rule(text) owner to postgres;
revoke all on function public.elysium_reward_rule(text) from public, anon, authenticated;
create or replace function public.elysium_fulfilment_deadline(p_reward text, p_accepted_at timestamptz)
returns timestamptz
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_rule record;
begin
  select * into v_rule from public.elysium_reward_rule(p_reward);
  if v_rule.ful_kind = 'within_hours' then
    return p_accepted_at + make_interval(hours => v_rule.ful_value);
  elsif v_rule.ful_kind in ('within_days', 'open_after_days') then
    return p_accepted_at + make_interval(hours => v_rule.ful_value * 24);
  elsif v_rule.ful_kind = 'morning_after' then
    return (date_trunc('day', p_accepted_at at time zone 'UTC') + interval '1 day 12 hours') at time zone 'UTC';
  end if;
  return null;
end;
$$;
alter function public.elysium_fulfilment_deadline(text, timestamptz) owner to postgres;
revoke all on function public.elysium_fulfilment_deadline(text, timestamptz) from public, anon, authenticated;
create or replace function public.elysium_active_until(p_reward text, p_redeemed_at timestamptz)
returns timestamptz
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_rule record;
begin
  select * into v_rule from public.elysium_reward_rule(p_reward);
  if v_rule.ful_kind = 'active_for_days' then
    return p_redeemed_at + make_interval(hours => v_rule.ful_value * 24);
  elsif v_rule.ful_kind = 'active_for_hours' then
    return p_redeemed_at + make_interval(hours => v_rule.ful_value);
  end if;
  return null;
end;
$$;
alter function public.elysium_active_until(text, timestamptz) owner to postgres;
revoke all on function public.elysium_active_until(text, timestamptz) from public, anon, authenticated;

-- ---------------------------------------------------------------------------------------------------------------------------
-- Client RPCs
-- ---------------------------------------------------------------------------------------------------------------------------
-- elysium_discover: member only; creates the room's nine assignment rows on first use, the one shared discovery, and both players'
-- entitlements. Concurrent and repeated calls converge on exactly one discovery and one entitlement per owner.
create or replace function public.elysium_discover(p_room_id uuid, p_treasure_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room public.rooms%rowtype;
  v_mission integer;
  v_reward text;
  v_discovery public.elysium_discoveries%rowtype;
  v_rule record;
begin
  if auth.uid() is null
     or not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;
  v_mission := public.elysium_treasure_mission(p_treasure_id);
  if v_mission is null then raise exception 'bad_treasure'; end if;
  select * into v_room from public.rooms where id = p_room_id;
  if v_room.status = 'waiting'
     or (v_room.status <> 'completed' and v_mission > v_room.current_mission) then
    raise exception 'not_yet_reachable';
  end if;
  insert into public.elysium_reward_assignments (room_id, treasure_id, reward_id, assignment_version, bank_version)
  select p_room_id, a.treasure_id, a.reward_id, public.elysium_assignment_version(), public.elysium_bank_version()
    from public.elysium_assign_rewards(p_room_id) a
  on conflict (room_id, treasure_id) do nothing;
  select reward_id into v_reward from public.elysium_reward_assignments
   where room_id = p_room_id and treasure_id = p_treasure_id;
  insert into public.elysium_discoveries (room_id, treasure_id, discovered_by)
  values (p_room_id, p_treasure_id, auth.uid())
  on conflict (room_id, treasure_id) do nothing;
  select * into v_discovery from public.elysium_discoveries
   where room_id = p_room_id and treasure_id = p_treasure_id;
  select * into v_rule from public.elysium_reward_rule(v_reward);
  insert into public.elysium_entitlements (room_id, treasure_id, owner_user_id, reward_id, redemption_deadline)
  select p_room_id, p_treasure_id, p.user_id, v_reward,
         case when v_rule.validity_days is null then null
              else v_discovery.discovered_at + make_interval(hours => v_rule.validity_days * 24) end
    from public.players p
   where p.room_id = p_room_id
  on conflict (room_id, treasure_id, owner_user_id) do nothing;
  return jsonb_build_object(
    'discovery', to_jsonb(v_discovery),
    'reward_id', v_reward,
    'assignment_version', public.elysium_assignment_version(),
    'bank_version', public.elysium_bank_version(),
    'entitlements', (
      select coalesce(jsonb_agg(to_jsonb(e) order by e.owner_user_id), '[]'::jsonb)
        from public.elysium_entitlements e
       where e.room_id = p_room_id and e.treasure_id = p_treasure_id
    )
  );
end;
$$;
alter function public.elysium_discover(uuid, text) owner to postgres;
revoke all on function public.elysium_discover(uuid, text) from public, anon;
grant execute on function public.elysium_discover(uuid, text) to authenticated;
-- elysium_request: the owner asks for the favour. available -> requested. Repeats are no-ops.
create or replace function public.elysium_request(p_room_id uuid, p_entitlement_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_e public.elysium_entitlements%rowtype;
begin
  if auth.uid() is null
     or not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;
  select * into v_e from public.elysium_entitlements
   where id = p_entitlement_id and room_id = p_room_id for update;
  if not found or v_e.owner_user_id <> auth.uid() then raise exception 'not_owner'; end if;
  if v_e.status = 'requested' then return to_jsonb(v_e); end if;
  if v_e.status <> 'available' then raise exception 'invalid_transition'; end if;
  if v_e.redemption_deadline is not null and now() > v_e.redemption_deadline then raise exception 'expired'; end if;
  update public.elysium_entitlements
     set status = 'requested', requested_at = now(), deferred_at = null, updated_at = now()
   where id = v_e.id returning * into v_e;
  return to_jsonb(v_e);
end;
$$;
alter function public.elysium_request(uuid, uuid) owner to postgres;
revoke all on function public.elysium_request(uuid, uuid) from public, anon;
grant execute on function public.elysium_request(uuid, uuid) to authenticated;
-- elysium_respond: only the OTHER player (the owner's partner) answers. accept / decline / defer; none of them consumes the favour
-- except accept, which moves it to accepted.
create or replace function public.elysium_respond(p_room_id uuid, p_entitlement_id uuid, p_action text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_e public.elysium_entitlements%rowtype;
begin
  if auth.uid() is null
     or not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;
  if p_action is null or p_action not in ('accept', 'decline', 'defer') then raise exception 'invalid_transition'; end if;
  select * into v_e from public.elysium_entitlements
   where id = p_entitlement_id and room_id = p_room_id for update;
  if not found or v_e.owner_user_id = auth.uid() then raise exception 'not_copilot'; end if;
  if p_action = 'accept' then
    if v_e.status = 'accepted' then return to_jsonb(v_e); end if;
    if v_e.status <> 'requested' then raise exception 'invalid_transition'; end if;
    update public.elysium_entitlements
       set status = 'accepted', accepted_at = now(), deferred_at = null,
           fulfilment_deadline = public.elysium_fulfilment_deadline(v_e.reward_id, now()), updated_at = now()
     where id = v_e.id returning * into v_e;
  elsif p_action = 'decline' then
    if v_e.status = 'available' then return to_jsonb(v_e); end if;
    if v_e.status <> 'requested' then raise exception 'invalid_transition'; end if;
    update public.elysium_entitlements
       set status = 'available', requested_at = null, deferred_at = null, updated_at = now()
     where id = v_e.id returning * into v_e;
  else
    if v_e.status <> 'requested' then raise exception 'invalid_transition'; end if;
    if v_e.deferred_at is null then
      update public.elysium_entitlements set deferred_at = now(), updated_at = now()
       where id = v_e.id returning * into v_e;
    end if;
  end if;
  return to_jsonb(v_e);
end;
$$;
alter function public.elysium_respond(uuid, uuid, text) owner to postgres;
revoke all on function public.elysium_respond(uuid, uuid, text) from public, anon;
grant execute on function public.elysium_respond(uuid, uuid, text) to authenticated;
-- elysium_cancel: the owner withdraws a pending request. requested -> available. Repeats are no-ops.
create or replace function public.elysium_cancel(p_room_id uuid, p_entitlement_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_e public.elysium_entitlements%rowtype;
begin
  if auth.uid() is null
     or not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;
  select * into v_e from public.elysium_entitlements
   where id = p_entitlement_id and room_id = p_room_id for update;
  if not found or v_e.owner_user_id <> auth.uid() then raise exception 'not_owner'; end if;
  if v_e.status = 'available' then return to_jsonb(v_e); end if;
  if v_e.status <> 'requested' then raise exception 'invalid_transition'; end if;
  update public.elysium_entitlements
     set status = 'available', requested_at = null, deferred_at = null, updated_at = now()
   where id = v_e.id returning * into v_e;
  return to_jsonb(v_e);
end;
$$;
alter function public.elysium_cancel(uuid, uuid) owner to postgres;
revoke all on function public.elysium_cancel(uuid, uuid) from public, anon;
grant execute on function public.elysium_cancel(uuid, uuid) to authenticated;
-- elysium_fulfil: the owner confirms the accepted favour was delivered. accepted -> redeemed. A second call raises
-- invalid_transition (the favour is consumed once).
create or replace function public.elysium_fulfil(p_room_id uuid, p_entitlement_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_e public.elysium_entitlements%rowtype;
begin
  if auth.uid() is null
     or not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;
  select * into v_e from public.elysium_entitlements
   where id = p_entitlement_id and room_id = p_room_id for update;
  if not found or v_e.owner_user_id <> auth.uid() then raise exception 'not_owner'; end if;
  if v_e.status <> 'accepted' then raise exception 'invalid_transition'; end if;
  update public.elysium_entitlements
     set status = 'redeemed', redeemed_at = now(),
         active_until = public.elysium_active_until(v_e.reward_id, now()), updated_at = now()
   where id = v_e.id returning * into v_e;
  return to_jsonb(v_e);
end;
$$;
alter function public.elysium_fulfil(uuid, uuid) owner to postgres;
revoke all on function public.elysium_fulfil(uuid, uuid) from public, anon;
grant execute on function public.elysium_fulfil(uuid, uuid) to authenticated;
