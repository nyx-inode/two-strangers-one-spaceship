-- TWO STRANGERS, ONE SPACESHIP: narrative-weighted ending computation (V2, approved Model E).
--
-- Replaces public.compute_ending(uuid) only. It keeps the signature, return type, language, STABLE volatility,
-- SECURITY DEFINER, search_path, owner (postgres) and grants (no execute for public, anon or authenticated).
-- It does not change any table, RLS policy, RPC, mission content, outcome matrix, collectible, cinematic or
-- stored ending_code. Completed rooms keep their stored ending_code: nothing in this file recomputes or backfills them.
--
-- Algorithm (integer arithmetic only, every score on a common scale of 140):
--   H = revealed harmony outcomes, C = revealed chaos outcomes, S = revealed special moments
--       (emergency_chocolate or golden_ticket, counted per mission).
--   points = sum of all ten zero-based decision choices + 10 (range 10..40). pick = points mod 4:
--       0 = starlight_synchrony, 1 = beautifully_unqualified, 2 = glorious_detour, 3 = questionable_success.
--   Eligibility: starlight_synchrony if H >= 2; beautifully_unqualified if C >= 2; glorious_detour if S >= 2;
--       questionable_success always (fallback).
--   Scores: starlight 112*H; beautifully 112*C; glorious 64*S; questionable 112. The preferred ending receives +28.
--   Ineligible endings are excluded. The highest score wins; exact ties go to the first in the order
--       starlight_synchrony > beautifully_unqualified > glorious_detour > questionable_success.
--
-- Invariant guard: the function refuses (raises) unless there are exactly five revealed missions, each with exactly two
-- decisions (one per player, enforced by decisions primary key (mission_id, user_id)), and every choice is 0..3.
-- submit_decision only reveals a mission after both players have chosen, so a valid room always satisfies this.
--
-- Replay safety: create or replace plus restated owner and grants. Running it again leaves the same definition.
--
-- Rollback: restore the previous definition saved before applying (see docs/ENDING_V2.md). Rooms completed under V2
-- keep their V2 ending_code, so a rollback leaves a mixed population.

begin;

create or replace function public.compute_ending(p_room_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_revealed integer;
  v_pairs integer;
  v_harmony integer;
  v_chaos integer;
  v_special integer;
  v_choice_sum integer;
  v_bad_choices integer;
  v_points integer;
  v_pick integer;
  v_s integer;
  v_b integer;
  v_g integer;
  v_q integer;
  v_best integer := -1;
  v_winner text := null;
begin
  select count(*) into v_revealed
    from public.missions where room_id = p_room_id and revealed;
  if v_revealed <> 5 then
    raise exception 'compute_ending: expected 5 revealed missions, found %', v_revealed;
  end if;

  -- Exactly two decisions per revealed mission, one per player, each a valid choice.
  select count(*) into v_pairs
    from (select m.id
            from public.missions m
            join public.decisions d on d.mission_id = m.id
           where m.room_id = p_room_id and m.revealed
           group by m.id
          having count(*) = 2 and count(distinct d.user_id) = 2) t;
  if v_pairs <> 5 then
    raise exception 'compute_ending: expected two decisions for each of 5 revealed missions, found % complete missions', v_pairs;
  end if;

  select count(*) filter (where not (d.choice between 0 and 3)),
         coalesce(sum(d.choice), 0)
    into v_bad_choices, v_choice_sum
    from public.decisions d
    join public.missions m on m.id = d.mission_id
   where m.room_id = p_room_id and m.revealed;
  if v_bad_choices <> 0 then
    raise exception 'compute_ending: % decision choices are outside 0..3', v_bad_choices;
  end if;

  select count(*) filter (where outcome_category = 'harmony'),
         count(*) filter (where outcome_category = 'chaos'),
         count(*) filter (where collectible_code in ('emergency_chocolate', 'golden_ticket'))
    into v_harmony, v_chaos, v_special
    from public.missions
   where room_id = p_room_id and revealed;

  v_points := v_choice_sum + 10;
  v_pick := v_points % 4;

  -- Candidates are evaluated in tie-break order; a candidate replaces the current best only if strictly higher.
  if v_harmony >= 2 then
    v_s := 112 * v_harmony + case when v_pick = 0 then 28 else 0 end;
    if v_s > v_best then v_best := v_s; v_winner := 'starlight_synchrony'; end if;
  end if;
  if v_chaos >= 2 then
    v_b := 112 * v_chaos + case when v_pick = 1 then 28 else 0 end;
    if v_b > v_best then v_best := v_b; v_winner := 'beautifully_unqualified'; end if;
  end if;
  if v_special >= 2 then
    v_g := 64 * v_special + case when v_pick = 2 then 28 else 0 end;
    if v_g > v_best then v_best := v_g; v_winner := 'glorious_detour'; end if;
  end if;
  v_q := 112 + case when v_pick = 3 then 28 else 0 end;
  if v_q > v_best then v_best := v_q; v_winner := 'questionable_success'; end if;

  return v_winner;
end;
$$;

alter function public.compute_ending(uuid) owner to postgres;
revoke all on function public.compute_ending(uuid) from public, anon, authenticated;

commit;
