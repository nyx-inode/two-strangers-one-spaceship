-- TWO STRANGERS, ONE SPACESHIP: RLS and client grants
-- Run after 01_schema.sql as the database owner.

alter table public.rooms enable row level security;
alter table public.players enable row level security;
alter table public.missions enable row level security;
alter table public.decisions enable row level security;
alter table public.ships_log_entries enable row level security;
alter table public.collectibles enable row level security;
alter table public.messages enable row level security;
alter table public.room_invites enable row level security;
alter table public.mission_outcomes enable row level security;

create or replace function public.is_room_member(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.players
    where room_id = p_room_id and user_id = auth.uid()
  );
$$;
alter function public.is_room_member(uuid) owner to postgres;
revoke all on function public.is_room_member(uuid) from public, anon;
grant execute on function public.is_room_member(uuid) to authenticated;

revoke all on all tables in schema public from public, anon, authenticated;
grant select on public.rooms, public.players, public.missions, public.decisions,
  public.ships_log_entries, public.collectibles, public.messages,
  public.mission_outcomes to authenticated;
-- room_invites intentionally has no client grant and no SELECT policy.

drop policy if exists rooms_select on public.rooms;
create policy rooms_select on public.rooms for select to authenticated
  using (public.is_room_member(id));

drop policy if exists players_select on public.players;
create policy players_select on public.players for select to authenticated
  using (public.is_room_member(room_id));

drop policy if exists missions_select on public.missions;
create policy missions_select on public.missions for select to authenticated
  using (public.is_room_member(room_id));

drop policy if exists decisions_select on public.decisions;
create policy decisions_select on public.decisions for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.missions m
      where m.id = decisions.mission_id
        and m.revealed
        and public.is_room_member(m.room_id)
    )
  );

drop policy if exists log_select on public.ships_log_entries;
create policy log_select on public.ships_log_entries for select to authenticated
  using (public.is_room_member(room_id));

drop policy if exists collectibles_select on public.collectibles;
create policy collectibles_select on public.collectibles for select to authenticated
  using (public.is_room_member(room_id));

drop policy if exists messages_select on public.messages;
create policy messages_select on public.messages for select to authenticated
  using (
    author_id = auth.uid()
    or (
      recipient_id = auth.uid()
      and exists (
        select 1 from public.missions m
        where m.room_id = messages.room_id
          and m.mission_number >= messages.reveal_at_mission
          and m.revealed
      )
    )
  );

drop policy if exists outcomes_select on public.mission_outcomes;
create policy outcomes_select on public.mission_outcomes for select to authenticated
  using (true);

-- Start new functions closed by default, and ensure anonymous clients cannot call helpers.
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
revoke all on all functions in schema public from public, anon;

-- Realtime sends only state nudges. Decisions are deliberately excluded.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime set table
      public.rooms,
      public.players,
      public.missions,
      public.ships_log_entries,
      public.collectibles;
  end if;
end $$;
