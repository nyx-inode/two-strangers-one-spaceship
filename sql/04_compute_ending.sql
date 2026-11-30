-- TWO STRANGERS, ONE SPACESHIP: deterministic P0 ending derivation
-- Run after 03_rpc.sql and before using Mission 5.
create or replace function public.compute_ending(p_room_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_harmony integer;
  v_chaos integer;
  v_special integer;
begin
  select count(*) filter (where outcome_category = 'harmony'),
         count(*) filter (where outcome_category = 'chaos')
    into v_harmony, v_chaos
    from public.missions
   where room_id = p_room_id and revealed;

-- Special collectible moments are counted from revealed mission outcomes rather
-- than the distinct inventory rows. The inventory has one row per code, so this
-- keeps two separate chocolate/ticket outcomes meaningful without changing the
-- six-item inventory or any already-completed room.
  select count(*) into v_special
    from public.missions
   where room_id = p_room_id and revealed
     and collectible_code in ('emergency_chocolate', 'golden_ticket');

  if v_harmony >= 3 then
    return 'starlight_synchrony';
  elsif v_special >= 2 then
    return 'glorious_detour';
  elsif v_chaos >= 3 then
    return 'beautifully_unqualified';
  end if;
  return 'questionable_success';
end;
$$;
alter function public.compute_ending(uuid) owner to postgres;
revoke all on function public.compute_ending(uuid) from public, anon, authenticated;
