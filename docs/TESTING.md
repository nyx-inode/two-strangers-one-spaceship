# Backend testing

Milestone 3 tests run only against a controlled local Supabase stack or a dedicated throwaway Supabase project. **Never point these tests at production.** The Supabase CLI and Docker are development tools only; they are not runtime dependencies shipped to the browser.

## Test layers

- **Layer A, `tests/sql/basic.test.js`:** client-facing checks use only the public anon key and three independent anonymous sessions: Captain, Co-Pilot and Outsider. Each client uses `auth: { persistSession: false }`, so the test sessions use in-memory auth state and do not persist browser credentials. These checks exercise PostgREST RLS and the public RPC surface without a privileged credential.
- **Layer A (After Hours), `tests/sql/after_hours.test.js`:** same three anonymous sessions and the same target guard (duplicated, not loosened). It completes five missions, then exercises consent, levels, privacy before reveal, the AIRLOCK 2.0 answer contract (legacy prediction arguments are accepted but ignored), Black Box, skip and end. It needs `sql/05_after_hours.sql` applied after `sql/seed_outcomes.sql`; on an existing AIRLOCK database, reapply the file because it replaces the `seal_answer` function in place. If the functions are missing it skips with "pending user SQL application". The static review `tests/unit/after_hours_sql.test.js` needs no network.
- **Layer B:** later security work may use pgTAP or `psql` as the local database role for assertions that a public client cannot make, such as RLS metadata, grants and publication membership. Layer B is local-stack-only and is separate from the client-facing tests. A `service_role` key or any other service credential is never placed in this repository or used by client-facing tests.

A separate AIRLOCK 2.0 compatibility audit keeps `prediction_choice` and `prediction_text` as legacy columns so already-applied schemas are not destructively changed. The optional prediction parameters remain on `seal_answer` so older callers still resolve, but new seals do not write or compare predictions. The current AIRLOCK contract has no separate round category beyond `kind`, so the audit adds no speculative category column or RPC. Realtime remains unchanged and answers remain outside the publication.


Install the [Supabase CLI](https://supabase.com/docs/guides/cli) and Docker Desktop, then from the repository root run:

```sh
supabase start
supabase db reset
```

Before running the test, enable Anonymous sign-ins in the local Supabase Auth configuration. `supabase db reset` applies the schema, RLS, RPC and seed SQL only when those files are in the local migration setup. If the repository is not linked to a local Supabase migration directory yet, run `sql/01_schema.sql`, `sql/02_rls.sql`, `sql/03_rpc.sql`, `sql/04_compute_ending.sql` and `sql/seed_outcomes.sql` in the local SQL editor in that order, or copy them into the local migrations directory before resetting.

Create the ignored test environment file from the committed example:

```sh
cp .env.test.example .env.test
```

Fill `.env.test` with the local URL and local public anon key. The test file also accepts `SUPABASE_URL` and `SUPABASE_ANON_KEY` already exported in the shell, but those variables must point to the same local stack or dedicated throwaway project. Do not add a database password, a `service_role` key or any other privileged key.

Run the required Layer A checks:

```sh
node --test tests/sql/basic.test.js
```

The test creates three anonymous sessions, creates a room, joins it, submits one private decision, checks filtered and unfiltered reads, verifies outsider isolation, attempts forbidden direct writes, and confirms a third join is rejected. Test teardown signs out all three clients.

## Teardown

The test's `t.after` hook signs out the Captain, Co-Pilot and Outsider clients. After the test process exits, reset or stop the local stack:

```sh
supabase db reset
supabase stop
```

A throwaway hosted project may be used instead, but it must be isolated from production and deleted after testing. Enable Anonymous sign-ins there, apply the five SQL files in order, and use only that project's URL and public anon key in `.env.test`.
