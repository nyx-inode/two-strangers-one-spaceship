-- TWO STRANGERS, ONE SPACESHIP: the complete 5 x 4 x 4 outcome matrix.
-- This statement inserts exactly 80 deterministic rows and reaches every category
-- in every mission and every collectible across the game.
insert into public.mission_outcomes (mission_number, captain_choice, copilot_choice, outcome_category, collectible_code)
select mission_number,
       captain_choice,
       copilot_choice,
       (array['harmony', 'chaos', 'standoff', 'mischief', 'blunder'])[
         1 + mod(mission_number + captain_choice + copilot_choice, 5)
       ],
       (array['emergency_chocolate', 'useless_compass', 'broken_navigation', 'last_brain_cell', 'alien_souvenir', 'golden_ticket'])[
         1 + mod(mission_number * 2 + captain_choice + copilot_choice, 6)
       ]
from generate_series(1, 5) as mission_number
cross join generate_series(0, 3) as captain_choice
cross join generate_series(0, 3) as copilot_choice
on conflict (mission_number, captain_choice, copilot_choice) do update
set outcome_category = excluded.outcome_category,
    collectible_code = excluded.collectible_code;
