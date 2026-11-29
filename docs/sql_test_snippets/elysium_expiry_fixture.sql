-- TEST-ONLY FIXTURE. Run in the SQL Editor of the approved THROWAWAY Supabase project only. NEVER run on production.
-- Not part of the schema; adds nothing; changes nothing outside the two ids below.
--
-- Used by tests/sql/elysium_treasures.test.js (ELYSIUM_EXPIRY_FIXTURE=1). The test prints:
--   ELYSIUM_EXPIRY_FIXTURE expiring_available_id=<uuid> accepted_id=<uuid>
-- and then waits (default 300 s). Paste those two ids below and run this file while it waits. The test detects the backdated
-- deadlines and then checks that (1) an available request past its deadline is refused with 'expired' and (2) an already
-- accepted request past its deadline can still be fulfilled.
--
-- It only backdates the redemption deadline of those two Netflix Royalty Pass (reward 11) entitlements by setting it to one day
-- ago, and only if the row is still available or accepted. No deletes, no other rows.
update public.elysium_entitlements
   set redemption_deadline = now() - interval '1 day'
 where id in (
         'PASTE-expiring_available_id-HERE'::uuid,
         'PASTE-accepted_id-HERE'::uuid
       )
   and reward_id = '11'
   and status in ('available', 'accepted')
returning id, status, redemption_deadline;
-- Expect exactly 2 rows returned.
