-- PROP-03 PROPOSAL ONLY. NOT APPLIED. NOT TESTED (no Postgres available where this was written).
-- Lives under docs/proposals/ on purpose: it is not part of the numbered setup files in sql/ and must not run until approved.
-- When approved it becomes sql/05_treasures.sql, run after 01 to 04. Run as the database owner, in one transaction.
-- Review points: see docs/PROJECT_RECORD.md, "PROP-03 SQL security proposal".

begin;

-- 1. Allow five treasure codes next to the six Keepsake codes. Existing rows only hold Keepsake codes, so the new check validates.
--    The inline check from 01_schema.sql is auto-named collectibles_code_check. VERIFY the name first:
--      select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid = 'public.collectibles'::regclass and contype = 'c';
alter table public.collectibles drop constraint if exists collectibles_code_check;
alter table public.collectibles add constraint collectibles_code_check check (code in (
  'emergency_chocolate', 'useless_compass', 'broken_navigation', 'last_brain_cell', 'alien_souvenir', 'golden_ticket',
  'whispering_seed', 'babel_pearl', 'starlight_compass', 'frozen_memory_shard', 'heart_of_the_cosmos'
));

-- 2. The only new write path. Same shape as submit_decision / advance_mission: SECURITY DEFINER, fixed search_path,
--    membership from public.players via auth.uid(), room row locked FOR UPDATE, stable error codes.
create or replace function public.claim_treasure(p_room_id uuid, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_room public.rooms%rowtype;
  v_mission integer;
  v_rows integer;
begin
  -- Authentication and membership. The caller's identity comes only from the JWT; role (captain or copilot) may claim.
  if auth.uid() is null then raise exception 'not_member'; end if;
  if p_room_id is null
     or not exists (select 1 from public.players where room_id = p_room_id and user_id = auth.uid()) then
    raise exception 'not_member';
  end if;

  -- Treasure validation. The server owns the code to mission map; a client-supplied mission number is never trusted.
  v_mission := case p_code
    when 'whispering_seed'      then 1
    when 'babel_pearl'          then 2
    when 'starlight_compass'    then 3
    when 'frozen_memory_shard'  then 4
    when 'heart_of_the_cosmos'  then 5
    else null
  end;
  if v_mission is null then raise exception 'bad_treasure'; end if;

  -- Same lock the other RPCs take first. It serialises this claim against advance_mission and against the partner's claim.
  select * into v_room from public.rooms where id = p_room_id for update;
  if not found then raise exception 'not_member'; end if;
  -- active, or completed (Mission 5 revealed, current_mission stays 5 so only treasure 5 stays claimable there).
  if v_room.status not in ('active', 'completed') then raise exception 'room_not_active'; end if;
  if v_room.current_mission <> v_mission then raise exception 'wrong_mission'; end if;

  -- Atomic, once per (room, code): the primary key (room_id, code) decides. Nothing else is written.
  insert into public.collectibles (room_id, code) values (p_room_id, p_code)
  on conflict (room_id, code) do nothing;
  get diagnostics v_rows = row_count;

  return jsonb_build_object(
    'code', p_code,
    'mission_number', v_mission,
    'claimed', v_rows = 1,
    'already', v_rows = 0
  );
end;
$$;
alter function public.claim_treasure(uuid, text) owner to postgres;
revoke all on function public.claim_treasure(uuid, text) from public, anon;
grant execute on function public.claim_treasure(uuid, text) to authenticated;

commit;

-- ROLLBACK (manual, only if needed). Treasure rows must go first or the old check cannot be restored.
--   begin;
--   drop function if exists public.claim_treasure(uuid, text);
--   delete from public.collectibles where code in ('whispering_seed','babel_pearl','starlight_compass','frozen_memory_shard','heart_of_the_cosmos');
--   alter table public.collectibles drop constraint collectibles_code_check;
--   alter table public.collectibles add constraint collectibles_code_check check (code in
--     ('emergency_chocolate','useless_compass','broken_navigation','last_brain_cell','alien_souvenir','golden_ticket'));
--   commit;
