---
inclusion: always
---
# Security

Spec: requirements.md security items and design.md security section. SQL: `sql/02_rls.sql`, `sql/03_rpc.sql`.

## Model
- The browser is untrusted; the database decides. Auth is Supabase anonymous sign-in only.
- RLS is enabled on all 9 tables (rooms, room_invites, players, missions, decisions, ships_log_entries, collectibles, messages, mission_outcomes).
- Client roles get SELECT only. All writes go through SECURITY DEFINER RPCs with fixed `search_path`, explicit ownership and explicit `grant execute ... to authenticated` (revoked from public/anon).
- A player cannot read the partner's decision before reveal. `room_invites` is not accessible to clients.
- Invite tokens are 128-bit (`extensions.gen_random_bytes(16)`), stored only as a SHA-256 hash (`extensions.digest`). `regenerate_invite` invalidates the old token. A third player is rejected.
- `compute_ending` is revoked from every client role.
- Realtime publication is limited to 5 tables: rooms, players, missions, ships_log_entries, collectibles. Decisions are excluded.

## Never do
- No service-role key or other privileged key anywhere in the repo, client or tests.
- `config.js` and `.env.test` stay git-ignored. Only the public anon key is used client-side.
- No `innerHTML`/`insertAdjacentHTML`; render user text with `textContent` only (plain text).
- No inline `style` attributes, `<style>` blocks, external fonts or images (CSP). Keep the CSP in `index.html` as tight as it is; script sources are self + cdn.jsdelivr.net + one hashed inline script.
- Do not name the production project ref in new docs or code.

## Test target guard
`tests/sql/basic.test.js` refuses any URL except local hosts or the single approved throwaway project. Never point mutating tests at production. Do not loosen the guard.

## Verification status
- Verified statically: grants/RLS/RPC definitions by reading the SQL, CSP, unit tests, target guard unit test.
- NOT yet verified live: Layer A against a running database, Layer B privileged assertions, attack scripts, two-browser run. Treat these as Not Tested until `docs/PROJECT_RECORD.md` says otherwise.
