# Implementation Plan: TWO STRANGERS, ONE SPACESHIP

## Overview

Static site (HTML, CSS, vanilla JS ES modules, Three.js) plus one Supabase project. Implementation language: **JavaScript (ES modules)** for the front end and tests, **SQL (Postgres)** for the back end, as fixed in design.md. Tasks are grouped by the six SD-01 milestones in order, followed by a deferred, optional P1 phase. Each milestone starts with a required start record and ends with a checkpoint that stops for user review.

Budget rules (Requirement 17, SD-01): absolute cap 200.00 credits. **SD-01 ceilings are maximums; unused allowance is not assumed available; the 5.00 contingency is locked.** Milestone ceilings: Foundation 14.00, Visual 26.00, Backend 38.00, Mechanics 26.00, Testing and security 22.00, Final polish 14.42 (these plus the 5.00 contingency sum to the 145.42 remaining at the SD-01 baseline). The contingency is released only by a recorded Scope_Decision. The P1 phase has no ceiling of its own. Do not rewrite working code. Do not write P1 work until every P0 item is verified and the P1 entry gate (task 7.1) has passed.

Supabase and GitHub steps that need the user's account cannot be run by the agent. Those tasks produce SQL files and docs, then tell the user exactly what to do.

### Credit record template

Every milestone start record (N.0) and every milestone checkpoint fills these fields. Actual, Allowance and Estimate stay in separate fields and are never merged.

| Field | Kind | Definition |
|---|---|---|
| Starting cumulative reading | Actual | Kiro usage-panel cumulative reading when the milestone starts (recorded in N.0) |
| Ending cumulative reading | Actual | Kiro usage-panel cumulative reading at the milestone checkpoint |
| Actual incremental milestone consumption | Actual | Ending cumulative reading minus starting cumulative reading |
| Milestone ceiling | SD-01 | 14.00 / 26.00 / 38.00 / 26.00 / 22.00 / 14.42 for Milestones 1 to 6 |
| Remaining milestone allowance | Allowance | Milestone ceiling minus actual incremental milestone consumption |
| Conservative remaining project budget | Allowance | 200.00 minus (latest cumulative reading plus the 10.00 allowance). The 10.00 is an allowance, not actual usage, and is reported separately |
| Estimated cost to complete the milestone and the project | Estimate | Forecast, labelled as an estimate |

Rules:
- Never subtract cumulative project usage from an individual milestone ceiling. Only the incremental figure (ending minus starting) is compared with the ceiling.
- If the estimate to complete the milestone exceeds the remaining milestone allowance, stop and request a Scope_Decision (defer per the drop order). Never use the 5.00 contingency without a recorded Scope_Decision.

## Tasks

- [x] 1. Milestone 1: Project foundation (ceiling 14.00 credits)
  - [x] 1.0 Milestone start record
    - Ask the user for the current cumulative Kiro usage-panel reading and record it as the Milestone 1 starting reading (Actual)
    - Record the ceiling 14.00, the remaining milestone allowance (ceiling, since incremental consumption is 0), the conservative remaining project budget (200.00 minus (reading plus 10.00 allowance)) and the estimate to complete, using the Credit record template
    - _Requirements: 16.2, 16.4, 17.3, 17.10_

  - [x] 1.1 Scaffold the static app, config and core modules
    - Create `index.html` with the import map (pinned Three.js and supabase-js from a CDN) and a CSP `<meta>` tag (self, pinned CDN, Supabase host)
    - Create `.gitignore` (lists `config.js` and `.env.test`), `config.example.js` (placeholders for `SUPABASE_URL`, `SUPABASE_ANON_KEY`) and a dev-only `package.json` (`node --test`, `fast-check`)
    - Create `js/main.js` hash router with placeholder screens for `#/`, `#/room/<id>`, `#/join/<token>`; minimal `css/base.css`
    - Create `js/session.js` (anonymous sign-in, restore, one silent refresh), `js/api.js` skeleton with Postgres-error-to-message mapping (including `unique_violation` as `already_locked`), and `js/render.js` (`textContent` only)
    - Use relative asset paths only; no Service_Role_Key anywhere
    - _Requirements: 3.6, 4.2, 13.1, 13.2, 13.5, 13.7, 14.7, 14.9, 15.4_

  - [ ]* 1.2 Write property test for plain-text rendering
    - **Property 10: Plain-text rendering**
    - **Validates: Requirements 14.9**

  - [x] 1.3 Draft `docs/SETUP.md`
    - Write the first draft of the Supabase steps (create project, enable Anonymous sign-ins, optional CAPTCHA, Site URL, `config.js` from `config.example.js`) and the local static-server command
    - State clearly which steps the user must do in their own Supabase and GitHub dashboards
    - _Requirements: 13.5, 13.6_

  - [x] 1.4 Checkpoint - Milestone 1 review
    - Run the relevant tests (`node --test`) and report results
    - Record the ending cumulative usage-panel reading (Actual) and compute the actual incremental consumption (ending minus the 1.0 starting reading). Report the ceiling 14.00, the remaining milestone allowance (14.00 minus incremental consumption), the conservative remaining project budget (200.00 minus (latest cumulative reading plus the 10.00 allowance)) and the estimated cost to complete the milestone and the project (Estimate), each in its own field
    - Do not subtract cumulative usage from the ceiling. If the estimate exceeds the remaining allowance, stop and request a Scope_Decision
    - Ensure all tests pass, ask the user if questions arise. Stop for user review before Milestone 2.
    - _Requirements: 16.2, 16.3, 16.4, 17.3, 17.10_

- [x] 2. Milestone 2: Visual environment (ceiling 26.00 credits)
  - [x] 2.0 Milestone start record
    - Record the current cumulative usage-panel reading as the Milestone 2 starting reading (Actual); record ceiling 26.00, remaining milestone allowance, conservative remaining project budget and estimate to complete, per the Credit record template
    - _Requirements: 16.2, 16.4, 17.3, 17.10_

  - [x] 2.1 Build the Three.js scene modules (reduced scope)
    - `js/scene/capability.js`: WebGL detection, device tier, reduced-motion detection
    - `js/scene/scene.js`: one renderer, scene and camera, DPR cap 1.5, loop paused when `document.hidden`, single static frame in reduced motion
    - `starfield.js` (one `Points`), `nebula.js` (canvas-texture sprites, one layer), `planet.js` (one sphere, per-mission palette swap function), `ship.js` (primitives)
    - Built-in materials only; no custom shaders, physics, post-processing or model files
    - If the ceiling is near, defer in this order: extra nebula and particles, ship detail, palette variety, opening camera move
    - _Requirements: 2.3, 2.5, 2.8, 2.9_

  - [x] 2.2 Build glassmorphism styling, fallback and opening screen
    - `css/glass.css`, `css/fallback.css`; extend `css/base.css`: midnight blue and deep purple palette, electric blue and turquoise highlights, 44 px controls, visible focus ring, 4.5:1 body contrast, reflow at 320/768/1440 px, transitions at most 1 s
    - Opening screen in `index.html`/`js/main.js` with title, tagline and start action rendered immediately (text first, scene after)
    - _Requirements: 1.1, 2.1, 2.2, 2.4, 2.5, 2.7, 12.1, 12.2, 12.3, 12.4, 12.5_

  - [x] 2.3 Wire scene, fallback and reduced motion into the app
    - Mount the scene behind all screens; on WebGL failure or renderer error remove the canvas and show the CSS Fallback_Presentation with all controls and text usable
    - Keep scene work off input handlers so controls respond within 200 ms
    - _Requirements: 2.1, 2.3, 2.6, 2.7_

  - [x]* 2.4 Write unit tests for capability selection
    - Mock no-WebGL and reduced-motion; assert fallback and static-frame choices
    - _Requirements: 2.5, 2.6_

  - [x] 2.5 Checkpoint - Milestone 2 review
    - Run the relevant tests and report results; list the manual checks for the user (opening screen within 3 s, WebGL-off fallback, reduced motion, no horizontal scroll at 320/768/1440 px)
    - Record the ending cumulative reading (Actual) and the actual incremental consumption (ending minus the 2.0 starting reading). Report ceiling 26.00, remaining milestone allowance (26.00 minus incremental consumption), conservative remaining project budget (200.00 minus (latest cumulative reading plus the 10.00 allowance)) and estimate to complete (Estimate), in separate fields
    - Never subtract cumulative usage from the ceiling. If the estimate exceeds the remaining allowance, stop and request a Scope_Decision
    - Ensure all tests pass, ask the user if questions arise. Stop for user review before Milestone 3.
    - _Requirements: 16.2, 16.4, 17.3, 17.10_

- [ ] 3. Milestone 3: Remote backend (ceiling 38.00 credits)
  - [x] 3.0 Milestone start record
    - Record the current cumulative usage-panel reading as the Milestone 3 starting reading (Actual); record ceiling 38.00, remaining milestone allowance, conservative remaining project budget and estimate to complete, per the Credit record template
    - _Requirements: 16.2, 16.4, 17.3, 17.10_

  - [x] 3.1 Write `sql/01_schema.sql`
    - Tables `rooms`, `players`, `missions`, `decisions`, `ships_log_entries`, `collectibles`, `messages`, `room_invites` (unique hash index), `mission_outcomes`, with all check constraints, unique constraints, the one-mission-entry index and 1 KB text caps
    - _Requirements: 13.4, 5.7, 14.5, 14.6, 14.8, 14.10_

  - [x] 3.2 Write `sql/02_rls.sql`
    - RLS enabled on every table; `is_room_member` (`SECURITY DEFINER`, fixed `search_path`, owner `postgres`, grant to `authenticated` only)
    - SELECT-only policies per the design, including `decisions_select` (own row until `revealed`); no INSERT/UPDATE/DELETE policies or grants; `room_invites` with no policy and no grant
    - Revoke default function privileges from `anon`; Realtime publication limited to `rooms`, `players`, `missions`, `ships_log_entries`, `collectibles`
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.7, 4.7_

  - [x] 3.3 Write `sql/03_rpc.sql` and `sql/04_compute_ending.sql`
    - RPCs: `create_room` (advisory lock, 3 waiting-room abuse limit), `join_room(p_token)`, `regenerate_invite`, `submit_decision` (server-side reveal, outcome and collectible lookup, `already_locked`, `outcome_missing`, mission 5 ending), `advance_mission`, `add_inside_joke` (1..140, 20 per player per Room), `touch_presence`
    - `create_room` and `regenerate_invite` return the plaintext invite token exactly once in the RPC response; only its SHA-256 hash is stored in `room_invites`; `regenerate_invite` invalidates the previous token
    - Every RPC: `SECURITY DEFINER`, `SET search_path = public, pg_temp`, explicit room id, `revoke ... from public, anon`, `grant ... to authenticated`
    - `compute_ending` deterministic, execute revoked from `public`, `anon` and `authenticated`
    - _Requirements: 3.1, 3.2, 3.3, 3.5, 5.2, 5.4, 5.5, 5.6, 5.7, 6.7, 8.1, 8.3, 14.2, 14.4, 14.5, 14.6, 14.8, 14.10_

  - [x] 3.4 Write `sql/seed_outcomes.sql`
    - 80 rows: 5 missions x 4 x 4 choices, category from {harmony, chaos, standoff, mischief, blunder}, collectible codes drawn from the six Collectibles
    - Spread categories so each appears in every mission and every Collectible is reachable
    - _Requirements: 5.5, 6.1, 6.2, 10.1, 10.2_

  - [x] 3.5 Implement `js/api.js` wrappers, `js/state.js` and `js/sync.js`
    - RPC wrappers and RLS-filtered reads; in-memory room state; Realtime nudges that trigger re-reads; 5 s polling fallback always available; connection status (connected, reconnecting, offline); `touch_presence` every 15 s; partner offline after 30 s
    - Retry action within 5 s on failure that keeps the unsent selection
    - _Requirements: 3.7, 4.1, 4.3, 4.4, 4.6, 4.7, 15.5, 15.7, 15.8_

  - [x] 3.6 Build lobby screens
    - Create-room screen: take the plaintext token from the `create_room` response, build `#/join/<token>`, display the invite URL with a Copy action, and keep the token only in memory for the current page view. Do not persist the token anywhere client-side (no browser storage, cookies or URL state beyond the displayed link)
    - If the link is lost (refresh, new device), the Captain uses a "Regenerate invitation" action, which calls `regenerate_invite` and invalidates the previous token. Refresh shows no token and offers Regenerate
    - Waiting state, join flow from `#/join/<token>`, restore on `#/room/<id>`, and the error screens: invalid invitation, room is full, access denied, session expired (rejoin message)
    - _Requirements: 3.1, 3.3, 3.4, 3.5, 4.2, 4.3, 15.1, 15.2, 15.3, 15.4_

  - [x] 3.7 Write `docs/TESTING.md` and the test environment configuration
    - Environment: a controlled local Supabase stack via the Supabase CLI (`supabase start`, requires Docker) with anonymous sign-ins enabled in the local config and migrations applied from the `sql/` files; alternatively a dedicated throwaway Supabase test project. Never the production project. The Supabase CLI and Docker are dev-only tools, not runtime dependencies; no new runtime dependency is added
    - Configuration: tests read `SUPABASE_URL` and `SUPABASE_ANON_KEY` from environment variables, supplied by a git-ignored `.env.test` with committed `.env.test.example` placeholders. Confirm `.gitignore` lists `.env.test` and `config.js`. The service-role key is never used by client-facing tests, never written to any file, never committed and never in client code
    - Setup: `supabase start`, then `supabase db reset` (applies schema, policies, functions and seed). Teardown: sign out the three clients, then `supabase db reset` or `supabase stop`
    - Session creation: tests use supabase-js with the local URL and local anon key to create three independent clients, each calling `signInAnonymously()` with in-memory storage (`auth: { persistSession: false }`): Captain, Co-Pilot and Outsider (third session for non-member and third-player tests)
    - Describe the two layers: Layer A (client-facing, anon key and real anonymous sessions only) and Layer B (privileged database assertions, local stack only, via `supabase test db` pgTAP or psql as the local postgres role)
    - Add a reference to `docs/TESTING.md` in `docs/SETUP.md`
    - _Requirements: 13.6, 14.3, 14.7, 18.15_

  - [x] 3.8 Write minimal required SQL checks in `tests/sql/basic.test.js`
    - Layer A, against the local stack or throwaway test project from `docs/TESTING.md` (never production), with the Captain, Co-Pilot and Outsider clients: other player's unrevealed decision returns zero rows (filtered and unfiltered); the Outsider reads zero rows; direct INSERT/UPDATE on `missions` and `decisions` fails; third join rejected
    - These checks are required, not optional
    - _Requirements: 5.3, 14.2, 14.3, 14.4, 14.6_

  - [x] 3.9 Extend `docs/SETUP.md` with the user's Supabase steps
    - Exact order: enable Anonymous sign-ins, run `01_schema.sql`, `02_rls.sql`, `03_rpc.sql`, `04_compute_ending.sql`, `seed_outcomes.sql` in the SQL editor, confirm the Realtime publication, copy URL and anon key into `config.js`
    - Tell the user these steps must be done in their own dashboard and to report back; the agent cannot access it
    - _Requirements: 13.3, 13.6_

  - [ ] 3.10 Checkpoint - Milestone 3 review
    - Ask the user to start the local test stack per `docs/TESTING.md` (or apply the SQL to a throwaway project) and fill `.env.test`, then run `tests/sql/basic.test.js`; report results. Production is not used for tests
    - Confirm with two browsers: create, join, play Mission 1 to reveal; repeat submit returns `already_locked`; refresh on the create screen shows no token and offers Regenerate; old invite fails after regenerate
    - User-provided checkpoint evidence: latest cumulative Kiro reading is 111.87 credits; with the Milestone 3 starting reading of 78.23 credits, actual incremental consumption is 33.64 credits, remaining Milestone 3 allowance is 4.36 credits, and conservative remaining project budget is 78.13 credits using the separate 10.00-credit allowance
    - The user cannot run the local/throwaway `node --test tests/sql/basic.test.js` check, so no database integration result or full test pass is claimed
    - Both browsers still lack the mission console, so gameplay submission, Mission 1 reveal, repeat-submit `already_locked`, refresh/regeneration behavior and old-invite rejection remain unverified; do not claim gameplay submission/reveal or a full checkpoint pass
    - The Milestone 4 budget gate is numerically satisfied within the authorised Milestone 4 ceiling and the 78.13-credit conservative remaining project budget; the user-approved SD-04 Scope_Decision authorises Milestone 4 to proceed while this checkpoint remains incomplete
    - Never subtract cumulative usage from the ceiling. If the estimate exceeds the remaining allowance, stop and request a Scope_Decision
    - Ensure all tests pass, ask the user if questions arise. Stop for user review before Milestone 4 implementation unless a recorded Scope_Decision authorises proceeding while this checkpoint remains incomplete; SD-04 provides that authorisation without claiming this checkpoint passed.
    - _Requirements: 16.2, 16.4, 17.3, 17.10, 18.2, 18.3, 18.4, 18.5_

- [ ] 4. Milestone 4: Game mechanics and personalisation (ceiling 26.00 credits)
  - [x] 4.0 Milestone start record
    - Record the user-approved SD-04 Scope_Decision to proceed with Milestone 4 while Milestone 3 remains incomplete; this task records the start gate only and does not implement Milestone 4
    - Starting cumulative reading: 111.87 credits (Actual); Milestone 4 ceiling: 26.00 credits (SD-01); actual incremental consumption at start: 0.00 credits (Actual); remaining Milestone 4 allowance: 26.00 credits (Allowance, 26.00 − 0.00)
    - Usage-panel allowance: 10.00 credits (Allowance; not actual usage); conservative remaining project budget: 78.13 credits (Allowance, 200.00 − (111.87 + 10.00))
    - Estimate to complete Milestone 4: no higher than 26.00 credits (Estimate; must remain within the authorised ceiling); conservative reforecast after Milestone 4: 36.42 credits for Milestones 5 and 6 (22.00 + 14.42), excluding the locked 5.00-credit contingency
    - Milestone 3 task 3.10 remains incomplete; its dedicated database test and two-browser acceptance checks remain pending and are not claimed as passed
    - _Requirements: 16.2, 16.4, 17.3, 17.10_

  - [x] 4.1 Write static content modules
    - `js/content/missions.js` (five Missions in order, intro, four options each, 16 consequence texts per mission), `outcomes.js` (JS copy of the 80 rows), `endings.js` (four endings plus a pure ending function mirroring `compute_ending`), `collectibles.js` (six items)
    - Mission 04 mixes light preference and hypothetical-future questions into the story; tone is playful and mildly sarcastic, never a personality quiz
    - _Requirements: 1.2, 1.3, 5.1, 5.5, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 10.2_

  - [x]* 4.2 Write property test for outcome lookup totality
    - **Property 1: Outcome lookup is total**
    - **Validates: Requirements 5.5, 6.2**

  - [x]* 4.3 Write property test for JS mapping equal to seed SQL
    - **Property 2: JS outcome mapping equals seed SQL**
    - **Validates: Requirements 5.5, 10.1**

  - [x]* 4.4 Write property test for ending totality and determinism
    - **Property 7: Ending is total and deterministic**
    - **Validates: Requirements 6.7**

  - [x] 4.5 Implement Ships_AI
    - `js/content/ai_templates.js` (at least 3 templates per outcome category) and `js/ai/ships_ai.js` (seeded PRNG from room id and ordered history, history replay with no template reuse, current-decision comment, earlier-callback comment, recurring-joke detection, Captain vs Co-Pilot comparison after Mission 02)
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

  - [x]* 4.6 Write property test for Ships_AI determinism
    - **Property 3: Ships_AI is deterministic**
    - **Validates: Requirements 7.1, 7.7**

  - [x]* 4.7 Write property test for no template repeats
    - **Property 4: Ships_AI never repeats a template within a Room**
    - **Validates: Requirements 7.5**

  - [x]* 4.8 Write property test for current and earlier references
    - **Property 5: Ships_AI comments reference the current and earlier decisions**
    - **Validates: Requirements 7.2, 7.3**

  - [x]* 4.9 Write property test for recurring-joke trigger
    - **Property 6: Recurring pattern triggers the recurring-joke comment**
    - **Validates: Requirements 7.6**

  - [x] 4.10 Build basic Inside_Jokes, Ships_Log view and collectibles inventory
    - `js/validate.js` (trimmed length 1..140), joke entry UI calling `add_inside_joke`, Ships_Log screen (mission entries and jokes, available after the first Reveal), inventory panel for the six Collectibles
    - Basic Inside_Jokes are P0 and required
    - _Requirements: 8.1, 8.2, 8.3, 10.1, 10.3, 14.8, 14.9, 18.8, 18.10_

  - [x]* 4.11 Write property test for Inside_Joke validation
    - **Property 9: Inside_Joke validation**
    - **Validates: Requirements 8.3, 14.8**

  - [x] 4.12 Build the Mission play flow
    - Mission screen: shared intro and four options, confirm and submit, "submitted" state, waiting panel naming the pending role, "Decision already locked" message, Reveal view with both decisions, consequence text, Ships_AI comments and "Mission N of 5", `advance_mission`, per-mission planet palette, Mission 05 ending display and journal offer
    - Restore submitted or unsubmitted state on refresh
    - _Requirements: 4.5, 5.1, 5.2, 5.4, 5.5, 5.6, 5.7, 5.8, 6.8, 6.9, 15.6, 15.8, 18.11_

  - [x] 4.13 Build Adventure_Journal
    - `js/journal.js` builds mission history, both decisions per mission, summaries, collectibles, final destination, overall outcome and Inside_Jokes from log entries; journal screen shown after Mission 05 and when a completed Room is reopened
    - _Requirements: 11.1, 11.3, 18.12_

  - [x]* 4.14 Write property test for journal completeness
    - **Property 8: Journal includes every log entry**
    - **Validates: Requirements 11.1, 11.3, 8.2**

  - [ ] 4.15 Checkpoint - Milestone 4 review
    - Run `node --test` and report results; confirm all five Missions are completable by two remote players and both see identical Ships_AI text
    - Report that no P1 item has been built. P1 work is deferred to the optional section 7 and only starts after the 7.1 gate passes
    - Record the ending cumulative reading (Actual) and the actual incremental consumption (ending minus the 4.0 starting reading). Report ceiling 26.00, remaining milestone allowance (26.00 minus incremental consumption), conservative remaining project budget (200.00 minus (latest cumulative reading plus the 10.00 allowance)) and estimate to complete (Estimate), in separate fields
    - Never subtract cumulative usage from the ceiling. If the estimate exceeds the remaining allowance, stop and request a Scope_Decision
    - Ensure all tests pass, ask the user if questions arise. Stop for user review before Milestone 5.
    - _Requirements: 16.2, 16.4, 17.3, 17.4, 17.6, 17.10, 18.7, 18.11_

- [ ] 5. Milestone 5: Testing and security (ceiling 22.00 credits)
  - [ ] 5.0 Milestone start record
    - Record the current cumulative usage-panel reading as the Milestone 5 starting reading (Actual); record ceiling 22.00, remaining milestone allowance, conservative remaining project budget and estimate to complete, per the Credit record template
    - _Requirements: 16.2, 16.4, 17.3, 17.10_

  - [ ] 5.1 Write the Layer B privileged database assertions (`tests/db/`)
    - Required, not optional. Run only against the local Supabase stack from `docs/TESTING.md`, via `supabase test db` (pgTAP) or psql as the local postgres role. Never the production project
    - Assert: RLS enabled on every table; function grants (REVOKE from public and anon on every RPC and on `is_room_member`; `compute_ending` not executable by `authenticated`); no INSERT/UPDATE/DELETE grants or policies for client roles; `room_invites` inaccessible to `anon` and `authenticated`; Realtime publication contains only `rooms`, `players`, `missions`, `ships_log_entries`, `collectibles`; `outcome_missing` path raises when an outcome row is removed; `mission_outcomes` seed row count is 80; Mission 5 reveal sets `ending_code` and status `completed`
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6_

  - [ ] 5.2 Write the Layer A two-session attack script (`tests/attack/`)
    - Required, not optional. Client-facing only: supabase-js with the local URL and local anon key, three independent clients (Captain, Co-Pilot, Outsider), each using `signInAnonymously()` with `auth: { persistSession: false }`. No service-role key
    - Cases: RLS direct-query reads; PostgREST filtered and unfiltered selects; RPCs with a wrong room id and non-member RPCs; no reveal while waiting; attempts to write the revealed flag; insert a decision for the other player; update and delete a decision; third-player join rejected; partner-choice privacy and reveal; idempotent submit/advance/join; `already_locked` response; old invite rejected after regenerate (same `invalid_invite` for malformed and unknown); refresh of the create screen shows no token and offers Regenerate (client state test); 6 parallel `create_room` yield exactly 3 successes; joke cap and length (21st and 141 chars fail); Realtime on `decisions` does not leak the other player's unrevealed choice
    - The P1 secret-message cap case belongs to section 7 and runs only if P1 SQL was applied
    - _Requirements: 5.3, 5.4, 5.7, 14.2, 14.3, 14.4, 14.5, 14.6, 14.8, 14.10_

  - [ ] 5.3 Write the direct-query test with the Public_Anon_Key (`tests/attack/direct_query.test.js`)
    - Required, not optional. Layer A: using only the public anon key and real anonymous sessions (in-memory storage), assert the other player's unrevealed Decision is unreachable by filtered, unfiltered and joined queries and by Realtime on `decisions`; scan the repo for a Service_Role_Key pattern and for any `localStorage` token persistence of invite tokens
    - Reads `SUPABASE_URL` and `SUPABASE_ANON_KEY` from environment variables (`.env.test`); never the production project
    - _Requirements: 14.3, 14.7, 18.15_

  - [ ]* 5.4 Write remaining unit and example tests
    - At least 3 templates per category, 80 outcome rows present, validator edges (empty, 140, 141, whitespace), `api.js` error mapping, journal with no jokes
    - _Requirements: 7.5, 8.3, 11.1, 15.1_

  - [ ] 5.5 Write `docs/RELEASE_CHECKLIST.md`
    - Req 18 gates with pass/waive columns, manual checks (320/768/1440 px, keyboard focus order, contrast, reduced motion, WebGL off, two real devices), and the rule that a dropped P1 gate needs a recorded Scope_Decision
    - _Requirements: 12.1, 12.3, 12.4, 18.1, 18.13, 18.16_

  - [ ] 5.6 Checkpoint - Milestone 5 review
    - Run all tests (Layer A and Layer B) against the local stack and report results; every attack must be blocked and every required security test must pass
    - Record the ending cumulative reading (Actual) and the actual incremental consumption (ending minus the 5.0 starting reading). Report ceiling 22.00, remaining milestone allowance (22.00 minus incremental consumption), conservative remaining project budget (200.00 minus (latest cumulative reading plus the 10.00 allowance)) and estimate to complete (Estimate), in separate fields
    - Never subtract cumulative usage from the ceiling. If the estimate exceeds the remaining allowance, stop and request a Scope_Decision
    - Ensure all tests pass, ask the user if questions arise. Stop for user review before Milestone 6.
    - _Requirements: 16.4, 17.3, 17.10, 18.15_

- [ ] 6. Milestone 6: Final polish (ceiling 14.42 credits)
  - [ ] 6.0 Milestone start record
    - Record the current cumulative usage-panel reading as the Milestone 6 starting reading (Actual); record ceiling 14.42, remaining milestone allowance, conservative remaining project budget and estimate to complete, per the Credit record template
    - _Requirements: 16.2, 16.4, 17.3, 17.10_

  - [ ] 6.1 Copy, tone and performance pass
    - Tighten copy and error messages in tone; check transition timing at most 1 s; tune particle counts per device tier; no new features or refactors of working code
    - Cut visual tuning first if the ceiling is near
    - _Requirements: 1.2, 2.4, 2.7, 15.1_

  - [ ] 6.2 Finalize `docs/SETUP.md` and GitHub Pages deployment
    - Audit all asset and import paths as relative; document the deploy-branch flow (commit the filled `config.js` on the deploy branch only, enable Pages for that branch, set Supabase Site URL); add `scripts/deploy.md` or a short script that creates the deploy branch contents
    - Tell the user the Pages and Supabase dashboard steps they must perform; the agent cannot do them
    - _Requirements: 13.2, 13.5, 13.6, 14.7, 18.14_

  - [ ] 6.3 Write the production smoke test (`tests/smoke.mjs`)
    - Takes the published URL, checks that the page loads, `config.js` is present with only the public key, relative assets resolve, and the direct-query test passes against production (read-only checks with the public key; the destructive attack scripts never run against production)
    - _Requirements: 13.2, 14.7, 18.14, 18.15_

  - [ ] 6.4 Final checkpoint - Release review
    - Run all tests against the local stack and the smoke test against the user-supplied Pages URL; walk the release checklist and list every P1 gate waived or deferred
    - Record the ending cumulative reading (Actual) and the actual incremental consumption (ending minus the 6.0 starting reading). Report ceiling 14.42, remaining milestone allowance (14.42 minus incremental consumption), the total cumulative reading against the 200.00 cap, and the conservative remaining project budget (200.00 minus (latest cumulative reading plus the 10.00 allowance)), in separate fields. The 5.00 contingency stays locked
    - Ensure all tests pass, ask the user if questions arise.
    - _Requirements: 16.4, 17.1, 17.3, 17.9, 17.10, 18.1_

- [ ] 7. Deferred P1 phase (optional; no dedicated ceiling — funded only by a recorded Scope_Decision from remaining milestone allowances; locked contingency not usable)
  - Every item below except the gate 7.1 is optional. Build order: P1 SQL, alien creator, Inside_Joke callbacks and discovery, secret messages, Easter eggs, journal export. Drop order (first to drop first): journal export, Easter eggs, secret messages, Inside_Joke callbacks and discovery, alien creator
  - [ ] 7.1 P1 entry gate (not optional)
    - Proceed only if all of the following hold, and record the result as a Scope_Decision. If any condition fails, skip the whole phase
    - (a) The Milestone 3 and Milestone 4 P0 checkpoints (3.10 and 4.15) passed. For P1 SQL, the Milestone 3 checkpoint passing is required; for P1 client features, the Milestone 4 checkpoint passing is required
    - (b) All required P0 tests passed (including the required security tests in Milestone 5)
    - (c) The user explicitly approved proceeding
    - (d) The latest usage-panel reading and the forecast (Estimate) for the selected P1 items fit within the remaining milestone allowances (ceiling minus incremental consumption, never cumulative usage) and within the conservative remaining project budget (200.00 minus (latest cumulative reading plus the 10.00 allowance)). The 5.00 contingency is not usable
    - _Requirements: 17.4, 17.6, 17.10, 18.7_

  - [ ]* 7.2 Write `sql/p1_features.sql` (P1 BEGIN/END blocks)
    - `add_secret_message` (1..280, max 5 per player, reveal 2..5), `submit_alien_traits` and the `messages_select` policy, each in a droppable block with the same grant rules (`SECURITY DEFINER`, fixed `search_path`, revoke from `public` and `anon`, grant to `authenticated`)
    - Requires the 7.1 gate
    - _Requirements: 8.4, 8.5, 9.1, 9.2, 14.8_

  - [ ]* 7.3 Write P1 SQL tests
    - Layer A and Layer B checks for the P1 blocks on the local stack: secret-message cap (6th fails) and length (281 fails), `messages_select` hides a message until its reveal mission, `submit_alien_traits` grants, publication still limited to the five allowed tables
    - _Requirements: 8.4, 8.5, 14.8_

  - [ ]* 7.4 P1: Alien creator
    - `js/p1/alien.js` (predefined traits, deterministic generator), UI for Captain physical and Co-Pilot personality choices via `submit_alien_traits`, save to Ships_Log, show to both Players, list in Ships_Log; no external AI
    - _Requirements: 8.6, 9.1, 9.2, 9.3, 9.4, 9.5, 18.9_

  - [ ]* 7.5 Write property test for alien generation
    - **Property 12: Alien generation is deterministic and complete (P1)**
    - **Validates: Requirements 9.3, 9.5**

  - [ ]* 7.6 P1: Inside_Joke callbacks and discovery
    - `js/p1/joke_callbacks.js` lets Ships_AI mention saved jokes; include jokes in the Easter_Egg trigger data
    - _Requirements: 8.3, 7.3, 11.2_

  - [ ]* 7.7 P1: Secret messages
    - `js/p1/secret_messages.js` and UI: write a message (1..280) with a reveal mission, hidden from the partner until the scheduled Mission reveal, then shown and added to the Ships_Log and journal
    - _Requirements: 8.4, 8.5, 11.2_

  - [ ]* 7.8 Write property test for secret message validation
    - **Property 11: Secret message validation (P1)**
    - **Validates: Requirements 8.4, 14.8**

  - [ ]* 7.9 P1: Easter eggs
    - `js/p1/easter_eggs.js`: at least five, at least two triggered by earlier Decisions or Inside_Jokes
    - _Requirements: 10.4, 10.5_

  - [ ]* 7.10 P1: Journal export
    - `js/p1/journal_export.js`: text summary or downloadable file within 5 seconds
    - _Requirements: 11.2, 11.4_

  - [ ]* 7.11 Write property test for journal export
    - **Property 13: Journal export contains the journal (P1)**
    - **Validates: Requirements 11.4**

  - [ ]* 7.12 P1 checkpoint
    - Run `node --test` and the Layer A and Layer B suites; report which P1 items were built and which were dropped (in the drop order) for the user to record as Scope_Decisions
    - Record the ending cumulative reading (Actual), the incremental P1 consumption, the remaining milestone allowances and the conservative remaining project budget (200.00 minus (latest cumulative reading plus the 10.00 allowance)) in separate fields. Do not exceed the amounts approved in the 7.1 Scope_Decision
    - Ensure all tests pass, ask the user if questions arise.
    - _Requirements: 16.4, 17.4, 17.10_

- [ ] 8. Visual redesign (SD-06; additional scope, user-approved, phased)
  - Additional scope beyond the original gameplay implementation, recorded in docs/PROJECT_RECORD.md as SD-06 (Cozy Cosmic Comedy). Gameplay, Supabase, SQL, RPCs, RLS and authentication are out of scope and must be preserved. The 200.00-credit project cap, the 10.00 usage-panel allowance and the locked 5.00 contingency are unchanged. Does not waive 3.10 or 4.15
  - Budget note (SD-06 vs SD-07): see "Credit cap clarification" in docs/PROJECT_RECORD.md. OPEN: the user must confirm whether the 200.00 cap or the about-300 planning reference governs
  - [x] 8.1 Phase A: design tokens, mission themes, SVG helper, keyed DOM update helper, mission-stage foundation
    - Add CSS design tokens (warm hand-drawn-style palette, type, spacing), five mission themes, an inline SVG helper, a keyed DOM update helper (update in place, no full re-render) and the mission-stage foundation using inline SVG plus CSS/Web Animations alongside the existing Three.js scene
    - Browser and visual checks are Not Tested until the user verifies them
    - Stop for user review before Phase B
  - [ ]* 8.2 Phases B-F (originally "Phase B onward: deferred; requires explicit approval after Phase A review")
    - Phases B-F (avatars, illustrated decision cards, six collectibles and later polish) each stop for user review; none is authorised until the user approves it after the Phase A review
    - Status: Phase B was delivered on automated checks (see docs/PROJECT_RECORD.md, "SD-06 Phase B summary"). Phases C-F remain optional and planned. Browser and visual checks for every phase are Not Tested until the user verifies them. Parent status is unchanged by this note
    - [x] 8.2.1 Phase B: root mount reconcile and `on()` handlers, illustrated decision cards, Captain and Co-Pilot avatars, stage layout (delivered on automated checks; browser checks Not Tested)
      - Evidence: `node --test` 100 tests, 99 pass, 0 fail, 1 skipped (SQL suite credential guard); `node --check` on changed JS; no `innerHTML`, inline style or external asset in new files
      - Browser checks (layout at 320/768/1440, focus, contrast, reduced motion, two-browser play) are Not Tested
    - [ ]* 8.2.2 Phase C: Ship AI character and speech bubbles
      - Acceptance: a Ship AI character with mood states and a bubble showing the existing Ships_AI text unchanged; text via `textContent`; handlers via `on()`; no decision data read before reveal (unit test); reduced-motion respected; `node --test` green; browser checks listed as Not Tested until verified
    - [ ]* 8.2.3 Phase D: collectible illustrations, inventory and journal art
      - Acceptance: one inline-SVG illustration per each of the six Collectibles built through `svg()`; shown in the reveal chip, inventory and journal with names and descriptions kept; unit test covers six distinct ids and a safe fallback; no external images; `node --test` green; browser checks Not Tested until verified
    - [ ]* 8.2.4 Phase E: opening, lobby, error screens and Three.js props
      - Acceptance: opening and lobby screens use the shared theme and avatars; error screens keep their existing messages and ids; Three.js props stay primitives with built-in materials and fall back cleanly without WebGL; `node --test` green; scene capability tests unchanged and passing; browser checks Not Tested until verified
    - [ ]* 8.2.5 Phase F: QA
      - Acceptance: user-run browser pass at 320/768/1440 px, keyboard order, contrast, reduced motion, WebGL off and two-browser play, each recorded Pass/Fail in docs/PROJECT_RECORD.md; defects listed; the grep from development-workflow.md (`innerHTML`, `insertAdjacentHTML`, `service_role`, `.style.`) is clean; does not waive 3.10 or 4.15

- [x] 9. Cinematic Visual Foundation (SD-09; additional scope, user-approved, phased; not SD-01 Milestone 5)
  - Additional scope recorded in docs/PROJECT_RECORD.md as SD-09, named "Cinematic Visual Foundation (CVF)". It is NOT the SD-01 Milestone 5 (Testing and security, section 5) and does not replace or waive Milestone 5, Milestone 6, or checkpoints 3.10 and 4.15. The user's phase labels 5A-5E map to tasks 9.1-9.5
  - Art direction: original, Avatar-inspired atmospheric alien environments; no copyrighted assets or names; ELYSIUM is the original planet. Extends SD-06 (Cozy Cosmic Comedy stays the character style)
  - Constraints: preserve gameplay, Supabase, realtime, Ship's Log, collectibles, auth, RLS, RPCs and CSP; no database or security changes without approval; no new dependencies; reuse Three.js, CSS and `svg.js`; honour reduced motion; keep the WebGL-off fallback. Credits follow SD-08 (about 350 planning tolerance, not a hard cap, not a new allocation). Browser and visual checks are Not Tested until the user verifies them
  - Only 9.1 is authorised now. Stop for user approval before each later phase
  - [x] 9.1 Phase 5A: Visual foundation
    - Design tokens and typography within the CSP using system fonts; atmospheric deep-space backgrounds, subtle animation and lighting; improved UI styling that preserves functionality
    - Acceptance: no behaviour change; no new dependency; no inline `style`, `innerHTML` or external assets; reduced motion respected; `node --test` green; browser checks Not Tested until verified
    - Verification: opening screen checked in headless Chrome (320/768/1440 px, WebGL on and off, reduced motion) with no 5A regression found; see `docs/PROJECT_RECORD.md` "9.1 Phase 5A verification". Not Tested: mission interface (needs live room), measured contrast, console/CSP errors, frame rate and low-tier devices, other browsers
    - Stop for user approval before Phase 5B
  - [x]* 9.2 Phase 5B: Spaceship bridge
    - Cinematic spaceship bridge environment for the mission stage, built with existing Three.js, CSS and `svg.js`, with a CSS fallback without WebGL
    - Delivered on automated checks (132 tests, 131 pass, 1 skipped) and an offline-harness browser check; see `docs/PROJECT_RECORD.md` "9.2 Phase 5B". Not Tested: live-room mission screen, measured contrast, console/CSP errors, frame rate, other browsers
    - Requires explicit user approval after the previous phase review
  - [ ]* 9.3 Phase 5C: ELYSIUM bioluminescent rainforest
    - Original ELYSIUM planet environment: layered, atmospheric, bioluminescent rainforest; no copyrighted assets or names
    - Requires explicit user approval after the previous phase review
    - Delivered: ELYSIUM shown in the bridge window for Mission 1 only (presentation only), 140 tests, 139 pass, 1 skipped; live two-session check in headless Chrome; see `docs/PROJECT_RECORD.md` "9.3 Phase 5C". Not Tested: measured contrast, real-GPU frame rate, other browsers
  - [ ]* 9.4 Phase 5D: Reusable environments and transitions
    - Reusable environment structure and transitions between environments, with a skip control and reduced-motion handling; no additional planets
    - Requires explicit user approval after the previous phase review
  - [ ]* 9.5 Phase 5E: Polish and verification
    - Polish, optional audio (only if budget and architecture justify it), performance checks, and regression and security checks (the grep from development-workflow.md: `innerHTML`, `insertAdjacentHTML`, `service_role`, `.style.`); does not waive Milestone 5, Milestone 6, 3.10 or 4.15
    - Requires explicit user approval after the previous phase review

- [x] 10. Gameplay UX polish (SD-10; additional scope, user-approved)
  - Additional scope recorded in docs/PROJECT_RECORD.md as SD-10. Preserve Ship AI logic and dialogue, gameplay, Supabase, realtime, auth, RLS, RPCs and CSP; no database changes, no new dependency, no build step. Credits follow SD-08 (about 350 planning tolerance, not a hard cap, not a task allocation). Does not waive Milestone 5, Milestone 6, 3.10 or 4.15
  - [x] 10.1 Mission description cleanup (remove redundant Read more)
    - Remove the "Read more" control on mission descriptions where no additional content exists; keep it where there is more content
    - Acceptance: no gameplay or content change; no inline `style`, `innerHTML` or external assets; `node --test` green; browser checks Not Tested until verified
  - [x] 10.2 Ship AI terminal reveal with synchronised synthesised audio
    - Progressive line-by-line text with a blinking cursor, a skip control, and immediate full reveal under `prefers-reduced-motion`; no duplicate animations and no text/audio desync
    - Web Audio API synthesised typing ticks and a completion chime; no audio assets, no dependency; respects a mute setting; starts only after a user gesture (autoplay compliant); stops on skip or cancel; keep mute state reusable by future shared audio controls
    - Acceptance: Ship AI logic and dialogue unchanged; animation limited to `transform` and `opacity` and counted within the loop budget; loops paused when the tab is hidden; `node --test` green; browser and audio checks Not Tested until verified
  - [x] 10.3 Document future exploration, favours, secret-message and planet-audio requirements (documentation only)
    - Recorded in docs/PROJECT_RECORD.md "Future systems (planned, NOT implemented)": panoramic hidden-object exploration, collectibles as real-life favours, bidirectional secret-message track, planet-specific ambient music. Each is Planned / Not Implemented and needs its own Scope_Decision

- [ ] 11. Immersive cinematic environment upgrade (SD-11; user-approved)
  - Additional scope recorded in docs/PROJECT_RECORD.md as SD-11. Presentation only: no changes to mission content, outcomes, scoring, ending rules (`compute_ending` unchanged), SQL, room/join behaviour, journal content or sync rules. The only security change is adding `media-src 'self'` to the CSP (plus `blob:` only if needed). Credits follow SD-08. Visual verification must actually be performed in a real browser and recorded; it is never claimed from automated tests, and unperformed checks stay Not Tested
  - [x] 11.1 Phase 1: Asset discovery, video inspection, final-frame extraction and season-aware manifest
    - Inspect the 4 transition and 4 ending MP4s; extract final frames from real decoded video frames at original resolution and inspect them; destination frames match the final displayed video frames
    - Season-aware manifest maps missions 1-5 and the 4 endings to the server IDs (`rooms.ending_code`); handle the `Transitions ` trailing space and spaced filenames; unit tests for the mapping
    - Acceptance: no gameplay change; `node --test` green; extraction method and results recorded
  - [x] 11.2 Phase 2: Persistent scene architecture, cockpit and windshield
    - Layered scene (exterior, scene animation, particles/lighting, glass, cockpit frame, dashboard, mission UI, dialogs); cockpit and transparent windshield mounted once and never remounted; reuse or replace existing scene code
    - Acceptance: no remount across missions; CSP, no `innerHTML`, no inline `style`; WebGL-off fallback intact
  - [x] 11.3 Phase 3: Mission transition video integration
    - Replace the zoom-and-dissolve travel with the transition videos; add `media-src 'self'` to the CSP; preload only the next transition; engine vibration during travel only; skip control; audio respects mute and autoplay
    - Acceptance: destination frame shown on completion; playback-failure fallback shows the destination frame; reduced motion shows the destination frame directly
  - [ ] 11.4 Phase 4: Scene-specific ambient animation
    - Localised ambient animation for each of the five destinations, plus cockpit ambient animation
    - Acceptance: `transform` and `opacity` only; within the loop budget; paused when the tab is hidden; reduced motion honoured
  - [x] 11.5 Phase 5: Ending cinematic integration
    - Ending chosen from `rooms.ending_code` only (no client-side calculation); plays once per reveal and not again on Realtime updates or refresh; per-player skip; no cockpit overlay during footage; load only the selected ending
    - Resting frame shows the ending title, destination, original narrative text exactly, and a working Journal button
    - Acceptance: no shared state changes; audio respects mute and autoplay; playback-failure fallback shows the resting frame
  - [x] 11.6 Phase 6: Performance, accessibility, multiplayer regression testing and visual polish
    - Performance, 44 px targets, contrast, reduced motion, two-player regression (no replay, no state change), security grep from development-workflow.md, and visual polish
    - Acceptance: browser checks actually performed and recorded with evidence; anything not run is labelled Not Tested

- [ ] 12. After Hours: AIRLOCK (SD-12; user-approved)
  - Additional scope recorded in docs/PROJECT_RECORD.md as SD-12. Adult (18+) two-player game in the Captain's Quarters, unlocked after Mission 5 for completed rooms only. No change to the five missions, endings, `compute_ending`, existing tables' behaviour or CSP (unless strictly necessary and recorded); no external LLM; no new dependency or build step. The user applies the SQL in their Supabase dashboard (throwaway project first). Credits follow SD-08
  - [x] 12.1 SQL schema, RLS and RPCs for AIRLOCK (`sql/05_after_hours.sql`)
    - New tables for sessions, rounds, sealed answers and question fingerprints; RLS with the decisions privacy model; SECURITY DEFINER RPCs with fixed `search_path`, explicit grants to `authenticated`, revoked from public/anon; Realtime publication unchanged (no answer content published)
    - Acceptance: partner sealed answer unreadable before reveal via direct queries; own sealed answer readable only by its author until both have sealed; answers deleted at session end and stale sessions (older than 24 h) purged on next access; only fingerprints persist; Layer A tests extended in `tests/sql/` under the existing target guard; static review done; live verification recorded in task 12.5
  - [x] 12.2 Procedural question generator
    - Revision (SD-13): the combinatorial grammar was replaced by an authored question bank (`js/after_hours/bank/`); stage 1 of 4 (architecture, validator, preview review tools, tests) done with placeholders only; stages 2-4 author the real questions per category. Still open. See `docs/PROJECT_RECORD.md`.
    - Pure module: combinatorial grammar seeded by a server-issued session seed, four intensity levels (Slow Burn, Rising Heat, Dangerously Close, Uncharted Territory) with escalation, Breach follow-ups from revealed answers, fingerprint and token-overlap deduplication against room history, content validation against the ceiling (bold and suggestive, never graphically explicit; no minors, non-consent, coercion, real-person details or illegal content)
    - Acceptance: both clients generate identical prompts from the same seed and state; no repeated or near-duplicate prompts in a room; property tests (fast-check) plus unit tests; no external LLM
  - [x] 12.3 Client game loop and sync
    - API wrappers, state, reveal cycle (Transmission, Seal answer: each player seals only their own answer; Depressurise reveal: both answers appear together once both have sealed). AIRLOCK 2.0 has no predictions, no matching, no pressure and no Breach penalty; legacy prediction arguments are accepted and ignored, and stored prediction columns stay null. Consent (each player keeps an independent category pick; strict agreement: activation and round opening need both general consents and matching picks, a mismatch keeps the session active but blocks new rounds, and either player resolves it by changing their own pick; the earlier lower-pick rule is superseded; separate Spicy consent per player in captain_spicy_consent and copilot_spicy_consent, with two separate confirmations: general 18+ (p_confirm_adult) and Spicy 18+ (p_confirm_spicy, required for level 4, never inferred from general consent), no auto-confirm; leaving Spicy clears only that player's flag and voids unrevealed level-4 rounds permanently, general consent unaffected; returning needs fresh explicit confirmation and does not restore an interrupted round; effective_level is for compatibility only), "Seal the hatch" skip without penalty, wildcards (Manual Override with author review before send, Black Box anonymous confession, Hold Breath timed round), purge on end
    - Acceptance: free-text rendered with `textContent` only; no answer visible to the partner before reveal; session end deletes answers; pure logic in view-models; tests green
  - [x] 12.4 Captain's Quarters entry and AIRLOCK visual design
    - Entry unlocked after Mission 5 for completed rooms only; dim cabin, burgundy/violet/warm amber, restrained typography, fogged-porthole reveal; no neon or hearts; mobile-first and responsive
    - Acceptance: CSP respected (no inline `style`, `innerHTML`, external assets); `transform`/`opacity` animation only and within the loop budget; `prefers-reduced-motion` honoured; 44 px targets; contrast at least 4.5:1; `aria-label`s carry full text; playable without WebGL
  - [x] 12.5 Two-player verification, privacy checks and regression
    - Live two-session run on the approved throwaway project after the user applies the SQL; direct-query privacy checks; security grep from development-workflow.md
    - Acceptance: both clients see identical prompts; partner answer unreadable before reveal; answers deleted at session end; only fingerprints persist; no regression to existing tests (`node --test` green); anything not run is labelled Not Tested

- [x] 13. Elysium treasure overhaul (SD-14; user-approved, phased)

  - Scope recorded in docs/PROJECT_RECORD.md as SD-14. Phases 13.1–13.4 are complete. SQL/07 is applied and verified on the approved throwaway target `dqzzmdwimuwdtpfpwhcp.supabase.co`; production remains pending. No new artwork, AI services, dependencies, production deploy or AIRLOCK changes were included. Credits follow SD-08. `assets/Artwork relics/ElysiumTicket.png` is preserved byte-for-byte
  - [x] 13.1 Phase 1: audit and reward foundation
    - Catalogue audit with the real artifact count and discovery-path coverage (every treasure obtainable); artwork hash baseline (ElysiumTicket.png sha256 recorded); bank of exactly 50 favours with stable ids; deterministic, adventure-stable, discovery-order-independent, versioned assignment with the five fixed mappings (name discrepancies reported); persistence and SQL needs identified, not applied
    - Acceptance: focused tests green (`node --test`); docs/ELYSIUM_TREASURE_REWARDS.md started; anything not run in a browser labelled Not Tested
  - [x] 13.2 Phase 2: voucher renderer, five-voucher preview, local preview and PNG export (stop for visual approval)
    - Reusable data-driven renderer modelled on the Golden Ticket with the artifact name as headline; five representative vouchers plus the Golden Ticket reference; original, Story (1080x1920) and feed (1080x1350) formats; Available and Redeemed states; long-name test; local-only preview via the existing preview gate
    - Acceptance: exported PNGs actually inspected; CSP respected; STOP and wait for user visual approval before 13.3
    - Corrections note (SD-14 Phase 2 corrections): nine physical treasures (`PHYSICAL_TREASURES`), shared `js/content/reward_timing.js` (validity now derived from reward + timestamps), new status labels, inset divider/bar, recomposed Story, owner-role personalisation, preview extended to nine treasures and 50 rewards, Phase 3 plan in docs/ELYSIUM_TREASURE_REWARDS.md. Rock and Pebble still share one sprite. 13.3 not started.
  - [x] 13.3 Phase 3: treasure hunt and Elysium integration (requires approval after 13.2)
    - Auto-deposit into the Treasure Chest, redemption lifecycle (Available, Requested, Accepted/Awaiting fulfilment, Redeemed, Expired) with redemption and fulfilment deadlines, souvenirs kept, Web Share with save/copy fallbacks, cockpit Collectible section removed, post-adventure Elysium revisit and missed-treasure hunting, existing-save compatibility; SQL only as the user applies it
    - Acceptance: security and privacy rules preserved; no replay of missions or cinematics needed; tests green
    - Follow-up correction: combined poster/collection image, collection caption and role-label controls were removed. Individual voucher sharing and ZIP export of individual vouchers remain. `sql/07_elysium_public_snapshots.sql` is applied and verified on the approved throwaway target `dqzzmdwimuwdtpfpwhcp.supabase.co`; production application remains pending. `#/gallery/<token>` is read-only and has no room or redemption access.
    - Live verification (step 2): real application in two Chrome profiles against the approved throwaway project; checks A-J recorded in docs/ELYSIUM_TREASURE_REWARDS.md. The prior fresh 900-second expiry fixture remains the evidence for both expiry cases and was not rerun because no relevant live or SQL code changed. The user-performed Firefox Treasure Chest acceptance is recorded as user evidence, not automation. SD-14 final cleanup removed only the visible legacy Keepsakes mount; internal mission collectibles/endings remain. Final regression replaced the stale AIRLOCK source assertion with behavioral route protection; AIRLOCK gameplay was not changed.
  - [x] 13.4 Phase 4: final verification
    - Full `node --test`, security grep from development-workflow.md, browser checks actually performed and recorded
    - Acceptance: results recorded in docs/PROJECT_RECORD.md; anything not run labelled Not Tested
    - Verification recorded for this pass: accepted d014fb8 baseline reused (533 unit tests passed, full suite not rerun); current focused SD-14 boundary suites passed 194/194; four live Elysium SQL expiry tests passed and were not rerun; SQL/07 was applied and verified on `dqzzmdwimuwdtpfpwhcp.supabase.co`; artwork baseline, JavaScript syntax, `git diff --check`, route/timing/privacy checks and protected-file comparisons passed.
    - User-performed final Treasure Chest and collection-sharing browser verification is accepted as user evidence, not automation. The previously recorded real Chrome two-profile application run and its A–J checks are also accepted prior evidence.
    - Ending gameplay balance verification is deferred. Production SQL/application checks, other browsers and devices, and any unperformed checks remain Not Tested or pending as recorded in `docs/PROJECT_RECORD.md`.
    - Status: complete; SD-14 is closed with production application pending and gameplay balance verification deferred.

- [x] 14. Reconcile treasure regression fixtures with approved ending balance
  - Regression reconciliation after ending-balance commit 5caa47b (no change to ending logic, SQL, mission content, Elysium or the frozen AIRLOCK bank). Test fixtures in `tests/unit/treasure_collection.test.js` now place special collectible codes on revealed mission rows, matching the approved model; the seven expected ending results are preserved. The two SHA-256 pins are updated to the bytes of `js/content/endings.js` and `sql/04_compute_ending.sql` at 5caa47b, and the hash integrity test is kept under an approved-balance name. Storytelling notes that describe the old inventory-based calculation or claim that no JS/SQL parity test exists are corrected. Root causes and resolution are recorded in `docs/PROJECT_RECORD.md`.
  - Acceptance: affected treasure and ending unit tests pass; artwork baseline, syntax and `git diff --check` pass; the full regression suite and live parity tests are not run in this task and remain for integrated acceptance; anything not run is labelled Not Tested

- [x] 15. Narrative-weighted ending computation V2 (Model E; approved algorithm, unchanged)
  - Changes: `sql/10_compute_ending_v2.sql` (replaces `compute_ending`), JavaScript mirror in `js/content/endings.js`, examples, tests and `docs/release/production_preflight.sql`. Historical completed rooms keep their stored `ending_code`. Details: `docs/ENDING_V2.md`; records: `docs/PROJECT_RECORD.md`.
  - Disposable acceptance (complete): live parity 14/14; captain browser four-ending checks 32/32; one two-player Starlight adventure (see record); targeted live AIRLOCK suite passed with three Not Tested items by design; live repeat-submit check 4/4.
  - Disposable validation closed with documented exceptions: join_room body mismatch (conditional on production match); six historical Q2B compatibility exceptions explained by the pre-revision algorithm; Mission Log manual check deferred to the production smoke adventure. Production: Q2B must run before `sql/10`.
  - Release simplified to four steps (readiness and backup; apply sql/10; deploy frontend; smoke test and close). See `docs/ENDING_V2.md`. Production not started; no commit, push, merge or deploy authorised.
  - Production migration applied and verified (Steps 1 and 2, owner-operated): `sql/10` installed; body `e7efb2f7a57a36e9a44116c7c5c65a7b`; S4 41/41; Q2B 0 defects; J1 exact. Details in `docs/PROJECT_RECORD.md`. Step 3 (frontend deploy) in progress.
  - Disposable gameplay acceptance complete (owner decision, Option 2). Exception: Mission Log content unverified, deferred to a manual check in the production smoke adventure (both players). Remaining gates: disposable preflight (owner-run), production repository variables, production baseline and rollback backup, explicit production release approval. Production not started.
  - **Closed (2 December 2026).** Production release complete and accepted. Feature commit and deployment commit `1a885d1e1004f6ded6b578a2b5c39edb37bda526`. GitHub Pages run `46914360933` (build and deploy succeeded). Production database preflight 41/41 functions, zero historical ending defects. Production smoke adventure 15/15, with the Mission Log check verified for both players, which resolves the deferral. Disposable exceptions documented and closed; no corresponding production discrepancies. Rollback backups retained by the owner. Closure commit: `docs(release): close narrative-weighted endings V2 production release`. Details in `docs/PROJECT_RECORD.md`.

## Notes

- Tasks marked with `*` are optional and can be skipped. All P1 work lives in section 7 and is optional, gated by 7.1, and ordered so the last item is the first to drop: journal export, Easter eggs, secret messages, Inside_Joke callbacks and discovery, alien creator.
- The Layer A and Layer B security tests, attack script and direct-query test are required, not optional. They run only against the local Supabase stack or a throwaway test project, never production.
- The Supabase CLI and Docker are dev-only tools and are not runtime dependencies.
- Property tests use `node --test` with `fast-check` (at least 100 runs), tagged `Feature: two-strangers-one-spaceship, Property N: <title>`.
- Each milestone start record and checkpoint reports Actual, Allowance and Estimate separately; allowances and estimates are never reported as actual, and cumulative usage is never subtracted from a milestone ceiling.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.0"] },
    { "id": 1, "tasks": ["1.1"] },
    { "id": 2, "tasks": ["1.2", "1.3"] },
    { "id": 3, "tasks": ["1.4"] },
    { "id": 4, "tasks": ["2.0"] },
    { "id": 5, "tasks": ["2.1", "2.2"] },
    { "id": 6, "tasks": ["2.3"] },
    { "id": 7, "tasks": ["2.4"] },
    { "id": 8, "tasks": ["2.5"] },
    { "id": 9, "tasks": ["3.0"] },
    { "id": 10, "tasks": ["3.1"] },
    { "id": 11, "tasks": ["3.2"] },
    { "id": 12, "tasks": ["3.3", "3.4", "3.7"] },
    { "id": 13, "tasks": ["3.5", "3.8", "3.9"] },
    { "id": 14, "tasks": ["3.6"] },
    { "id": 15, "tasks": ["3.10"] },
    { "id": 16, "tasks": ["4.0"] },
    { "id": 17, "tasks": ["4.1"] },
    { "id": 18, "tasks": ["4.2", "4.3", "4.4", "4.5", "4.10"] },
    { "id": 19, "tasks": ["4.6", "4.7", "4.8", "4.9", "4.11"] },
    { "id": 20, "tasks": ["4.12"] },
    { "id": 21, "tasks": ["4.13"] },
    { "id": 22, "tasks": ["4.14"] },
    { "id": 23, "tasks": ["4.15"] },
    { "id": 24, "tasks": ["5.0"] },
    { "id": 25, "tasks": ["5.1", "5.2", "5.3", "5.4", "5.5"] },
    { "id": 26, "tasks": ["5.6"] },
    { "id": 27, "tasks": ["6.0"] },
    { "id": 28, "tasks": ["6.1", "6.2", "6.3"] },
    { "id": 29, "tasks": ["6.4"] },
    { "id": 30, "tasks": ["7.1"] },
    { "id": 31, "tasks": ["7.2"] },
    { "id": 32, "tasks": ["7.3", "7.4"] },
    { "id": 33, "tasks": ["7.5", "7.6"] },
    { "id": 34, "tasks": ["7.7"] },
    { "id": 35, "tasks": ["7.8", "7.9"] },
    { "id": 36, "tasks": ["7.10"] },
    { "id": 37, "tasks": ["7.11"] },
    { "id": 38, "tasks": ["7.12"] },
    { "id": 39, "tasks": ["8.2.2"] },
    { "id": 40, "tasks": ["8.2.3"] },
    { "id": 41, "tasks": ["8.2.4"] },
    { "id": 42, "tasks": ["8.2.5"] },
    { "id": 43, "tasks": ["9.1"] },
    { "id": 44, "tasks": ["9.2"] },
    { "id": 45, "tasks": ["9.3"] },
    { "id": 46, "tasks": ["9.4"] },
    { "id": 47, "tasks": ["9.5"] },
    { "id": 48, "tasks": ["10.1", "10.2"] },
    { "id": 49, "tasks": ["10.3"] },
    { "id": 50, "tasks": ["11.1"] },
    { "id": 51, "tasks": ["11.2"] },
    { "id": 52, "tasks": ["11.3"] },
    { "id": 53, "tasks": ["11.4"] },
    { "id": 54, "tasks": ["11.5"] },
    { "id": 55, "tasks": ["11.6"] },
    { "id": 56, "tasks": ["12.1", "12.2"] },
    { "id": 57, "tasks": ["12.3"] },
    { "id": 58, "tasks": ["12.4"] },
    { "id": 59, "tasks": ["12.5"] },
    { "id": 60, "tasks": ["13.1"] },
    { "id": 61, "tasks": ["13.2"] },
    { "id": 62, "tasks": ["13.3"] },
    { "id": 63, "tasks": ["13.4"] },
    { "id": 64, "tasks": ["14"] }
  ]
}
```
