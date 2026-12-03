# Project Record

## Table of contents
- [Current status summary](#current-status-summary)
- [Milestone table](#milestone-table)
- [Decision index](#decision-index)
- [Verified and unverified functionality](#verified-and-unverified-functionality)
- [Latest recorded test results](#latest-recorded-test-results)
- [Ending balance task (separate from SD-14)](#ending-balance-task-separate-from-sd-14)
- [Credit status](#credit-status)
- [Credit cap clarification (SD-06, SD-07, SD-08)](#credit-cap-clarification-sd-06-sd-07-sd-08)
- [Known issues and technical debt](#known-issues-and-technical-debt)
- [Roadmap and recommended next steps](#roadmap-and-recommended-next-steps)
- [Future systems (planned, NOT implemented)](#future-systems-planned-not-implemented-no-scope_decision-yet-each-needs-its-own-approval)
- [PROP-01 Proposed scope: Mission Redesign + After Hours (NOT approved, NOT implemented)](#prop-01-proposed-scope-not-approved-not-implemented-mission-redesign--after-hours) (a proposal, not an SD)
- [PROP-02 Proposed: ELYSIUM cinematic artwork integration (NOT approved, NOT implemented)](#prop-02-proposed-not-approved-not-implemented-elysium-cinematic-artwork-integration-option-a--selective-option-c) (a proposal, not an SD)
- Chronological entries (history, unchanged): Milestone 1 checkpoint, SD-02, SD-03, Milestone 2, Milestone 3, SD-04, Milestone 4 (tasks 4.0-4.15), SD-05, SD-06, SD-06 Phases A-B, SD-07, SD-08, SD-09, SD-10, SD-11

## Current status summary
Gameplay, backend SQL and the Phase A-B visual redesign are implemented and pass automated tests. SD-14 treasure rewards, Treasure Chest collection sharing and the read-only public snapshot surface are complete and closed. SQL/07 is applied and verified on the approved throwaway target `dqzzmdwimuwdtpfpwhcp.supabase.co`; production remains pending. Ending balance live parity is now verified through the public Mission 5 completion path against that same throwaway target; browser playback and production checks remain Not Tested. The accepted prior regression and user-performed browser evidence are recorded below. Specs: [requirements](../.kiro/specs/two-strangers-one-spaceship/requirements.md), [design](../.kiro/specs/two-strangers-one-spaceship/design.md), [tasks](../.kiro/specs/two-strangers-one-spaceship/tasks.md). Rules: `.kiro/steering/`. Setup and tests: [SETUP](SETUP.md), [TESTING](TESTING.md).

### Milestone table
| Milestone | Status | Evidence |
| --- | --- | --- |
| M1 Foundation | Complete | Checkpoint 1.4 below |
| M2 Visual environment | Complete | Checkpoint 2.5; user browser checks passed |
| M3 Remote backend | Implemented; checkpoint 3.10 NOT passed | Layer A live DB test and two-browser checks pending |
| M4 Mechanics and personalisation | Implemented; checkpoint 4.15 NOT passed | 11-step two-browser checklist Not Tested |
| M5 Testing and security | Planned | Layer B, attack scripts, release checklist unwritten |
| M6 Final polish | Planned | Deploy script and smoke test unwritten |
| Section 7 (P1) | Planned | Gate 7.1 not passed |
| Section 8 visual redesign (SD-06) | Phases A-B delivered on automated checks; C-F planned | Browser checks Not Tested |
| CVF (section 9, SD-09) | 9.1 (5A), 9.2 (5B) and 9.3 (5C) delivered on automated checks plus browser checks; 5D-5E not started, await approval | Separate from M5 Testing and security |
| Gameplay UX polish (section 10, SD-10) | Approved; 10.1 and 10.2 implemented on automated checks; 10.3 documentation done | Planned / Not Implemented. Browser and audio checks Not Tested |
| Immersive cinematic environment (section 11, SD-11) | Approved; 11.1 done (assets and manifest only); 11.2 implemented on automated checks and offline headless Chrome, visual result partial (see entry); 11.3 implemented and browser-verified (see entry); 11.4 implemented, alignment verified in headless Chrome (see entry); 11.5-11.6 not started | Planned / Not Implemented. Real-GPU, Safari/Firefox, mobile-device and GitHub Pages checks Not Tested |
| After Hours: AIRLOCK (section 12, SD-12) | Approved; 12.1-12.4 implemented, and the live guarded portion of 12.5 passed | Browser route acceptance is Not Tested; task 12.5 remains open |
| Elysium treasure overhaul (section 13, SD-14) | Complete; 13.1–13.4 closed | SQL/07 applied and verified on `dqzzmdwimuwdtpfpwhcp.supabase.co`; accepted prior automated/live evidence and user-performed Treasure Chest/collection-sharing browser verification recorded; production pending; ending gameplay balance verification deferred |

### Decision index
| ID | One line | Location |
| --- | --- | --- |
| SD-01 | Re-baselined 200.00 cap and milestone ceilings | design.md "Credit Plan"; tasks.md overview |
| SD-02 | Pause and re-baseline after M1 overspend | "Scope_Decision SD-02" |
| SD-03 | Proceed with reduced-scope M2 visuals | "Scope_Decision SD-03" |
| SD-04 | Start M4 while 3.10 evidence is pending | "Scope_Decision SD-04" |
| SD-05 | M4 26.00 ceiling waived as a stopping constraint | "Scope_Decision SD-05" |
| SD-06 | Cozy Cosmic Comedy redesign, phases A-F, review stop each phase | "Scope_Decision SD-06" |
| SD-07 | User's about-300 figure as a planning reference, not a cap (superseded by SD-08) | "Scope_Decision SD-07" |
| SD-08 | About 350 credits as planning tolerance, not a strict hard cap; supersedes 200 and about 300 | "Scope_Decision SD-08" |
| SD-09 | Cinematic Visual Foundation (CVF), tasks 9.1-9.5; not SD-01 Milestone 5 | "Scope_Decision SD-09" |
| SD-10 | Gameplay UX polish: description cleanup and Ship AI terminal reveal (tasks 10.1-10.3) | "Scope_Decision SD-10" |
| SD-11 | Immersive cinematic environment upgrade (ELYSIUM Season 1), tasks 11.1-11.6 | "Scope_Decision SD-11" |
| SD-12 | After Hours: AIRLOCK (Captain's Quarters), one adult two-player game, tasks 12.1-12.5 | "Scope_Decision SD-12" |
| SD-13 | Spicy 18+ may use direct adult terminology (refines the SD-12 content ceiling); authored bank content architecture | "Scope_Decision SD-13" |
| SD-14 | Elysium treasure hunt, redeemable favours and shareable vouchers, tasks 13.1-13.4; closed with production pending and gameplay balance deferred | "Scope_Decision SD-14" |

### Verified and unverified functionality
- Verified by automated tests: pure logic (outcomes, endings JS, Ships_AI, journal, validators, state, sync, view-models), mount reconcile, cards, avatars, stage, SVG helper, scene capability, target guard.
- Verified by reading only: RLS, grants, RPCs, seed (`sql/*.sql`), CSP, no service-role key.
- Verified by the user in a browser: M2 opening screen, WebGL-off fallback, reduced motion, no horizontal scroll at 320/768/1440 (before the redesign).
- Not Tested: Layer A against a database, Layer B, attack scripts, Realtime, two-browser play, invite regeneration and refresh behaviour, every visual and focus check after M2.

### Latest recorded test results
Full `node --test` (Phase B step 4): 100 tests, 99 pass, 0 fail, 1 skipped (SQL suite credential guard). `node --check` passed on changed JS. These are the figures last recorded; they were not rerun for this documentation change.

### Ending balance task (separate from SD-14)

**Status:** Implemented and live-parity verified on the approved throwaway target; no commit, merge, push or deploy. Existing ending IDs, titles, narratives, destinations, completed-room codes and precedence are preserved.

**Before:** `harmony >= 3` → `starlight_synchrony`; otherwise two distinct inventory codes among `emergency_chocolate` and `golden_ticket` → `glorious_detour`; otherwise `chaos >= 3` → `beautifully_unqualified`; otherwise `questionable_success`.

**Revised:** the thresholds and precedence are unchanged. The Golden route now counts **special collectible moments** in revealed mission rows, so two separate chocolate/ticket outcomes qualify even when the inventory has one distinct code because inventory rows are unique. `sql/04_compute_ending.sql` and `js/content/endings.js` use the same metric. `sql/03_rpc.sql` already calls `compute_ending` and needed no edit. The revised SQL was applied by the user to the approved throwaway target `dqzzmdwimuwdtpfpwhcp.supabase.co`; production application remains pending.

**Simulation:** exhaustive `16^5 = 1,048,576` valid histories, uniform independent Captain/Co-Pilot choice pairs, all five mission outcome rows revealed. Before: Starlight 60,264 (5.747%), Golden 357,662 (34.109%), Unqualified 49,212 (4.693%), Questionable 581,438 (55.450%). Revised: Starlight 60,264 (5.747%), Golden 576,634 (54.992%), Unqualified 39,648 (3.781%), Questionable 372,030 (35.480%). The simulation is `tests/unit/ending-simulation.test.js`.

**Verified complementary examples:** choices are Captain/Co-Pilot option numbers, 1-based, and differ on every mission.
- Starlight Synchrony: `2/4, 1/4, 1/2, 1/2, 1/2`; categories `harmony, harmony, blunder, harmony, chaos`.
- Glorious Detour: `1/2, 1/2, 1/2, 1/2, 1/2`; categories `standoff, mischief, blunder, harmony, chaos`; two special moments.
- Beautifully Unqualified: `3/4, 2/4, 1/2, 1/2, 1/2`; categories `chaos, chaos, blunder, harmony, chaos`.
- Questionable Success: `1/2, 1/4, 1/2, 1/2, 1/2`; categories `standoff, harmony, blunder, harmony, chaos`.

**Animation mappings:** `starlight_synchrony` → `assets/Ending Animations/Starlight Synchrony.mp4` → `ending_starlight_synchrony.webp`; `glorious_detour` → `Glorious Detour.mp4` → `ending_glorious_detour.webp`; `beautifully_unqualified` → `Beautifully Unqualified.mp4` → `ending_beautifully_unqualified.webp`; `questionable_success` → `Questionable Success.mp4` → `ending_questionable_success.webp`. Manifest and file-existence tests cover all four.

**Live parity:** hostname confirmed as `dqzzmdwimuwdtpfpwhcp.supabase.co`; no credential values were printed. The test used 15 disposable completed rooms through the public `create_room`, `join_room`, `submit_decision`, `advance_mission` and ELYSIUM reward RPCs. The Mission 5 public RPC response and persisted `rooms.ending_code` matched JS `computeEnding` in all 15 cases, covering 75 revealed mission resolutions. `compute_ending` remains revoked from client roles, so parity was verified through the public completion transaction that invokes it.

| Fixture | Expected / actual ending |
| --- | --- |
| Four established combinations: Starlight, Glorious, Beautifully Unqualified, Questionable Success | `starlight_synchrony`, `glorious_detour`, `beautifully_unqualified`, `questionable_success` / same in each case |
| Harmony boundary: 2, then 3 | `questionable_success`, then `starlight_synchrony` / same |
| Chaos boundary: 2, then 3 | `questionable_success`, then `beautifully_unqualified` / same |
| Special moments: 0, then 1 | `questionable_success`, `questionable_success` / same |
| Two repeated Golden Ticket moments | `glorious_detour` / same; two mission moments, one unique inventory row |
| Two repeated Emergency Chocolate moments | `glorious_detour` / same; two mission moments, one unique inventory row |
| Harmony threshold plus special threshold | `starlight_synchrony` / same; harmony wins |
| Chaos threshold plus special threshold | `glorious_detour` / same; special wins |
| Treasure fixture with discovery, reward request, acceptance and redemption | `questionable_success` / same; reward status was `redeemed` |

The incomplete fixture had one submitted but unrevealed mission row and no future mission rows; its `ending_code` stayed null, and the JS score ignored that row. Each completed fixture had exactly one row for each mission number. A public duplicate mission insert was rejected and left five rows. A completed room’s ending code was unchanged on readback by both players.

**Function-definition access:** The revised `compute_ending` function was applied by the user to the approved throwaway project. Its definition was not directly introspected with privileged SQL because `compute_ending` is revoked from client roles; parity is established by the 15 disposable public Mission 5 completion fixtures and persisted `ending_code` results, not by claiming direct function-definition inspection.

**Pending deployment compatibility check:** The deployed `submit_decision` repeat-submit behavior may differ from the repository’s current SQL/RPC contract, especially the legacy `already_locked` response/error path. It must be checked on the throwaway deployment before production migration.

**Focused verification:** ending/controller/preview/simulation/manifest/mission tests: 80 passed; live parity test: 2 passed; `node --check tests/sql/ending_parity.test.js`, `git diff --check` and the required security grep passed. The grep found only existing explanatory comments and `explore_ui.js` CSS-variable `style.setProperty` lines. The existing exhaustive JS simulation remains 1,048,576 cases; no equivalent live exhaustive run was attempted. Browser playback, production, other-browser/device checks, and the full regression suite are **Not Tested**. No commit, push or deploy was performed.

**Preview:** localhost only at `/?preview=endings#/preview/endings`, gated by hostname and query parameter. It uses production ending copy and manifest mappings, provides play/replay buttons, and performs no room or database writes. Browser playback and real-device checks are **Not Tested**.

### Credit status
- Planning tolerance: about 350 credits (SD-08), not a strict hard cap. Remaining to tolerance: 168.12 (Estimate/Allowance, 350.00 - 181.88; not Actual).
- Actual readings recorded: 1.00, 71.20, 74.84, 78.23, 111.87 and 181.88 (the last is user-supplied, SD-07).
- Current reading: pending verification. No later figure is stated.
- Incremental consumption recorded: M1 70.20, M2 3.64, M3 33.64. M4 and later: Pending (no ending reading supplied). The 181.88 reading covers M4 and SD-06 work combined and is not split here.
- Allowance 10.00 and locked contingency 5.00 are unchanged and are not actual usage.

### Credit cap clarification (SD-06, SD-07, SD-08)
- SD-06 states the 200.00 cap is unchanged. SD-07 records the user's about-300 figure as a planning reference, not a hard cap.
- Superseded: the 200.00 cap (SD-01/SD-06) and the about-300 planning reference (SD-07) are historical. Current governing position (SD-08): about 350 credits is the acceptable planning tolerance, not a strict hard cap. The 5.00 contingency stays locked and the 10.00 allowance is unchanged.
- The earlier cap question is resolved by SD-08. Enforcement beyond "planning tolerance" is not defined; the record does not invent one.

### Known issues and technical deb
- Layer B (`tests/db/`) and attack scripts (`tests/attack/`) are unwritten.
- `js/main.js` cannot be imported in Node, so its wiring is tested only by `node --check` and by tests of extracted modules.
- Presence ("partner offline after 30 s") is evaluated only when a render happens.
- `mount()` matches id-less siblings by position, which may rewrite text rather than move nodes.
- Invite regeneration and refresh behaviour are untested live.
- Live SQL-versus-JS ending parity is verified through the public Mission 5 completion path on the approved throwaway target; direct client execution of `compute_ending` remains intentionally revoked. Exhaustive live coverage, browser playback and production checks remain Not Tested.
- `docs/TESTING.md` speaks of a generic throwaway project, while `tests/sql/basic.test.js` hard-codes one approved hosted hostname plus local hosts. Which project that is has not been confirmed in this record.
- Older entries mention trailing whitespace; the markdown hard-break spaces were removed from this file.

### Roadmap and recommended next steps
1. The user applies the five SQL files to the approved throwaway project (or a local stack) and runs `node --test tests/sql/basic.test.js` (Layer A).
2. The user runs the 11-step two-browser checklist (task 4.15 entry below).
3. Reconcile the M3 (3.10) and M4 (4.15) checkpoints with an ending usage reading.
4. Then, at the user's choice: redesign Phase C (tasks.md 8.2.2) or Milestone 5.
Long-term ideas (more missions, recurring characters) need a Scope_Decision first; see `.kiro/steering/product.md`.

---
Chronological history follows, unchanged.


## Milestone 1 checkpoint: Project foundation

**Checkpoint:** 1.4 Milestone 1 review
**Status:** Stopped for user review; Milestone 2 has not started.
**Starting cumulative reading:** 1.00 credits (Actual, recorded by task 1.0)
**Ending cumulative reading:** 71.20 credits (Actual, supplied for this checkpoint from the Kiro usage panel)

### Credit record

| Field | Value | Kind | Calculation / note |
|---|---:|---|---|
| Starting cumulative reading | 1.00 | Actual | Milestone 1 starting reading |
| Ending cumulative reading | 71.20 | Actual | Ending Kiro usage-panel reading |
| Actual incremental Milestone 1 consumption | 70.20 | Actual | 71.20 − 1.00 |
| Milestone 1 ceiling | 14.00 | SD-01 | Project foundation maximum |
| Remaining Milestone 1 allowance | **−56.20** | Allowance | 14.00 − 70.20; the ceiling is exceeded |
| Usage-panel allowance | 10.00 | Allowance | Two unsaved design-document regeneration attempts; not actual usage |
| Conservative remaining project budget | 118.80 | Allowance | 200.00 − (71.20 + 10.00) |
| Estimated cost to complete Milestone 1 | 0.00 | Estimate | No implementation task remains in Milestone 1 after this checkpoint; task 1.2 is explicitly marked `[-]` |
| Estimated cost to complete planned project implementation | 126.42 | Estimate | Sum of Milestone 2–6 ceilings: 26.00 + 38.00 + 26.00 + 22.00 + 14.42; excludes the locked 5.00 contingency |
| Locked Unallocated_Contingency | 5.00 | Reserved | Not available without a recorded Scope_Decision |

### Implementation review

Milestone 1 files reviewed:

- `index.html`: static entry point, pinned Three.js and Supabase import-map entries, CSP, and relative asset paths.
- `js/main.js`: hash routes for home, room, join, and not-found screens.
- `js/session.js`: anonymous session restore, sign-in, and one refresh path.
- `js/api.js`: Supabase client loading, RPC wrappers, and error mapping including `unique_violation` to `already_locked`.
- `js/render.js`: DOM helpers that write player-visible strings through `textContent`.
- `css/base.css`: minimal palette, responsive-safe wrapping, 44px controls, and visible focus styling.
- `config.example.js` and `.gitignore`: public-key placeholders and ignored local configuration.
- `docs/SETUP.md`: Supabase, local static-server, and GitHub Pages setup instructions.

Task 1.2 is marked `[-]` in `tasks.md`, and no test files currently exist in the repository.

### Test record

Command run from the repository root:

```tex
node --tes
```

Result:

```tex
ℹ tests 0
ℹ suites 0
ℹ pass 0
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 6.639375
```

The command exited with status 0. This confirms that the available Node test run has no failing tests, but it does not provide behavioral coverage because no tests are present yet.

### Budget gate and required decision

The calculated actual incremental consumption of 70.20 credits exceeds the Milestone 1 ceiling of 14.00 credits. Therefore the remaining allowance is negative, and even the 0.00 estimate to close Milestone 1 is greater than the remaining allowance of −56.20. A **Scope_Decision is required before any further implementation**, following the required order of simplifying or deferring P1 work and then reducing P0 polish. The locked 5.00 contingency is not available without that decision.

Milestone 2 was not started. No development server or other project process was started by this checkpoint.

## Scope_Decision SD-02: Pause and re-baseline scope

**Decision status:** Recorded from the checkpoint review.
**Decision:** Pause implementation and re-baseline the scope and budget before Milestone 2.
**Reason:** Milestone 1 actual incremental consumption is 70.20 credits against its 14.00-credit ceiling, leaving a calculated remaining allowance of −56.20 credits.
**Effect:** Do not start Milestone 2 or any later implementation until the revised scope and budget are approved. The 5.00-credit Unallocated_Contingency remains locked, and this decision does not expand the 200.00-credit project cap.

## Scope_Decision SD-03: Proceed with reduced-scope visual environmen

**Decision status:** Approved by the user for this execution.
**Decision:** Proceed with Milestone 2's reduced-scope visual environment after the SD-02 pause.
**Reason:** The user explicitly approved the staged Milestone 2 task and supplied the current usage-panel reading.
**Limits:** No contingency is released. Extra nebulae and particles, detailed ship geometry, extensive palette variety and opening camera movement remain deferred. Later milestones require their own checkpoint and budget review.

## Milestone 2 start record: Visual environmen

**Task:** 2.0 Milestone start record
**Starting cumulative reading:** 71.20 credits (Actual, supplied from the Kiro usage panel)
**Milestone ceiling:** 26.00 credits (SD-01)
**Actual incremental consumption at start:** 0.00 credits (Actual)
**Remaining Milestone 2 allowance:** 26.00 credits (Allowance, 26.00 − 0.00)
**Usage-panel allowance:** 10.00 credits (Allowance for two unsaved design-document regeneration attempts; not actual usage)
**Conservative remaining project budget:** 118.80 credits (Allowance, 200.00 − (71.20 + 10.00))
**Estimated cost to complete Milestone 2:** 10.00 credits (Estimate, reduced scope)
**Estimated cost to complete the planned remaining implementation:** 126.42 credits at the unchanged SD-01 ceilings (Estimate; this exceeds the conservative remaining budget and requires reforecast before later milestones)
**Locked Unallocated_Contingency:** 5.00 credits (Reserved; not available without another Scope_Decision)

## Milestone 2 checkpoint: Visual environmen

**Checkpoint:** 2.5 Milestone 2 review
**Status:** Complete; stopped for user review before Milestone 3.
**Ending cumulative reading:** 74.84 credits (Actual, supplied from the Kiro usage panel)

### Credit record

| Field | Value | Kind | Calculation / note |
|---|---:|---|---|
| Starting cumulative reading | 71.20 | Actual | Milestone 2 starting reading |
| Ending cumulative reading | 74.84 | Actual | Ending Kiro usage-panel reading |
| Actual incremental Milestone 2 consumption | 3.64 | Actual | 74.84 − 71.20 |
| Milestone 2 ceiling | 26.00 | SD-01 | Visual environment maximum |
| Remaining Milestone 2 allowance | 22.36 | Allowance | 26.00 − 3.64 |
| Usage-panel allowance | 10.00 | Allowance | Two unsaved design-document regeneration attempts; not actual usage |
| Conservative remaining project budget | 115.16 | Allowance | 200.00 − (74.84 + 10.00) |
| Estimated cost to complete Milestone 2 | 0.00 | Estimate | Required reduced-scope implementation and tests are complete |
| Estimated cost to complete the planned remaining implementation | 100.42 | Estimate | Milestone 3–6 ceilings: 38.00 + 26.00 + 22.00 + 14.42; excludes locked contingency |
| Locked Unallocated_Contingency | 5.00 | Reserved | Not available without another Scope_Decision |

### Automated test record

Command run from the repository root:

```tex
node --test && node --check js/main.js && node --check js/scene/capability.js && node --check js/scene/scene.js && node --check js/scene/starfield.js && node --check js/scene/nebula.js && node --check js/scene/planet.js && node --check js/scene/ship.js
```

Result: 3 tests passed, 0 failed; all listed JavaScript syntax checks passed. `git diff --check` also passed.

### User browser checks

| Check | Result |
|---|---|
| Opening screen visible within 3 seconds | Pass |
| WebGL disabled shows CSS fallback and usable controls | Pass |
| Reduced-motion mode shows a static scene | Pass |
| No horizontal scroll at 320 CSS pixels | Pass |
| No horizontal scroll at 768 CSS pixels | Pass |
| No horizontal scroll at 1440 CSS pixels | Pass |

The reduced-scope visual environment is complete. Milestone 3 remains stopped for user review. No contingency was released.

## Milestone 3 start record: Remote backend

**Task:** 3.0 Milestone start record
**Status:** Start record verified; Milestone 3 implementation remains in progress, and checkpoint 3.10 is not passed.
**Starting cumulative reading:** 78.23 credits (Actual, previously supplied from the Kiro usage panel)
**Verification note:** The 78.23 starting reading and the calculations below are internally consistent. No newer usage-panel reading is available in this task, so no current reading has been invented.
**Milestone ceiling:** 38.00 credits (SD-01)
**Actual incremental consumption at start:** 0.00 credits (Actual)
**Remaining Milestone 3 allowance:** 38.00 credits (Allowance, 38.00 − 0.00)
**Usage-panel allowance:** 10.00 credits (Allowance for two unsaved design-document regeneration attempts; not actual usage)
**Conservative remaining project budget:** 111.77 credits (Allowance, 200.00 − (78.23 + 10.00))
**Estimated cost to complete Milestone 3:** 18.00 credits (Estimate, scoped backend and client integration work)
**Estimated cost to complete the planned remaining implementation:** 100.42 credits at the unchanged SD-01 ceilings (Estimate; Milestones 3–6 ceilings total 100.42 credits; excludes locked contingency)
**Locked Unallocated_Contingency:** 5.00 credits (Reserved; not available without another Scope_Decision)

## Milestone 3 checkpoint: Remote backend (pending user-owned validation)

**Checkpoint:** 3.10 Milestone 3 review
**Status:** Not passed; backend implementation artifacts are present, but the required local/throwaway Supabase validation and two-browser checks remain user-owned and unverified.
**Automated repository validation for task 3.0:** 3 unit tests passed (`tests/unit/scene-capability.test.js`); syntax checks for `js/api.js`, `js/main.js`, `js/state.js` and `js/sync.js` passed; `git diff --check` passed. The configured `.env.test` and `config.js` reference a Supabase project, so this task did not run mutating Layer A integration tests or claim that project is a dedicated throwaway environment.
**Ending cumulative reading:** 111.87 credits (Actual, supplied by the user from the Kiro usage panel)
**Actual incremental Milestone 3 consumption:** 33.64 credits (Actual, 111.87 − 78.23)
**Milestone 3 ceiling:** 38.00 credits (SD-01)
**Remaining Milestone 3 allowance:** 4.36 credits (Allowance, 38.00 − 33.64)
**Usage-panel allowance:** 10.00 credits (Allowance; not actual usage)
**Conservative remaining project budget:** 78.13 credits (Allowance, 200.00 − (111.87 + 10.00))
**Estimated cost to complete Milestone 3 acceptance:** Not established; the local/throwaway database check cannot be run by the user and the mission console is missing in both browsers (Estimate)
**Existing planned remaining implementation estimate:** 100.42 credits at the unchanged SD-01 ceilings (Estimate; this is not actual consumption and exceeds the current conservative remaining project budget)
**Milestone 4 budget gate at the time of this checkpoint:** Numerically conditional only. The existing estimate had to remain within the authorised Milestone 4 ceiling of 26.00 credits and the 78.13-credit conservative remaining project budget; no Milestone 4 start was authorised at that point. SD-04 below records the later user approval to proceed.
**Locked Unallocated_Contingency:** 5.00 credits (Reserved; not available without another Scope_Decision)

### Required user actions before the checkpoint can pass

1. Start the local Supabase stack with Docker, or create a dedicated throwaway Supabase project. Do not use production.
2. Enable Anonymous sign-ins and apply `sql/01_schema.sql`, `sql/02_rls.sql`, `sql/03_rpc.sql`, `sql/04_compute_ending.sql` and `sql/seed_outcomes.sql` in that test environment.
3. The required local/throwaway `node --test tests/sql/basic.test.js` check remains pending because the user cannot run it; no database integration result or full test pass is claimed.
4. The mission console must appear in both browsers before the two-browser checks can run: create and join a Room, submit and reveal Mission 1, repeat a submit and observe `already_locked`, refresh the Captain screen to confirm no token and a Regenerate action, regenerate the invitation, and confirm the old invitation fails.
5. The ending usage-panel reading has been supplied: 111.87 credits, yielding the recorded 33.64-credit incremental consumption, 4.36-credit Milestone 3 allowance and 78.13-credit conservative remaining project budget.

Until items 1–4 are resolved, task 3.10 remains incomplete and its dedicated-test and browser acceptance checks remain pending; SD-04 separately authorises Milestone 4 to proceed without waiving that evidence.

## Milestone 3 checkpoint review: task 3.10 execution

**Checkpoint:** 3.10 Milestone 3 review
**Status:** **Incomplete and stopped for user review.** The repository-level review and safe checks completed, but the required database integration and two-browser evidence are unavailable. Milestone 4 was not started.
**Review basis:** Static inspection of all current Milestone 3 SQL, JavaScript, tests, `docs/SETUP.md`, `docs/TESTING.md`, `tasks.md` and this record.

### Task reconciliation

| Task | Status after review | Evidence and limitation |
|---|---|---|
| 3.0 | Complete | The existing start record remains supported: starting cumulative reading 78.23 credits (Actual), ceiling 38.00, remaining allowance 38.00 at start, conservative remaining project budget 111.77, and locked contingency 5.00. No new usage-panel reading was available. |
| 3.1 | Implementation present | `sql/01_schema.sql` defines the nine requested tables, keys, checks, unique mission-log index and text caps. Applying the schema was not verified in a local or dedicated throwaway database. |
| 3.2 | Implementation present | `sql/02_rls.sql` enables RLS on all nine tables, provides the membership helper, SELECT-only client grants and policies, isolates `room_invites`, and excludes `decisions` from Realtime. Live catalog, grant and publication assertions were not run. |
| 3.3 | Implementation present | `sql/03_rpc.sql` and `sql/04_compute_ending.sql` contain the requested RPCs, server-side reveal, token regeneration, idempotent lock response, missing-outcome error and Mission 5 ending path. Live execution, ownership and grants remain unverified. |
| 3.4 | Implementation present | `sql/seed_outcomes.sql` uses a 5 x 4 x 4 `generate_series` product, which statically yields 80 rows and covers the five categories per mission and six collectible codes across the matrix. The database row count was not verified. |
| 3.5 | Implementation present | `js/api.js`, `js/state.js` and `js/sync.js` provide RLS-filtered reads, RPC wrappers, Realtime nudges, a maximum five-second poll, presence heartbeat, connection states and retry-preserving state. Unit coverage for sync/error behavior passed. End-to-end timing and database behavior were not verified. |
| 3.6 | Implementation present | `js/main.js` contains create/join/waiting/recovery screens, memory-only invite state, regeneration and error mapping. No browser create/join or refresh/regeneration result is claimed. |
| 3.7 | Documentation present | `docs/TESTING.md`, `.env.test.example` and `.gitignore` document the local/throwaway boundary and public-key-only Layer A. The available `.env.test` points to `https://dqzzmdwimuwdtpfpwhcp.supabase.co`; it is not verifiably local, and no confirmation identifies it as a dedicated throwaway project. |
| 3.8 | Test present but not executed against a database | `tests/sql/basic.test.js` contains the required Layer A checks and skips mutating execution unless the target is a verifiable local URL. It was not run against the hosted URL because that would not satisfy the no-production/no-unconfirmed-target constraint. |
| 3.9 | Documentation present | `docs/SETUP.md` gives the required Anonymous sign-in, SQL-file order, Realtime confirmation and public-key configuration steps, and identifies them as user-owned dashboard actions. |
| 3.10 | **Pending / not passed** | The user supplied the ending usage-panel reading, but cannot run the local/throwaway `node --test tests/sql/basic.test.js` check, and reports that the mission console is still missing in both browsers. No gameplay submission/reveal or full checkpoint pass is claimed; the existing `[-]` marker remains. |

### Safe automated checks

| Check | Result | Evidence / reason |
|---|---|---|
| `node --test` | **Pass: 9 passed, 0 failed, 1 skipped** | The Layer A database test was skipped by its local-target guard. The nine passing tests cover capability, state, sync and error-mapping behavior. |
| `node --test tests/sql/basic.test.js` | **Pending / unavailable** | The user cannot run the required local/throwaway check. No database integration result or full test pass is claimed, and production is not used for testing. |
| JavaScript syntax checks | **Pass** | `node --check` passed for `js/api.js`, `js/main.js`, `js/render.js`, `js/session.js`, `js/state.js`, `js/sync.js` and all current `js/scene/*.js` files. |
| `git diff --check` | **Pass** | No whitespace errors were reported. |
| Local Supabase availability | **Pending / unavailable** | The `supabase` CLI is not installed in this environment, and no local stack was available to verify. |

### Current user-provided validation evidence

| Check | Current evidence | Recorded status |
|---|---|---|
| Local/throwaway `node --test tests/sql/basic.test.js` | The user cannot run this required check. | **Pending; no database result or full test pass claimed.** |
| Mission console in browser 1 | The mission console is still missing. | **Pending; no gameplay submission or reveal claimed.** |
| Mission console in browser 2 | The mission console is still missing. | **Pending; no gameplay submission or reveal claimed.** |
| Two-browser Mission 1 flow | Create, join, submit, reveal, repeat-submit `already_locked`, Captain refresh/regeneration, and old-invite rejection cannot be verified while the mission console is missing. | **Pending.** |
| Milestone 3 checkpoint | The required database and browser evidence is incomplete. | **Not passed; stopped for user review.** |

The budget figures are recorded separately from validation status. At the time of this checkpoint, the conditional budget statement did not authorize starting Milestone 4, and no Milestone 4 work had started. SD-04 below now records the user-approved authorization to proceed without changing the incomplete validation status.

### Static security audi

- **RLS on all nine tables:** Static pass. `sql/02_rls.sql` enables RLS for `rooms`, `players`, `missions`, `decisions`, `ships_log_entries`, `collectibles`, `messages`, `room_invites` and `mission_outcomes`.
- **No client table writes:** Static pass. The script revokes table privileges from `anon` and `authenticated`, grants SELECT only to `authenticated` on the permitted tables, and defines no client INSERT/UPDATE/DELETE policies. Live grants were not inspected.
- **Decision privacy:** Static pass. `decisions_select` permits a caller's own row and permits the partner row only after the mission is revealed and the caller is a room member. `decisions` is excluded from the Realtime publication. Direct-query behavior remains Pending.
- **`room_invites` isolation:** Static pass. RLS is enabled with no SELECT policy and no client grant. Live access denial remains Pending.
- **RPC security:** Static pass by source. The room RPCs are `SECURITY DEFINER`, set `search_path = public, pg_temp`, owned by `postgres`, revoke execution from `public` and `anon`, and grant execution to `authenticated`; `compute_ending` is revoked from all client roles. Database catalog confirmation remains Pending.
- **Invite token handling:** Static pass by source. `gen_random_bytes(16)` produces 128 bits, `digest(..., 'sha256')` is stored, and `create_room`/`regenerate_invite` return plaintext only in their RPC result. The client keeps the token in memory for the current view and does not persist it. The old hash is replaced during regeneration. Live one-time and invalidation behavior remains Pending.
- **Third-player and non-member paths:** Static pass by source. `join_room` locks the resolved room and rejects non-members once the room is no longer waiting/full; room-specific RPCs check `auth.uid()` membership. Live rejection behavior remains Pending.
- **Atomic reveal:** Static pass by source. `submit_decision` locks the room and mission, inserts the decision, updates submission flags, looks up the outcome, updates the reveal, writes the log/collectible and computes Mission 5 completion in one transaction. Live reveal behavior remains Pending.
- **`already_locked`:** Static pass by source. A repeat decision returns the stored choice with `already_locked: true`; the client re-reads after that response or a duplicate-key error. Two-client behavior remains Pending.
- **`outcome_missing`:** Static pass by source. A missing outcome row raises `outcome_missing` before the reveal update, so the transaction rolls back. No live removal/rejection assertion was run.
- **Qualified crypto extension calls:** The RPC source explicitly calls `extensions.gen_random_bytes` and `extensions.digest`. The schema file uses `create extension if not exists pgcrypto` without explicitly declaring `with schema extensions`; the actual extension placement is therefore an environment-dependent prerequisite that was not verified. This remains a checkpoint caveat, not a claimed failure.
- **Credential boundary:** No service-role credential was found in client code or repository configuration; `config.js` and `.env.test` contain hosted public-key configuration only, and both are ignored. No production mutation was attempted.

### Required evidence still pending

1. User starts the local Supabase stack with Docker, or confirms a dedicated throwaway Supabase project, applies the five SQL files and supplies its public URL and anon key through `.env.test`.
2. `node --test tests/sql/basic.test.js` runs successfully against that verified non-production target, including filtered/unfiltered privacy, outsider isolation, direct-write rejection and third-player rejection.
3. Two browsers demonstrate create, join, Mission 1 reveal, repeated submit returning `already_locked`, Captain refresh showing no old plaintext token and a Regenerate action, and old-invite rejection after regeneration.
4. The mission console becomes available in both browsers so the two-browser checks can be performed: create and join a Room, submit and reveal Mission 1, repeat a submit and observe `already_locked`, refresh the Captain screen to confirm no token and a Regenerate action, regenerate the invitation, and confirm the old invitation fails.

The ending usage-panel evidence is now recorded below. The database check and browser checks remain pending, so task 3.10 remains incomplete. At that time, Milestone 4 required a further Scope_Decision; SD-04 below records that decision without claiming the pending checks passed.

## Scope_Decision SD-04: Proceed with Milestone 4 while Milestone 3 evidence remains pending

**Decision status:** Approved by the user for this execution.
**Decision:** Proceed with Milestone 4 implementation after recording task 4.0, even though Milestone 3 checkpoint 3.10 remains incomplete.
**Reason:** The user approved continuing under the recorded budget gate while preserving the pending Milestone 3 dedicated database-test and two-browser acceptance checks.
**Limits:** This decision does not mark Milestone 3 complete, does not claim its missing tests or browser checks passed, does not release the locked 5.00-credit contingency, and does not implement Milestone 4 in task 4.0.

## Milestone 4 start record: Game mechanics and personalisation

**Task:** 4.0 Milestone start record
**Status:** Start record complete under SD-04; Milestone 4 implementation tasks have not been executed in this task.
**Milestone 3 status:** Checkpoint 3.10 remains incomplete. Its dedicated local/throwaway database test and two-browser acceptance checks remain pending and are not claimed as passed.

### Credit record

| Field | Value | Kind | Calculation / note |
|---|---:|---|---|
| Starting cumulative reading | 111.87 | Actual | Latest cumulative Kiro usage-panel reading and Milestone 4 starting reading |
| Actual incremental Milestone 4 consumption at start | 0.00 | Actual | No Milestone 4 implementation was performed in task 4.0; 111.87 − 111.87 |
| Milestone 4 ceiling | 26.00 | SD-01 | Game mechanics and personalisation maximum |
| Remaining Milestone 4 allowance | 26.00 | Allowance | 26.00 − 0.00 |
| Usage-panel allowance | 10.00 | Allowance | Separate allowance; not actual consumption |
| Conservative remaining project budget | 78.13 | Allowance | 200.00 − (111.87 + 10.00) |
| Estimate to complete Milestone 4 | ≤26.00 | Estimate | Ceiling-bound estimate; must not exceed the authorised 26.00-credit ceiling |
| Conservative reforecast after Milestone 4 | 36.42 | Estimate | Milestones 5 and 6 ceilings: 22.00 + 14.42; excludes Milestone 4 and the locked contingency |
| Locked Unallocated_Contingency | 5.00 | Reserved | Unavailable without a further recorded Scope_Decision |

No Milestone 4 implementation files were changed by task 4.0. Milestone 3 remains incomplete, and its missing dedicated-test and browser acceptance evidence remains pending.

## Task 4.8 verification: Property 5 (current and earlier references)

**Status:** Independently verified; the orchestrator completes the task status transition.
**Change under test:** The user manually corrected the earlier-decision assertion in `tests/unit/ships-ai.test.js` to match the comma in the `js/ai/ships_ai.js` template (`Earlier, on Mission N, ...`). Production code was not changed.

| Command | Observed result |
|---|---|
| `node --test tests/unit/ships-ai.test.js` | 4 tests, 4 pass, 0 fail, 0 skipped |
| `node --test` (full suite) | 17 tests, 16 pass, 0 fail, 1 skipped (Layer A SQL test, not run without the local stack), 0 cancelled |

**Assertion check:** The earlier-decision assertion still requires, for every history longer than one entry, a comment that starts with `Earlier, on Mission <earlier mission>,` and contains `option <captain choice + 1>` and `option <copilot choice + 1>` of the previous revealed entry. It fails if no such comment exists. It was not weakened. The separate current-decision assertion is unchanged. Property 5 runs 100 cases with seed 5048.

Task 3.10 and Milestone 3 remain incomplete; this verification does not change that.

## Scope_Decision SD-05: Milestone 4 credit ceiling waived as a stopping constrain

**Decision status:** Recorded at the user's instruction.
**Decision:** The user waived the Milestone 4 26.00-credit ceiling (SD-01) as a temporary stopping constraint, so that work can proceed with the full original Milestone 4 scope.
**Unchanged:** The 200.00-credit absolute project cap, the 10.00-credit usage-panel allowance and the locked 5.00-credit Unallocated_Contingency are not altered. No contingency is released.
**Figures:** No new credit reading or consumption figure is recorded here, and none has been estimated. The last recorded actual reading remains 111.87 credits (Milestone 3 checkpoint).

## Task 4.12: Mission play flow (verified)
**Implemented:** `js/mission_view.js` (pure view model and local-selection reducers), mission UI in `js/main.js` (intro, four options, select then confirm, waiting panel, reveal with consequence/outcome/collectible/Ships_AI, `advance_mission`, Mission 05 ending, disabled journal placeholder for task 4.13). Lock state comes only from `submit_decision` responses or RLS-filtered reads; a partner choice appears only when the mission is revealed. Text is rendered with `textContent`.
**Tests:** `tests/unit/mission-view.test.js` (17 tests). `node --check` passed on `js/mission_view.js`, `js/main.js` and the new test. Full `node --test`: 34 tests, 33 pass, 0 fail, 1 skipped (the existing Layer A SQL test).
**Also done:** `setMissionPalette(missionNumber)` in `js/scene/scene.js` (missions 1-5 map to the existing contact/translation/heist/memory/destination planet palettes; no-op after fallback or destroy, and redraws the static frame when there is no render loop, e.g. reduced motion). `js/main.js` calls it via `syncScenePalette` on each room render, inside try/catch, and re-applies it once the scene starts. Mission panel CSS appended to `css/glass.css` (glass panel, 44px minimum controls, selected-option state, status/consequence/Ships AI/error blocks, wrapping, forced-colors fallback); existing base.css focus outline applies. No behaviour, security, test or mission_view changes. `node --check` passed on `js/main.js` and `js/scene/scene.js`; full `node --test`: 34 tests, 33 pass, 0 fail, 1 skipped.
**Not tested:** two-browser play, live Supabase RPC/RLS behaviour, Realtime nudges, any browser or visual rendering (including the palette swap, 320/768/1440 wrapping, focus visibility and the 4.5:1 contrast, which were chosen by design and not measured).
**Not done:** the Adventure Journal is task 4.13.
## Task 4.13: Adventure_Journal (verified)
**Implemented:** `js/journal.js` (pure `buildJournal(state)` and `journalAvailable(state)`): mission history ordered by mission number (one row per mission log entry), both players' decisions as option text and the consequence summary only for revealed missions, collectibles traced to revealed missions, final destination and overall outcome from `getEnding(room.ending_code)` (only when Mission 05 is revealed), inside jokes oldest first. `js/main.js`: the Mission 05 journal offer button is now enabled, a journal panel (textContent only) with a "Back to the mission" button, and a completed room that is loaded opens on the journal on first load (a live completion keeps the ending screen and offers the button). Journal CSS appended to `css/glass.css`. No RPC, RLS, SQL or dependency changes.
**Tests:** `tests/unit/journal.test.js` (7 tests: every log entry and ordering, decisions/summary, collectibles/ending/jokes order, no unrevealed data, no-jokes and missing ending, empty state). `node --check` passed on `js/journal.js`, `js/main.js` and the test. Full `node --test`: 46 tests, 45 pass, 0 fail, 1 skipped.
**Not tested:** browser rendering, the reopen-completed-room flow and the offer button in a browser, live Supabase data, CSS at 320/768/1440. Property 8 is task 4.14.

## Task 4.10: Inside_Jokes, Ships_Log and collectibles inventory (verified)
**Implemented:** `js/validate.js` (trimmed code-point length 1..140), `js/log_view.js` (pure helpers: log availability after the first mission entry, ordered mission entries and jokes, six-item inventory with collected marks, joke-allowed check), and UI in `js/main.js`: "Open the Ships Log" button on the room screen (after the first Reveal), Ships_Log panel (mission entries, inside jokes, joke entry, inventory) and an inventory panel on the room screen. Jokes go only through the existing `addInsideJoke` wrapper (`add_inside_joke` RPC); no direct table write. The typed draft is kept across failures and re-renders; server errors (`bad_length`, `too_many_jokes`, `not_member`, `room_not_active`, network) show the mapped messages. All player text is set via `textContent`. Client validation is convenience only; the server remains authoritative. Small CSS added to `css/base.css`.
**Tests:** `tests/unit/validate-log.test.js` (4 tests). `node --check` passed on `js/main.js`, `js/validate.js`, `js/log_view.js`. Full `node --test`: 38 tests, 37 pass, 0 fail, 1 skipped.
**Not tested:** browser rendering, focus/caret behaviour (the textarea is rebuilt on each Realtime re-render, so focus may drop while typing), live Supabase RPC/RLS behaviour, two-player flow. Property 9 is task 4.11.
## Task 4.11: Property 9, Inside_Joke validation (verified)
**Implemented:** Property 9 in `tests/unit/validate-log.test.js` (fast-check, 300 runs, seed 4011, annotated `**Validates: Requirements 8.3, 14.8**`). `validateJoke` accepts exactly when the trimmed code-point length is 1..140, including whitespace-only, 140/141 boundaries, emoji and arbitrary Unicode. Existing tests unchanged.
**Also done (4.10 defect):** `js/main.js` `shipsLogPanel` now restores focus and selection on the rebuilt `#joke-input` (via `queueMicrotask`) when the previous textarea was focused and not busy. Draft value was already preserved. No behaviour or security change.
**Checks:** `node --check` passed on `js/main.js` and `tests/unit/validate-log.test.js`. Full `node --test`: 39 tests, 38 pass, 0 fail, 1 skipped.
**Not tested:** the focus/caret fix has not been tested in a browser.
## Task 4.14: Property 8, journal completeness (verified)
**Implemented:** Property 8 in new `tests/unit/journal-property.test.js` (fast-check, 300 runs, seed 4014, annotated `**Validates: Requirements 11.1, 11.3, 8.2**`). For generated states with 1..5 revealed missions, shuffled log/joke input order, and decisions injected for unrevealed missions, `buildJournal` includes every mission log entry (in mission order), every inside joke (oldest first), both decisions for revealed missions, and no row or choice for unrevealed missions. No production code changed; existing tests untouched.
**Checks:** `node --check` passed on the new test. Full `node --test`: 47 tests, 46 pass, 0 fail, 1 skipped.
**Not tested:** collectibles and ending are not generated in this property; they stay covered by the example tests in `journal.test.js`.

## Milestone 4 checkpoint review: task 4.15 (incomplete, stopped for user review)
**Status:** Review performed. Task 4.15 and the Milestone 4 parent are NOT marked complete. Task 3.10 is NOT complete.

### Task-by-task Milestone 4 status
| Task | Status | Note |
|---|---|---|
| 4.0 Start record | Done | SD-04 gate |
| 4.1 Content modules | Done | missions, outcomes, endings, collectibles |
| 4.2 / 4.3 / 4.4 Properties 1, 2, 7 | Done | automated tests pass |
| 4.5 Ships_AI | Done | `js/ai/ships_ai.js`, `js/content/ai_templates.js` |
| 4.6 / 4.7 / 4.8 / 4.9 Properties 3, 4, 5, 6 | Done | automated tests pass |
| 4.10 Inside_Jokes, Ships_Log, inventory | Done | browser rendering untested |
| 4.11 Property 9 | Done | passes |
| 4.12 Mission play flow | Implemented, unverified in a browser | user earlier reported the mission console missing; now implemented but not confirmed in any browser |
| 4.13 Adventure_Journal | Implemented, unverified in a browser | |
| 4.14 Property 8 | Done | passes |
| 4.15 Checkpoint | Incomplete | needs the two-browser run and the user's ending reading |

### Test results
- `node --test`: 47 tests, 46 pass, 0 fail, 1 skipped (Layer A SQL test, needs a Supabase target).
- `node --check` on every `.js` under `js/` and `tests/`: no errors.
- `git diff --check`: reports trailing whitespace at docs/PROJECT_RECORD.md lines 280, 294-296 (markdown hard-break spaces in the SD-05 and task 4.8 entries). No code files affected.
- Static grep: no service-role key in code (only a warning comment in `config.example.js`); no invite-token persistence (no localStorage, sessionStorage, cookie or IndexedDB use in `js/`; supabase-js stores its auth session in localStorage in `js/session.js`, which is not the invite token; the invite is held in a module variable); `config.js` and `.env.test` are not tracked by git.
- No P1 item found: no secret-message, share or ending-card code under `js/`.
- Static review of `js/main.js` and `js/mission_view.js`: the partner choice is built only inside the `revealed` branch of `buildMissionView`, and the waiting panel shows only the player's own choice; a local selection only sets `selected` and never `submitted` (submitted comes from own decision row, server flag or `submit_decision` response); `generateShipsAI` is called with `revealedHistory`, which uses only `mission`-kind log entries up to the shown mission.

### Known defects and pending checks
- No live Supabase target verified: Layer A SQL test skipped; RLS, RPC and Realtime behaviour unverified.
- Mission console, reveal, refresh behaviour, journal, palette and 320/768/1440 layout unverified in a browser.
- Both players seeing identical Ships_AI text is covered only by determinism unit tests, not a two-browser run.
- Task 3.10 evidence still pending.

### Two-browser gameplay checklis
Every item is Not Tested. Reason for all: no verified local or throwaway Supabase target is available, and the mission console the user reported missing earlier is now implemented but unverified in a browser.
1. Captain opens the app and creates a room: Not Tested
2. Invite link shown once with Copy: Not Tested
3. Co-Pilot joins via the link: Not Tested
4. Both see Mission 1 intro and four options: Not Tested
5. Captain selects and confirms; sees "submitted" and a waiting panel naming the Co-Pilot; partner choice hidden: Not Tested
6. Refresh restores submitted state: Not Tested
7. Repeat submit returns `already_locked` / "Decision already locked": Not Tested
8. Co-Pilot submits; both see the reveal, consequence and identical Ships_AI text: Not Tested
9. Continue through Missions 2-5 to the ending: Not Tested
10. Journal opens and lists decisions, collectibles, jokes; Ships_Log and joke entry work: Not Tested
11. Refresh on create screen shows no token and offers Regenerate; old invite fails after regenerate: Not Tested

### Credit record
| Field | Value | Kind |
|---|---|---|
| Starting cumulative reading | 111.87 | Actual |
| Ending cumulative reading | Pending user input | Actual |
| Actual incremental consumption | Pending user input | Actual |
| Remaining Milestone 4 allowance | Pending user input | Allowance |
| Milestone 4 ceiling | 26.00, waived as a stopping constraint by SD-05 | SD-01 |
Nothing here is estimated or invented. The last actual reading is 111.87 (start).

## Scope_Decision SD-06: Visual Identity and UX Redesign (Cozy Cosmic Comedy)

**Decision status:** Approved by the user.

**Decision:** The user approved the Cozy Cosmic Comedy art direction as ADDITIONAL scope beyond the original gameplay implementation. The direction comprises:
- a warm, hand-drawn-style vector look;
- five mission themes;
- avatars for the Captain, the Co-Pilot and the Ship AI;
- illustrated decision cards and six collectibles;
- inline SVG plus CSS/Web Animations plus the existing Three.js scene;
- keyed DOM updates.

**Delivery:** Phases A-F, with a stop for user review after each phase. Only Phase A is authorised now.

**Limits (unchanged):**
- The overall 200.00-credit project cap, the 10.00 usage-panel allowance and the locked 5.00 contingency remain in force.
- SD-05's waiver of the Milestone 4 26.00 ceiling is a temporary stopping-constraint waiver for that milestone only. It does not remove the overall project limit.
- No contingency is released.

**Current credit usage:** PENDING VERIFICATION. The last verified reading is 111.87, recorded at the Milestone 4 start. No later reading has been supplied. No current reading, incremental consumption or remaining budget is stated or estimated here; they will be recalculated when the user supplies a usage-panel reading.

**Open milestones:** Milestone 3 (checkpoint 3.10) and Milestone 4 (checkpoint 4.15) remain NOT complete. Their final acceptance records still need reconciliation (live Layer A database test and two-browser checks pending). SD-06 does not waive them.

**Out of scope (must be preserved):** gameplay, Supabase, SQL, RPCs, RLS and authentication.

**Scope risks:**
- Extra spend is not yet estimated.
- Browser and visual checks cannot be run by the agent and will be Not Tested until the user verifies them.

## SD-06 Phase A: design tokens, themes, SVG helper, keyed DOM helper, stage foundation (task 8.1)
**Status:** Implemented; automated checks pass; all visual, animation, focus and responsive checks are Not Tested (no browser available). Stopped for user review. Phase B has not been started.
**Files added:** `css/theme.css`, `js/theme.js`, `js/svg.js`, `js/dom_update.js`, `tests/unit/theme.test.js`, `tests/unit/svg.test.js`, `tests/unit/dom-update.test.js`, `tests/unit/fake-dom.js` (in-test DOM fake; `jsdom` is not installed and no dependency was added).
**Files changed:** `index.html` (links `css/theme.css`), `js/main.js` (stage shell in `missionPanel`; the previous body is now `missionContent` and is otherwise unchanged), `.kiro/specs/two-strangers-one-spaceship/tasks.md`, this record.
**Not touched:** Supabase, SQL, RPCs, RLS, auth, `js/api.js`, `js/session.js`, `js/sync.js`, `js/state.js`, `js/mission_view.js`, any existing test.
**Tests:** `node --test tests/unit/*.test.js`: 61 tests, 61 pass, 0 fail. Full `node --test --test-force-exit`: 64 tests, 63 pass, 0 fail, 1 skipped (the SQL suite, skipped by its own credential guard). New tests: 16 (theme 2, SVG 6, keyed update 8). `node --check` passed on all new and changed JS. `git diff --check` is clean for non-doc files; 4 trailing-whitespace hits exist in older `docs/PROJECT_RECORD.md` entries (pre-existing, not fixed).
**Decisions:**
- Themes: five `.theme-mission-N` classes plus `theme-neutral`, tokens in `css/theme.css`; mission number maps to names `contact, translation, heist, memory, destination` (same as `js/scene/scene.js`). Invalid input yields the neutral class.
- SVG helper is strict: disallowed tags, attributes, `on*`, `style`, non-fragment `href`, `javascript:`/`vbscript:`/`data:` and non-`url(#id)` references throw `TypeError`. Text only via `textContent`, and only inside `title/desc/text/tspan`. Only a decorative divider/star placeholder is used.
- Keyed helper `reconcileChildren(parent, descriptors, doc)` keeps nodes by key, writes only changed attributes/text, removes vanished keys before placing survivors (fewer moves), and leaves content alone for descriptors with neither `text` nor `children`. Attribute names are validated; `style` and `on*` rejected.
- Live integration is limited to the stage shell: the `.mission-stage` wrapper and its five regions (scene, seats, caption, cards, status) persist across re-renders and get class, `data-phase` and `data-theme` updated in place. Region contents (headings, radiogroup, `#confirm-decision`, `#advance-mission`, `#journal-offer`, status text) are still rebuilt each render exactly as before, because the existing controls are closed over per-render state. All text is kept (concision is Phase B).
**Risks:** The persistent shell is detached and re-attached on each `mount`, so CSS animations on it may restart in a browser and focus is still lost on re-render as before; Not Tested. DOM order of existing controls is unchanged, but layout and contrast on real devices are Not Tested. Contrast of theme colours was chosen by design (light text on dark backgrounds) and not measured. The decorative stage regions are `aria-hidden`.
**Credit usage:** PENDING VERIFICATION. No reading supplied; no figure is stated.

## Scope_Decision SD-07: Planning reference of about 300 credits (drafted from the user's Phase B instruction)
**Decision status:** Approved by the user in the Phase B instruction. The agent drafted this entry from that instruction; the user has not separately countersigned this text.
**User's stated position:** The user supplied a current cumulative usage reading of 181.88 credits (Actual, user-supplied). The user gave about 300 credits as a planning reference. It is NOT a hard cap. The 200.00 figure in the original SD-01/SD-06 text is superseded only by a further explicit user decision; this entry records that the user's Phase B instruction states this position and needs this formal Scope_Decision.
**Figures:**
| Item | Value | Kind |
|---|---|---|
| Current cumulative reading | 181.88 | Actual (user-supplied) |
| Planning reference | about 300.00 | User planning reference, not a hard cap |
| Remaining to planning reference | 118.12 | Estimate/Allowance (300.00 - 181.88) |
| Locked contingency | 5.00 | Unchanged, no release |
| Usage-panel allowance | 10.00 | Unchanged |
**Unchanged unless the user says otherwise:** the 5.00 contingency lock and the 10.00 allowance. No contingency is released.
**Open point:** The relationship between the planning reference and the earlier 200.00 cap is the user's stated position only; any change to how it is enforced needs a further explicit user decision.

## SD-06 Phase B step 1: root mount and DOM lifecycle (task 8.2, partial)
**Status:** Step 1 implemented; automated checks pass. Steps 2-4 and Phases C-D not started. Task 8.2 is NOT marked complete (Phase B has more steps). Browser checks are Not Tested.
**Files changed:** `js/render.js` (mount now reconciles; new `on()`), `js/main.js` (handlers via `on()`, stage shell built as a plain tree, 4.11 focus microtask removed, handlers use `event.currentTarget`), `tests/unit/fake-dom.js` (write counter, listeners, focus, selection, `getElementById`, `allNodes`/`totalMutations`; existing API unchanged), `tests/unit/render-mount.test.js` (new, 9 tests), this record.
**Not touched:** Supabase, SQL, RPCs, RLS, auth, `js/api.js`, `js/session.js`, `js/sync.js`, `js/state.js`, `js/mission_view.js`, `js/dom_update.js`, any existing test.
**Design:**
- `mount(root, ...children)` no longer clears. It patches the live tree against the freshly built one. Nodes are matched by `id` when present, otherwise by position among id-less siblings, and must have the same tag, namespace, `id` and `aria-labelledby`. Matched nodes get only changed attributes, `disabled`, textarea `value` and text written. Unmatched old nodes are removed, unmatched new nodes adopted, and nodes are moved only if their position changed. A different screen (different title id / `aria-labelledby`) fails the match and is replaced wholesale.
- Views still build a full tree per render with per-render closures, so gameplay logic is unchanged. `on(node, type, fn)` registers one real listener per node and type that calls the latest registered handler. When a node is kept, the new twin's handlers replace the old ones: no duplicate listeners, current state.
- Handlers that wrote to their own captured node (home start button, invitation copy and regenerate, joke textarea input) now use `event.currentTarget` (home note via `#start-note`), because the captured node may be the discarded twin.
- Focus: kept nodes keep focus, caret and selection with no code. The 4.11 microtask restore was superseded by a generic fallback in `mount`: if the focused element was replaced, focus and selection move to the element with the same id.
- The Phase A persistent `stageShell`/`reconcileChildren` use in `main.js` was removed, because building the tree stole the live shell from the DOM mid-render. The stage wrapper, seats and regions are now ordinary tree nodes kept by `mount`. `js/dom_update.js` and its tests remain unchanged and available.
**Tests:** `node --check` passed on `js/main.js`, `js/render.js`, `tests/unit/fake-dom.js`, `tests/unit/render-mount.test.js`. Focused: `render-mount.test.js` 9 tests, 9 pass; with `dom-update`, `svg`, `theme`: 16 tests, 16 pass. Full plain `node --test`: 73 tests, 72 pass, 0 fail, 1 skipped (SQL suite, its own credential guard). New tests cover node persistence and in-place updates, zero writes on an unchanged re-render (write counter), a one-field change writing to exactly one node, listener count 1 after four renders and latest-state handler, handler removal, focus/caret/selection through sibling shifts and draft clearing, `currentTarget` input handling, screen change with focus restore by id, and no `innerHTML`. `git diff --check`: no code-file findings; the 4 trailing-whitespace hits remain in older `docs/PROJECT_RECORD.md` lines (280, 294-296), pre-existing and not fixed.
**Decisions:** Generic reconcile in `mount` was chosen over per-region persistent shells because it covers every screen with one small change and keeps existing builders. Positional matching of id-less siblings is correct but can rewrite text instead of moving nodes when a list changes length.
**Risks:**
- `main.js` cannot be imported in Node (it reads `document` at load), so tests exercise `render.js` with trees built like `main.js`'s, not `main.js` itself. Real-browser focus, caret, CSS animation continuity, radiogroup/keyboard behaviour and two-browser play are Not Tested.
- Any new handler that captures its own node, or any direct `addEventListener` on a re-rendered node, would break the model; use `on()` and `event.currentTarget`.
- Mutating a node outside a render (e.g. button text set by a handler) is reset to the next render's value, as with the old rebuild.
- Inline SVG is patched node by node; the divider is deterministic, so unchanged re-renders do not write to it (verified only with the fake DOM).
**Credit usage:** 181.88 (Actual, user-supplied, per SD-07). No further reading supplied; no consumption for this step is stated.
## SD-06 Phase B step 2: illustrated mission decision cards (task 8.2, partial)
**Status:** Step 2 implemented; automated checks pass. Steps 3-4 (avatars, stage layout) and Phases C-D not started. Task 8.2 is NOT marked complete. Browser checks are Not Tested.
**Files added:** `js/content/cards.js` (20 labels, icon ids, accent tokens; `cardFor`, `cardOrFallback`), `js/art/card_icons.js` (20 icons through `svg()` only; `buildIcon`, `ICON_IDS`, `hasIcon`, `phaseOffset`; about 8.3 KB), `js/card_view.js` (pure render data: `choiceCards`, `waitingCards`, `revealCards`, `nextCardIndex`), `js/card_ui.js` (DOM builders for the card button, face-up card and thinking card), `css/cards.css`, `tests/unit/cards.test.js` (12 tests).
**Files changed:** `js/main.js` (imports; choosing/submitting uses card buttons, waiting uses a locked card plus a thinking placeholder, reveal uses two face-up cards, `data-region="cards"` routes the card table into the stage cards region, intro gets class `mission-intro`, unused `optionText` removed), `index.html` (link to `css/cards.css`), this record.
**Not touched:** Supabase, SQL, RPCs, RLS, auth, `api.js`, `session.js`, `sync.js`, `state.js`, `mission_view.js`, `missions.js` wording, existing tests.
**Behaviour kept:** `role=radiogroup`/`radio`, `aria-checked`, `#confirm-decision` and its Retry label, Tab/Space/Enter (native button), "Decision already locked" and "Decision submitted", "Waiting for the X to decide.", consequence/outcome/collectible/Ships AI text, 44px+ targets (cards are at least 7.5rem tall), CSP (no inline style attributes, no `<style>`, no external fonts or images), reduced-motion.
**Decisions:**
- Accessible name of each card is `${n}. ${full option text}`. Visible text is the short label, number badge and (when selected) a check badge. Selected also means raised card and a 3px double border, so it differs by more than colour.
- Arrow keys (Right/Down next, Left/Up previous, Home/End, wrapping) move focus and selection. All four cards stay in the tab order (no roving tabindex), so Tab behaviour is unchanged.
- Waiting: the player's card is shown face-up with a "Locked" badge and the full text as `aria-label`. The partner side is a dashed face-down "?" card labelled "Thinking…" built from the pending role only. The `waitingCards` model reads only `myChoice` and `pendingRole`; a test feeds it hostile partner fields and checks they are ignored.
- Reveal: the "Captain chose:/Co-Pilot chose:" paragraphs are replaced by two face-up cards whose `aria-label` carries the same full wording. The "Reveal" heading moved into the card table. The "Loading both decisions…" fallback is unchanged.
- Idle motion: six CSS keyframe classes (`idle-bob/wiggle/sway/pulse/float/tilt`), phase offset by `--idle-delay` set via `style.setProperty` (CSSOM, allowed under `style-src 'self'`). Disabled under `prefers-reduced-motion`.
- Each icon root gets `id="art-<slot>-<iconId>"`. `mount()` matches by id, so a different icon is replaced instead of patched in place; this prevents `mount` from ever calling `setAttribute('style', ...)`, which CSP would block. The slot keeps ids unique when both players pick the same option.
- Intro tightening is CSS only (smaller, muted text). No content removed.
**Tests:** `node --check` passed on `js/content/cards.js`, `js/art/card_icons.js`, `js/card_view.js`, `js/card_ui.js`, `js/main.js`, `tests/unit/cards.test.js`. Focused `cards.test.js`: 12 tests. Full plain `node --test`: 85 tests, 84 pass, 0 fail, 1 skipped (SQL suite credential guard). The first full run had one failure in my own new test (an over-strict node-count assertion for the 3-node beacon icon); I corrected the assertion and re-ran. Tests cover: 20 entries, 3-6 word labels, distinct labels, 4 distinct icons per mission and 20 overall, every icon id built, decorative attributes, no style attribute, total/safe lookup for invalid input, aria-label wording, privacy of waiting/choosing data and the thinking card DOM, reveal data, arrow-key logic, radio button semantics and handlers, locked card text. `git diff --check` on code, CSS, HTML and tests: clean. Whitespace findings remain only in older `docs/PROJECT_RECORD.md` lines 280, 294-296 (pre-existing, not fixed).
**Visual check:** I rendered all 20 icons to a PNG contact sheet with macOS Quick Look (outside the repo, `/tmp`) and inspected it; shapes read correctly. This is not a browser test.
**Risks:**
- Not Tested in a browser: the 2x2 layout at 320px, card heights and label wrapping, CSS specificity against `glass.css` option styles, animation continuity across re-renders, focus after arrow-key selection, screen-reader output of `role=group` face-up cards, forced-colors appearance, two-browser play.
- `main.js` cannot be imported in Node, so its wiring (waiting/reveal branches, `data-region` routing) is covered only by `node --check` and by tests of the extracted modules.
- A few icons are simple (beacon is a bright star, reverse is a UFO with chevrons); art quality is a taste call for review.
- `card_ui.js` handlers must stay on `on()` with `event.currentTarget`; the arrow handler reads `currentTarget.parentNode.children`, which assumes the four buttons are the group's only children.
**Credit usage:** no new reading supplied; no consumption stated.
## SD-06 Phase B step 3: Captain and Co-Pilot avatars (task 8.2, partial)
**Status:** Step 3 implemented; automated checks pass. Step 4 (stage layout overhaul), Ship AI character and Phases C-D not started. Task 8.2 is NOT marked complete. Browser checks are Not Tested.
**Files added:** `js/art/avatars.js` (`buildAvatar(role)`, `buildSeat(seat)`; art built only through `svg()`), `js/avatar_view.js` (pure `seatViews(state, view, now)`, `moodFor`, `MOODS`), `css/avatars.css`, `tests/unit/avatars.test.js` (7 tests).
**Files changed:** `js/main.js` (imports; `stageFor` now takes `state` and renders the two avatar seats plus the old Ship AI dot in the seats region), `index.html` (link to `css/avatars.css`), this record.
**Not touched:** Supabase, SQL, RPCs, RLS, auth, `api.js`, `session.js`, `sync.js`, `state.js`, `mission_view.js`, existing tests.
**Decisions:**
- Art depends on role only. Captain: orange-red suit, peaked cap with gold band and star, epaulettes, raised brow. Co-Pilot: turquoise suit, headset with mic boom, wobbling antenna, wide eyes, sweat drop while thinking. All face variants are in the tree; CSS shows one per `data-mood` (idle, thinking, locked, reveal, offline).
- Seat container is `role=group` with `aria-label` such as "Captain, you, connected, decision locked"; art, name and badge are `aria-hidden`. Seats have no tabindex or handlers. The seats region lost `aria-hidden` (it is now `role=group` "Crew") so the names are readable.
- Privacy: `seatViews` reads only `players` presence via `partnerStatus`, `missions.*_submitted`, `missions.revealed`, `state.connection`, and `view.role`/`view.submitted` for the viewer's own seat. It never reads `state.decisions` or any choice field. A test swaps both choices and checks identical output, and checks the serialised output contains no "choice"/"option".
- Presence: partner seat uses `partnerStatus` (30 s `last_seen` rule); own seat is `connected` when `state.connection === 'connected'`, otherwise `unknown` (never claimed offline). Offline wins over every other mood, then reveal, locked, thinking, idle. Badges: Offline, Revealed, Locked in, Thinking, or "You" when idle.
- Stable ids `seat-captain`/`seat-copilot` and `avatar-<role>`, fixed child structure. A poll-style re-render with unchanged data performs zero writes on the seats subtree (fake-DOM test); a mood change keeps every node and only rewrites class, `data-mood`, `aria-label` and badge text.
- Idle motion (bob, blink, antenna wobble) is CSS only, stopped when offline and under `prefers-reduced-motion`. No inline styles, no external assets.
- Lobby avatars left for Phase E.
**Tests:** `node --check` passed on `js/main.js`, `js/avatar_view.js`, `js/art/avatars.js`. Focused `avatars.test.js`: 7 pass. Full plain `node --test`: 92 tests, 91 pass, 0 fail, 1 skipped (SQL credential guard). `git diff --check` on js, css, index.html and tests: clean; whitespace findings remain only in older `docs/PROJECT_RECORD.md` lines 280, 294-296 (pre-existing).
**Risks:**
- Not Tested in a browser: avatar rendering and proportions, CSS display toggles of face variants, `transform-box` animation behaviour, seat layout at 320px, specificity against `theme.css` seat rules, forced-colors, screen-reader reading of the seat groups, two-browser play.
- `main.js` cannot be imported in Node; the wiring is covered by `node --check` and the extracted modules' tests.
- Presence changes only when a re-render happens (the 30 s threshold is evaluated at render time), so an idle room may show "connected" until the next poll.
- Art quality is a taste call for review.
**Credit usage:** no new reading supplied; no consumption stated.
## SD-06 Phase B step 4: mission stage layout and hierarchy (task 8.2, partial)
**Status:** Step 4 implemented; automated checks pass. Phase B is complete as far as automated checks go. Task 8.2 is NOT marked complete here (the orchestrator updates it). Phases C-E, the Ship AI character and collectible illustrations are not started. Browser checks are Not Tested.
**Files added:** `js/stage_view.js` (pure `progressPips`, `introView`, `toggleIntro`, `INTRO_CLAMP_CHARS`), `js/stage_ui.js` (`buildStage`, `buildBanner`, `buildCaption`, `STAGE_REGIONS`), `js/art/stage_scene.js` (`buildStageScene`: window frame plus one horizon silhouette per mission, via `svg()`), `css/stage.css`, `tests/unit/stage.test.js` (8 tests).
**Files changed:** `js/main.js` (stage shell moved to `stage_ui.js`; `missionContent` replaced by `missionRegions`, which returns named regions; reveal view restructured; intro toggle state), `index.html` (link to `css/stage.css`), this record.
**Not touched:** Supabase, SQL, RPCs, RLS, auth, `api.js`, `session.js`, `sync.js`, `state.js`, `mission_view.js`, `theme.js`, `theme.css`, `glass.css`, existing tests. `stageDivider` in `svg.js` is kept (still tested) but no longer used by `main.js`.
**Layout:** The stage has eight fixed regions in this order: scene, seats, banner, caption, cards, result, action, status. All are always created, so the wrapper, scene and seats keep their identity across choosing, waiting and revealed. Empty regions are hidden with `:empty`.
- Scene: a themed window frame and horizon (ringed planet, signal waves, vault skyline, crescent moon, large world) coloured by CSS classes from the existing theme variables. Neutral scene for any other mission number. Decorative, `aria-hidden`.
- Seats: captain left, Ship AI marker centre, co-pilot right, overlapping the lower edge of the scene.
- Banner: title plus five progress pips. The pips are `aria-hidden`; a visually hidden "Mission N of 5" is the text equivalent. Current pip is larger and ringed, done pips are filled, to-do pips are hollow (not colour only).
- Caption: the intro in a bubble. Intros over 150 characters are clamped to three lines by a CSS class, with a `Read more` / `Show less` button (`#intro-toggle`, `aria-expanded`, `aria-controls="mission-intro"`). The full text is always in the DOM; `introView` never changes it. The toggle is reset when the mission changes.
- Cards, then one primary action button (`#confirm-decision`, `#advance-mission` or `#journal-offer`, full width on narrow screens), then a compact status strip (hint, waiting, already-locked and error messages; `role=status`/`alert` kept).
- Reveal: two cards, consequence caption, outcome as a pill badge, collectible as a labelled chip (name and description both kept; no illustration), Ships AI list unchanged, ending text and journal button as before.
- Hint shortened to "Pick one, then confirm. Choices stay private until both lock in." Waiting, locked, error and ending messaging is unchanged.
- Backdrop: the stage uses `color-mix` translucent gradients (68% of the theme colours) with an rgba fallback declared first. The window sky is a faint wash and the seats and caption have dark 55-72% scrims, so text stays on dark. CSS fallback (no WebGL) uses the same translucent layers over `#scene-root.fallback-active`.
- Responsive: narrow stacked layout from 320px, taller scene from 520px, four card columns from 900px; reveal table capped at 34rem; long text wraps (`overflow-wrap` inherited, `min-width: 0` on stage children).
**Tests (this step):** 8 tests in `stage.test.js`: pips totality for 1-5 and for 12 invalid inputs, intro text never altered for the real five intros and odd input, strict-boolean toggle, banner text equivalent and caption keeping the full text, per-mission scene art (five distinct, no style attribute, invalid input safe), node identity of wrapper, scene art, seats and seat subtree across choosing, waiting and revealed with `mount()`, and a source scan of the new files for innerHTML/`<style>`/style attribute/external URL/`url(`. One test of mine failed once (a node-count threshold one too high for the neutral scene) and was corrected; no production code changed for it.
**Decisions:**
- The stage shell moved from `main.js` into `stage_ui.js` so the persistence test runs against the real builder. `main.js` itself still cannot be imported in Node.
- `data-region` routing was removed; `missionRegions` returns regions explicitly instead of sorting nodes by guesswork.
- Pips use fixed total 5 from `view.missionCount`; invalid totals fall back to 5.
- The clamp is by character count (150), not measured height, so a clamp can apply where the text would have fit on a wide screen; the toggle is then harmless. No text is ever removed.
**Risks:**
- Not Tested in a browser: all CSS (stacking and the negative seat margin over the scene, `line-clamp`, `color-mix` support and fallback, contrast over the live WebGL backdrop, layout at 320/768/1440 and horizontal overflow), specificity against `glass.css` ID rules (button widths use ID selectors to win), forced-colors, screen-reader reading of banner, toggle and seats, focus kept on `#intro-toggle` after a re-render, two-browser play.
- Scene art and pip look are taste calls for review. Four-column card layout at 900px+ is untested visually.
- The `Read more` button is a new focusable element; it adds one Tab stop before the cards.
**Credit usage:** last user-supplied reading 181.88 (Actual). Current reading pending verification; no figure invented.

## SD-06 Phase B summary (steps 1-4, task 8.2)
**Scope delivered:** root mount reconcile and `on()` handlers (step 1), illustrated decision cards (step 2), Captain and Co-Pilot avatars (step 3), stage layout, banner/pips, caption bubble, action and result hierarchy (step 4).
**All files, steps 1-4:**
- Added JS: `js/content/cards.js`, `js/art/card_icons.js`, `js/art/avatars.js`, `js/art/stage_scene.js`, `js/card_view.js`, `js/card_ui.js`, `js/avatar_view.js`, `js/stage_view.js`, `js/stage_ui.js`.
- Changed JS: `js/render.js`, `js/main.js`.
- Added CSS: `css/cards.css`, `css/avatars.css`, `css/stage.css`. Changed HTML: `index.html` (three stylesheet links).
- Tests: `tests/unit/render-mount.test.js` (9), `cards.test.js` (12), `avatars.test.js` (7), `stage.test.js` (8); `tests/unit/fake-dom.js` extended (existing API unchanged).
**Automated results:** `node --check` passed on all 16 changed or added JS files (the 11 above, `fake-dom.js` and the four test files). Focused Phase B tests: 36 tests, 36 pass. Full plain `node --test`: 100 tests, 99 pass, 0 fail, 1 skipped (SQL suite credential guard). Earlier step totals were 73, 85, 92. No Phase B automated check failed in the final runs; the only failures along the way were my own new assertions, corrected the same step.
**`git diff --check`:** clean for js, css, index.html and tests (it ignores untracked files, so I also grepped the new files for trailing whitespace: none). It reports only the old `docs/PROJECT_RECORD.md` lines 280 and 294-296 (pre-existing, not fixed).
**Static re-verification:** partner choice is not reachable before reveal in the new view data. `avatar_view.js` and `stage_ui.js` never read decisions or choices. `card_view.js` reads `myChoice` only in `waitingCards`, and `captainChoice`/`copilotChoice` only in `revealCards`, which `main.js` calls only in the revealed phase; `buildMissionView` leaves those fields null until `mission.revealed`. Grep of the new JS and CSS found no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `<style`, style attribute, `.style.` access, external URL, `@import` or `url(`. The one CSSOM write is `style.setProperty('--idle-delay')` in `card_icons.js` (step 2, allowed by `style-src 'self'`). Ids and aria preserved: `#confirm-decision`, `#advance-mission`, `#journal-offer`, `#open-log`, `#close-log`, `#close-journal`, `#joke-input`, `#add-joke`; `role=radiogroup`/`radio` with `aria-checked`, `role=alert`/`status`, labels "Decision options", "Mission console", "Crew", "Ships AI comments".
**Decisions across Phase B:** generic reconcile in `mount()` rather than per-region shells; card accessible names keep full option text; arrow keys move selection but all cards stay in the tab order; seat art depends on role only and seat data uses public flags only; fixed stage regions so identity persists.
**Remaining risks:** all visual and interaction behaviour is unverified in a browser; `main.js` wiring is covered only by syntax checks and tests of extracted modules; art is simple and subjective; `mount()` handler rules (use `on()` and `event.currentTarget`) must be followed by Phase C-E code.
**Not Tested (browser):** rendering and layout at 320/768/1440 with no horizontal scroll; stage translucency and contrast over the live WebGL backdrop and over the no-WebGL fallback; card, avatar and scene appearance; CSS `line-clamp`, `color-mix` and its fallback; Read more keyboard use and focus retention; Tab order, arrow-key selection and focus after selection; animation continuity and reduced-motion; forced-colors; screen-reader output for banner, pips, seats and cards; CSP console errors; full two-browser play through five missions.
**Credit usage:** last user-supplied reading 181.88 (Actual). Current reading pending verification; nothing estimated.

## Scope_Decision SD-08: Planning tolerance of about 350 credits
**Decision status:** Approved by the user in a follow-up instruction.
**Decision:** The user states about 350 Kiro credits is now the acceptable planning tolerance. It supersedes the 200.00 cap (SD-01/SD-06) and the about-300 planning reference (SD-07). It is a planning tolerance, not a strict hard cap.
**Figures:** latest user-supplied Actual 181.88; current reading pending verification. 350.00 - 181.88 = 168.12 is an Estimate/Allowance, not Actual. Locked contingency 5.00 and usage-panel allowance 10.00 are unchanged.
**Steering note (Not Tested/unverified items unchanged):** the YAML-array `fileMatchPattern` syntax now used in `storytelling.md` and `visual-design.md` is verified against the Kiro steering docs (kiro.dev/docs/steering); the files were not loaded in a live Kiro session. Still unverified: SQL-vs-JS `compute_ending` equivalence, live RLS/RPC/Realtime, browser/visual/two-browser behaviour. Presence is evaluated only on render. Layer B and attack tests are unwritten.
**Follow-up:** `.kiro/steering/development-workflow.md` "Credits" bullet still cites 300; not edited here.

## Scope_Decision SD-09: Cinematic Visual Foundation (CVF) additional scope
**Decision status:** Approved by the user in the "Milestone 5 - Cinematic Visual Foundation" instruction.
**Naming:** The user called this "Milestone 5". It is recorded as "Cinematic Visual Foundation (CVF)", tasks.md section 9, to avoid confusion with the SD-01 Milestone 5 (Testing and security, tasks 5.0-5.6). CVF is NOT that milestone and does not replace or waive Milestone 5, Milestone 6, or checkpoints 3.10 and 4.15. All of those remain open.
**Art direction:** original, Avatar-inspired atmospheric alien environments (bioluminescent, layered). No copyrighted assets or names. ELYSIUM is the original planet. Extends SD-06; Cozy Cosmic Comedy remains the character style.
**Phases mapped to tasks:** 5A Visual foundation = 9.1; 5B Spaceship bridge = 9.2; 5C ELYSIUM bioluminescent rainforest = 9.3; 5D reusable environments and transitions (skip, reduced motion, no additional planets) = 9.4; 5E polish, optional audio, performance, regression and security checks = 9.5. Only 9.1 is authorised now. Stop for user approval before each later phase; 9.2-9.5 are optional tasks so they are not auto-run.
**Constraints:** preserve gameplay, Supabase, realtime, Ship's Log, collectibles, auth, RLS, RPCs and CSP. No database or security changes without approval. No new dependencies; reuse Three.js, CSS and `svg.js`. Honour reduced motion and keep the WebGL-off fallback. Audio only if budget and architecture justify it.
**Credit position:** about 350 planning tolerance per SD-08, not a hard cap and not a new allocation for this work. Latest user-supplied reading 181.88 (Actual); current reading pending verification. No estimate for CVF has been made.
**Baseline (honest):** automated tests last recorded 100 tests, 99 pass, 0 fail, 1 skipped (not rerun for this documentation change). Browser and visual checks are Not Tested. Checkpoints 3.10 and 4.15 are still open. Live database, Layer B and attack tests remain Not Tested or unwritten.

## 9.1 Phase 5A: Visual foundation (SD-09)

**Status:** Delivered on automated checks only. Browser, visual and performance checks are Not Tested. Phases 5B-5E not started; await user approval for 5B.

**Baseline before:** `node --test` 100 tests, 99 pass, 0 fail, 1 skipped. **After:** 107 tests, 106 pass, 0 fail, 1 skipped (7 new tests in `tests/unit/scene-config.test.js`; no existing test changed).

**Files**
- New: `css/cinematic.css` (tokens: deep-space gradients, glow/rim colours, blur and elevation levels, system-font type scale, durations at most 900 ms, easing; per-mission glow on the existing `theme-mission-1..5` classes; refinements for glass panels, buttons, headings, opening screen, mission play panel and stage). Linked last in `index.html`.
- New: `js/scene/scene_config.js` (pure: tier-based star layers, seeded star data, twinkle, nebula layers and drift, camera drift).
- Changed: `js/scene/starfield.js` (3 depth layers, 2 on low tier; per-star brightness through vertex colours; per-layer twinkle), `nebula.js` (2/3/4 layered canvas-texture sprites by tier, slow drift, original palette), `planet.js` (additive back-face atmosphere shell, palette-aware), `ship.js` (faint teal rim point light), `scene.js` (cool back rim light, camera drift, calls layer updates inside the existing single render loop), `css/fallback.css` (layered gradient nebula and stars, drifting/twinkling near-star layer, planet shading).
- Tests: `tests/unit/scene-config.test.js`.

**Decisions**
- No new loop: all animation runs in the existing `requestAnimationFrame` loop; hidden-tab pause, DPR cap 1.5 and the reduced-motion static frame are unchanged. Fallback adds two CSS animations (transform, opacity), disabled under `prefers-reduced-motion`.
- Per-star size variation is expressed as per-layer size plus per-star brightness (PointsMaterial has no per-vertex size), avoiding custom shaders.
- Low tier: 90 stars in 2 layers, 2 nebula layers at 128 px, no camera drift. High tier: 260 stars in 3 layers, 4 nebula layers at 256 px.
- Typography uses system stacks only (`ui-rounded` first for display). No DOM, id, aria or behaviour changes; no JS outside `js/scene/` touched.
- Contrast by reasoning, not measurement: panels are at least 0.82 alpha over #121440, so worst case behind a bright star is about #4b4c6e; `--text` #f2f5ff gives about 8:1 and `--muted` #b7c3e5 about 4.9:1.

**Checks:** `node --check` on all `js/scene/*.js` and the new test; focused and full `node --test` as above; `git diff --check` clean (also checked untracked new files for trailing whitespace); security grep over `js/` and `index.html` shows only three comment hits already present (`js/render.js`, `js/svg.js`, `js/dom_update.js`), no new hits. Working tree already held other uncommitted changes, so `git diff --stat` is not a measure of this task.

**Risks:** Texture and geometry are not disposed on teardown (as before). Additive atmosphere shell and `backdrop-filter` blur could cost on weak GPUs. The `ui-rounded` stack varies by OS. Nebula and rim-light looks are untuned without a browser.

**Not Tested:** real-browser rendering of the WebGL scene and CSS fallback, frame rate and battery on low-tier devices, reduced-motion in a browser, measured contrast, forced-colors mode, WebGL-off path. Checkpoints 3.10 and 4.15 remain open; live database, Layer B and attack tests remain Not Tested or unwritten.

**Credit:** latest user-supplied reading 181.88 (Actual); current reading pending user verification. No estimate made.

### 9.1 Phase 5A verification
**Browser used:** Google Chrome (headless=new) on macOS, driven by CLI flags only (no new dependency; no package.json change). Served locally with a throwaway `python3 http.server` from `/tmp` plus a probe page that iframes the app and reports `scrollWidth`, canvas presence, fallback class and `prefers-reduced-motion`. Scope: opening screen (`#/`) only. No room created, no Supabase write; the mission interface needs a live room and is Not Tested. Screenshots were viewed.
| Check | Result | Evidence |
|---|---|---|
| Opening screen 1440 and 768 px, WebGL on | Passed | Screenshots viewed; text readable; scene mounts (canvas present); no horizontal overflow (scrollWidth equals innerWidth) |
| Opening screen 320 px, WebGL on | Passed | Probe iframe at a true 320 px: scrollWidth 320, canvas present, screenshot viewed. Cosmetic: the heading wraps with the comma at the start of a line ("STRANGERS / , ONE") |
| WebGL off (`--disable-gpu --disable-3d-apis --disable-webgl`) 1440 and 320 px | Passed | No canvas, `fallback-active` set, CSS starfield and planet glow visible, no overflow, text clearly readable, button usable |
| Reduced motion (`--force-prefers-reduced-motion`; matchMedia true) | Passed | Scene mounts as a static frame; text at full brightness. Planet appears as a soft blur in that frame |
| Text contrast | Not Tested (measured) | Visual check only: heading, body and button look readable with WebGL on, though the ship mesh passes behind the translucent panel text at 768 px and 320 px, lowering contrast in that area. No 4.5:1 measurement |
| Console/CSP errors | Not Tested | Chrome stderr logging showed only macOS display-link and process messages; page console messages are not retrievable without CDP |
| Frame rate, battery, low-tier devices, forced-colors, Safari/Firefox, real GPU | Not Tested | Not available through flags |
| Mission interface, avatars, cards, reveal | Not Tested | Needs a live room (Supabase writes); deliberately not started |
**Fixes made:** none; no code changed, so tests were not rerun (baseline 107 tests, 106 pass, 1 skipped stands).
**Remaining issues (none confirmed as a 5A regression):**
- A bright turquoise vertical line shows at both sides of `#app` on every width. Cause: `app.focus()` in `js/main.js` on route change makes the global `:focus-visible` outline in `css/base.css` (present at HEAD, not a 5A change) show on `<main tabindex="-1">`. Needs a decision (e.g. suppress the outline on `#app` only); left untouched as out of 5A scope.
- Ship mesh passes behind panel text at narrow widths (readability, minor).
- Heading comma wraps alone at 320 px (cosmetic).
**Steering check:** `.kiro/steering/development-workflow.md` Credits bullet states about 350 as planning tolerance, not a strict hard cap.
**Credit:** latest user-supplied reading 181.88 (Actual); current reading pending user verification. No estimate made.

## 9.2 Phase 5B: Spaceship bridge (SD-09)
**Status:** Delivered on automated checks and an offline-harness browser check. Live-room mission screen Not Tested. 5C-5E not started. PROP-01 creative direction only; no redesigned missions, scoring, After Hours, hidden objects, secret messaging or planet music.
**Baseline before:** `node --test` 127 tests, 126 pass, 1 skipped. **After:** 132 tests, 131 pass, 0 fail, 1 skipped (5 new in `tests/unit/bridge.test.js`; no existing assertion changed).
**Files**
- New: `js/bridge_view.js` (pure `bridgeConfig(mission, view)`: view name, per-mission light and palette, Captain/Co-Pilot station accents; total for invalid input), `js/art/bridge_art.js` (window frame with lintel, sill, struts; nav hologram; both via `svg()`, aria-hidden), `css/bridge.css` (linked after `stage.css`), `tests/unit/bridge.test.js`.
- Changed: `js/stage_ui.js` (scene div is now `.stage-scene.bridge-window[data-view]` holding `.bridge-viewport[data-view]` (the existing scene art), frame art and a sheen span; the nav hologram sits inside the existing Ship AI slot), `index.html` (one `<link>`).
- Stage shell region order and count are unchanged (scene, seats, six regions), so existing stage tests pass untouched.
**What it does**
- Window: curved lintel and sill, slanted struts, glass reflection, slow light sweep, drifting star layer, mission-tinted haze. The outer `.mission-play` glass steps aside (`:has(> .mission-stage)`) and the stage background is transparent over the window, so the WebGL backdrop (or the CSS fallback) shows through. Ceiling band, edge bars and a deck glow are pseudo-elements.
- Stations: chair-back silhouette, instrument console with blinking lights and role accent (`--captain`, `--copilot`) via seat pseudo-elements; seat markup, aria-labels, badges and moods unchanged. Visual order by CSS `order`: Captain left, hologram centre, Co-Pilot right (seats are not focusable).
- HUD: banner, caption and status are translucent panels (0.86 alpha scrim, corner brackets, scanline texture, edge glow); one shimmer bar on the banner. Primary action keeps its size (48 px min) and gains an accent ring.
- Foundation hook: `.bridge-window[data-view]` with inner `.bridge-viewport`. `data-view="space"` is the only value. A later panoramic view replaces the viewport contents and adds a name to `BRIDGE_VIEWS`. No panning, hotspots or hidden objects built.
**Decisions**
- No Three.js change (not cheap enough to justify); the live scene is unchanged and is seen through the window.
- My animations (transform and opacity only): view drift, window sweep, two console blinks, nav ring spin, banner shimmer = 6. The existing avatar bob/blink/wobble loops are extra, so the stage total is higher than 6 (see risks). All mine are off under `prefers-reduced-motion` (pseudo-elements are listed explicitly, since `*` does not match them).
- Narrow fix: `avatars.css` lets seats wrap, which stacked the Co-Pilot under the Captain at 320 px. `bridge.css` sets nowrap and compact seat/hologram sizes below 520 px.
**Browser checks** (headless Chrome on macOS via CLI flags; throwaway `/tmp` harness mounting the real `buildStage`, `buildBanner`, `buildCaption`, avatar seats and the real Three.js scene with sample view data; no Supabase, config.js not read; harness and server deleted; screenshots viewed)
| Check | Result | Evidence |
|---|---|---|
| Missions 1 and 4 x choosing/waiting/revealed at 320, 768, 1440, WebGL on | Passed | 18 runs; scrollWidth equals innerWidth in all; canvas present; screenshots viewed (1440 m1, 320 m4 waiting, 768 m4 revealed and others) |
| WebGL off (`--disable-gpu --disable-3d-apis --disable-webgl`), 320 and 1440 | Passed | No canvas, `fallback-active`, CSS space visible through the window, bridge looks complete, no overflow |
| Reduced motion (`--force-prefers-reduced-motion`), 320 and 1440 | Passed (partial) | matchMedia true, layout intact, no overflow. Stopped animations judged from CSS, not observed |
| Wrapped seats at 320 | Failed, then fixed | First run stacked the Co-Pilot; after the fix both stations sit on one row (re-run at 320, 6 states, no overflow) |
| Live-room mission screen with real cards, results, terminal reveal | Not Tested | Needs a live room. Harness used stand-in option buttons (narrow stacked buttons in screenshots are a harness artefact, not the real card UI) |
| Contrast 4.5:1, console/CSP errors, frame rate, low-tier devices, forced-colors, other browsers | Not Tested | Contrast by reasoning only (scrims at least 0.86 alpha over dark); no CDP |
**Checks:** `node --check` on changed JS; focused then one full `node --test` as above; `git diff --check` clean; no trailing whitespace in new files; security grep shows only the three existing comment hits (`render.js`, `svg.js`, `dom_update.js`), no new hits.
**Risks:** `:has()` and `color-mix()` need a current browser (older ones fall back to the previous panel look, untested). Backdrop-filter removal on `.mission-play` and several pseudo-element layers are untuned for weak GPUs. Total concurrent animations on the stage exceed 6 once avatar loops are counted. Chair, console and hologram looks are untuned against real card heights.
**Credit:** latest user-supplied reading 181.88 (Actual); no estimate made.
## 9.3 Phase 5C: ELYSIUM bioluminescent rainforest (SD-09)
**Status:** Delivered. Presentation only: no mission content, choices, outcomes, scoring, PROP-01, hotspots, panning, hidden objects, audio, DB, RLS, RPC, auth, CSP or dependency change. 5D-5E not started.
**Baseline before:** `node --test` 133 tests, 132 pass, 1 skipped. **After:** 140 tests, 139 pass, 0 fail, 1 skipped (7 new in `tests/unit/elysium.test.js`; no existing assertion changed).
**Mission mapping decision:** ELYSIUM is shown for Mission 1 only (first contact). Missions 2-5 keep the default 'space' view. The mapping is `missionNumbers` in `BRIDGE_ENVIRONMENTS` (`js/bridge_view.js`); `resolveBridge(n)` returns the view. `bridgeConfig` and `BRIDGE_VIEWS` are unchanged. Side effect: Mission 1 no longer shows its stand-in stage scene art inside the window.
**Files**
- New: `js/elysium_view.js` (pure seeded generators, tier counts, 9 layers with distinct depths), `js/art/elysium_art.js` (svg() builder), `css/elysium.css` (linked after bridge.css), `tests/unit/elysium.test.js`.
- Changed: `js/bridge_view.js` (registry, `environmentForMission`, `resolveBridge`), `js/stage_ui.js` (uses `resolveBridge`; tier read once via `deviceTier`), `index.html` (one link), tasks.md, visual-design.md.
**Layer/depth contract:** `.bridge-viewport[data-view="elysium"] > .viewport-world > .elys-layer[data-depth]`. Depth 0 (sky) to 1 (nearest): sky 0, rocks 0.1, forest-far 0.25, mist-far 0.35, forest-mid 0.5, shafts 0.6, spores 0.7, forest-near 0.85, mist-near 0.92. One shared viewBox 480x120, bottom anchored. `.viewport-world` may later be wider than the viewport. No hotspot layer.
**Animation:** 6 keyframes (sway, mist, pulse, spore-a, spore-b, shaft) on 10 elements (measured 10 running animations inside the viewport). The star pseudo-layer drift is disabled for ELYSIUM. All off under reduced motion (measured 0 animations). No blur filters. Hidden-tab pausing relies on the browser; no JS added. No pointer parallax.
**Tiers:** viewport nodes measured 159 (medium) and 90 (low, 320 px start). Pure bounds in `TIER_COUNTS`.
**Browser checks** (headless Chrome, CLI flags, live two-session run against the approved throwaway project; config.js hostname matched, never printed; throwaway rooms created; temp files deleted; screenshots viewed: 1440 WebGL on, 1440 WebGL off, 320 WebGL off)
| Check | Result |
|---|---|
| Live Captain + Co-Pilot, Mission 1: 4 cards unobstructed (elementFromPoint), lock-in, waiting text, reveal, Continue, Mission 2 returns to 'space' | Passed (WebGL on, WebGL off, WebGL off + reduced motion at 320 start) |
| Co-Pilot still sees choosing while Captain is locked | Passed |
| scrollWidth equals innerWidth at 320, 768, 1440, all phases, both roles | Passed |
| No-WebGL fallback shows full ELYSIUM | Passed |
| Reduced motion (forced): 0 running animations | Passed |
| Console errors | Only favicon 404 seen (first run printed; other runs reported 1 error each, not individually inspected) |
| Look found moons/ringed giant cropped out | Failed, fixed (bodies moved lower), re-checked WebGL off 1440 and 320 |
| Frame rate | WebGL off: about 60 fps (headless). WebGL on: 3 fps under software GL (SwiftShader), not meaningful for real GPUs. Real-device rate **Not Tested** |
| Contrast measurement, other browsers, forced-colors view, real low-tier device, 768 px visual inspection | Not Tested |
**Checks:** `node --check` on changed JS; `git diff --check` clean; no trailing whitespace; security grep no new hits.
**Risks:** SwiftShader fps shows WebGL plus DOM layers may be heavy on weak GPUs (untested). `color-mix`/`:has` need current browsers. The ringed giant is mostly hidden behind trees on short windows.
**Credit:** latest user-supplied reading 181.88 (Actual); no estimate made.

## 9.3 follow-up: full-viewport panoramic bridge
**Status:** Delivered on automated checks and an offline-harness browser check. Presentation only: no DB, Supabase, RLS, RPC, auth, CSP, dependency, mission, hotspot, panning or mechanic change. 9.3 checkbox unchanged. 5D-5E not started.
**Baseline before:** 140 tests, 139 pass, 1 skipped. **After:** 140 tests, 139 pass, 0 fail, 1 skipped (no tests added: no new pure logic).
**Files**
- New: `css/panorama.css` (linked last in `index.html`).
- Changed: `js/stage_ui.js` (the six regions now sit in one `.stage-hud` wrapper; shell children are scene, seats, hud), `tests/unit/stage.test.js` (two structure assertions only: shell has 3 children and the `.stage-hud` wrapper holds the 6 regions in order; cards are now `hud.childNodes[2]` instead of `shell.childNodes[4]`; nothing weakened), `index.html` (stylesheet link, `viewport-fit=cover` so `env(safe-area-inset-*)` works).
- Not changed: `bridge.css`, `elysium.css`, art modules, ids, aria, roles, keyboard order, `main.js`.
**What it does**
- `.glass-panel > .mission-play` is one viewport high (`100vh`, then `100dvh`) at the top of the page; `.bridge-viewport` (ELYSIUM layers or 'space' view, unchanged) fills it. No `position: fixed` is used, so nothing can leak when the mission screen is left. Ancestor rules use `:has(> .mission-play > .mission-stage)`, so opening, lobby, journal and log screens keep their layout (no JS class toggle needed).
- Window frame, struts and 5B ceiling/edge/deck pseudo-elements are hidden; a 1 px glass edge line remains. A top scrim keeps the header text legible. The Ship AI hologram is hidden (it would collide with the header).
- Captain top-left and Co-Pilot top-right, compact, safe-area aware. Room title, role and connection lines are a compact centred strip; `#open-log` joins that strip; the inventory moves below the first screen (reach it by scrolling the page).
- Lower HUD: one glass panel (blur 14 px, scrim 0.88 to 0.94 alpha), desktop max 50dvh and 72rem wide (banner and caption side by side from 720 px), mobile max 68dvh with internal scroll (`overscroll-behavior: contain`, touch scrolling), sticky Confirm/Continue below 720 px, `scroll-margin` on cards and terminal.
- WebGL backdrop: ELYSIUM is opaque and covers it fully (Mission 1); the 'space' view is transparent so the backdrop shows through (Missions 2-5).
**Browser checks** (headless Chrome via CLI/CDP, **offline harness**, temp files under `/tmp` deleted: the real `buildStage`, banner, caption, cards, terminal, avatar seats, room-panel markup and Three.js scene with sample state. The live two-session flow was NOT run: the config.js hostname check was blocked by the tool guard, so no config.js was read and no database was touched.)
| Check | Result |
|---|---|
| `.bridge-viewport` equals the window (0,0,innerWidth,innerHeight): Mission 1 and 2, choosing/waiting/revealed, Captain and Co-Pilot, 320/768/1440, WebGL on | Passed (two runs read 8 px low while the existing 0.45 s `.screen` entrance animation was still running under software GL; re-runs passed) |
| WebGL off, reduced motion: 320 choosing, 1440 revealed, 768 Mission 2 waiting | Passed (0 running animations under reduced motion) |
| `scrollWidth <= innerWidth` in every run | Passed |
| `elementFromPoint` at centres of the four cards and Confirm/Continue returns the control | Passed (waiting has no action button, as before) |
| Seat badges visible inside the window | Passed |
| HUD internal scroll reaches the last button at 320 (content 556 to 1008 px in a 433 px panel) | Passed |
| Focused cards stay above the sticky action row at 320 | Passed |
| 44 px targets | Passed (no undersized button) |
| Leaving the mission screen restores #app width/padding, panel padding/radius/blur; no fixed/absolute elements | Passed |
| Contrast (computed from rendered colours over worst-case white under the scrim) | Passed: smallest 5.23 (Mission 2 magenta title), body text 8.4 or higher |
| Screenshots looked at: 1440 M1/M2, 320 M1 choosing, 320 M1 and M2 revealed, WebGL on and off | Passed. Mission 2 stand-in scene art is stretched by `slice` (large pink bar, wave); readable, not pretty |
| Live room, real Realtime flow, Continue to Mission 2 transition | Not Tested |
| Real GPU frame rate, backdrop-filter cost on weak devices, other browsers, real phones and browser-chrome safe areas, forced-colors | Not Tested |
**Checks:** `node --check js/stage_ui.js`; focused tests (68 pass), then one full `node --test` as above; `git diff --check` clean; no trailing whitespace in `panorama.css`; security grep no new hits; `panorama.css` has no `url()`, `@import` or external URL.
**Decisions and risks:** DOM change limited to one wrapper (needed for a single scrollable panel). `:has()` and `color-mix()` need a current browser. One `backdrop-filter` (the HUD). Concurrent animations are unchanged (none added). Inventory sits one screen below the mission view. The Mission 2-5 'space' art needs a proper panoramic redesign in 5D.
**Credit:** latest user-supplied reading 181.88 (Actual); no estimate made.

## 9.3 corrective: ELYSIUM realism and cockpit interior
**Status:** Implemented on automated checks and offline-harness browser checks. **Verdict: PARTIAL.** Large visible improvement, but the result still reads as stylised illustration, not cinematic realism (see verdict). Presentation only: no DB, Supabase, RLS, RPC, auth, CSP, dependency, mission-logic, gameplay, hotspot, panning, collectible, audio, scoring, After Hours or Phase 5D change. 9.3 checkbox unchanged.
**Baseline before:** 140 tests, 139 pass, 1 skipped. **After (one full `node --test`):** 148 tests, 147 pass, 0 fail, 1 skipped (+8 in `tests/unit/elysium-paint.test.js`).

**Diagnosis (from reading the code and looking at the BEFORE shots)**
- The whole scene was a 480x120 SVG viewBox stretched with `slice`: each layer was ONE flat fill (`.elys-silhouette`), so no leaf, branch or surface had its own colour, light or texture.
- The generator used three primitives (spire tree, mushroom dome, palm) with straight-ish quadratic trunks and 4 stock leaf shapes; trees were near copies. Glows were flat circles.
- No lighting model, no atmospheric perspective beyond a per-layer opacity, no noise or shading. `svg.js` does allow gradients but not filters, masks or clip paths, and per-shape gradients would have been hundreds of defs, so the SVG route could not give shaded organic foliage.
- At 390 px the crop kept only a few shapes. The HUD (0.88-0.94 alpha) hid the lower half, and `bridge-frame-art` was `display: none`, so there was no cockpit at all.
- The Three.js backdrop was fully covered by the opaque ELYSIUM sky, so it contributed nothing.

**Feasibility decision:** achievable partly within the constraints with procedural canvas 2D painting (CSP already allows canvas; no new assets, dependencies or allow-list change). `svg.js` was NOT widened. Photographic realism is not achievable this way; see options below.

**Approach**
- `js/elysium_flora.js` (pure, seeded): layer table, tier budgets, value-noise/fbm, recursive `growTree` (taper, curvature, jitter, side branches), `frondShape`, `buildPlan(tier, w, h, seed)`.
- `js/art/elysium_painter.js`: draws the plan, one canvas per layer. Lighting: low sun at left (warm rim), cool skylight, ambient occlusion inside crowns, atmospheric haze toward rose-violet with depth, noise mottling, small blur on far layers (`ctx.filter`, skipped where unsupported), localised additive bioluminescent bulbs. Sky has gradient, sun glow, clouds, ringed giant, two moons, stars.
- `js/art/cockpit_painter.js`: interior drawn as one transparent canvas: curved canopy with ribs and hoops, illuminated seams, side walls, two slim mullions per side (none near the centre), console sill with LEDs, glass edge highlight, faint reflections, twilight spill from the ELYSIUM palette. Centre alpha measured 0.
- `js/elysium_ui.js`: thin controller. Empty canvases are built by `buildPaintedWorld`/`buildCockpit`; one rAF-scheduled pass paints the mounted ones, once per size (repaint only when the window changes by more than 8%, resize debounced 200 ms). No per-frame painting. DPR capped at 1.5 and bitmap width capped per tier (640/1100/1400 px).
- `js/render.js`: `mount()` now leaves `width`/`height` of a `<canvas>` alone, because removing the attribute would clear the painted bitmap when the old node is kept.
- Layers (unique depths, same data-depth contract): sky 0, ridges 0.1, giants 0.2, mist-far 0.3, canopy 0.45, glow-a/b/c 0.52/0.56/0.6, spores 0.7 (SVG dots), trunks 0.85, fronds 0.9, mist-near 0.95.
- Animation (transform/opacity only; 8 animated elements, 8 keyframes in `elysium.css`): fronds sway (rotate, bottom origin), canopy and giants breathe (scale), 3 glow groups pulse with different durations/delays, 2 mist drifts, 2 spore groups. Measured 10 running animations inside the viewport; 0 under reduced motion.
- Environment: `BRIDGE_ENVIRONMENTS` now maps missions 1-5 to `elysium`; `space` stays registered only as the default for invalid numbers.
- HUD: scrim alpha lowered from 0.88/0.94 to 0.76/0.80/0.86 (blur kept). Layout untouched.
- Fallback: no canvas context (old browsers, fake DOM) uses the earlier SVG layers and SVG frame. No-WebGL needs nothing extra (all shots were WebGL-off). A runtime painter error leaves the CSS sky gradient and records `paintStats.error` (no automatic switch to SVG).

**Files**
- New: `js/elysium_flora.js`, `js/elysium_ui.js`, `js/art/elysium_painter.js`, `js/art/cockpit_painter.js`, `tests/unit/elysium-paint.test.js`, `docs/screenshots/*.jpg` (5 files, about 390 KB).
- Changed: `js/art/elysium_art.js`, `js/stage_ui.js`, `js/bridge_view.js`, `js/render.js`, `css/elysium.css`, `css/panorama.css`, `.kiro/steering/visual-design.md`, this record.
- Existing assertions changed (user-directed mapping, explained): `tests/unit/elysium.test.js` (mapping test now expects `elysium` for 1-5; node-identity test now expects the same world nodes to survive a switch to Mission 2 instead of being swapped for `space`; keyframe count 6 -> 8 for the two new keyframes) and `tests/unit/bridge.test.js` (the Mission 4 stage now has `data-view="elysium"`). Nothing weakened or removed.

**Checks:** focused tests 36 pass; one full run 148/147/1 skipped; `node --check` on all changed JS; `git diff --check` clean; no trailing whitespace in new files; security grep (`innerHTML|insertAdjacentHTML|service_role|\.style\.`) only the existing comment mentions; no `element.style` use in new code (canvas ctx calls only; the one `.style` hit in the harness was test-only and deleted).

**Browser checks** (headless Chrome via CDP, offline harness under `/tmp` mounting the real `buildStage`, banner, caption, cards, seats and room markup with sample state, same CSP minus the importmap; deleted afterwards. WebGL off for every shot. The live room flow was not run.)
| Check | Result |
|---|---|
| Generation time (Chrome headless, software canvas): world 18-22 ms at 346-421 px wide low tier, 53-55 ms at 1400x810 high tier (one run 22-32 ms); cockpit about 1 ms | Measured; far under the 150 ms target. Real devices Not Tested |
| Re-render 20 times: same 12 canvas nodes, 0 repaints | Passed |
| `elementFromPoint` at centres of cards, Confirm/Continue (1440, 390, 320; M1 choosing, M2 revealed) | Passed (5/5, 3/3) |
| Horizontal overflow (scrollWidth = innerWidth) at 1440, 390, 320 | Passed |
| Cockpit canvas `pointer-events: none`; centre pixel alpha 0; seat badges inside the viewport; smallest button 44 px | Passed |
| Reduced motion: 0 running animations, static frame (1440 and 390) | Passed |
| Mission 2 shows ELYSIUM (1440, revealed state and choosing state) | Passed |
| Contrast: brightest 28 px-blurred region in the top 30 percent of the HUD, composited under the lightest scrim: body text 9.6:1 to 12.8:1; accent headings 4.53:1 (Mission 2 magenta at 390) to 7.5:1 | Passed (at 0.56 alpha it failed for headings, so alpha was raised). Single white star pixels are not covered by the blur model |
| WebGL on, other browsers, real GPU frame rate, real phones, live Realtime room, forced-colors | Not Tested |

**Before vs after (screenshots in `docs/screenshots/`: `before-1440x900-m1-choosing.jpg`, `before-390x844-m1-choosing.jpg`, `after-1440x900-m1-choosing.jpg`, `after-1440x900-m2-choosing.jpg`, `after-390x844-m1-choosing.jpg`)**
- Vegetation: before, three repeated flat navy silhouettes. After, irregular branching trees with hundreds of individually shaded leaves in teal, violet and rose, hanging vines, foreground fronds, distant crowns.
- Lighting: before, none. After, a warm peach-rose sunset glow low on the left, rim-lit leaf edges, darker crown interiors, cool light on the right, light shafts, soft glowing flora clusters.
- Depth: before, flat bands. After, sky, ridges and floating islands, hazy giant trees, mid canopy, near trunks and fronds, mist; the far layers are softer and pinker.
- Cockpit: before, no frame (hidden). After, a curved canopy with ribs, side walls with mullions and seams, a console sill and glass highlights.
**Honest answers**
1. Is the difference substantial? **Yes.** It is clearly more layered, lit and atmospheric.
2. Does it unmistakably read as inside a spaceship looking out at an alien rainforest? **Only partly.** The alien forest reads well. The interior reads more like a framed window or greenhouse than an unmistakable ship cabin: the canopy ribs and sill are subtle and the HUD hides the console. At 390 px only the top slice of forest is visible above the HUD.
3. Does it still resemble flat vector art? **Yes, in part.** Leaves are flat-shaded polygons, the distant crowns are soft blobs, and nothing is photographic or volumetric. It is stylised digital illustration, closer to a painted game backdrop than to cinematic Avatar-style realism.
Because (3) is yes and (2) is partial, the objective of a cinematic, realistic environment is **not claimed as achieved**.

**Options (need user approval)**
- A: commissioned or licensed raster concept art in `assets/` (CSP already allows `img-src 'self'`), used as the layered backdrop. Largest realism gain, adds files and a licensing decision.
- B: a WebGL painterly/volumetric shader backdrop. Excluded by Req 2.8 (custom shaders), so it needs a Scope_Decision.
- C: keep the procedural painter and iterate: richer leaf textures (per-leaf gradients and veins), volumetric god rays, a taller cockpit canopy and visible console, more varied giant trees. Moderate gain, more credits, still stylised.
**Limitations / risks:** canvas memory (about 12 bitmaps; low tier is 640 px wide); `ctx.filter` blur is skipped in Safari; the Three.js scene still runs under the opaque ELYSIUM world (unchanged, wasted work, left alone); a runtime painter error is not auto-replaced by the SVG layers; HUD scrim contrast was modelled from a blurred maximum, not measured on a real GPU backdrop-filter.
**Credit:** no estimate made; latest user-supplied reading 181.88 (Actual).

## Scope_Decision SD-10: Gameplay UX polish, description cleanup and Ship AI terminal reveal

**Decision status:** Approved by the user. Documentation only at this point; no code has been written. Tasks 10.1 and 10.2 are not started.
**Scope now:**
- (A) Remove the redundant "Read more" control on mission descriptions where no additional content exists. Where there is more content, behaviour is unchanged.
- (B) Ship's AI cinematic terminal reveal: progressive line-by-line text with a blinking cursor; a skip control; immediate full reveal under `prefers-reduced-motion`; no duplicate animations and no desync between text and sound. Audio uses the Web Audio API only: synthesised typing ticks and a completion chime, no audio assets, no new dependency, respects a mute setting, follows browser autoplay rules (audio starts only after a user gesture), and stops on skip or cancel.
**Constraints:** Preserve Ship AI logic and dialogue content, gameplay, Supabase, realtime, auth, RLS, RPCs and the CSP. No database changes. No inline `style`, `innerHTML` or external assets.
**Credits:** per SD-08, about 350 credits is the planning tolerance, not a hard cap and not a task allocation. Latest user-supplied reading 181.88 (Actual); current reading pending. No estimate is made here.
**Status:** Planned / Not Implemented. Browser and audio behaviour will be Not Tested until the user verifies them.

## Scope_Decision SD-11: Immersive cinematic environment upgrade (ELYSIUM Season 1)
**Decision status:** Approved by the user. Documentation only at this point; no code, assets, SQL or tests changed. Tasks 11.1-11.6 are not started.
**Scope now:**
- Continuous first-person ship journey using the user-supplied MP4s; replaces the existing zoom-and-dissolve travel effect.
- Final-frame destination backgrounds for missions 1-5, extracted from the videos.
- Persistent cockpit and transparent windshield that are never remounted.
- Scene-specific, localised ambient animation for the five destinations; cockpit ambient animation (engine vibration during travel only).
- Layered scene architecture: exterior video/image, scene animation, particles/lighting, glass, cockpit frame, dashboard, mission UI, dialogs.
- Four ending cinematics mapped to the server-authoritative `rooms.ending_code`. No client-side ending calculation; `compute_ending` and all ending rules are unchanged. The cockpit fades out for external ending footage. The ending resting frame shows the title, destination, original narrative and a Journal button.
- Multiplayer-safe, presentation-only playback: no shared state changes, no replay on Realtime updates or refresh, per-player skip.
- Audio respects the existing mute/volume setting and autoplay rules.
- Performance: preload only the next transition; load only the selected ending. Reduced motion: show the destination frame directly. Playback-failure fallbacks.
- Season-aware, reusable manifest and modules for Seasons 2-5. Endings are independent of seasons.
**Out of scope:** mission questions and options, outcomes, scoring, collectibles, ending thresholds, SQL, room/join behaviour, journal content, sync rules.
**Supplied assets (found by listing; dimensions and duration read from file metadata, codecs as supplied by the user, not re-probed):**
| File | Size | Duration |
| --- | --- | --- |
| `assets/Transitions /travel_01_02.mp4` | 1280x720 | 7.93 s |
| `assets/Transitions /travel_02_03.mp4`, `travel_03_04.mp4`, `travel_04_05.mp4` | 1920x1080 each | 7.93 s |
| `assets/Ending Animations/Starlight Synchrony.mp4`, `Glorious Detour.mp4`, `Beautifully Unqualified.mp4`, `Questionable Success.mp4` | 1280x720 each | 7.93 s |
All are H.264 video with AAC audio (transitions: AAC stereo for 01->02). Total about 78 MB (transitions 53 MB, endings 25 MB).
**Notes and risks:**
- The directory `Transitions ` has a trailing space and the ending filenames contain spaces. The manifest and any URLs must handle this (or the files be renamed under 11.1 with approval).
- The 01->02 transition is lower resolution than the other three.
- ffmpeg/ffprobe are NOT installed. Frame extraction will use macOS AVFoundation through the built-in swift toolchain, or decoding in headless Chrome to canvas. Both decode real video frames.
- Existing concept plates in `assets/elysium/scenes/` (manifest: "concept scene plates; not final production backgrounds") will be superseded by the extracted frames.
- Existing scene-travel code not previously recorded here: `css/scenes.css` ("Cinematic travel 6.2 s, JOURNEY_MS"), `js/spore_ui.js`, plus `js/journey.js` and `JOURNEY_MS` in `js/elysium_fx.js`. The implementation must inspect and reuse or replace it.
**Security / CSP:** The CSP is `default-src 'none'` with no `media-src`, so `<video>` from 'self' is currently blocked. A deliberate, minimal widening is approved under SD-11: add `media-src 'self'` to the CSP in `index.html` (and `blob:` only if proven needed). No other CSP change. Not yet applied.
**Credits:** per SD-08, about 350 credits is the planning tolerance, not a hard cap. Latest user-supplied reading 181.88 (Actual); current reading pending. No estimate is made.
**Status:** Planned / Not Implemented. Browser, audio and video checks are Not Tested until performed and recorded.
## Scope_Decision SD-12: After Hours: AIRLOCK (Captain's Quarters), one adult two-player game
**Decision status:** Approved by the user ("approved" to all five recommended options). Tasks 12.1-12.5 are implemented and verified as recorded below. This supersedes PROP-01's After Hours five-game list only for the first game (AIRLOCK); the other four remain proposed.
**Decisions:**
1. **Database:** new tables, RPCs and RLS approved (sessions, rounds, sealed answers, question fingerprints). Privacy follows the decisions model: an own sealed answer is readable only by its author until both players have sealed; the partner answer is readable only after reveal. SECURITY DEFINER RPCs with fixed `search_path`, explicit grants to `authenticated`, revoked from public/anon. Realtime publication remains unchanged: answers are never published. The user applied the SQL to the approved throwaway project before the task 12.5 live run.
2. **Question generation:** procedural only (combinatorial grammar with a seeded, server-issued session seed so both clients generate identical prompts). Semantic deduplication via fingerprints and token overlap against room history. No external LLM (Req 13.7 unchanged).
3. **Content ceiling (Uncharted Territory):** bold, suggestive, fantasy-oriented, never graphically explicit. No minors, no non-consent, no coercion, no real-person identifying details, no illegal content.
4. **Answers:** free text allowed; deleted at session end by default; stale sessions (e.g. older than 24 h) purged on next access. Only question fingerprints are retained (no answer text).
5. **Unlock:** After Hours unlocks after Mission 5 for completed rooms only.
**Game design summary (AIRLOCK):**
- Pressure cycles: Transmission (prompt), Seal own answer plus a prediction of the partner's, Depressurise (simultaneous reveal), Match raises pressure within the agreed level, Miss = Breach follow-up built from the revealed answer.
- Wildcards: Manual Override (player-written question, sent only after author review), Black Box (anonymous confession), Hold Breath (timed round).
- Consent: both confirm 18+ and opt in; **SUPERSEDED by strict agreement (see "Current AIRLOCK rule" below):** effective intensity was the lower of the two picks; either player can lower or end at any time; raising needs both; "Seal the hatch" skips with no penalty.
- Levels: Slow Burn, Rising Heat, Dangerously Close, Uncharted Territory.
- Visual direction: dim cabin, burgundy/violet/warm amber, elegant restrained typography, fogged-porthole reveal; no neon, no hearts.
**Constraints:** no change to the five missions, endings, `compute_ending`, existing tables' behaviour or the CSP (unless strictly necessary, then recorded); no new dependencies.
**Credits:** per SD-08. Latest user-supplied reading 181.88 (Actual); current reading pending. No estimate is made.
**Status:** Implemented for tasks 12.1-12.4. The live guarded database, privacy and regression portion of 12.5 passed; browser route acceptance is Not Tested, so task 12.5 remains open.

## Task 12.5 verification: AIRLOCK live two-player privacy and regression

**Status:** The guarded live database/privacy run passed. Browser route-render acceptance is Not Tested, so task 12.5 remains open.

**Live command:** `node --test tests/sql/after_hours.test.js`

**Live result:** 1 pass, 0 fail, 1 skipped. The passing test created fresh Captain, Co-Pilot and Outsider anonymous sessions and a new completed five-mission room. It verified the pre-consent lock, adult opt-in and lower effective level (historical sql/05 behaviour, SUPERSEDED by strict agreement, see "Current AIRLOCK rule" below), partner-answer privacy through filtered and unfiltered direct queries, outsider denial, all four new-table direct writes rejected, standard reveal, Black Box reveal without authorship, skip deletion, end-session deletion of answers and rounds, persistence of fingerprints only, stale/open-session behaviour, and new-session creation after ending. The skip is the intentional unconfigured-target guard branch.

**Generator replay stress:** 100 session seeds, 200 primary rounds per session, and 100 identical-input replays (20,000 primary rounds plus 20,000 replay rounds). Replay mismatches: 0. Exact fingerprint duplicate events: 0. Recent semantic-key duplicates within the six-round dedupe window: 0. Whole-history semantic-key repeats: 1,366; this broader statistic uses `frame:theme:setting` and does not mean identical prompt text. Fallback/exhaustion events (`:z` fingerprints): 0. Mean all-pair prompt-token Jaccard per session: 0.040900; maximum session mean: 0.046761.

Distribution across the 20,000 primary rounds was balanced by level: 5,000 each for levels 1-4. Kinds: standard 17,144; black_box 1,289; hold_breath 1,567. Frames: `predict_me` 1,535; `this_or_that` 2,141; `ranking` 1,395; `black_box` 1,289; `confession` 1,742; `first_impression` 1,135; `sensory_memory` 1,735; `dilemma` 2,125; `one_night` 1,827; `hold_breath` 1,567; `hypothetical` 1,967; `dare_describe` 1,542.

**Regression checks:** Full `node --test`: 348 tests, 346 pass, 0 fail, 2 skipped. `node --check` passed for every `js/**/*.js` file. `git diff --check` passed. The required security grep completed with no `service_role` or unsafe HTML API use; its output contains existing explanatory comments and the pre-existing `style.setProperty` calls in `js/explore_ui.js`, which are outside task 12.5 and were not changed.

**Browser checks:** No existing browser harness was available. Real-browser two-client prompt identity, pre-reveal UI privacy, end-screen answer purge, responsive layout, keyboard/focus order, reduced-motion behaviour, WebGL fallback and screen-reader checks are **Not Tested**.

## Future systems (planned, NOT implemented, no Scope_Decision yet, each needs its own approval)

These are the user's stated requirements, captured for planning only. None is authorised, designed or built. Each needs its own Scope_Decision and credit review before work starts. Status for all four: **Planned / Not Implemented**.

**Conflict risks (honest notes):**
- The spec fixes five missions. The planets NEREID, VESPER and KRYON are not in scope; only ELYSIUM exists in SD-09 (and 9.3 is not started).
- Secret messages are P1 (tasks.md section 7, gated by 7.1, which has not passed). P0 and security verification come first.
- Exploration, favour redemption and messaging need server-side state, so they imply database changes that need explicit approval and the security review in `.kiro/steering/security.md`.
- None of these may weaken RLS, the reveal privacy rule or the CSP.

### A. Panoramic Hidden-Object Exploration
- Alien landscapes viewed through ship glass; drag or swipe to pan; tap hotspots to find objects.
- Optional zoom, scan and discovery animation.
- Reusable per-planet configuration files.
- Responsive layout and accessible alternatives (keyboard and list-based discovery, reduced motion).
- Layered 2.5D parallax.
- Preserve the existing collectible progression.

### B. Collectibles as Real-Life Favours
- Each collectible unlocks a favour, inside joke or shared experience.
- Example: Broken Navigation System becomes a playful navigation audit, including permission to check a **voluntarily shared** location. There is no automatic location access.
- Clear reward descriptions; explicit redemption action; a visible redeemed status.
- Preserve existing collectibles and progression.
- Redeemed state must live server-side, so this is a future database change that requires approval.

### C. Bidirectional Secret-Message Track
- Separate from collectibles and missions. Both players write messages and hide them in landscape objects.
- Subtle notifications, search and find, cinematic reveal, private archive.
- Sender and recipient enforced by server-side validation and RLS. No message content is exposed before discovery.
- Relates to the existing P1 `messages` table and `add_secret_message` design (tasks.md section 7; design.md), which is mission-reveal based rather than object-discovery based, so the design would need to change.
- Optional later LLM drafting only with sender review and approval, and **no client-side API keys**. That requires a server-side proxy (Edge Function or other new infrastructure), which needs its own Scope_Decision. The current architecture has no Edge Functions.

### D. Planet-specific ambient music
- ELYSIUM: ethereal, organic, bioluminescent. NEREID: resonant, underwater. VESPER: warm, romantic, dreamy. KRYON: windswept, ancient, dramatic.
- Original or properly licensed seamless loops; smooth transitions between tracks.
- Master mute plus separate music and effects volume; autoplay compliance; lazy loading.
- Shared audio controls with the Ship AI terminal effects (task 10.2), so 10.2 should keep its mute and volume state reusable.
- No audio assets have been generated or sourced yet. Licensing must be recorded before any asset is added. SD-09 5E lists audio as optional only.

## Task 10.1: Mission description cleanup (remove Read more)
**Status:** Implemented; automated checks pass. Browser checks Not Tested.
**Decision:** The 150-character clamp and the `#intro-toggle` Read more / Show less button are removed. The full intro is always shown. Real intro lengths are 184, 211, 222, 269 and 241 characters (longest 269, mission 4), about 8 lines at 320 px in the caption bubble, so no intro needs expansion. This changes the SD-06 Phase B caption behaviour above, at the user's direction.
**Files changed:** `js/stage_view.js` (removed `INTRO_CLAMP_CHARS`, `introView`, `toggleIntro`), `js/stage_ui.js` (`buildCaption(text)` returns only the `#mission-intro` paragraph; `on` import dropped), `js/main.js` (removed `introOpen`/`introMission` state and the toggle callback), `css/stage.css` (removed `.is-clamped` and `.intro-toggle` rules), `tests/unit/stage.test.js`, this record, `tasks.md` (10.1 marked done).
**Preserved:** `#mission-intro` id, full text in the DOM, stage region order and node identity, other control ids and aria, `on()` use elsewhere, all gameplay. One Tab stop fewer before the cards.
**Test changes (stage.test.js):** Removed `introView never changes or removes text...` and `toggleIntro flips a strict boolean...`; both asserted only the removed clamp/toggle functions. Added `every real intro is shown in full with no toggle and no clamp class` (missions 1-5 and odd input give one paragraph with full text, no `is-clamped`). In the banner/caption test, the clamp/toggle assertions on `buildCaption` were replaced with: a 400-character text yields one node, full text, no `is-clamped`; the `buildCaption` call in the persistence test lost its removed arguments. No other test changed.
**Results:** `node --check` clean on changed JS; `stage.test.js` 7 tests, 7 pass; full `node --test` 106 tests, 105 pass, 0 fail, 1 skipped (was 107/106/1; net minus one test from two removed and one added); `git diff --check` clean; grep for `innerHTML|insertAdjacentHTML|service_role|.style.` finds only comments.
**Not Tested:** real-browser layout of the longest intro at 320 px, focus order, screen readers.

## Task 10.2: Ship AI terminal reveal with synthesised audio
**Status:** Implemented; automated checks pass. Browser, audio output and timing Not Tested.
**Files:** new `js/terminal_view.js` (pure reveal timing, `animationKey`), `js/terminal_audio.js` (Web Audio ticks, chime, mute and volume state), `js/terminal_ui.js` (panel builder and animation controller), `tests/unit/terminal.test.js` (20 tests). Changed `js/main.js` (Ships AI list replaced by `buildShipsAiTerminal`; notifier and global unlock/visibility hooks), `css/stage.css` (terminal styles), `.kiro/steering/architecture.md` (module map line), `tasks.md` (10.2 marked done).
**Decisions:**
- Animation state lives in a module-level controller keyed by `roomId:mission:hash(texts)`. Poll re-renders ask the controller for current text, so nothing restarts. A key animates once per page load; revisits show full text.
- Reveal is line by line, then word chunks (45 ms per chunk, 320 ms between lines). One timer chain (40 ms). The panel is the `ul[aria-label="Ships AI comments"]`; each `li` holds a `.sr-only` full-text span and an `aria-hidden` visual span, so assistive tech gets the full text immediately.
- Sound: a tick when a line starts or every 6 chunks, rate limited to 110 ms, 30 ms triangle at 1800-2200 Hz, peak 0.04; two-note chime (peak 0.06) only on natural completion. Silent until the first click/key press unlocks the context; a suspended context is never forced. Reduced motion shows all text at once with no sound. Mute persists under `tsos.audio.muted` (no other data stored; no invite token persistence). `#terminal-mute` toggles it; `#skip-transmission` completes and stops audio, then disappears.
- Leaving the view (panel gone from the DOM), a new key, or a hidden tab stops the reveal quietly (hidden tab completes it without chime).
- Gameplay is never gated: Continue and other controls are unaffected. Nothing is sent to the server. `ships_ai.js`, dialogue, CSP, SQL unchanged.
**Results:** `node --check` clean on new and changed JS; `terminal.test.js` 20/20; full `node --test` 126 tests, 125 pass, 0 fail, 1 skipped; `git diff --check` and untracked-file whitespace check clean; grep `innerHTML|insertAdjacentHTML|service_role|.style.` finds only existing comments; `localStorage` appears only in `terminal_audio.js` for the mute flag.
**Not Tested:** real browser rendering and layout (320-1440 px), actual audio output and autoplay behaviour, timing feel, screen reader behaviour, focus after Skip, reduced-motion in a browser, cursor blink.
**Risks:** (1) The first gesture unlocks audio globally; if a browser keeps the context suspended the reveal is silent by design. (2) Pending lines use `display: none`, which shifts layout as lines appear (no transform-only animation for height). (3) A page reload replays the reveal once. (4) `visibilitychange` hidden completes the animation rather than pausing it.

### 10.2 bug fix: reveal looked instant (terminal reveal)
- **Diagnosis:** driving the real `main.js` in headless Chrome with a stub Supabase client and a stub three module (temporary harness under /tmp, deleted) showed progressive printing, cursor, Skip, and poll re-renders keeping progress in a visible tab. CSS, key handling, timers and mount() were not at fault. Remaining trigger found in code: the controller started its clock when the panel was built, even in a hidden tab (second window during two-tab play), so the reveal finished unseen and showed full text when the tab was opened. Not reproducible in headless Chrome (always visible). A macOS or browser "reduce motion" setting also shows instant text by design; not checked on the user's machine.
- **Fix:** `js/terminal_ui.js`: if `document.hidden` at build, the clock and timer wait; `visible()` (called on `visibilitychange` to visible) starts them. Regression test added to `tests/unit/terminal.test.js`.
- **Results:** `terminal.test.js` 21/21; full `node --test` 127 tests, 126 pass, 0 fail, 1 skipped; `node --check` and `git diff --check` clean.
- **Not Tested:** user's own browser (confirm the cause), reduced-motion setting on the user's OS, audio.

## PROP-01 Proposed scope (NOT approved, NOT implemented): Mission Redesign + After Hours

**Status:** Proposed (creative direction approved by the user, see below; technical scope not approved). No Scope_Decision exists, so this has no SD number. Nothing here is authorised, designed or built. Specs, tasks and code are unchanged. Related: "Future systems" above (not repeated here).

### 1. Proposed mission structure (original cinematic alien aesthetic)
| # | Mission | Core idea |
| --- | --- | --- |
| 1 | ELYSIUM Alien Discovery | Panoramic exploration, hidden objects, alien phenomena, independent interpretations |
| 2 | NEREID Sacred Relic Quest | Sequential riddles, interpretation-based scoring, branching routes |
| 3 | VESPER Rescue Mission | Stranded expedition, role-specific challenges, cooperative decisions |
| 4 | KRYON Mystery Investigation | Ancient observatory, logic puzzles, conflicting evidence, trust |
| 5 | THE CONVERGENCE (finale) | Cumulative scoring, callbacks, multiple endings; if points are insufficient, the Ship's AI runs a humorous emergency rescue protocol |

### 2. Scoring and progression principles
- Reward discoveries, reasoning, creativity and teamwork. Criteria are transparent and deterministic; no arbitrary AI grading.
- Individual and combined scores influence routes and endings. Progression is never permanently blocked (floor score or rescue path).
- Existing ending logic stays unless a future approved scope changes it.
- Rubric sketch (server- or table-derived, like `mission_outcomes`): `criterion_id | mission | label | points | evidence rule`. Example, illustrative only, not final numbers: `found_hidden_object = 2`, `both_interpretations_logged = 3`, `cooperative_choice_match = 2`.

### 3. After Hours // The Captain's Quarters
Unlocks after Mission 5. Replayable two-player mode with selectable intensity, optional drinking rules, skip/pass on every prompt, privacy, and sender approval for generated content.
| Game | Mechanic |
| --- | --- |
| Two Truths & A Lie | One player-written truth plus two editable generated lies |
| Same Frequency | Independent intimacy answers, simultaneous reveal |
| Truth or Transmission | Truth questions and dares |
| Never Have I Ever | Private answers, then reveal |
| How Well Do You Know Me? | Predict the partner's answer |

**Content-safety and consent flags:**
- Adult or intimate content needs a rating decision, age/consent gating and per-player opt-in. Either player can skip or stop at any time.
- Nothing generated is sent to the partner without the sender's approval.
- Drinking rules are opt-in, off by default, with a responsible-use note.
- "Generated" content must be template/deterministic. An external LLM is out of scope (requirements Req 13.7 and Out of Scope) and would need a server-side proxy or Edge Function plus its own Scope_Decision. No client-side keys.

### 4. Preserved future requirements
Panoramic 2.5D hidden objects, collectibles as real-life favours, bidirectional secret messages and per-planet ambient music stay as recorded under "Future systems". They are not duplicated here.

### 5. Conflicts and dependencies vs the current spec
- **Missions:** requirements fix exactly five named missions (FIRST CONTACT, LOST IN TRANSLATION, THE GREAT SPACE HEIST, THE MEMORY NEBULA, DESTINATION UNKNOWN) in the Req 6.1 order. Replacing them is a requirements change. NEREID, VESPER and KRYON are not in scope.
- **Content keyed to current missions:** 80-row `mission_outcomes` seed, `cards.js`, `ai_templates`, journal, five themes, scene palettes.
- **Endings:** `compute_ending` (SQL) and `computeEnding` (JS) use harmony >= 3, then >= 2 of emergency_chocolate/golden_ticket, then chaos >= 3, then fallback. SQL/JS equivalence is untested. "Preserve existing ending logic" conflicts with the Convergence "multiple endings" unless the user decides.
- **Out of scope today:** external LLM, paid services, chat (Req 13.7 / Out of Scope).
- **Database:** scoring needs new server-side state (score/answer tables or columns, RPCs, RLS). This needs explicit approval and a security review.
- **Privacy:** Realtime stays limited to its five tables. Decisions and answers must never be published or readable before reveal. After Hours private answers need the same pre-reveal model as decisions.
- **Messages:** the `messages` table is P1, gated by 7.1 (not passed).
- **Baseline unverified:** checkpoints 3.10 and 4.15 are open and Layer A/B tests have not been run, so the security model is not verified live.
- **Credits:** SD-08 planning tolerance is about 350 (not a hard cap); latest user-supplied reading 181.88; current reading pending. No estimate is given. This is large scope.

### 6. Proposed phased roadmap (each phase stops for user approval)
| Phase | Content |
| --- | --- |
| P0 | Verify and close the current baseline (3.10 / 4.15 live checks) |
| P1 | Spec update + Scope_Decision: requirements/design/tasks, rubric, old-to-new content mapping, migration plan; extend or replace the five missions; do endings change |
| P2 | Data/security design review (schema, RLS, RPCs, Layer A/B tests) before any SQL |
| P3 | ELYSIUM vertical slice incl. scoring and hidden-object engine |
| P4 | NEREID, VESPER, KRYON, one at a time |
| P5 | THE CONVERGENCE and ending logic |
| P6 | After Hours core, consent/intensity, one game |
| P7 | Remaining games, music, favours, secret messages |
| P8 | QA and security |

### Open questions for the user
1. Replace or extend the existing five missions? **Answered:** rework the existing five.
2. Is existing gameplay content/outcomes retained inside the new missions? **Still open.**
3. Does ending precedence change? **Partly answered:** emotional endings preserved, score-dependent routes/variations allowed. The exact precedence change still needs technical approval.
4. LLM use: yes or no? **Still open.**
5. After Hours content rating and age gate? **Still open.**
6. Scoring visible live or only at the end? **Still open.**
7. Credit tolerance for this scope? **Still open.** No estimate given.

### Creative direction approved by the user (design direction only)
The user approved the following creative direction:
1. Rework the existing five missions rather than add more. The count stays five.
2. Narrative structure: ELYSIUM discovery, NEREID sacred relic quest, VESPER rescue, KRYON mystery, THE CONVERGENCE finale.
3. Preserve the existing emotional ending outcomes (the four endings), while allowing future score-dependent routes and variations.
4. Low scores never permanently block progression. Include the humorous Ship's AI emergency rescue protocol.
5. Include all five proposed After Hours games as a separate, replayable post-story mode.
6. Preserve planned hidden-object exploration, real-life favours, bidirectional secret messages and planet-specific ambient music.

**This approves creative direction ONLY.** It is NOT approval of: implementation, requirements/design changes, schema/RLS/RPC changes, content-rating or age-gating decisions, LLM use, or any credit estimate.

**PROP-01 remains "Proposed"** until technical scope is separately approved. Technical approval needs a Scope_Decision and updates to requirements.md, design.md and tasks.md.

Remaining conflicts are unchanged: requirements Req 6.1 fixed titles, current ending logic and outcomes seed, DB/RLS dependencies, and unverified live security.
## 9.2 live-play bug report: Co-Pilot sees one card, cannot advance (investigation, no code change)
**Report:** In live play the Co-Pilot's browser showed only "Let the ship decide" and the players could not advance.
**Finding:** "Let the ship decide" is option 2 of Mission 1 (`js/content/cards.js`), not a fallback card. One card on the Co-Pilot's screen is the `waiting` phase (own locked card plus a "Thinking..." Captain card, `js/card_view.js` `waitingCards`). Continue stays hidden until the Captain also locks in and the server reveals. No client defect reproduced, so **no code was changed**.
**Evidence (throwaway only; temp files deleted):**
- Live, approved throwaway project, both roles through the REAL client app in two isolated headless Chrome profiles (create, join, 5 missions x lock-in, reveal, Continue, journal offer): **Passed**. 4 cards in choosing, 2 face-up cards after reveal, `#advance-mission` enabled, Continue worked for Captain and Co-Pilot.
- Live RPC run (node, two anonymous users): submit, reveal, advance for missions 1-2: **Passed**. Real snapshots through `buildMissionView`: phases correct for both roles.
- Offline harness (real `main.js`, fake in-memory server): Passed for both roles, missions 1-5.
**Not Tested / not reproduced:** Two real browsers on separate devices; Realtime delivery; real network latency. The likely cause is a Captain who has not yet locked in, or a Captain-side submit failure. A Captain-side error would show as an alert on the Captain screen. If it recurs, capture the Captain's screen and the room's `missions` row (`captain_submitted`, `copilot_submitted`, `revealed`).
**Status:** 9.2 unchanged. No test counts changed.

### Minor UX: waiting-state text (9.2 context)
Waiting status now reads "Decision locked — Waiting for the <Role>" (or "Decision already locked — …"), "Your choice is locked in and saved.", "The reveal begins when both players have submitted." via new pure `waitingStatusLines` in `js/mission_view.js`, used in `js/main.js`. No existing test asserted the old text; one test added. No CSS, DB or logic change. Browser check: **Not Tested**.

### Loading-screen report after Phase 5C (investigation, no code change)
- **Result:** Not reproduced. No fix applied (9.3 unchanged).
- **Evidence (headless Chrome, real entry, approved throwaway project hostname confirmed, new rooms only):** `node --check` on all `js/**/*.js` passes; a static check found no unresolved relative import and no missing named export; no 404 for `css/elysium.css`, `js/elysium_view.js`, `js/art/elysium_art.js`, `js/bridge_view.js`; no page exceptions. Plain URL showed the opening screen. Captain create, Co-Pilot join, Mission 1 with `data-view="elysium"`, both submits, reveal and Continue to Mission 2 all worked. Reload mid-mission restored. A corrupted stored session ended in the "Access denied" screen, not a hang.
- **Most probable user-side cause:** stale browser cache of mixed old/new modules (`render.js` gained `on`, `api.js` gained `readRoomState`/`subscribeRoom`). Not proven. Confirm with a hard refresh or clearing site data, and send the DevTools Console (first red error) plus Network 404s.
- **Not Tested:** the user's browser, real GPU/WebGL, GitHub Pages hosting.

## PROP-02 (Proposed, NOT approved, NOT implemented): ELYSIUM cinematic artwork integration (Option A + selective Option C)

**Status:** Proposed. Design only. No code, assets, CSP, dependency, spec, task or steering change. Implementation needs explicit approval (and an SD where scope changes).

**1. Decision recorded.** The user chose Option A (original, properly licensed raster environment artwork) plus selective Option C (procedural cockpit framing refinements and organic CSS animation).

**2. Artwork approach**
- Original art, commissioned or self-produced. AI-assisted generation only under terms that grant commercial-use rights.
- Licence and ownership record kept in `assets/elysium/CREDITS.md`: author, source, date, licence.
- No stock art unless the licence permits redistribution in a public GitHub Pages repo. No franchise likenesses.
- Brief: cinematic, realistically rendered alien rainforest at twilight, seen from a vast observation deck, deep atmospheric distance, restrained bioluminescence.
- Local files under `assets/`. Current CSP `img-src 'self' data: blob:` already allows them; no CDN images; CSP unchanged.

**3. Static vs animated layers** (mapped onto the existing nine `data-depth` slots; exact slot assignment decided at design time)

| Kind | Content | Technique |
|---|---|---|
| Static raster | Sky/twilight with planets, far ridges and giant trees, mid canopy | Image layers, parallax only |
| Animated alpha raster | Near foliage band | `transform` sway, bottom origin |
| Animated alpha raster | Hanging tendrils/fronds | `transform` sway, async durations |
| Animated alpha raster | Bioluminescence glow, 2-3 groups | `opacity` pulse |
| Animated alpha raster | Mist band(s) | slow `translateX`/`opacity` drift |
| Procedural/CSS | Spores (existing particles), glass reflections and highlight streaks (CSS gradients) | existing / CSS |
| Procedural (Option C) | Cockpit frame, canopy, console (existing canvas painter, refined) | adapts to any aspect ratio |

Animation stays `transform`/`opacity` only and within the loop budget.

**4. Fitting without distortion.** Author the panorama at about 21:9 with a defined safe centre holding the key composition. Render with `object-fit`/`background-size: cover` and per-layer `object-position`. Align the horizon across layers via one shared CSS custom property. Never stretch. All layers share aspect and anchor so parallax stays aligned. Extra width is reserved for future panning.

**5. Cropping.** Desktop: centre-anchored, HUD over the lower ~40%, focal point upper-middle. Tablet: slight upward anchor. Mobile portrait: a separate art-directed crop of the same master (focal point upper third) via `<picture>` media/srcset or `image-set()`, so the forest above the HUD is a deliberate composition. Optionally reduce the mobile HUD default height (layout tweak, needs approval).

**6. Delivery and size budget (needs approval).** AVIF with WebP and JPEG fallback. Desktop widths about 1280/1920/2560, portrait about 750/1080. Target about 250-400 KB for the first mobile view and about 600-900 KB on desktop for all layers. Non-base layers load after first paint. Alpha layers as AVIF/WebP with alpha. `img.decode()` then fade in. Preload only the base layer.

**7. Reduced motion and WebGL fallback.** Reduced motion shows the composed static stack (existing `prefers-reduced-motion` gates). The WebGL-off fallback is unaffected because the artwork is DOM images.

**8. Unused Three.js scene.** Current API of `createSceneEnvironment` (`js/scene/scene.js`, return values at lines 44, 49 and 142-149): `setMissionPalette`, `destroy`, plus `capabilities` (absent when no container). There is no pause, resume or hide method. Proposal: add a small `setActive(bool)` (pause/resume the render loop) called from `main.js` for the mission stage, keeping the scene for opening/lobby, to cut GPU/battery use while the opaque panorama covers it. Small code change, needs approval.

**9. Failure chain.** Raster artwork, then existing canvas painter, then existing SVG layers, then CSS gradient. Each layer falls back independently on load error. Also fix the recorded gap (9.3 corrective): a runtime painter error leaves only the CSS sky gradient and records `paintStats.error`, with no automatic switch to SVG. Missing art never blocks gameplay or the HUD.

**10. Minimum assets for one prototype**
1. Sky/backdrop master with planets, 21:9.
2. Far forest/ridges, alpha.
3. Mid canopy, alpha.
4. Near foliage band, alpha.
5. Tendril/frond overlay, alpha.
6. Bioluminescence glow layer, alpha.
7. Mist band, alpha.
8. Art-directed portrait crops of 1-3.

Each at 2-3 resolutions in AVIF/WebP/JPEG. Cockpit stays procedural. Optional: subtle interior reflection texture.

**11. Decisions requiring approval**
- Art source and licensing record.
- Size budget and formats.
- Adding `assets/` to the repo and Pages.
- Portrait crops; mobile HUD height.
- Scene pause API change.
- Painter-to-SVG fallback fix.
- Whether the procedural forest stays as permanent fallback.
- Art supply: this project does not purchase or commission art; the user supplies it.
- Test plan: unit tests for asset manifest/fallback logic; before/after screenshots required for acceptance; real-device and real-GPU checks **Not Tested** until done.

**12. Status.** Proposed; nothing implemented. Credits per SD-08: latest user-supplied reading 181.88 (Actual); current reading pending; no estimate.

### Approval decisions (user, technical direction only)

**Status:** PROP-02 technical direction approved. Implementation NOT approved and not started. Still Proposed for implementation. No code, asset, dependency, test, task, spec or steering change was made.

1. **Artwork:** original AI-generated cinematic artwork, subject to the user's visual approval and confirmation of appropriate usage rights. The generator's terms must grant commercial use and redistribution in a public repo. When assets arrive, record tool, date, prompt summary and terms in `assets/elysium/CREDITS.md`. No purchases or commissions.
2. **Asset budget:** 250-400 KB initial mobile view, 600-900 KB desktop. These are optimisation targets, not hard limits.
3. **Asset directory:** `assets/elysium/` approved.
4. **Mobile:** responsive portrait crops and a smaller HUD approved, provided all mission controls remain readable and accessible.
5. **Three.js:** a minimal pause/resume mechanism is approved to avoid rendering behind ELYSIUM.
6. **Fallback chain:** artwork -> procedural canvas -> SVG -> CSS gradient.
7. **Procedural forest:** retained as a permanent fallback.

**Staged sequence (each stage stops for approval)**
- **Stage 1:** one high-quality ELYSIUM master artwork, exterior world only: realistic alien rainforest at twilight, immense atmospheric depth, organic vegetation, restrained bioluminescence, mysterious distant formations. Spaceship architecture, curved glass and HUD stay separate foreground layers. No seven layers or multiple formats yet. Then STOP for visual approval.
- **Stage 2:** after approval, prepare seven layers, responsive crops and optimised formats.
- **Stage 3:** after separate approval, integrate artwork, animation, cockpit framing, rendering pause/resume and fallback handling.

**Blocker for Stage 1:** the agent environment has no image-generation capability (no image-generation tool or API). No external AI API may be called (requirements Req 13.7 and the no-dependency rule). The user must generate the master artwork with an AI image tool of their choice and place it in `assets/elysium/` (or share it), together with its usage terms. The agent can supply a generation prompt/brief and review the result (it can view images). Stage 2 processing can use only tools already available locally (e.g. macOS `sips` for resizing/JPEG). AVIF/WebP encoding availability is unverified and may need an approved tool.

**Generation brief (master)**
- Composition about 21:9, at least 3840x1646 (or larger).
- Safe centre contains the focal formation. Horizon around 45-55% of height. Darker lower third for HUD legibility.
- No spaceship parts, text, logos or franchise likenesses.
- Twilight warm-cool palette. Restrained cyan/teal/violet bioluminescence.
- Layered atmospheric perspective. Organic, irregular vegetation.
- Portrait note: keep the focal formation within the central third so a 9:16 crop works.

**Credits (SD-08):** latest user-supplied reading 181.88 (Actual); current reading pending.

### PROP-02 integration prototype (user-approved, stops for visual review)
**Status:** Prototype only. Phase 5D not started. Task checkboxes unchanged. Not an acceptance.
- **Assets:** supplied under `~/Downloads/assets/elysium/` (the `elysium_prototype_assets/` folder named in the request was not found). Copied 6 webp files (about 732 KB on disk) to `assets/elysium/` plus `CREDITS.md`. The 2.7 MB master PNG is not shipped. **Rights/terms: NOT CONFIRMED** (user to verify). Source is 1881x836, not the 3840x1646 asked for. Overlays are derived, not true depth layers (no real parallax).
- **Code:** `js/elysium_assets.js` (manifest, byte budget, `setArtEnabled`), `buildArtWorld` in `js/art/elysium_art.js` (`<picture>` desktop/tablet/mobile + mist, glow, foreground), `css/elysium_art.css` (opacity/transform only, reduced motion off), `index.html` link, `stage_ui.js` passes `art`. CSP unchanged.
- **Fallback:** base-image `error` swaps the world to the procedural canvas world (then SVG); later builds stay procedural. Procedural code untouched.
- **Tests:** 154 tests, 153 pass, 1 skipped. New `tests/unit/elysium-art.test.js`. `elysium.test.js` and `elysium-paint.test.js` now call `setArtEnabled(false)` so they keep testing the procedural world; no assertion changed.
- **Payload (Estimate from file sizes):** desktop about 509 KB, tablet about 343 KB, mobile about 91 KB plus mist.
- **Browser (headless Chrome, offline harness with real `buildStage`, since deleted):** 1440x810 and 390x844 showed the artwork; deleting the desktop file showed the procedural fallback. 820x1180 captured, not reviewed. Virtual-time screenshots showed unfaded art, so real-time was used.
- **Not done:** Three.js pause/resume, painter-to-SVG error fix, mobile HUD resize. **Not Tested:** live room, real GPU, other browsers, real devices.

### PROP-02 Living ELYSIUM + Cinematic Journey (user-approved; stops for visual review)
**Status:** Stage 1 (Living World) and Stage 2 (Cinematic Journey) implemented and verified on automated checks and an offline headless-Chrome harness. Phase 5D not started. No DB, Supabase, RLS, RPC, auth, CSP, dependency, mission, scoring or schema change. Presentation only.

**What visibly animates (Stage 1, runs continuously while viewing the rainforest):**
- **Waterfalls** — localised falling-water overlays (`.elys-wf`) positioned on the 5 waterfall regions measured in the master (`WATERFALLS` in `js/elysium_fx.js`). Downward flow plus a soft spray pulse. Surrounding cliffs and trees do not move. Desktop/tablet only; needs CSS container query units (hidden otherwise and on mobile). The boxes are hand-measured against the flattened image, so alignment is approximate.
- **Bioluminescent spores** — one small canvas (`js/spore_ui.js`), one shared rAF loop at ~30 fps from 3 pre-rendered glow sprites. Cyan/teal/violet, varied speed, size, direction and opacity, gentle unsynchronised twinkle, a few brighter near-glass spores. Stops when hidden, under reduced motion, or when no canvas is mounted. Pure maths and the loop have unit + property tests.
- **Planet (A3) — compromised, honest.** The planet in the master is a flattened disc with the ring in front and clouds overlapping; it cannot be rotated convincingly without an isolated asset. Implemented as a restrained, very slow luminosity/atmospheric drift over the planet region (`.elys-planet-glow`), **not** a disc spin. **Missing asset documented:** true surface/cloud rotation needs a separate planet sphere + ring + cloud-band layer (or an inpainted sky behind it). Not fabricated.

**How the flight is triggered (Stage 2):** `js/journey.js` is presentation-only and never calls the API. It watches the authoritative `rooms.current_mission` from each rendered snapshot (`observe`). A flight starts only when that number increases beyond the highest value this page has already seen; the first snapshot per room is just a baseline, so reloads, reconnects, late joins and repeated Realtime/polling snapshots never replay. The player who clicks **Continue Journey** also calls `depart` to tuck the HUD away until the server confirms (8 s timeout). `advance_mission` accepts only missions 1-4, so no journey plays after the mission-5 ending. Duration 4.2 s (`JOURNEY_MS`, matched in CSS). A Skip button ends it immediately; the next question is already committed, so skipping changes nothing on the server. Reduced motion and hidden tabs skip the flight entirely; the next question appears at once.
- **Camera:** one `transform` on `.elys-cam` (base) and on each overlay image, with per-layer `kx`/`ks` multipliers (nearer layers move more) and per-mission resting viewpoints (`VIEWPOINTS`). Scale stays >= 1 so no empty edge shows (`driftIsCovered` unit test). Cockpit frame, glass and seats are fixed; only the exterior moves.
- **Three.js:** `createSceneEnvironment` gained `setActive(bool)`; `main.js` pauses the WebGL loop while the opaque panorama covers it and resumes otherwise.

**Assets/effects that remain limited:**
- Still the single flattened 1881x836 master (rights **NOT CONFIRMED**). Overlays are derived, not true depth.
- Waterfall boxes are hand-measured; a small offset is possible on real GPUs/browsers.
- Planet rotation not delivered (see A3 above); glow only.
- Parallax during flight is a scale/translate illusion on 4 layers, not real depth.

**Tests passed (automated):** `node --test` 169 tests, 168 pass, 1 skipped. New `tests/unit/elysium-living.test.js` covers waterfall geometry vs CSS, the cover-fit maths, camera viewpoints/multipliers and edge coverage, journey duration and transform/opacity-only motion, spore determinism/bounds/variation (fast-check), the full journey state machine (baseline, single start, duplicate/stale snapshots, skip, reduced motion, hidden, depart/confirm/cancel/timeout, room switch), the Skip control and stage attributes, and safety (no HTML injection, style writes, network, storage or API calls in the new modules). `elysium.test.js`/`elysium-paint.test.js` still test the procedural fallback.
**Browser (headless Chrome via CDP, offline harness mounting the real `buildStage`/journey, since deleted):** 1440x810, 1920x700, 1000x900. Confirmed: artwork loads (`currentSrc` desktop, `naturalWidth` 1881, `data-paint="art"`), waterfalls/spores/planet-glow render, the flight runs (HUD `opacity:0`/`visibility:hidden` and Skip shown mid-flight, seats stay at opacity 1, camera `matrix` scales from the previous viewpoint to the next, HUD returns at the new mission), and reduced-motion hides water/spores/planet-glow.
**Not Tested (live/real):** live two-player room (Realtime/polling advance, reveal, reconnect, reload mid-flight), real GPU/WebGL, Safari and Firefox, real mobile devices, and whether the hand-measured waterfall boxes line up on non-headless rendering.

**Remaining work:** live-room multiplayer verification; cross-browser and real-device checks; the painter-to-SVG error fix and mobile HUD resize from the earlier PROP-02 list are still open; an isolated planet asset if true rotation is wanted.

**Exact browser steps to review:**
1. `python3 -m http.server` in the repo, open two browsers to the same room (Captain creates, Co-Pilot joins the invite URL).
2. On mission 1, watch the window: waterfalls flow, spores drift, the planet glows faintly. Cliffs/trees stay still.
3. Both submit; after the reveal press **Continue Journey**. The HUD tucks away, the ship glides forward ~4 s to a new viewpoint, then the next question's HUD returns. Try the **Skip** button mid-flight.
4. Reload mid-flight: the resting view for the current mission shows immediately (no replay).
5. Turn on OS "reduce motion": no water/spores/flight; questions advance at once.
6. Resize to 320/768/1440 px and confirm the HUD stays readable and the art stays cropped without empty edges.

## PROP-02 motion proof and translucent panel (awaiting visual approval)

**Implemented**
- `css/hologram.css`: translucent mission panel. Desktop uses blur(9px), alpha about 0.46-0.58. Width 600px or less uses no `backdrop-filter` and a stronger tint. `@supports not` gives a solid fallback. Choice cards are more opaque. Selected, hover, focus, disabled, confirmed, waiting and reveal states are kept. No wording, order or logic changes.
- Opt-in proof, off by default (`setMotionProof(true)` in `js/elysium_assets.js`): `buildMotionProof` in `js/art/elysium_art.js`, `css/motion_proof.css`. One waterfall (`waterfall_01`) and the planet sphere plus rings. The sprite is a fixed CSS-mask silhouette over a moving texture. In proof mode the old `.elys-planet-glow` is left out.
- Assets copied to `assets/elysium/motion/` (3 of 7).
- Tests: `tests/unit/elysium-motion-proof.test.js`. `node --test`: 172 pass, 1 skipped, 173 total. The security grep is clean.

**Limitations (honest)**
- The planet and waterfalls are baked into the master art. No inpainting tool is available, so the sky behind the planet cannot be rebuilt. The proof shows a doubled planet and ring. The sphere sprite is more saturated than the master planet. The waterfall proof is faint and its position is an estimate.
- Fix needs a cleaned master or sky plate (planet and waterfalls removed), or sprites painted to match the master.
- Not rolled out to the other waterfalls or the live art world.

**Checked in headless Chrome (offline harness, since deleted)**
- Panel at 1440, 768 and 320 (iframe), 390. Readable, and the panorama shows through.
- Reduced-motion screenshot of the proof taken. It was not inspected for stopped animation, which is only asserted by the CSS test.

**Not Tested**
- Flight and HUD fade regression, and clicks through the panel, after these changes.
- Safari, Firefox, real devices and GPU.
- A live two-player room.

## PROP-03 (Proposed, NOT approved, NOT implemented): Treasure Easter Egg Hunt redesign

**Status:** planning only. No gameplay code, schema, RLS or RPC was changed. Needs a numbered Scope_Decision (next free is SD-11) before work starts, because it touches P1 content ("easter eggs") and the collectible contract. Credits (SD-08): latest user-supplied reading 181.88 (Actual); current reading pending; no estimate.

### 0. What the inspection found
- **Mission names do not match the brief.** The repo has no NEREID, VESPER, KRYON or CONVERGENCE. The five missions are First Contact, Lost in Translation, The Great Space Heist, The Memory Nebula and Destination Unknown. All five use the same ELYSIUM panorama (1881x836 master) with five camera viewpoints that differ by at most 1.6% in x and 1.2x in scale. So treasures are themed on the missions, and each mission gets its own spots on the shared scene.
- **Existing collectibles are outcome-driven.** `submit_decision` inserts one of six codes into `collectibles` when both choices reveal. `collectibles` is keyed `(room_id, code)` with a CHECK on the six codes. It already has RLS select for members, is in the 5-table Realtime publication, and is read in the snapshot (`js/api.js`). `compute_ending` counts `emergency_chocolate` and `golden_ticket`, so the six cannot be deleted without changing ending logic.
- **There is no client write path** for collectibles. Any claim needs a new RPC.
- **Mobile crop.** At 390x844 the cover crop shows only about 20% of the master width. A fixed view would give phone players a small slice of the hunt. The mission panel also covers the lower half.
- The master has no props to hide objects behind. It does contain natural candidates (mushrooms, glowing roots, waterfall base, ring arch, small moon).

### 1. Treasure data and claim rules
`js/content/treasures.js` (pure data), one entry per mission:
`{ code, mission, name, blurb, spotId }` for the genuine treasure, plus `herrings: [{ id, spotId, label, lines[3] }]`.
- One genuine treasure per mission and 4 red herrings (3 on mission 1 if spots are short). Spots are `{ id, x, y, label }` in master pixels.
- Claim rule: genuine claim is allowed once per `(room, code)`. It is accepted when the room is active and the treasure's mission equals `rooms.current_mission`. Anything else returns `{claimed:false}`. A repeat returns `{claimed:false, already:true}`.
- Claiming never affects the story, the outcome, `compute_ending` or Continue Journey.
- Honest limit: spot coordinates ship in public JS and the server cannot prove a player looked. Treasures carry no score, so this is accepted.

### 2. Five genuine treasures (provisional, reconciled to the missions)
| # | Mission | Treasure | Spot candidate (master px, to be verified by overlay) |
|---|---|---|---|
| 1 | First Contact | Whispering Seed | glowing roots of the large left tree, about 735,405 |
| 2 | Lost in Translation | Babel Pearl (replaces Tidebound Pearl) | river shallows, about 1100,640 |
| 3 | The Great Space Heist | Starlight Compass | ruined spire near the ring arch, about 1030,330 |
| 4 | The Memory Nebula | Frozen Memory Shard | crystal at a waterfall base, about 1310,540 |
| 5 | Destination Unknown | Heart of the Cosmos | inside the glowing ring arch, about 1135,345 |

Coordinates were read by eye from the 1881x836 master and are unverified. The first implementation step is an overlay check, and any spot that does not land on something plausible gets moved or gets a new sprite.

### 3. Red herrings (4 per mission, 3 lines each; first lines drafted)
Pool of about 10 spots: left mushroom 160,745; right mushroom 1790,705; small moon 1580,55; lily cluster 100,450; river glow 1100,640; fallen leaf 1270,430; vine bulb 520,300; mist pebble 900,690; tree knot 1480,260; flower right 1650,390.
1. Suspicious mushroom: "Congratulations. You've discovered a fungus with excellent marketing."
2. Glowing pebble: "A remarkable discovery. It's a rock with confidence issues."
3. Vine bulb: "Estimated value: one very dramatic lightbulb."
4. Small moon: "It's a moon. It would like you to stop pointing."
5. Lily: "Beautiful, rare and, on closer inspection, entirely a plant."
6. Leaf: "Ancient artifact. Or Tuesday's compost. The scanner is undecided."
7. Fake core (mission 5): "You've found the universe's most expensive paperweight. Allegedly."
8. Broken chip (mission 3): "It points toward your last bad decision. Surprisingly accurate."
Lines 2 and 3 per herring are written at implementation and reviewed with you. Repeat visits rotate lines without repeating back to back. Herrings are local only (no database writes), do not block the genuine treasure, and give no points.

### 4. Hotspots and responsive coordinates
- Hotspots live inside `.elys-cam` and use the existing frame maths (`waterfallBox`-style percent boxes of the 1881x836 master). That keeps them aligned with the cover crop and the journey camera.
- Each is a real `<button>` with a 44px minimum hit area. All hotspots look the same (a small glint), so genuine ones are not marked before discovery. Genuine ones become distinctive only on discovery (artwork, reveal).
- Only transform and opacity animate. Reduced motion shows a static ring. Focus rings always show.
- **Explore mode:** a small "Look around" control in the HUD collapses the panel using the existing HUD fade and enables hotspots. Escape or the same control returns to the panel. It is also usable while waiting for the partner. Hotspots are inert during a journey.
- **Panning:** drag, swipe and arrow keys pan the panorama horizontally inside the cover bounds, so a phone can reach the whole master. This adds one wrapper layer next to the journey camera transform and is the riskiest part. Tab moves between hotspots and pans to the focused one.
- Accessible names describe location only ("Curious object near the left mushroom"), never genuine or fake, and there is no "N of M" count.
- Non-overlap test: hotspot centres at least 60 master px apart, and none inside the HUD safe area when the panel is open.
- Honest limit: the master has no painted props. Clues are small glints over existing features. Painted sprites (like the motion pack) would be a separate asset request.

### 5. Shared collection interface
Five holographic slots (unknown = silhouette and "???"; found = SVG icon via `js/svg.js`, name and blurb). The old inventory panel and "Collectible" chip are replaced by this view. Ship's AI speaks in the existing caption area: short, `aria-live="polite"`, auto-dismiss about 4 seconds, not a modal. A genuine find gets a longer "extraordinary finding" line.

### 6. Persistence (needs separate approval)
- **Recommended (Option B):** extend the `collectibles.code` CHECK to allow five new codes (`whispering_seed`, `babel_pearl`, `starlight_compass`, `frozen_memory_shard`, `heart_of_the_cosmos`) and add one RPC, `claim_treasure(p_room_id, p_code)`. It is SECURITY DEFINER with fixed `search_path`, member check, `insert ... on conflict do nothing`, and `grant execute ... to authenticated` only. The table's primary key makes the claim atomic and once-only. RLS, snapshot read and Realtime need no change. `compute_ending` ignores the new codes. The journal and inventory must filter them.
- Option A (new table) needs a Realtime publication change, which breaks the 5-table rule. Option C (client-only) is not shared. Both rejected.
- **Old six collectibles:** keep them server-side for the ending logic. Phase 1 hides them from the main HUD and shows them as "Keepsakes" in the journal. Full removal means changing `submit_decision` and `compute_ending`, which is a later decision for you.
- The finder is not stored (no schema addition). The partner announcement comes from a new treasure row appearing in the snapshot, silent on first load and reload.

### 7. Incremental plan
1. `treasures.js` data, pure selectors and tests (spot bounds, spacing, one genuine per mission, no duplicate lines).
2. Overlay check of the spot coordinates in headless Chrome at 320, 768 and 1440 px.
3. Explore mode, hotspots and panning, with herrings only (no backend).
4. Collection UI and Ship's AI lines.
5. After your SQL approval: migration, `claim_treasure`, `tests/sql` cases (double claim, wrong mission, non-member, anon, duplicate Realtime).
6. Client claim with an in-flight guard, snapshot-driven announcements and journey regression.
7. Browser, keyboard, touch and reduced-motion checks. Anything not run stays **Not Tested**.

### 8. Decisions needed from you
1. Approve Option B (CHECK change plus `claim_treasure`)?
2. Keep the old six as server-side Keepsakes for now?
3. Approve the mission-themed treasure names (Babel Pearl replaces Tidebound Pearl)?
4. Approve Explore mode and panning?
5. Is the glint-only approach acceptable, or do you want painted sprites?

### PROP-03 user decisions (recorded)
1. The six outcome-based collectibles stay on the server as **Keepsakes**. Their rows and their contribution to `compute_ending` are not changed.
2. The five mission-themed genuine treasures are approved, including **Babel Pearl**. Exactly one genuine treasure per room per mission.
3. Optional **Explore Mode** with panoramic panning is approved (important for mobile).
4. **Painted treasure sprites** replace the glint-only hotspots. Genuine treasures and red herrings must be equally discoverable, and nothing may show which is real. This supersedes item 5 of the earlier "decisions needed" list.
5. Red herrings get Ship's AI humour, no scoring, no treasure, no database writes.
6. SQL: reuse `collectibles` plus a narrow `claim_treasure` RPC, **subject to review of the exact SQL**. No migration is applied. No RLS, ending or Phase 5D change.

### PROP-03 SQL security proposal (NOT applied, NOT tested)
Exact SQL: `docs/proposals/PROP-03_claim_treasure.sql` (outside `sql/` so setup cannot run it by accident). No Postgres, psql or Supabase CLI was available, so it has never been executed or parsed. It must be run first on local or the approved throwaway project.

| Question | Answer |
|---|---|
| Who is the caller? | `auth.uid()` from the JWT only. Null gives `not_member`. |
| Membership and role | A row in `public.players` for `(p_room_id, auth.uid())`, the same check as `advance_mission`. Captain and Co-Pilot may both claim. Non-members, a null room and an unknown room all give `not_member`. |
| Treasure and mission validation | The server maps `p_code` to a mission with a fixed CASE (five codes). Any other value, including null, gives `bad_treasure`. The client sends no mission number, so none can be forged. |
| Current mission only | The `rooms` row is locked `FOR UPDATE` and `current_mission` must equal the treasure's mission, else `wrong_mission`. Status must be `active` or `completed` (a completed room is on mission 5, so only treasure 5 is claimable there), else `room_not_active`. |
| Atomic, no duplicates | `INSERT ... ON CONFLICT (room_id, code) DO NOTHING` on the existing primary key, then `row_count` decides `claimed:true` or `already:true`. Two simultaneous claims serialise on the room lock, so exactly one wins. The same lock stops a claim succeeding after `advance_mission`. |
| Keepsakes and endings | `submit_decision` and `compute_ending` are not touched. Keepsake codes and treasure codes are disjoint. `compute_ending` counts only `emergency_chocolate` and `golden_ticket`, so treasure rows do not change any ending. |
| RLS, grants, contracts | No RLS policy change (`collectibles_select` already limits reads to room members). No table grant change (clients still have SELECT only). One CHECK constraint is widened from 6 to 11 codes. One new function: owner postgres, revoked from public and anon, execute granted to authenticated. No existing RPC signature or return value changes. Realtime is unchanged (`collectibles` is already one of the 5 tables). |

**Residual risks (accepted, stated plainly):** a member could call the RPC directly and claim the current mission's treasure without exploring, because spot coordinates are public JS. Cost is one cosmetic row; treasures carry no score or ending effect. No rate limit is needed (idempotent, at most 5 rows per room). The constraint name `collectibles_code_check` is assumed from Postgres' default naming and must be verified before the run (the query is in the file). Treasure 5 stays claimable after the final reveal (default; say if you prefer otherwise).

**Client follow-ups (later, not part of the SQL):** map `bad_treasure` in `js/api.js` error messages; add a `claimTreasure` wrapper; filter the Keepsake inventory and journal so treasure rows do not appear there.

**Tests to write (Layer A, local or throwaway target only; all Not Run):**
1. No session (anon key only): permission denied.
2. Non-member session: `not_member`, and the room's member sees no new row.
3. Null, unknown and injection-style codes: `bad_treasure`; null or random room id: `not_member`.
4. Room still `waiting`: `room_not_active`.
5. Captain claims the mission 1 treasure: `claimed:true`; the Co-Pilot's select shows the row.
6. Same claim again, from either player: `already:true`; still one row.
7. Concurrency: Captain and Co-Pilot call `Promise.all` on the same code, repeated 20 times on fresh rooms: exactly one `claimed:true`, one row each time.
8. Treasure 2 during mission 1: `wrong_mission`. After `advance_mission`, treasure 1: `wrong_mission` and its row remains.
9. Direct insert, update and delete on `collectibles` from a client: still denied.
10. Layer B (privileged, planned): reveal missions with treasure rows present and check Keepsake rows, `compute_ending` results and the constraint definition (11 codes) match expectations; confirm `claim_treasure` is not executable by `anon` or `public`.

### PROP-03 painted sprite requirements (to be supplied by you; none exist yet)
Transparent WebP, 128 px at 2x (256 px source), about 10 KB each, painted in the ELYSIUM palette with a soft rim light and a small contact shadow so it sits in foliage. All objects share one size band (44-64 master px on screen) and the same glow strength, so none is easier to spot. The genuine treasures look special only in their collection artwork and after claiming. Credits go in `assets/elysium/CREDITS.md`. Planned path: `assets/elysium/treasures/<id>.webp`.
- **Genuine (5):** `whispering_seed`, `babel_pearl`, `starlight_compass`, `frozen_memory_shard`, `heart_of_the_cosmos`.
- **Red herrings (8 sprites, reused across missions at different spots with different lines):** `cap_mushroom`, `glow_pebble`, `vine_bulb`, `space_boot`, `seashell`, `nav_chip`, `ice_cube`, `fake_core`.
- **Per mission:** M1 seed + mushroom, pebble, vine bulb, boot. M2 pearl + seashell, pebble, boot, vine bulb. M3 compass + nav chip, mushroom, pebble, boot. M4 shard + ice cube, seashell, vine bulb, pebble. M5 heart + fake core, mushroom, nav chip, ice cube.
- **Optional:** a few foreground leaf overlays so some objects look partly hidden. They are a later extra.
- 13 sprites in total. I cannot paint or generate them here. Until they arrive the prototype below uses placeholder circles.

### PROP-03 Mission 1 Explore Mode prototype plan (NOT approved, NOT started)
**Scope:** behind a default-off flag (`setExploreProto`), Mission 1 only. Nothing is written to the database and no RPC is called.
- "Look around" control in the HUD. It collapses the panel with the existing HUD fade. A clear **Return to Cockpit** button (and Escape) restores it. A short nudge appears if the mission state changes while exploring, with no forced exit.
- **Panning:** local to each browser, never synced, no API call, no effect on mission or ship state. Drag, touch swipe and arrow keys. Pan range is the cover width minus the viewport width (about 380 px at 1440x810, about 1250 px at 390x844). Implementation: one transform on a pan wrapper around the whole world, so every layer, the waterfall frame and the hotspots move together. Hotspots stay in master percent boxes, so resizing and the journey camera keep working. If the wrapper clashes with the camera transform, fall back to a transform on the camera group (the journey code stays untouched either way).
- **Flight:** the journey controller's departure state turns Explore Mode off and sets hotspots `inert`. Hotspots only exist while the mission is stationary.
- **Hotspots:** 5 placeholder circles (1 genuine, 4 herrings, identical look) at the candidate coordinates. Real buttons, 44 px minimum hit area, Tab order left to right with the view following focus, location-only accessible names, focus ring, static ring under reduced motion.
- **Herring reaction:** Ship's AI line (3 variants, no immediate repeat) in the existing caption area, `aria-live="polite"`, about 4 s. The genuine spot only shows "found (prototype, not saved)". No collection UI yet.
- **New files:** `js/content/treasures.js` (mission 1 data), `js/explore.js` (pure: pan clamp, hotspot box, key handling), `js/explore_ui.js`, `css/explore.css`. The only edits to existing files are small hooks in `stage_ui.js` or `main.js`, `index.html` and the art world.
- **Reverting:** flag off, or delete those files and hooks. No existing behaviour changes while the flag is off.
- **Tests:** pan clamp (zero when aspect >= 2.25), hotspot boxes inside the master, minimum spacing 60 master px, unique ids, lines never repeat back to back, flag off leaves the DOM unchanged, no inline style or `innerHTML`, and a reduced-motion rule check.
- **Browser checks:** 320, 768 and 1440 px. Drag and keyboard pan; hotspots track the pan, resize and a journey; Return to Cockpit; question submit and Continue Journey still work. Real devices stay **Not Tested**.

### PROP-03 how coordinates are verified against the actual panorama
1. Every spot is stored in master pixels (1881x836). The candidates in the earlier table were read by eye and are **unverified**.
2. A throwaway page draws each spot's ring and label on the real master and writes a zoomed contact sheet (160 px crop per spot) for you to review. A spot that does not land on a sensible place (a root, a pool, a leaf) is moved.
3. The same page samples `foreground_edges.webp` alpha. A spot under foreground leaves is rejected, because that layer parallaxes more and would hide or misalign the object.
4. Unit tests then enforce bounds, the 60 px spacing, and that hotspots avoid the sticky HUD safe area when the panel is open.
5. Alignment is checked at 320, 768 and 1440 px, then after panning and during a journey, with screenshots. Painted sprites are checked at their final scale on the real art before approval.

### PROP-03 user decisions, round 3 (recorded)
- Mission 1 Explore Mode prototype approved: feature-flagged, Mission 1 only, local panning, Return to Cockpit, placeholder hotspots, disabled during flight, no database writes or awards. Hotspots to be verified against the real panorama.
- **Treasure 5** stays claimable after the final reveal while the room is on Mission 5 and the ending screen is open. Players never need it to see their ending. This matches the SQL proposal (status `active` or `completed`, `current_mission` equal to 5).
- `docs/proposals/PROP-03_claim_treasure.sql` stays an unapplied proposal. Before any execution: verify the real CHECK constraint name, function security and authorization, and concurrent-claim behaviour in a suitable test environment. No database, RLS, grant or ending change was made.

### PROP-03 Mission 1 Explore Mode prototype (built, awaiting visual review)
**How to review:** open the game with `?explore=1` on the URL (for example `index.html?explore=1#/room/...`). Without it nothing changes. On Mission 1 a "Look around" pill appears under the header line. It opens a full-stage panorama that you can pan. "Return to Cockpit" (or Escape) closes it.

**What was built**
- `js/content/treasures.js`: Mission 1 data (1 placeholder genuine spot, 4 herrings with 3 Ship's AI lines each), master-pixel coordinates and layout rules.
- `js/explore.js`: pure logic (flag, availability, state, line rotation, pan maths). `js/explore_ui.js`: DOM builders and a local controller. `css/explore.css`. Small hooks in `js/stage_ui.js`, `js/main.js` and `index.html`.
- **Panning:** one wide frame with the master's 2.25:1 ratio inside a natively scrolling pane. Touch swipe, trackpad and arrow keys are native. Mouse drag is a small pointer handler (5 px threshold, clamped). The art and hotspots live in the same frame, so they cannot drift. The pane always uses the full desktop master, so phones can pan the whole scene (about 1500 px of range at 390x844). The portrait art-directed crop is not used in Explore Mode.
- The pane is a sibling of the aria-hidden window art, so hotspots are real, focusable buttons. While it is open the HUD is `inert`, so Tab cannot reach covered controls. The seats stay visible above the pane.
- Pan state is a scroll position in each browser only. Nothing is sent, stored or synced. Discovery state (seen, found) is module memory and resets on reload.
- Herring lines rotate without repeating back to back and auto-clear after 4.5 s. The genuine placeholder shows a "found (prototype, nothing is saved)" line, then an "already found" line. Nothing is awarded and no RPC is called.
- A small hint line ("Swipe, drag or use the arrow keys to look around.") shows in the pane. A nudge appears if the mission phase changes while exploring.
- Journey: if a journey starts (for example the partner advances), the pane closes without a forced re-render and the launch button is hidden until the flight ends. Explore Mode is not offered on Missions 2-5 or when the procedural fallback is showing.

**Coordinates verified against the real master** (contact sheet `docs/screenshots/prop03-m1-spot-check.png`, 160 px crops of `elysium_desktop.webp`): roots (693,425) on the glowing root cluster; vine (522,298) on the golden vine bulbs; river (1150,640) on a river glint; mushl (165,722) and mushr (1790,697) on the mushroom caps. The first candidates were adjusted from the sheet (roots, vine, river, both mushrooms). The two mushroom spots sit in the foreground layer. That is fine here because Explore Mode shows the master without parallax. The earlier "reject foreground spots" rule applies only if hotspots are ever placed in the parallax cockpit view.

**Automated results**
- `node --test`: 183 tests, 182 pass, 1 skipped (the original skipped test). New: `tests/unit/explore.test.js` (10 tests: flag off by default, gating, spot data and spacing, CSS matches data, state machine, pan maths, DOM structure with no inline style or kind leakage, stage hooks, controller). `tests/unit/fake-dom.js` `fire` now accepts optional event fields (backward compatible).
- Security grep (`innerHTML|insertAdjacentHTML|service_role|\.style\.`): only existing comment hits. No inline styles, no new dependencies, no RPC or database call.

**Browser results** (headless Chrome driven over the DevTools protocol against an offline harness that mirrors the `missionPanel` hook; the harness was deleted afterwards). 36 of 36 checks passed:
- Flag off: no explore nodes; the question button still works.
- Flag on: launch present; open sets focus on the pane, centres on the cockpit view, makes the HUD inert, and a click on the covered question button does not register.
- Arrow keys, mouse drag (with the 5 px threshold, and no spot fired by a drag) and a touch swipe all pan.
- Focus on a far-left spot pans it into view. Mouse click and keyboard Enter both discover; herring lines differ on repeat; the genuine placeholder is marked only after discovery; the line clears itself.
- Escape and Return to Cockpit close; focus returns to the launch button; the question button works afterwards.
- A partner advance while exploring closes the pane, the flight runs, no launch control during flight, and Mission 2 offers none. Continue Journey from the cockpit starts the flight with no explore control.
- Reduced motion turns the glint animation off. Normal motion animates.
- Alignment at 1440x810, 768x1024, 390x844 and 360x640: frame ratio 2.25, every spot within 0.06 master px of its data, every target at least 44 px. A resize to 1000x700 while open kept the spot on the art.
- Screenshots: `docs/screenshots/prop03-m1-explore-{desktop,tablet,phone}.png` and `prop03-m1-cockpit-launch.png`.

**Not Tested:** the real app with a live room (the harness mirrors the main.js hook but not its network or sync); a real two-player session; Safari, Firefox, iOS or Android hardware; real touch devices (touch was synthesised); screen readers; the 320 px width (360 was the narrowest run); ultra-wide displays (above 2.25:1 the frame crops vertically like the cockpit, so spots near the top or bottom may be cut off); the foreground, mist and glow overlays, which are not drawn in Explore Mode, so it looks slightly flatter than the cockpit view.

**Outstanding requirements before the full hunt**
1. Your visual review of the prototype.
2. The 13 painted sprites. The placeholders are identical glints.
3. Mission 2-5 spot data and coordinate verification on the same contact-sheet process.
4. Persistent collection UI and the Keepsake filtering.
5. Approved SQL, tested first in a suitable environment, then the `claimTreasure` client wrapper and `bad_treasure` error message.
6. Decide whether Explore Mode should draw the mist, glow and foreground overlays.
7. A real-room, two-browser run.

### PROP-03 living exploration, sprite manifest and treasure chest prototype (built, awaiting visual approval)
**Scope kept:** Stage 1, the Stage 2 asset specification and the Stage 3 local-only chest. No SQL was applied or edited, no RLS, grant, RPC, ending or Keepsake change, no persistent claim, no new engine or dependency, Phase 5D not started. Everything is behind the same default-off flag (`?explore=1`).

**How to review:** open the game with `?explore=1` (add `&demo=all` to fill every chest compartment with demonstration data). Mission 1: "Look around" under the header. Ship's Log: "Treasure Chest" (above Keepsakes) with an Open button.

#### Stage 1: living Explore Mode
- The pane no longer shows a frozen image. `buildExploreWorld` (`js/art/elysium_art.js`) reuses the cockpit's living layers: the five CSS waterfalls, the planet glow, the drifting mist, the pulsing light points, the shared spore loop (own canvas `explore-spore-canvas`, so ids do not clash), and the swaying foreground. The cockpit window under the pane is `display: none` while exploring, so its animations and spore canvas stop (no duplicate work).
- Loops: no new always-on loop. The camera loop (`js/explore_ui.js`) runs only while the camera is easing and stops on settling. Idle measurement: 60 requestAnimationFrame calls per second, which is the single existing spore loop. Hidden tabs: the spore loop already stops on `visibilitychange`; the camera loop uses requestAnimationFrame, which browsers pause.
- **Camera (simulated 2.5D):** `p` (pan 0..1) and `z` (zoom 1..1.15) live in one CSS rule `.explore[data-camera]`, written with the CSSOM. This is deliberate: an inline `style` attribute would be stripped by `mount()` and is forbidden by the CSP, and CSSOM writes to a stylesheet rule are CSP-safe. It is the one expected `.style.` hit of the regression grep (`js/explore_ui.js`, two `setProperty` calls). Every layer derives its transform from `--p` and `--z`, so art, living layers and hotspots cannot drift.
- **Depth cues:** mist drifts 20% faster than the base as you pan (measured 451 px against 383 px across the full pan on desktop), light points 10%, spores 30%; mist, points and spores also zoom a little more than the base. Layers are wider than their largest drift, so no edge is exposed (checked by a unit test and in the browser at five viewport sizes).
- **Honest limit:** the foreground is a pixel copy of the master's bottom corners (both mushrooms live there). Moving it relative to the base would double the mushrooms, so it stays locked (measured: only its existing sway, under 8 px). True parallax and independently swaying vegetation or hanging tendrils need separate artwork; the exact assets are listed in `docs/TREASURE_SPRITE_MANIFEST.md` ("Additional art needed for convincing depth"). The result is a convincing sense of drifting atmosphere and gentle push-in, not real parallax.
- **Viewpoints:** four predefined views for Mission 1 (Mushroom grove, Great tree, River shallows, Far grove) in `js/content/treasures.js`. Previous and Next buttons or PageUp and PageDown glide between them with exponential easing (a move of 0.4 in `p` took several frames, largest step 0.135; no jump). Opens on "Great tree". On narrow screens the pan range is large (about 1250 px on a phone); on desktop it is about 380 px, so desktop viewpoints differ mostly by zoom and mild pan.
- **Controls:** mouse drag, touch swipe, arrow keys or A and D, PageUp and PageDown or `[` and `]`, Escape, a visible Return to Cockpit button. Tab focus on a far hotspot moves the camera so it is on screen. Pan is per player and local; nothing is synced. Hotspots stay inert during flight (the pane is closed and hidden).
- Reduced motion: still world (no water, spores, mist drift, sway, glint or planet glow) and the camera jumps instead of easing.

#### Stage 2: sprite asset specification
`docs/TREASURE_SPRITE_MANIFEST.md`: the 13 production sprites (5 genuine, 8 reusable red herrings) with type, appearance, 512x512 source, 24 KB budget, render size (56 to 96 master px inside the 44 px target), placement, glow, reuse and the equal-prominence rule, plus the extra layers needed for real depth. **Status: none supplied.** Explore Mode still uses identical placeholder glints. The chest uses placeholder vector art from `js/art/treasure_art.js`, labelled as such. Open question recorded in the manifest: two Mission 1 herring spots sit on mushrooms already painted in the master.

#### Stage 3: Ship's Log treasure chest (local demonstration only)
- Closed by default: a compact preview (about 240 x 130 px) with an Open button and "N/5 Treasures Discovered". It is in the Ship's Log only, never over the rainforest or the mission HUD.
- Opening: the stage fades in with the lid closed, then the lid swings up about its back edge (CSS 3D, `rotateX(0 to -108deg)`, 1 s, sampled angles -38, -69, -88, -99, -105, -107, -108), a cyan-violet glow rises and the five compartments fade in one after another. Closing reverses the lid in 0.9 s and the preview returns. Reduced motion: instant open and close.
- Five compartments: found treasures are buttons with the placeholder art and name; undiscovered ones are dark, show only a number, and have no name, silhouette or hint. Selecting a found one shows the art, name, mission ("Mission 2: Lost in Translation"), description and a Ship's AI line, with "Back to the compartments".
- Close: Close button, Escape (first Escape closes inspection, second closes the chest) or Back to the mission (the chest resets to closed). While open, the other log sections step aside (CSS) and focus moves into the chest; on close it returns to the Open button.
- Keepsakes: with the flag on the existing inventory is headed "Keepsakes (n of 6)" in its own section, unchanged otherwise. With the flag off it is still "Inventory". No data or ending logic touched.
- Discovery notification: a genuine find shows "New Treasure Discovered!" with the name and "Demonstration only. Not saved." and does not open the chest. Herrings write nothing. Chest state is per player; opening it changes nothing for the partner. The demonstration store (`js/treasure_demo.js`) is page memory only (no storage, no network, resets on reload).

#### Tests
- `node --test`: 198 tests, 197 pass, 1 skipped (the original skipped test). New: `tests/unit/explore.test.js` grew to 16 tests (camera maths, no exposed edges over p, z and six pane sizes, layer drift coverage, viewpoint ordering and reachability on a phone, camera loop stops and reduced motion starts none, demonstration discovery, living layers present, id clashes) and `tests/unit/treasure-chest.test.js` (9 tests: state machine, no leak from empty compartments, DOM, safety, controller timing and reduced motion, demo store, CSS, main.js flag gating, manifest).
- Regression grep: only the two intentional CSSOM `setProperty` calls on the camera rule. No `innerHTML`, `insertAdjacentHTML` or `service_role`.
- **Headless Chrome (CDP, offline harness mirroring the main.js hooks; deleted afterwards): 71 of 71 checks passed.** Living: waterfall frame shown and animation running, water texture scrolls, mist moves, light points pulse, foreground sways, planet glow breathes, spores drawn and drifting, cockpit spore canvas size 0 while hidden, one rAF chain at idle. Camera: smooth glide, limits at both ends, no exposed edge (world, art, mist, points, spores) at every viewpoint and pan limit at 320x640, 390x844, 768x1024, 1440x810 and 1920x800, hotspots within 0.06 master px of their art position across viewpoints and zoom with targets at least 44 px, mouse drag, touch swipe, keyboard, Tab focus pan. Flow: Escape and Return, question choice still works, partner advance mid-explore closes the pane, Skip and Continue Journey work, mission 2 has no explore, flag off leaves no explore or chest nodes. Reduced motion: static world and instant camera. Chest: closed by default and compact, Enter opens, lid sweeps smoothly, five compartments, Escape order, focus return, inspection, tablet 768 and 320 px layouts, reduced-motion instant, reset on leaving the log, flag off keeps "Inventory".
- Screenshots: `docs/screenshots/prop03-stage1-*.png` and `prop03-stage3-*.png`.

**Not Tested:** the real app with a live room (the harness mirrors `missionPanel` and `shipsLogPanel` but not main.js, the network or Realtime); a real two-player session; Safari and Firefox (CSS 3D, container query units and `backdrop` usage rely on current engines); real iOS or Android touch hardware and GPU frame rate on mobile; screen readers; tab-hidden pause (relied on, not driven); ultra-wide displays above 2.25:1 (no pan range, vertical crop like the cockpit).

**Outstanding:** your visual approval; the 13 painted sprites (manifest); separate foreground, mid-ground, sky and tendril layers for real depth; Mission 2-5 spot data and viewpoints; polish of the chest art (the lid, body and treasures are vector stand-ins); the approved and tested SQL, then the persistent shared collection, the client claim wrapper and the Keepsake and journal filtering; a real-room two-browser run.

## PROP-02 + PROP-03 combined pass: scenes, travel, Ship's Log chest (checkpoint)

**Changed**
- Treasure/Explore feature is on by default (`?explore=0` turns it off). Ship's Log is reachable once the room is active, with tabs Mission Log | Treasure Chest | Keepsakes. The HUD inventory chip was removed. Chest is closed by default, opens in ~1 s, five compartments, closes by Close, Escape or Back. New discoveries use local demonstration data only.
- Exterior scenes for missions 2-5 behind `?scenes=1` (`js/content/scenes.js`, `js/art/scene_backdrop.js`, `css/scenes.css`). Mission 1 keeps the approved panorama. Cockpit stays fixed.
- Travel: `JOURNEY_MS` is now 6200. With scenes on, the departure plate dollies forward and dissolves, the destination plate fades in from a nearer scale and settles, mist rushes past, a slight bank, spores stream. HUD recedes, Skip kept. Started only by the committed `current_mission` increase (unchanged `journey.observe`); animation clocks ran monotonically in the live run, so unrelated renders did not restart it.
- Scene canvas uses a denser spore field (`data-rich`) except on low-tier devices.

**Actual (live, headless Chrome, two anonymous sessions on the approved throwaway project)**
- Chest tab visible and working without any flag. M1 to M2 flight lasted 6.2 s after server confirmation, then the next question appeared. Screenshots: `docs/screenshots/prop02-travel-*.png`, `prop03-log-*-live.png`, `prop02-scene-m4-live.png`.
- `node --test`: 203 tests, 201 pass, 1 skipped, 1 fail. The failure is Layer A (`tests/sql/basic.test.js`): "Request rate limit reached" from Supabase anonymous sign-in after many live sessions. Environmental; rerun after the limit resets. Not treated as passing.

**Limits (honest)**
- Planet motion is atmospheric cloud drift masked to the baked disc, not rotation. M2 water is a masked highlight over the baked falls. M3 and M5 are static plates. A cleaned sky/planet master is needed for real rotation and a single clean waterfall.
- During the dissolve both plates are briefly visible together (two planets/waterfalls overlap for ~1 s). It is a dissolve, not a permanent double.
- Each mission has one question, so no same-mission repositioning exists or was added.
- Explore hotspots exist only for Mission 1; none invented for M2-M5.
- **Not Tested:** travel at 320/768 px, reduced-motion during travel (CSS and controller only), tab-hidden during travel in a browser, Safari, Firefox, physical devices, screen readers, real GPU. No SQL applied; no new API calls in the new code.
## PROP-02 + PROP-03 follow-up fix pass: planet rotation, Keepsakes merged into chest, scenes on by default (checkpoint)
**User request:** fix planet rotation (previous pass was cloud drift, not rotation); remove the separate Keepsakes tab and keep all collectibles inside the Treasure Chest; fix the panorama not changing per mission.
**Changed**
- **Planet rotation (real, not drift).** New pure module `js/planet_sphere.js` (disc geometry, orthographic texture-coordinate sampling, foreground ring/cloud masking) and `js/planet_ui.js` (canvas painter, one shared `requestAnimationFrame` loop, paused when the tab is hidden, a single still frame under reduced motion). Mission 4's scene entry (`js/content/scenes.js`) now points at a `planet_sphere.webp` texture with `rotationSeconds: 60` instead of a cloud-band config. `js/art/scene_backdrop.js` draws the mission-4 planet on a `<canvas class="scene-planet-canvas">`; the plate's own ring crossing and cloud-bank pixels are copied back in front of the rotating sphere so nothing doubles. The CSS planet box (`css/scenes.css`) is now set from the same numbers `sphereBox()` computes in JS, so the two cannot drift apart. Ring/cloud geometry constants were hand-fitted against the plate by eye (pixel sampling harnesses, since deleted); they are not derived from a provided spec.
- **Keepsakes merged into the Treasure Chest.** The separate "Keepsakes" tab is gone. Ship's Log now has exactly two tabs: Mission Log and Treasure Chest. `js/treasure_chest_ui.js` adds a `buildKeepsakes()` section rendered below the five-slot treasure hunt inside the same chest, fed by the existing `inventoryView(state)`. `js/main.js` no longer has a separate inventory panel.
- **Scenes on by default.** This was the actual cause of "the panorama never changes": the exterior scene plates existed but were gated behind `?scenes=1`, which was never turned on in normal play, so the game always showed the one default view. `scenesOn` is now true unless the URL has `?scenes=0`.
**Actual (live, headless Chrome, two anonymous sessions, full five-mission run plus Ship's Log)**
- Console capture confirms a distinct plate per mission: M1 original panorama, M2 `02_waterfall_approach.webp`, M3 `03_ancient_treeline.webp`, M4 `04_planet_vista.webp` (with the rotating-planet canvas active), M5 `05_deep_forest_sanctuary.webp`. Screenshots in `docs/screenshots/prop02-live-m2-default.png`, `-m3-default.png`, `-m5-default.png`, `-m4-planet-a/b.png` confirm these visually differ (forest-with-ringed-planet, waterfall, close treeline, nebula-with-rings, dense glowing forest).
- Ship's Log tabs confirmed as exactly `["Mission Log","Treasure Chest"]`, no Keepsakes tab. Chest confirmed showing `"Keepsakes (3 of 6)"` as a section inside the open chest alongside the five treasure-hunt compartments (screenshots `docs/screenshots/prop03-chest-with-keepsakes-closed.png`, `-open.png`).
- Planet rotation verified in an isolated canvas harness (now deleted): two frames ~9 s apart show the banded surface features visibly moved around the disc while the ring and cloud mask stayed fixed in front, with no doubled planet. The same two-frame check was repeated live in-game at mission 4 (`live_m4b.png`/`live_m4c.png`, 9 s apart) using the same rendering code path; the ring/cloud foreground is confirmed static there too. Pixel-level diffing of the live frames was not possible in this environment (no ImageMagick/PIL installed), so the live rotation claim rests on sharing the exact same `planet_sphere.js`/`planet_ui.js` code as the harness-verified case, not on an independent pixel diff of the live screenshots.
- `node --test`: 209 tests, 208 pass, 1 skipped (environmental, pre-existing), 0 fail.
- Regression grep (`innerHTML`, `insertAdjacentHTML`, `service_role`, inline `.style.`): no new hits; the only `.style.` matches are the two pre-existing CSSOM `setProperty` calls in `js/explore_ui.js` from the PROP-03 camera work.
**Limits (honest)**
- One cosmetic seam is visible at the lower-right where the cloud mask meets the planet's limb. Minor, not blocking.
- Planet geometry (`cx`, `cy`, `r`, ring path, cloud-top curve) was hand-fitted against the mission-4 plate by eye, not derived from a spec or design file. Revisiting the art asset later may require retuning these constants.
- No pixel-diff tool was available in this environment to mechanically confirm rotation on the live screenshots; verification relies on the harness test plus shared code path, not an independent diff of the two live frames.
- **Not Tested:** real browsers other than headless Chrome, physical devices, screen readers, real GPU, Safari/Firefox CSS and canvas behavior for the new planet canvas, tab-hidden-during-rotation in a live room (relied on existing hidden-tab pause logic, not exercised live).
**Cleanup:** throwaway harnesses (`harness_geo.html`, `harness_mask.html`, `harness_planet.html`) and the `/tmp/cdp` run directory deleted after screenshots were copied into `docs/screenshots/`. No SQL applied; no schema, RLS, grant, or scoring change.

## SD-11 Task 11.1 Phase 1: video inspection, destination frames, season-aware manifest (checkpoint)
**Scope:** assets and a pure manifest only. No gameplay, content, outcome, ending-rule, SQL, sync or journal change; no CSP change (`media-src` is Phase 3); no new dependencies; the supplied MP4s were read only (not modified, re-encoded or moved). No existing code changed; `js/cinematic/manifest.js` is not yet imported by anything.

**Video inspection (AVFoundation `AVURLAsset`, Swift script, deleted afterwards).** All eight clips: H.264 video (`avc1`) plus AAC audio, 24 fps nominal, 190 video frames (video track 7.917 s, frame duration 512/12288 s), container duration 7.929 s (380576/48000), identity preferred transform.

| Clip | Natural size |
|---|---|
| `assets/Transitions /travel_01_02.mp4` | 1280x720 |
| `travel_02_03.mp4`, `travel_03_04.mp4`, `travel_04_05.mp4` | 1920x1080 |
| `assets/Ending Animations/` Starlight Synchrony, Glorious Detour, Beautifully Unqualified, Questionable Success | 1280x720 |

**Extraction.** `AVAssetImageGenerator` (`appliesPreferredTrackTransform = true`, tolerance before/after = zero, `maximumSize` = natural size). Lossless PNGs of the last 14 frames (indices 176-189) of every clip and the first 12 of `travel_01_02`, written to `/tmp/ts11`. Every requested time equalled the returned actual time. Per frame I computed mean luminance, a Laplacian-variance sharpness proxy and mean absolute difference from the previous frame.

**Inspection findings.** No fade to black or white: mean luminance over the last 14 frames is stable (largest drift: `travel_01_02` 84.7 to 70.6 as the camera moves, ending flat at about 70). No blur or artefact ramp: Laplacian variance is flat across the window. No duplicate or frozen frames: the frame-to-frame difference is never near 0 (transitions 4.3-21, endings 1.2-10, Questionable Success lowest at about 1.2-2.1). The clips end on live motion, not a hold. I viewed the first frame of `travel_01_02` and the last frame of all eight clips: all sharp and clean. No watermark, caption or text seen. Limitation: only those nine frames were viewed; the other extracted frames were checked numerically only.

**Chosen endpoints.** Literal last frame (index 189, PTS 7875 ms) for all eight clips, because none showed a fade or artefact. Mission 1 uses frame 0 of `travel_01_02` (0 ms), which is clean with no fade-in. Manifest `endTimeMs` = 7875 for every clip; `durationMs` = 7929 (container). Frame 189 stays on screen from 7875 to about 7917 ms, so a Phase 3 handoff must pause at or just after 7875 ms, not seek past the video track end.

**Encoding.** Headless Chrome on a throwaway localhost harness decoded each PNG into a canvas at native size and exported `toDataURL("image/webp", q)`. `q=1.0` produced lossless WebP (MAE 0, 1.0-2.3 MB each, 14.9 MB total), judged too heavy. `q=0.95` was used: decoded dimensions identical to the PNG for all nine, mean absolute error per channel 1.05-1.46 of 255 (max single-channel error 15-39). That error is below the source H.264 compression noise. 720p frames were not upscaled.

| File (`assets/elysium/destinations/`) | Source frame | Resolution | Bytes |
|---|---|---|---|
| `01_arrival_valley.webp` | travel_01_02 f0 (0 ms) | 1280x720 | 253,754 |
| `02_waterfall_approach.webp` | travel_01_02 f189 | 1280x720 | 205,106 |
| `03_ancient_treeline.webp` | travel_02_03 f189 | 1920x1080 | 578,498 |
| `04_planet_vista.webp` | travel_03_04 f189 | 1920x1080 | 430,572 |
| `05_deep_forest_sanctuary.webp` | travel_04_05 f189 | 1920x1080 | 510,022 |
| `ending_starlight_synchrony.webp` | Starlight Synchrony f189 | 1280x720 | 310,630 |
| `ending_glorious_detour.webp` | Glorious Detour f189 | 1280x720 | 264,660 |
| `ending_beautifully_unqualified.webp` | Beautifully Unqualified f189 | 1280x720 | 292,114 |
| `ending_questionable_success.webp` | Questionable Success f189 | 1280x720 | 231,516 |

Per-frame provenance is in `assets/elysium/destinations/frames.json`. The existing concept plates in `assets/elysium/scenes/` were not touched; they remain the manifest fallback images for missions 2-5 (mission 1 falls back to `assets/elysium/elysium_desktop.webp`).

**Manifest (`js/cinematic/manifest.js`, pure, no DOM).** `SEASONS.elysium.missions[1..5]`: `environmentImage`, `environmentSize`, `incomingTransition` (`null` for mission 1, else `{src, durationMs, endTimeMs, size}`), `ambientPreset: null` (placeholder for Phase 4), `fallback {image, painterId: 'elysium'}`. `ENDINGS` is independent of seasons, keyed by the four server ending codes, each `{src, durationMs, endTimeMs, restingImage, size, ambientPreset}`; codes are mapped explicitly, never derived from filenames. Resolvers: `environmentFor(season, mission)`, `transitionInto(season, mission)`, `endingCinematic(code)` (null for unknown, prototype keys such as `__proto__` included; never computes an ending), and `safeAssetUrl(path)` (per-segment `encodeURIComponent`, so `Transitions /` becomes `Transitions%20/`; returns null for non-strings, absolute, `..`, `\`, `:`, `?`, `#`). Seasons 2-5 are added by registering real assets; no fake entries exist. Raw `src` values keep the literal spaces; callers pass them through `safeAssetUrl` before use.

**Tests.** `tests/unit/cinematic-manifest.test.js`: 8 tests (missions resolve, transition mapping, all referenced files exist, ending set equals `js/content/endings.js` codes, invalid inputs null, 0 < endTimeMs <= durationMs for 8 clips, URL encoding, unsafe input rejected). Focused run 8/8 pass. Full `node --test` (one run): 217 tests, 216 pass, 1 skipped, 0 fail. The latest recorded baseline in this file is 209 / 208 / 1 (the PROP-02/03 follow-up), not 148; 209 + 8 new = 217. `node --check` on the new JS passes. `git diff --check` clean; no trailing whitespace in new files; the `innerHTML`/`service_role`/`.style.` grep over `js/cinematic` found nothing.

**Not Tested:** playback of any video in a real browser, seamless video-to-image handoff, whether Chrome/Safari/Firefox decode these H.264/AAC files, the WebP frames displayed in a browser, mobile bandwidth (the clips are 5.5-17.6 MB each), and the manifest URLs against GitHub Pages hosting (`Transitions /` with a trailing space is an unusual directory name there; renaming would be a user decision, since the files must not be moved in this phase).
**Issues / ambiguities:** none blocking. Two notes: the trailing-space directory is a hosting risk; and endings and transitions have no separate mission-1 "arrival" clip, so mission 1 relies on the first frame of `travel_01_02` as specified.
**Cleanup:** `/tmp/ts11` (Swift tools, PNG frames, Chrome harness, dumps) deleted; localhost server stopped.

## SD-11 Task 11.2 Phase 2: persistent scene shell, cockpit and windshield (checkpoint)
**Scope:** presentation only. No gameplay, content, outcome, ending, SQL, Supabase, sync or journal change; no CSP change; no new dependency; no test weakened. No video is played; endings and transitions untouched (11.3+).
**Architecture.** `#scene-shell` is created once in `js/main.js` and inserted between `#scene-root` and `#app`, so it is outside every `mount()` tree. `syncScene()` runs after each room mount: it activates the shell while a `.mission-stage` is on screen and calls `showMissionEnvironment(shell, 'elysium', current_mission)`, which swaps only the `<img>` src from `environmentFor()` (11.1 manifest). The previous image stays until the new one has loaded. `buildStage(..., { persistentScene })` then leaves the stage window empty (`data-scene="shell"`, hidden by CSS). `?scenes=0` keeps the old single panorama.
**Layer order (back to front):** 1 environment (`<img>`, hidden `<video>` slot with no src, lazy procedural fallback), 2 animation slot (empty), 3 atmosphere (existing mist banks and spore canvas), 4 glass (CSS only), 5 cockpit frame canvas, 6 dashboard canvas; 7 mission interface and 8 dialogs stay in `#app` above the shell. Shell layers are `aria-hidden` and `pointer-events: none`. One focal point `--shell-focus` is shared by image and video (`object-fit: cover`). API: `setEnvironment`, `getVideoSlot`, `getAnimationSlot`, `setMode('cockpit'|'external')`, `setActive`, `repaint`, `destroy`.
**Fallback chain:** image load error (probe or later `error` event) shows the manifest `painterId` fallback (the existing ELYSIUM painted world, built lazily), else a dark shell. Canvas unavailable: `data-canvas="off"` gives a CSS vignette.
**Cockpit:** `js/cinematic/cockpit.js` (geometry, `paintFrame`, `paintDashboard`, `edgeColours`, `spillTone`). Slim canopy and pillars, console wings only in the outer 17% of the width, graphite gradients with grain, bevel, seams. Interior colour spill comes from `edgeColours` on a 32x18 offscreen sample of the current frame (palette fallback). Repaint on size or spill change; resize debounced 200 ms; DPR capped at 1.5. Glass: low-alpha tint, edge-only vignette, faint curved reflections and speculars, one slow glint drift (transform and opacity). Loops paused on `visibilitychange`; reduced motion static. The three.js scene is paused through the existing `setActive` while a stage is shown (this also removes the per-render pause/resume toggle).
**Files:** new `js/cinematic/scene_shell.js`, `js/cinematic/cockpit.js`, `css/shell.css`, `tests/unit/scene-shell.test.js`, `tests/unit/cockpit.test.js`; edited `js/main.js`, `js/stage_ui.js`, `index.html` (stylesheet link only). Legacy `buildCockpit`/world code is kept for the journey flight and `?scenes=0`.
**Tests:** 19 new (shell layer order, decorative attributes, no inline style, image swap from manifest, no reload on repeat, failing-loader fallback and recovery, late img error, stale load, identity of shell nodes across 7 renders over missions/phases, legacy flight path, paint-once-per-size, no-canvas, keep-clear geometry, spill sampling incl. fast-check). Full `node --test`: 236 tests, 235 pass, 0 fail, 1 skipped (baseline 217/216/1). `node --check` and `git diff --check` clean. Security grep: no new `innerHTML`, `service_role` or `.style.`; the only `.style.setProperty` is the existing `js/explore_ui.js` (CSS custom properties).
**Browser verification (offline harness, headless Chrome, real `main.js` room screen with stubbed API/sync/three, CSP as index.html minus CDN):** missions 1-5, choosing and revealed, Captain and Co-Pilot, 1440x900 / 768x1024 / 390x844 (60 renders): environment image loaded with the right manifest frame, no horizontal overflow, no per-render cockpit canvas in `#app`, `elementFromPoint` hits every card and Confirm/Continue/Journal, decorative layers `pointer-events: none`, glint animation running, no CSP violations. One more run with GPU/WebGL disabled passed. Screenshots in `docs/screenshots/sd11-2-*.jpg`.
**Honest visual assessment:** the environment is clearly the hero and fills the windshield; the glass is transparent and the HUD stays readable and clickable (the existing hologram HUD is unchanged; its intro text sits over bright frames and relies on the text halo, contrast not measured). The cockpit is NOT yet a convincing premium interior: at desktop it reads as a slim dark bezel with a thin curved canopy edge and two instrument clusters in the bottom corners, partly overlapped by the HUD. On mobile only the pillars and canopy show. Depth, materials and the dashboard need another pass (11.2 left open for that decision).
**11.3 must still do:** transition video playback in the video slot (needs `media-src 'self'` CSP), remove the legacy zoom-and-dissolve flight (`css/scenes.css`, `scene_backdrop.js`, `journey.js`) and its legacy window path, ending playback, scene-specific animation in the animation slot, use `setMode('external')` if full-screen video is wanted.
**Visual refinement pass (11.2 follow-up):** `js/cinematic/cockpit.js` repainted: bowed pillars and canopy with layered bevel (highlight, bevel face, dark core, occlusion, stronger exterior colour spill), a perspective console (receding top surface with specular band and seams, bevelled leading edge, darker front face with seams, inset wells, pillar-base ambient occlusion), slim top rib, button rows, bar read-outs, amber gauge, cyan navigation scope, faint console reflection on the lower glass. One new loop: `.shell-scope-sweep` (CSS transform, paused when hidden, static under reduced motion). Geometry stays inside the keep-clear tests. Automated: 236 tests, 235 pass, 1 skipped; `node --check` and `git diff --check` clean. Offline headless Chrome (real room screen, missions 1/3/5 choosing, both roles, 1440x900/768x1024/390x844, plus revealed): `elementFromPoint` hits all cards and Confirm/Continue, no horizontal overflow, shell layers pointer-events none. **Verdict:** desktop and tablet now read as a spaceship interior (console, bowed frame, instruments) with the environment still dominant; mobile is only partial (thicker pillars, console mostly behind the HUD, tiny instruments). Screenshots replaced: `docs/screenshots/sd11-2-m3-desktop.jpg`, `-m5-tablet.jpg`, `-m5-mobile.jpg`. Still Not Tested: real GPU, other browsers, live room.
**Not Tested:** live room (real Supabase, two players), real GPU, Safari/Firefox, Explore Mode over the shell, long sessions/memory, the loadRoom error path leaving the shell active, text contrast measurement. Harness and server under `/tmp/sd11_2` deleted. Credits: no reading supplied; no estimate.

## SD-11 Task 11.3 Phase 3: mission transition video integration (checkpoint)
**Scope:** presentation only. No mission content, outcome, ending rule, SQL, Supabase, room/join, journal, sync or progression change; no new dependency; no test weakened or removed. Endings (11.5) and scene ambient animation (11.4) not started.
**CSP:** `media-src 'self'` added to the `index.html` CSP (no `blob:`; not needed). Nothing else changed. Proven in headless Chrome: without it the transition video is blocked ("violates ... default-src 'none'") and the fallback shows the destination.
**Lifecycle (`js/cinematic/travel_controller.js`, pure, injectable video/scene/timers/storage/audio).** `observe(room, mission)` starts a transition only when a room with an existing baseline sees the mission number rise by exactly 1. First snapshot, reload, reconnect, late join, repeated or stale snapshots only set or keep the baseline. Key `${roomId}:${season}:${from}->${to}` kept in memory and `sessionStorage` (`tsos.travel.v1:`). Phases: `out` (Continue pressed, HUD fades 0.5 s, 8 s timeout, cancelled on advance failure) -> `loading` (HUD hidden) -> `playing` (video shown, cockpit/dashboard layers shake 1.5 px max, never the HUD) -> `settling` (video paused on its last frame and kept visible while the destination image is preloaded with `new Image()` + `decode()`, swapped in via the shell, then the video is hidden and unloaded) -> `idle` (HUD fades in through the existing 0.7 s opacity transition). Stop at manifest `endTimeMs`, `ended` event, or cap `durationMs + 4 s`. Failures (`play()` rejection, `error`, stalled 3 s without progress, timeout, bad URL, image or swap failure, 3 s swap wait cap) all end in `idle`, so the HUD always returns and progression never waits. The transition starts only after the server-confirmed state shows the new mission; the Ships AI terminal is untouched. Visibility hidden during travel: pause and jump to the destination (no resume). Preload: after a mission is revealed, only the next transition's `src` is set with `preload=auto`; the video is unloaded after each transition. Skip: `#skip-travel` (`js/cinematic/travel_ui.js`, fixed button on `<body>`, 44 px high, aria-label "Skip cinematic", shown during `loading`/`playing`), local only. Reduced motion: no video, no preload, no HUD hiding, destination shown directly (no cross-fade). Audio: video's own sound only if `tsos.audio.muted` is off AND `navigator.userActivation.hasBeenActive`; if unmuted `play()` is rejected it retries muted; gain fades in/out over 300 ms and is scaled by the terminal audio volume; terminal tick sounds are stopped at start (the app has no other ambient audio).
**Files:** new `js/cinematic/travel_controller.js`, `js/cinematic/travel_ui.js`, `tests/unit/travel-controller.test.js`; edited `js/main.js` (wiring; `syncScene` holds the environment swap while a transition is busy), `js/terminal_ui.js` (export `terminalAudio()`), `css/shell.css` (HUD hide, engine shake, skip button), `index.html` (CSP), `tasks.md`.
**Old travel:** with the shell (default) `journey.js` is no longer fed, so the zoom-and-dissolve flight never runs. Nothing was deleted: `journey.js`, `css/scenes.css` "Cinematic travel", `scene_backdrop.js` departure plate, `css/elysium_art.css` camera and `spore_ui.js` flight factor are still used by the `?scenes=0` legacy panorama path and are asserted by existing tests. Dead-code removal is deferred (needs those tests changed).
**Tests:** 16 new (live-increment only, correct video per transition 1->2..4->5, no replay on load/refresh/late join/re-render/stale/same key, sessionStorage restore, endTimeMs stop, image decode before swap and video kept until swap, play rejection/error/timeout/stall fallbacks, HUD return when the swap throws or hangs, local skip, reduced motion and hidden tab, depart/cancel/timeout, next-only preload, mute/gesture/volume/fade, CSP, plus two fast-check properties). Full `node --test`: 252 tests, 251 pass, 0 fail, 1 skipped (baseline 236/235/1). `node --check`, `git diff --check` clean. Security grep: no new `innerHTML`, `service_role` or `.style.` (only existing hits).
**Browser verification (Google Chrome headless, H.264/AAC decodes; harness with the real shell, controller and MP4s over python http.server, CSP with `media-src 'self'`):** Passed for 1->2, 2->3, 3->4, 4->5: phases `loading>playing>settling>idle`, one play each, correct file, about 188 frames sampled, minimum frame luminance 68-83 (no black frame). Video-vs-destination pixel diff at the swap (mean abs error per channel, 0-255): 1.14, 1.33, 1.22, 1.33 (this equals the WebP encoding error recorded in 11.1); screenshot before vs after the swap (cockpit, glass and atmosphere hidden, 1280x720): 1.14, 1.24, 1.22, 1.26; mobile 390x844 (2->3): 1.45; luminance before/after 69/69, 99/98, 121/120, 97/96. I viewed the captured frames: mid-flight frames sharp, before and after frames indistinguishable. HUD: opacity 0 and hidden through the transition, fades back over about 0.7 s; cockpit transform at most 1.5 px while playing, none after. Skip: button 44 px, focusable, jumps to destination, hides. Reduced motion: no play, no src, no preload. Missing file: falls back in about 150 ms, HUD returns. Audio (harness, fake audio object): unmuted after a click gave volume 0.21 at 113 ms, 1.0 at 3 s, 0.13 at 7.87 s; muted preference kept volume 0 and `muted` true. Without a gesture it plays muted. Not verified: the real terminal audio object in the harness, actual sound output.
**Live two-session run (hostname matched the approved throwaway project; new room, Captain + Co-Pilot in two headless Chrome profiles):** Passed. Mission 1 showed no transition on load. After Continue both clients played `travel_01_02.mp4` exactly once (Captain phases `out>loading>playing>settling>idle`, Co-Pilot `loading>...>idle`), HUD hidden during, destination frame `02_waterfall_approach.webp` after; 6 s of polling/Realtime re-renders added no replay; a Co-Pilot refresh showed mission 2 and its frame with 0 plays; both then answered mission 2 and the reveal/Continue button appeared. Only transitions 1->2 were run live; 2->3 to 4->5 were harness-only.
**Risks / Not Tested:** real GPU, Safari and Firefox (H.264 decode, `userActivation`, `requestVideoFrameCallback` fallback), mobile devices and bandwidth (clips 5.5-17.6 MB; no poster), GitHub Pages hosting with the `Transitions /` trailing-space directory and Range requests (the python test server has none), audible sound, a stalled network mid-video beyond the 3 s watchdog. The video's `currentTime` at the swap was often the container end (7.93 s) rather than 7.875 s; the displayed frame is still the last frame (diff above). Spores do not use the old `data-journey` flight factor during video. A partner who did not press Continue sees the new HUD hidden instantly (the old content cannot fade because it is already replaced). Harness, server and Chrome profiles under `/tmp/sd11_3` deleted. Credits: no reading supplied; no estimate.

## SD-11 Task 11.4 Phase 4: scene ambient animation and cockpit ambience (checkpoint)

**Scope:** presentation only. No gameplay, mission content, outcome, ending rule, SQL, Supabase, sync, journal or CSP change; no new dependency; no test weakened. Endings (11.5) not started.

**Region inspection (image space, 0-1; read off the real frames).**
- M1 Arrival Valley (1280x720): three waterfalls (x .41/.46/.54, y .31-.55), mist at their bases, valley mist band y .40-.54, cloudy sky top, turquoise stream bottom centre, blue sparkle cluster far right, yellow lights under the arch. No vines or islands.
- M2 Waterfall Approach (1280x720): two tall falls (x .40-.46 and .58-.64, y .27-.65), spray clouds at both bases, blue glow cluster between them (.49, .49), small sky window in the arch, stream bottom (mostly behind the cockpit console). No open sky for flyers.
- M3 Ancient Treeline (1920x1080): light shafts upper right, trunk veins left and far right, flowers lower right, river with white caustic lines centre-bottom, haze over the far river. Hanging vines overlap foliage and cannot be separated.
- M4 Planet Vista (1920x1080): cloud banks in the sky and at both lower edges, three groups of distant falls, haze between mountain layers, glowing canopy and glowing root base of the sanctuary tree, clear sky patches for flyers, floating islands.
- M5 Deep Forest Sanctuary (1920x1080): turquoise veins on the top-left and top-right roots and the far-left trunk, warm glow and mist at the tunnel exit, pool at the bottom (only a slice shows above the console), golden bulbs.

**Architecture.** `js/cinematic/ambient_math.js` (pure: `coverTransform`/`regionToScreen`/`screenToRegion` using the same object-fit: cover and `--shell-focus` 50% 56% as the image, seeded PRNG, per-tier budgets, canvas size with DPR cap 1.5 and width cap 960, cockpit settle curve, flyer schedule). `js/cinematic/ambient_presets.js` (data: per scene a list of `{type, region, level core|extra, ...}`; manifest `ambientPreset` now `elysium-1..5`). `js/cinematic/ambient.js` (`planEffects` seeded per preset id so both players see the same motion; `createAmbient` controller with one rAF loop and nine painters). `cockpit.js` gained `dashboardLights(w,h)`. `scene_shell.js` gained `ambientCanvas` (layer 2, under glass and cockpit), `fxCanvas` (layer 6, additive instrument glow) and `setAmbient()`; the preset is handed over only in `showImage` (after the destination image is displayed). `travel_ui.js` calls `ambient.setSuspended(phase is loading|playing|settling)`, so scene effects are off during the video and fade in (CSS opacity 0.6 s) after the swap. `css/shell.css` additions only fade the canvas.

**Deviation from the brief.** All scene effects (waterfall, spray, mist, cloud, particles, pulses, rays, shimmer, flyers) are drawn on the one canvas rather than as CSS-masked DOM elements. Reason: masks and region placement needed per-element inline geometry, which the CSP forbids; the canvas keeps one loop and exact alignment. CSS carries only the fade. Canvas effects change no layout.

**Effects attempted per scene** (core runs on all tiers, extra only medium/high): M1 waterfall x3, base spray, mist, cloud drift, spores, stream shimmer, blue and gold glow pulses, flyers. M2 waterfall x2, spray x2, side mist, sky cloud, stream shimmer, moisture particles, glow pulse. M3 light rays, two mist layers, spores, vein pulses (left trunk, right trunk, mid trunk), flower glow, stream shimmer. M4 cloud drift x2, edge mist x2, haze, waterfall flow x3, canopy and base glow pulses, flyers x2. M5 vein pulses x5, warm exit glow, golden motes, pool shimmer, exit mist, faint rays. Cockpit: per-light pulses on the button rows, status strip, scope LEDs, gauge and display wells (additive canvas), amplitude starts at 1.0 on arrival and settles with tau 6 s to a steady 0.35. The existing glint (windshield reflection drift) and scope sweep are unchanged.

**Skipped, with reasons.** Vine sway (M3, M5): vines are not separable from foliage, so any motion would warp the background. Floating-island bob (M4): needs a masked region move, not allowed without warping. Flyers in M2, M3, M5: no clear sky region. M3 left-bank shimmer: removed after the overlay showed it sat on rocks and moss. M2 and M5 water shimmer: kept, but only a thin strip of water shows above the cockpit console, so it is barely visible.

**Loops.** Steady state: 1 ambient rAF loop (scene canvas and instrument canvas drawn in the same frame) + 1 existing spore rAF loop = 2 rAF; 4 CSS animation loops (glint, scope sweep, two mist banks), none added. Total about 6, at the steering budget. During video playback the travel tick adds one but the ambient scene draw is suspended.

**Tests.** `tests/unit/cinematic-ambient.test.js`, 18 tests: cover math at several ratios, equality of `FOCUS` with the CSS, corner and centre mapping, fast-check round trip, resize invariance, preset validity (five scenes, known types, regions inside the frame, alpha at most 0.3), seeded determinism, tier scaling bounds (counts, effects, canvas size, DPR cap), settle curve, dashboard light positions, running with one loop, reduced motion draws nothing, hidden tab stops and restarts, suspension, canvases only inside shell layers with no style and pointer-events none, no innerHTML or inline style in the new files, and start-after-swap ordering through the real travel UI (suspend, then preset at the swap, then resume). Full `node --test`: 270 tests, 269 pass, 0 fail, 1 skipped (baseline 252/251/1). `node --check`, `git diff --check` clean. Security grep: only pre-existing comments match.

**Visual verification (offline headless Chrome harness, real shell, ambient and manifest, mock HUD; CSP not applied).** Missions 1-5 at 1440x900 and 390x844: three frames 0.7 s apart each, region-outline overlays, 2x zoom pairs with ambience on and off. Findings: regions line up with the waterfalls, spray bases, glow cluster (M2), light shafts, trunk veins, tree glow and tunnel exit at both sizes (mobile crop is a narrower slice; effects follow it). The frame still matches the destination image, the HUD text stays readable and the first option is the element hit at its centre. Effects are subtle. Waterfall flow shows as faint streak changes between frames; against white water it is barely visible in stills (first version using `screen` blending was invisible, so the streaks are now light and dark with normal blending at 0.2-0.4 alpha). Motion quality as a moving image was judged only from frame pairs, not watched live.
**Performance (headless Chrome, software rendering, no GPU):** page rAF 60/s, ambient 30 fps; script time per ambient frame average 0.2-0.35 ms desktop (max about 2 ms), 0.08-0.27 ms on the 390 px viewport (low tier). Real-GPU frame rate is Not Tested.
**Screenshots:** `docs/screenshots/sd11-4-m1..m5-ambient.jpg` (desktop, about 80 KB each).
**Not Tested:** real GPU and low-end phones, Safari/Firefox, the full live room (the harness used a mock HUD, not `main.js`), the travel video followed by the fade-in in a real browser, reduced-motion and hidden-tab behaviour in a real browser (unit-tested only), long sessions and memory, contrast measurement. Harness, server and profile under `/tmp/amb` deleted. Credits: no reading supplied; no estimate.

## SD-11 Task 11.5 Phase 5: ending cinematic integration (checkpoint)

**Interrupted first run.** A network error cut off the first attempt. On resume, `git status` and a full `node --check` of `js/**/*.js` showed nothing half-written. The files it left were complete and were reused unchanged: `js/cinematic/ending_controller.js`, `js/cinematic/ending_ui.js`, `css/ending.css`, `tests/unit/ending-controller.test.js`, the `js/main.js` wiring, the `ending-*` presets in `js/cinematic/ambient_presets.js`, the endings in `js/cinematic/manifest.js`, and the `css/ending.css` link in `index.html`. This run added verification, screenshots and this entry only. No SQL, `compute_ending`, thresholds, outcomes, collectibles, mission content, sync rules, dependencies or CSP changes.

**Resolution path.** The ending is only `state.room.ending_code`. `view.endingCode` goes to `endingCinematic(code)` in the manifest, which maps the four server codes. An unknown or null code keeps the existing "The ship is still working out where you ended up…" status and starts no cinematic. If Mission 5 is revealed before the code arrives, the controller waits and starts when it arrives. Nothing is computed client-side.

**Lifecycle.** The controller starts when the reveal is on screen, the code is known and the Ships AI terminal is done or skipped, plus a reading beat (MIN_READ_MS 4 s after the reveal, 1.5 s after the terminal). Phases: `hud-out` (0.5 s), `cockpit-out` (0.9 s, dark tint at most 70 %), `loading`, `playing`, `settling`, `resting`. The video stops at the manifest `endTimeMs`. The resting image is decoded first, then swapped in. The presentation then fades in order: title, destination, original text (`getEnding` strings), then the `#journal-offer` button (enabled via `journalAvailable`). Skip is local. Reduced motion shows no video. Failure, stall (3 s) or timeout (duration + 4 s) goes to the resting image. A hidden tab jumps to resting. Only the selected video is loaded. Video events never call the API.

**Once-only key.** `${roomId}:ending:${code}`, held in memory and in localStorage under `tsos.ending.v1:`. A remembered key goes straight to the resting presentation. Existing behaviour is unchanged: reopening a completed room shows the journal first, and "Back to the mission" then shows the resting presentation at once.

**Resting ambience (regions read off the real frames).**
- Starlight Synchrony: two waterfalls, spray, lantern motes, spores, gold pulses on the platform lanterns, light cloud. Skipped: the ship.
- Glorious Detour: golden wave shimmer over the water bottom right, motes, violet pulses on the foliage glow, a gold light flicker. Skipped: the moons and the ship.
- Beautifully Unqualified: crystal and cosmic-glow pulses in violet and blue, two faint waterfalls, motes. Skipped: floating-rock drift (it would need warping).
- Questionable Success: mist, flickering outpost windows, cyan mushroom pulses, moisture motes. Skipped: the chameleon's spots.

The 11.4 ambient engine is reused. Every effect is low alpha, and none of them warp the picture.

**Tests.** `tests/unit/ending-controller.test.js` has 18 tests, all passing. They cover: no start before the reveal is done, wait for the code, unknown code, once-only across re-renders, Realtime and refresh, local skip, reduced motion, failure and timeout fallback, preload before swap, ordered presentation, journal open and return without replay, only the selected video loaded, exact `getEnding` strings, and the preset checks. Full `node --test`: **288 tests, 287 pass, 0 fail, 1 skipped** (previous baseline 270/269/1). `node --check` of `js/**/*.js` passed and `git diff --check` is clean. The security grep finds only the pre-existing `explore_ui.js` `style.setProperty` calls on CSS custom properties and comments.

**Browser (offline harness, headless Google Chrome, real shell, controller, presentation, ambient and the four real MP4s; the harness used a mock mission HUD, no CSP).** Passed for all four endings:
- Phases in order `hud-out`, `cockpit-out`, `loading`, `playing`, `settling`, `resting`, with timings of about 0.5, 0.9 and 0.2 s, then about 8 s of video.
- Frames viewed: HUD hidden and the cockpit at opacity 0 during playback, the footage full screen, no cockpit overlay.
- Lowest mean video luminance was 70-107 of 255. No black or white flash was seen in the sampled frames.
- Last video frame vs resting image mean abs difference per channel (0-255): 4.41 Starlight Synchrony, 4.08 Glorious Detour, 4.21 Beautifully Unqualified, 3.25 Questionable Success. This is higher than the 11.3 swap figures because the sample compares a 320x180 downscale.
- Exact title, destination and text. Focus moves to the ending heading, `aria-live` is polite, and the journal button works.
- Skip: the button is 130x44 px, takes keyboard focus, and Enter jumps to resting with the video unloaded.
- Revisit and refresh show the resting presentation at step 4 with no video.
- Reduced motion: no video, instant resting. Blocked MP4: falls back to resting about 0.1 s after the cockpit fade.

**Live run (config hostname matched the approved throwaway project, hostname check only; a new room, Captain and Co-Pilot in two headless Chrome profiles, played to Mission 5).** Passed. Both clients showed the same server ending (Questionable Success), played `Questionable Success.mp4` once each, and reached resting with the right title. A Captain reload showed the journal first (existing behaviour), and Back showed the resting presentation at step 4 with no replay. The journal opened. One run only; the other three endings were not produced live.

**Screenshots:** `docs/screenshots/sd11-5-ending-*.jpg` (four, 960 px) and `sd11-5-live-captain.jpg`.

**Risks and Not Tested:** real GPU and low-end phones, Safari/Firefox, actual sound output and audio fades with the real terminal audio (harness had no audio object), a mobile viewport, a pixel-exact swap diff at full resolution, contrast measurement, and live Realtime re-render during the cinematic beyond the single run. The harness and the temporary profile and server were deleted. Credits: no reading supplied; no estimate.

## SD-11 Task 11.6 Phase 6: performance, accessibility, multiplayer regression and visual polish (checkpoint)

**Scope:** measurement, confirmed-defect fixes and the listed weak spots only. No gameplay, content, outcome, ending rule, SQL, Supabase, sync, journal content, dependency or CSP change; no test weakened or removed.

**Method.** A throwaway harness under `/tmp/p6` (deleted afterwards) drove Google Chrome headless over CDP. It used the real `index.html`, `main.js` and CSP, the real MP4s and the live throwaway project. Assets came from a Node static server with HTTP Range support. config.js's hostname matched the approved throwaway project (hostname check only, no key printed). Every run created new rooms. Captain and Co-Pilot ran in two isolated Chrome profiles and played all five missions to the ending. Runs: 1440x900 before the fixes, then after the fixes at 1440x900, 390x844 (run twice; the second run checked the final HUD offset), 1440x900 with reduced motion, and a single-player layout and contrast pass at 390x844 and 320x568. Performance came from `Performance.getMetrics` (ScriptDuration) and a wrapped `requestAnimationFrame` that counts callbacks per function. Running CSS animations came from `document.getAnimations()`. Network evidence came from CDP `Network.requestWillBeSent` and `performance.getEntriesByType('resource')`. Contrast was measured over the real rendered pixels: text colour set to transparent (the halo stays), screenshot, then the WCAG ratio of the text colour against the brightest 2 % (p98), the median and the darkest 2 % of the pixels behind each visible text box. "Worst" is the lowest of the three.

**Results**

| Check | Result | Evidence |
|---|---|---|
| Initial load requests no MP4 | Passed | 0 MP4 requests and 0 resource-timing entries at home and at Mission 1 (both viewports, both roles) |
| After a reveal only the next transition is requested | Passed | at each Continue the set grew by exactly the next `travel_0n_0n+1.mp4`; no ending video before Mission 5 |
| During the ending only the selected ending is requested | Passed | only `Questionable Success.mp4` (the server's ending); with the forced-code display check (below) only the matching file each time |
| Steady-state loops | Passed | Missions 1/3/5: 2 rAF loops (ambient + spores, 60 callbacks/s each; ambient draws at 30 fps desktop, 20 fps low tier) |
| Per-frame script time | Passed | 0.12-0.18 ms per frame (1440), 0.11-0.17 ms (390); 6.5-11 ms script per second; ending resting 0.12-0.19 ms |
| CSS animations | Recorded | 16 running at 1440 (15 at 390; 18 during a transition, adding engine shake x2; 11-12 at the ending). Of these the cinematic layer adds 4: two mist banks, glint, scope sweep. The other 12 are the pre-existing SD-06 avatars (7), card icons (4) and the HUD banner shimmer. All are transform/opacity only. This is above the steering's "about 6 loops", but it is not new in SD-11 and nothing was added in 11.6 |
| backdrop-filter limited to the HUD | Passed | 1440: only `.stage-hud`; 390: only `.stage-action` (inside the HUD; the HUD itself has none on mobile); none during video or ending |
| Hidden tab pauses loops | Passed | rAF callbacks per 1.5 s: 180 visible, 0 hidden (simulated `document.hidden` + `visibilitychange`), 180-182 restored |
| Reduced motion | Passed | live full game: 0 rAF loops, 0 CSS animations, 0 video plays, 0 MP4 requests; destination frames swap directly; ending goes straight to resting with focus on the heading |
| Low tier (narrow viewport) reduces effects | Passed | 390 px: ambient canvas 195x422 (desktop 960x600), `extra` effects dropped (M1 third waterfall diff 0.15 = not drawn) |
| 44 px targets | Passed | cards 274x128 / 170x110-127, Confirm and Continue 352x48 / 348x48, Ships Log 151x44, Look around 132x44, Skip 130x44, ending Journal 251x48. Mute: the `#terminal-mute` button was not visible in the measured frames (Not measured live; 11.3 recorded it at 44 px) |
| Keyboard path | Passed | Mission 4 by keyboard only: Tab moves through the four cards (focus-visible, 3 px outline), Space selects, Tab reaches Confirm, Enter submits, the waiting status shows. After the reveal one Tab reaches Continue and Enter starts the transition. During the video Tab reaches `#skip-travel` (2 px focus outline) and Enter skips. During the ending Tab reaches `#skip-ending` and Enter skips. At resting, focus is on `#ending-heading` |
| Focus after travel | Fixed, Passed | before: a keyboard Skip left focus on `<body>`. After: `#app` (both clients, every transition) |
| aria-live not spammed | Passed | live regions: `#ending-copy` (polite) and the connection line (status). 3-4 live-region mutations per client over the whole game |
| Decorative layers | Passed | `#scene-shell` and `#scene-root` `aria-hidden="true"`; all 21 shell descendants `pointer-events: none` |
| Body text contrast, 5 missions x 2 viewports | Passed | worst-case (vs brightest 2 %) for `#mission-intro` and status lines: 5.32-7.22 at 1440 and 6.0-7.6 at 390 (before the fix: 1.19-2.23) |
| Ending text contrast, 4 endings x 2 viewports | Passed | worst-case min per ending, 1440 / 390: Starlight 4.92 / 5.16, Glorious Detour 7.0 / 6.83, Beautifully Unqualified 5.21 / 4.40, Questionable Success 7.71 / 7.71. The 4.40 is the 22 px destination line (large text, needs 3:1); all body text is at least 4.5 |
| Heading contrast (large text, 23 px) | Partly | median 4.75-10.4; worst-case vs the brightest 2 % 2.66-4.48 at M2/M3/M4 (bright mist and sky speckle behind the title). Recorded, not changed |
| Look around pill | Fixed, Recorded | median 13.9 (before 2.75); the worst-case 2.2-3.2 includes sky pixels outside the rounded corners of the sampled box (a measurement artefact; not confirmed further) |
| Waterfall flow / water shimmer visible but subtle | Fixed, Passed | mean abs pixel difference between two frames 0.5 s apart (0-255, ambient on / canvas hidden as control). M1 falls 1.45 / 1.49 / 1.18 vs control 0.07-0.13 (before 1.22 / 1.26 / 0.97). M2 falls 2.35 / 1.78 vs 0.21-0.24 (before 1.47 / 1.27). M2 water shimmer 0.16 vs 0.05 (before 0.03). M5 pool shimmer 0.60 vs 0.30 (before 0.38). 390: M2 falls 2.15 / 1.82, M5 shimmer 0.44 vs 0.24 |
| Mobile console visible | Fixed, Passed | 390x844: the HUD ends 9 dvh above the bottom; the console lip, gauge, scope, button rows and bar read-outs show below it; all four cards and Confirm are visible without scrolling in M1-M5. 320x568: the console strip shows; the HUD scrolls internally (as before), Confirm stays sticky |
| Trailing-space directory | Passed (local) | the encoded URL `assets/Transitions%20/travel_01_02.mp4` loads through `python3 -m http.server` (200, 10,332,868 bytes; that server ignores Range) and through the Range-capable harness server (all four transitions played). The unencoded path without the space gives 404 |
| Live: each transition plays once per client | Passed | 1->2, 2->3, 3->4, 4->5: one `play` event per client per transition (desktop and mobile runs); phases `out>loading>playing>settling>idle` (Captain) and `loading>...>idle` (Co-Pilot) |
| Live: no replay on Realtime/polling | Passed | 6 s quiet period after each transition and after the ending: play counts unchanged |
| Live: partner actions do not restart a cinematic | Passed | the Captain's Continue started the Co-Pilot's transition once. Co-Pilot submissions during later missions caused no replay |
| Live: refresh mid-mission | Passed | Co-Pilot reload at Mission 3 (after the Captain locked in) restored `03_ancient_treeline.webp` with 0 plays and no `data-travel`. Captain reload at Mission 5 restored `05_deep_forest_sanctuary.webp` with 0 plays |
| Live: skip on one client is local | Passed | Co-Pilot mouse skip at 1->2: Co-Pilot idle on frame 2; Captain still `playing` 1.2 s and 2.7 s later. Co-Pilot keyboard skip of the ending: Captain still `playing` |
| Live: same server ending, plays once per client | Passed | both `QUESTIONABLE SUCCESS`; one ending play each; both reached resting step 4; both phase sequences `hud-out>cockpit-out>loading>playing>settling>resting` |
| Live: progression, submission, reveal, Continue | Passed | all five missions submitted, revealed and advanced on both clients; no console errors, no CSP violations |
| Completed-room reopen shows the ending first | Not changed (recorded) | Requirement 11.3 (P0, requirements.md line 214) says a returning player SHALL see the saved Adventure Journal, so making this change would contradict the spec. Reopen still shows the journal; "Back to the mission" shows the resting presentation without replay (confirmed live) |
| `node --test tests/sql/basic.test.js` | Passed | the guard accepted `.env.test` (hostname = approved throwaway project): 3 tests, 2 pass, 1 skipped (the "no approved target" placeholder), 0 fail |
| Real GPU fps, Safari/Firefox, real phones, audible audio | Not Tested | not possible here |

**Four-ending display check.** The live game produced only Questionable Success. To view and measure the other three endings, the harness rewrote `ending_code` in the Captain's own `rooms` REST responses (CDP Fetch interception, read-only). The real controller, video, resting frame and presentation then ran for each code. Each played its own MP4 once and showed the right title. Nothing was written to the server, and the server's ending was not changed. This is a display check, not a server-ending test.

**Fixes made**
- `css/hologram.css`: the HUD got a navy scrim layer (`rgba(14,22,58,.6)` to `rgba(10,18,52,.66)`) as its first background. Measured cause: the HUD's backdrop-filter cannot darken the scene shell (it is outside the HUD's backdrop root), so body text sat on bright mist at 1.2-2.2:1. Mobile (`max-width: 600px`): a darker tint (`.62`-`.70`), `bottom: 9dvh + safe area` and `max-height: 60dvh`, so the console lip and instruments show below the HUD. A first try with 12 dvh / 56 dvh hid the second card row under the sticky Confirm, so it was corrected to 9 / 60 and re-verified.
- `js/cinematic/cockpit.js`: `instrumentLayout(w,h)`. On portrait screens the gauge and scope are drawn 1.8x larger at 94.5 % height and the console buttons 1.3x larger. `dashboardLights` uses the same layout. `css/shell.css` moves the scope sweep to match (`max-aspect-ratio: 1/1`).
- `js/cinematic/ambient.js`: waterfall layer alpha factor 1.6 -> 2.6. Shimmer alpha x1.7 (capped at 0.6) with slightly larger wavelets. `ambient_presets.js`: M2 shimmer moved up into the visible water (y .78 -> .72) with count 16 -> 24; M5 count 20 -> 30. Authored preset alphas are unchanged (the at-most-0.3 test still holds).
- `css/explore.css`: the Look around pill background darkened (`rgba(8,12,34,.84)`). On narrow screens it moved to its own row (`top: 8.4rem`), because the header wraps to three lines and the pill sat under the Ships Log button at 390 px.
- `js/cinematic/travel_ui.js`: if the Skip button had focus when it hides, focus moves to `#app`.
- Tests: `tests/unit/cinematic-ambient.test.js` gained 2 tests (portrait instrument layout; Skip focus hand-off).

**Visual verdicts (screenshots viewed after the fixes; 1440x900 and 390x844).**
- M1 Arrival Valley: immersive, the environment dominates. The cockpit reads as bowed pillars, canopy rib and corner instruments. The glass is clear. Ambience is subtle: the falls shimmer faintly and the stream is quiet. The HUD is readable and now noticeably darker, so a little less of the valley shows through it.
- M2 Waterfall Approach: strong. The two falls now visibly move between frames without looking like an overlay. The water shimmer is still small because most of the water is behind the console. HUD readable.
- M3 Ancient Treeline: immersive, warm light shafts. Cockpit fine at desktop. The pink/orange title over bright haze is the weakest text (large text).
- M4 Planet Vista: the brightest scene; the HUD scrim makes the text readable. The cockpit frame contrasts well against the sky.
- M5 Deep Forest Sanctuary: very atmospheric. Pool shimmer present but small. HUD readable.
- Mobile (all five): the console lip, both instruments, the button rows and the bar read-outs now show below the HUD, which reads as a cockpit rather than a framed card. The environment shows only in the top ~30 % because the HUD needs the rest. Still the weakest viewport for immersion.
- Endings (all four, both viewports): full-bleed footage with no cockpit; the scrim and lower-third text are readable; the Journal button is clear. Glorious Detour and Questionable Success read best. On Starlight Synchrony the bright platform sits just above the title. On mobile, Beautifully Unqualified's title wraps to two lines over bright crystals.
- Screenshots: `docs/screenshots/sd11-6-missions-1440.jpg`, `sd11-6-endings-1440.jpg`, `sd11-6-missions-390.jpg`, `sd11-6-endings-390.jpg` (contact sheets, 120-212 KB each); `sd11-2-m5-mobile.jpg` replaced with the post-fix mobile view.

**Regression checks.** Full `node --test` (one run after the fixes): **290 tests, 289 pass, 0 fail, 1 skipped** (baseline 288/287/1, +2 new). `node --check` passed on every changed JS file. `git diff --check` is clean, and the changed untracked files have no trailing whitespace. The security grep finds only the pre-existing `js/explore_ui.js:121-122` `target.style.setProperty('--p'|'--z')` calls, which set CSS custom properties on a stylesheet rule (they write no inline style attribute, so they are CSP-safe), plus comments in `render.js`, `svg.js` and `dom_update.js`. No new matches.

**Known limitations and remaining visual improvements.**
- `Transitions /` (trailing space) loads locally when encoded. It is a GitHub Pages risk, and Range behaviour on Pages is Not Tested. Recommended user action: rename it to `assets/Transitions/` and update `TRANSITION_DIR` in `js/cinematic/manifest.js`. The folder was not renamed.
- The old travel code (`journey.js`, the `css/scenes.css` cinematic travel block, the `scene_backdrop.js` departure plate) is still disabled but not deleted, because existing tests assert it. Removal needs a decision on those tests.
- A completed-room reopen still shows the journal first (Req 11.3).
- Mission titles over bright mist and sky can drop below 3:1 against the brightest pixels (M2-M4). A stronger title halo or a darker banner corner would fix this.
- Total running CSS animations (15-18) exceed the "about 6 loops" guideline. That comes from the SD-06 avatars and card icons, not from SD-11.
- The mobile environment is a narrow slice. The water shimmer in M2 and M5 is still small because the water sits behind the console.
- Real GPU frame rate, Safari/Firefox (H.264, `userActivation`), real phones and bandwidth (5.5-17.6 MB clips), and audible sound and fades remain Not Tested.

## SD-11 summary (11.1-11.6)

**Files added:** `js/cinematic/manifest.js`, `scene_shell.js`, `cockpit.js`, `travel_controller.js`, `travel_ui.js`, `ambient_math.js`, `ambient_presets.js`, `ambient.js`, `ending_controller.js`, `ending_ui.js`; `css/shell.css`, `css/ending.css`; `assets/elysium/destinations/*.webp` (9) + `frames.json`; tests `cinematic-manifest`, `scene-shell`, `cockpit`, `travel-controller`, `cinematic-ambient`, `ending-controller`.
**Files modified:** `js/main.js` (shell, travel, ending and ambient wiring), `js/stage_ui.js` (`persistentScene`), `js/terminal_ui.js` (`terminalAudio()` export), `index.html` (two stylesheet links, CSP `media-src 'self'`), `css/hologram.css`, `css/explore.css` (11.6), `tasks.md`, this record, and the steering files.
**Asset mappings:** missions 1-5 -> `01_arrival_valley` (frame 0 of `travel_01_02`), `02_waterfall_approach`, `03_ancient_treeline`, `04_planet_vista`, `05_deep_forest_sanctuary` (frame 189 of the incoming transition). Transitions into missions 2-5 -> `Transitions /travel_01_02..04_05.mp4`. Endings `starlight_synchrony | glorious_detour | beautifully_unqualified | questionable_success` -> `Ending Animations/<Title>.mp4` + `ending_<code>.webp`.
**Extracted frame specs:** all clips are H.264/AAC, 24 fps, 190 frames, container 7.929 s, `endTimeMs` 7875 (frame 189). WebP q=0.95, mean abs error 1.05-1.46/255. 1280x720 for M1, M2 and the endings; 1920x1080 for M3-M5. Provenance is in `frames.json`.
**Lifecycle:** transitions start only on a live server-confirmed +1 mission change, keyed `${room}:${season}:${from}->${to}` (sessionStorage), and play once. Phases: `out>loading>playing>settling>idle`, with the destination image decoded before the swap. Any failure or a hidden tab goes to the destination. Skip is local. Reduced motion means no video. The ending uses only `rooms.ending_code`, after the reveal and the Ships AI, keyed `${room}:ending:${code}` (localStorage). Phases: `hud-out>cockpit-out>loading>playing>settling>resting`, then a stepped presentation and the Journal. Only the needed video is loaded.
**Ambient architecture:** one rAF loop draws two canvases (scene effects under the glass; additive cockpit lights). Regions are in image space, mapped with the same cover/focus math as the image. Presets are seeded so both players see the same motion. Tier budgets set counts, resolution and fps. Ambience is suspended during video, stops when the tab is hidden, and is off under reduced motion.
**Final test counts:** 290 tests, 289 pass, 0 fail, 1 skipped (`node --test`); Layer A `tests/sql/basic.test.js` 2 pass, 1 skipped against the approved throwaway project.
**Cleanup:** `/tmp/p6` (harness, Chrome profiles, raw captures) deleted after the screenshots were copied. Credits: no reading supplied; no estimate.

## Task 12.1: After Hours AIRLOCK SQL schema, RLS and RPCs (SD-12)
**Status:** SQL, static review and guarded live test written; static tests pass. **Live verification pending user SQL application** (Not Tested against any database). No client code, generator or UI (12.2+ not started).
**Files:** new `sql/05_after_hours.sql`, `tests/sql/after_hours.test.js` (Layer A), `tests/unit/after_hours_sql.test.js` (static, 5 tests); `docs/SETUP.md`, `docs/TESTING.md`, `tasks.md` (12.1 marked done). Existing SQL, tables, RPCs, `compute_ending`, Realtime publication and CSP unchanged.
**Schema:** `after_hours_sessions` (status consent/active/ended, server seed bigint, per-role consent and level, generated `effective_level` = least of both (compatibility only, not an authorisation input since strict agreement, see "Current AIRLOCK rule" below), pressure 0..10, round_number; partial unique index gives one non-ended session per room), `after_hours_rounds` (fingerprint, kind, level snapshot, sealed/revealed/skipped, override text and author only for Manual Override), `after_hours_answers` (choice, text 1..500, prediction choice, text 1..280; unique per round and user), `after_hours_fingerprints` (room history, no answers). Text caps at most 1 KB per field.
**Privacy model:** SELECT only for `authenticated` on all four tables, RLS on, no client write grants. Answers policy mirrors `decisions_select`: own row always; partner row only once the round is revealed, not skipped, not black_box, and only for room members; rows of ended or older-than-24 h sessions are hidden. Fingerprints are readable by members directly (the 12.2 generator needs the full room history for deduplication; a fingerprint holds only the signature of a prompt both players saw).
**Black Box:** partner rows are never selectable from the table. Texts come from `after_hours_reveal(p_round)` only after both sealed, with no user ids or roles, ordered by a hash of the text. Honest limit: with two players each knows their own text, so the other is the partner's by elimination; the API never links a text to a user.
**RPCs (all SECURITY DEFINER, `search_path = public, pg_temp`, owner postgres, revoked from public/anon, granted to authenticated):** `start_after_hours` (room must be completed; purges; returns or creates the open session), `set_after_hours_consent`, `set_after_hours_level`, `open_round` (idempotent on expected round; `duplicate_prompt` on a used fingerprint; override text trimmed 1..280), `seal_answer` (first seal wins with `already_locked`; atomic reveal under session and round locks; pressure +1 when both predictions match, cap 10), `after_hours_reveal`, `skip_round` (deletes answers, no penalty), `end_after_hours` (deletes rounds and answers, keeps fingerprints). Errors: not_member, room_not_completed, no_consent, bad_level, bad_input, wrong_round, duplicate_prompt, session_ended. Lowering a level takes effect at once; raising needs both players because effective = least.
**Realtime decision:** publication not changed; answers never published; clients use the existing 5 s polling (security.md keeps Realtime at five tables).
**Purge:** sessions older than 24 h count as ended (RPCs raise `session_ended`, RLS hides answers). `start_after_hours` and `open_round` delete rounds and answers of ended or stale sessions of the room.
**Tests:** static test passes (RLS on each table, SELECT-only grants, every function definer with fixed search_path, owner, revoke and grant, no publication change, no service_role). Layer A reuses a copy of the basic.test.js target guard. Full `node --test`: 297 tests, 294 pass, 0 fail, 3 skipped (was 290/289/1); the live After Hours test skipped with "pending user SQL application" because the approved throwaway project does not have the file yet.
**Not Tested:** the SQL has never run on any database (syntax and behaviour unverified), live privacy checks, concurrency.
**User action:** run `sql/05_after_hours.sql` in the throwaway project's SQL Editor (after the five existing files), then report back; rerun `node --test tests/sql/after_hours.test.js` to verify.

## Task 12.2: AIRLOCK procedural question generator (SD-12)
**Status:** Implemented on automated checks. Pure modules only: no DOM, no network, no SQL, no client UI, no new dependency, no external LLM. Not played in a browser or against a database (Not Tested). Credits: no reading supplied; no estimate.
**Files:** `js/after_hours/` (`prng.js`, `grammar.js`, `validate.js`, `dedupe.js`, `followup.js`, `generator.js`), `tests/unit/after_hours_generator.test.js` (22 tests incl. fast-check properties), `tasks.md` (12.2 marked done).
**API:** `generate(sessionSeed, roundNumber, level, pressure, history, previousReveal?, rngSalt?)` returns `{ text, kind, frame, options, allowsFreeText, fingerprint, heat, level, usedTier, dims, followUpOf? , timerSeconds? (hold_breath), mutualReveal? (black_box) }`. `history` is the room's fingerprints, oldest first (12.3 sorts by `used_at`). `followUp(previousRound, revealedAnswers, predictions, consentToFollowUps, {seed, roundNumber})`, `validatePrompt/validateOverride/validateFragment`, `computeHeat`, `estimateSpace`. Output depends only on its arguments, so both clients get the same result. Seeded PRNG only (same FNV-1a/mulberry approach as `ships_ai.js`).
**Grammar (dimensions):** 10 standard frames (dilemma, predict-me, confession, hypothetical, this-or-that, ranking, one-night, sensory memory, dare-to-describe, first impression) plus wildcards hold_breath and black_box, 3-4 phrasing variants each; 17 themes with 9-12 acts each (gerund phrases, so any act fits any frame; tiers 1-4); 14 ship settings (tiers 1-3); 10 sensory slots (tiers 1-3); 3 depth tiers with spoken openers; per-level theme weights, frame weights and depth ranges. Choice frames take their options from the theme's acts (4-option frames borrow from a related theme cluster), so answers are specific. A level draws tier <= level only. Act ids are theme code + array position and the arrays are append-only because fingerprints persist.
**Estimated space (upper bound, before dedupe/validation; `estimateSpace`), after the 12.2 tone pass:** distinct semantic fingerprints per level, counting only 1-2-act frames: L1 about 13,900, L2 about 103,000, L3 about 223,000, L4 about 524,000 (before the pass: 6,500 / 44,500 / 63,700 / 90,800). Including 4-option frames: 2.3M, 64.1M, 378M, 1.92B (before: 254k / 10.4M / 32.9M / 76.1M). Distinct texts, 1-2-act frames only: about 393k, 3.06M, 7.04M, 16.4M (before: 79k / 530k / 753k / 1.07M). Nothing shrank; counts rose because acts grew from 163 to 329 and settings from 14 to 23 and senses from 10 to 17. These are combinatorial counts, not quality-checked prompts.
**Heat/escalation:** `heat = level-1 + unit`, unit = 0.1 + 0.6 x min(1,(round-1)/14) + 0.25 x pressure/10 + seeded jitter, with a seeded cool-down (20% of rounds after round 2, -0.3). Heat steers vocabulary tier, depth and opener. Test: mean heat of rounds 11-14 exceeds rounds 1-4 by more than 0.3 for every level.
**Ceiling validator (`validate.js`), categories only:** explicit_anatomy, explicit_act, minor_or_age (incl. number-plus-"years old" under 18), nonconsent_coercion, humiliation_hate, violence, substances_illegal, real_person (URLs, emails, handles, phone-like digit runs, social platform names, "my name is"). Matching runs on text folded for case, accents, leetspeak, repeated letters and spaced-out letters, with word boundaries. Structural categories: length (generated 12..280, override 1..280, fragment <= 60), plain_text (no control characters, `<>`, brackets, backslash, backtick), unfilled_slot (`{}`, undefined/null/NaN), question_marks (more than one), no_clear_prompt, repeated_word, spacing. Applied to every generated text and option and to follow-ups; generator retries with a new sub-seed on failure. It is a denylist, so it cannot catch everything a person might write in an override (12.3 keeps author review).
**Dedup (`dedupe.js`):** fingerprint `frame:theme:acts(sorted):setting:sense:dN`, checked against the SQL regex `^[a-z0-9:_-]{8,128}$` (test reads the pattern out of `sql/05_after_hours.sql`). Rules: (a) exact fingerprint in room history; (b) same frame+theme+setting as any of the last 6 history entries; (c) Jaccard >= 0.6 on content tokens (acts, setting, sense; words of 4+ letters minus stopwords) against the last 30 history entries. Deviation from the brief: because the client keeps no session text and a reloaded client must reproduce the same prompt, (c) re-derives each history entry's tokens from its fingerprint instead of using in-memory texts. This also covers earlier sessions. Retry phases (24 tries each): all rules, then without (b), then without (b) and (c), then 300 tries with (a) only; last resort appends `:zN`. Soft penalties for recent themes, acts and settings. Frame never equals the previous history entry's frame.
**Follow-ups and wildcards (contract for 12.3):**
- Follow-up only if `consentToFollowUps === true`, both answers revealed, previous round not black_box and not itself a follow-up. Chance: about 35% after a miss, 12% after a clean read, 25% for free-text rounds. Option text is reused as is; free text appears only as a quoted fragment of at most 60 characters that passes `validateFragment` (otherwise no follow-up). Roles are named "Captain" and "Co-Pilot" in the text. Fingerprint `fu:<family>:<hash of previous fingerprint>`; `followUpOf` holds the previous fingerprint.
- hold_breath: about 9% of rounds from round 3, 2 options, `timerSeconds: 20`.
- black_box (about 8%): **changed from the 12.1 anonymous-confession idea to a mutual reveal.** Options `['Yes','No']`, `allowsFreeText: false`, `mutualReveal = { type: 'both_yes', yesIndex: 0, openLabel: 'The black box opens', sealedLabel: 'The black box stays sealed' }`. 12.3 shows only whether both chose yes and never shows who answered what, which removes the authorship-by-elimination problem noted in 12.1. Prompts are consent-forward yes/no questions ("would you say yes to ...").
- `override` kind is reserved for the client; the generator never returns it.
**Tests:** `node --test tests/unit/after_hours_generator.test.js` 22/22. Covered: determinism (property), identical two-client session replay, no duplicate fingerprints over 200 rounds at each level, four sessions sharing history (240 unique), SQL regex match, 200-round distribution per level (frames >= 6, themes >= 10, no consecutive frame repeats, mean Jaccard 0.04-0.05 against a 0.2 bound), every generated prompt passes the validator (property), level ceiling (usedTier and no higher-tier phrase in text), escalation and cool-downs, wildcard contract, option counts 2/4, follow-up gating and 60-character fragment bound (property), validator category rejection, no unseeded randomness or DOM/network use in the module folder. Full `node --test`: 319 tests, 316 pass, 0 fail, 3 skipped (baseline 297/294/3). `node --check` clean on all new files; `git diff --check` clean; security grep on `js/after_hours` clean.
**Tone pass (content only, 12.2 follow-up):** Changed `js/after_hours/grammar.js` and added word guards to `js/after_hours/validate.js`. No change to generator logic, fingerprint format, dedupe, follow-up contract, black-box mutual reveal, SQL or test intent. Act ids keep their theme code and position; existing acts were reworded in place (nothing is deployed, so no stored fingerprints are affected) and new acts, settings and senses were appended.
- Voice: dry Ship's AI asides in the openers ("The ship has turned its sensors politely away.", "The ship has dimmed the lights and developed amnesia.", "Whatever you say here, the ship will deny hearing.") and in templates ("the only witness is a very discreet wall", "Pick your trouble", "Be smug about it"). Templates now open with statements, second-person challenges and short punchy lines as well as questions, and every template now addresses "you" and calls the partner "they", which removes the earlier I/you clashes. Choice options come from vivid, distinct acts.
- Level ladder (tiers, drawn only at or below the level): 1 flirtatious and curious; 2 charged, specific preferences, bold confessions; 3 daring: slow hands, fantasies, control and surrender with an agreed stop word, what they plan to do and how slowly; 4 frank desire and secret wants through implication, "what you want done and how slowly", still no anatomy or act described. Mild tier-2/3/4 acts were moved down a tier and about 165 acts added, mostly tier 3-4. Level 3-4 theme and frame weights now favour touch, kissing, anticipation, desire, fantasy, balance, pace, hypothetical, one-night and dare prompts. Tier mix over 300 sampled rounds per level: L1 100% tier 1; L2 83% tier 2; L3 89% tier 3; L4 88% tier 4.
- Validator: added word guards (explicit_anatomy: buttocks, butt, cleavage, bulge; explicit_act: lick, suck, moan, erect, arous, grope). Every act, setting and sense passes override validation. Wording for power and surrender avoids the blocked words (no "submit", "obey", "beg", "hold down").
- Checks: generator tests 22/22; full `node --test` 319 tests, 316 pass, 0 fail, 3 skipped (same as baseline); `node --check` and `git diff --check` clean; security grep on `js/after_hours` clean.
**Sample prompts (verbatim), Slow Burn:** "Be smug about it. What about the sound of their voice did you spot before they did?" / "The ship is pretending not to listen. The log is closed and nobody is judging. On the bridge after everyone else has gone to bed: trading teasing remarks until one of you laughs first, or sending a message you spent twenty minutes pretending not to rewrite?" / "Try not to smirk. Be greedy and you lose both. In the zero-gravity lounge, you take one: pretending to run into them by accident for the third time this week, or arriving a minute early in case they do too." / "Nobody is grading this. Describe their hands to them on the dim observation deck, in the voice you save for secrets." / "Easy one. The clock is off and nobody is counting. On the dim observation deck, you start by pretending to read a manual while you watch them cross the room. Tell the story in order."
**Rising Heat:** "Easy one. Two temptations in a stalled lift between decks: picturing them walking in wearing something you have never seen, or picturing them in a doorway saying your name. Pick yours, then bet on theirs." / "Whatever you say here, the ship will deny hearing. Admit when the silence between you first got you into trouble." / "Eyes on them. A choice and a guess in a stalled lift between decks: taking the long way round the ship just to stay together longer, or taking the stairs two at a time to reach the room before the feeling fades. Yours first, then theirs, and no peeking." / "Be honest. Tell them about the warmth of their breath: the first time it stopped you mid-thought, in the Captain's quarters with the door locked." / "Be honest. Four little scenes, on the dim observation deck. Step into one and do not look back at the others." (four options follow)
**Dangerously Close:** "Eyes on them. You know them better than you admit. In the crew showers after the hot water finally comes back: kissing slowly while the ship hums around you, or biting back a smile while they kiss their way up your wrist. What do you take, and what do they?" / "Be honest. The log is closed and nobody is judging. In the observation dome with the lights off and the stars everywhere: kissing in the lift as though the doors might never open, or having them tug you closer by the collar for a kiss that is not at all polite?" / "The ship has turned its sensors politely away. Admit it: you have replayed imagining a rainy night on a planet where you never leave the room more than once. What did you picture in the hydroponics garden under the grow-lights?"
**Uncharted Territory:** "Be honest. Four ways the night could go in the observation dome with the lights off and the stars everywhere. Take the one you want most, not the one you would say out loud." (options are four tier 3-4 acts) / "Quietly, now. Hypothetically, in a locked cabin with the do-not-disturb light glowing, you find yourself wanting them to be a little bossy and a lot attentive, and neither of you wants it to stop. How does the scene go?" / "No hedging. Say it out loud, in detail, with a straight face: giving in completely to someone who is paying close attention to what you like, inside the airlock with the inner door sealed and the whole galaxy watching. Words only, and no one is taking notes."
**Honest quality review (after the tone pass):** Levels are now distinct in what the acts ask for, and level 4 is suggestive and frank in implication without describing anything explicit. Wit is better but still concentrated in the openers and a few templates: the frame scaffolding is shared by all levels, so a bold act sits inside a template that is the same at level 1 (for example "Four little scenes", "No trading"), and some acts read slightly stiff when slotted into a sentence ("walk them through being admired out loud in detail in a dark alcove"). The same openers repeat within a session. Level 1 is flirtatious rather than mischievous, and Rising Heat leans on tier-2 acts that are charged more than daring. A human read and a few level-specific templates (which would need a small generator change) are still advisable before launch. The earlier points about pronoun clashes and cluster-mixed options are largely fixed; act repetition across a long session remains possible.
**Not Tested:** use in the client (12.3), real two-player sync, any browser or database, tone with real players.

### Task 12.2 revision: AIRLOCK 2.0 category models
**Status:** Implemented on focused automated checks. This revision supersedes the earlier level-oriented generator description above. It remains pure and does not alter SQL, the client loop, UI, routes, assets or dependencies. Browser and database use remain **Not Tested**.
**Files:** `js/after_hours/grammar.js`, `generator.js`, `dedupe.js`, `validate.js`, `followup.js`, new `preview.js`, and `tests/unit/after_hours_generator.test.js`.
**Models:** `romantic` uses affection, quality time, service, dates, reassurance and appreciation; `deep` uses identity, values, memories, needs, ambitions, trust, conflict, growth and safety; `funny` uses Never Have I Ever, confessions, harmless dilemmas, observational humour and one occasional coffee-recycler joke; `spicy_18` uses consent-forward scenario cards, specific adult preferences and intimate NHI. The four subtitles are the requested category subtitles. Spicy scenarios expose a title, coherent 60–120-word description, personal question and 3–5 options including `Prefer not to answer`; every category allows `Skip` through `skipAllowed`.
**Contract:** `generate(seed, round, category, pressure, history, previousReveal?, salt?)` returns category, categoryName, subtitle, format, description, options, allowsFreeText, fingerprint, heat, followUpOf, skipAllowed and mutualReveal. Numeric 1–4 inputs remain aliases for the four categories. Compatibility `text`, `kind` and `frame` metadata remains for the untouched 12.3 resolver; no generated object contains prediction fields or prediction framing. Follow-ups now ask optional conversation starters from revealed choices/text and consent, and never evaluate a partner read. `previewCategory` and `previewBatch` are development-only pure helpers.
**Deduplication and exhaustion:** fingerprints encode category, format, topic family, core subject, setting and variant. Exact history is always rejected; structural keys are rejected across the full history where possible; recent token Jaccard and a deterministic broad history sample are checked before relaxation. A finite pool returns `A new question is unavailable right now. Choose Skip or Swap.` rather than fabricating a duplicate.
**Audit and stress:** focused generator tests passed **15/15** in 27.1 seconds. The representative audit generated 30 samples per category, inspected 20+ spicy scenarios, and checked natural first-person relevance, humour, adult distinction, coherent scenario paragraphs, safety and no unfilled slots. The 100-session stress generated **2,000 prompts per category**, with **0 exhaustion** in each category; pool estimates are Romantic 288, Deep 288, Funny 288 and Spicy 600. Spicy scenario count was 665/2,000 in that run; spaceship-reference drift was within the 10% target. Full regression was run once and stopped on the existing 12.3 client-loop failure in `tests/unit/after_hours_airlock.test.js:485`, which expects the superseded prediction-era seal error path. No 12.3 files were changed.

## Task 12.3: AIRLOCK client game loop and sync (SD-12)
**Status:** Implemented on automated checks and an offline headless Chrome smoke. No SQL change (no bug found in `sql/05_after_hours.sql`), no change to missions, endings, mission sync, CSP or dependencies. Live database and two-player checks are 12.5 and **Not Tested**. Credits: no reading supplied; no estimate.
**Files:** new `js/after_hours/airlock_view.js` (pure view-model and reducers), `airlock_prompt.js` (prompt resolution and planning), `airlock_controller.js` (polling, actions, timers), `airlock_ui.js` (minimal markup); `js/api.js` (error codes `room_not_completed`, `no_consent`, `bad_level`, `bad_input`, `wrong_round`, `duplicate_prompt`, `session_ended` plus wrappers `startAfterHours`, `setConsent`, `setLevel`, `openRound`, `sealAnswer`, `skipRound`, `endAfterHours`, `revealBlackBox`, `readAfterHours`); `js/main.js` (route `#/room/<id>/after-hours`, button shown only when `rooms.status === 'completed'`, controller disposed on route change); tests `tests/unit/after_hours_airlock.test.js` (23) and helper `tests/unit/fake-airlock-api.js` (in-memory copy of the RPC and RLS semantics); `tasks.md` 12.3 marked done.
**Flow:** start (explicit "Open the airlock") -> consent (18+ box, level, follow-up preference; waiting state) -> transmission/ready -> sealing -> waiting -> depressurise beat (2.5 s, 0.7 s reduced motion; only for a round this client saw unrevealed) -> reveal with outcome -> next. Phases come only from server rows. Round text is not stored by the server: both clients regenerate it from seed, round number, the round's level snapshot, pressure and the fingerprint history before that round; the reader tries sub-seeds `retry1..8` and pressure down to 3 lower until the fingerprint matches. Next round is opened by whichever player presses "Next transmission" (no auto-open, so a Manual Override author is not raced); `open_round` is idempotent. `duplicate_prompt` refreshes fingerprints and retries with the next sub-seed (up to 8).
**Wildcards:** hold_breath 20 s countdown (client side) seals whatever is chosen, or calls skip when empty. black_box sends the answer as text ("Yes"/"No"), reads `after_hours_reveal`, keeps only `bothYes` and shows only "opens" or "stays sealed"; partner rows of black_box rounds are ignored by the view. Manual Override: compose, validate with `validateOverride`, explicit review step, send; the recipient re-validates and refuses to show a failing question. Follow-up: generated by the opener only with that player's in-memory preference; the reader resolves it from the revealed answers.
**Sync:** `readAfterHours` is polled every 5 s only while the screen is open (rooms, players, sessions, last two rounds, their answers, fingerprints), plus an immediate read after each action. No Realtime change, no presence heartbeat on this screen.
**Privacy:** partner content comes only from rows of a revealed, non-skipped, non-black_box round (hostile rows tested); no storage, no console logging (spy tests); drafts and answers are cleared on end and on leaving (`dispose`); a failed seal keeps the draft for retry.
**Known limits:** follow-up consent is per client, so either player's preference can produce a follow-up for both; the black box is guessable by elimination (a "yes" followed by "stays sealed" means the partner said no); prompts that cannot be reproduced show "garbled, seal the hatch".
**Tests:** focused 23/23. Full `node --test`: 342 tests, 339 pass, 0 fail, 3 skipped (baseline 319/316/3). One earlier full run timed out at 900 s with no output (cause not found; a rerun finished in 4.4 s). `node --check`, `git diff --check` clean; security grep clean (only pre-existing `explore_ui.js` style use).
**Browser smoke (offline headless Chrome, throwaway `/tmp` harness with the fake RPC server, two clients side by side, files deleted):** consent, transmission, sealing, waiting, reveal (both answers, miss with follow-up hint only for the consenting player), follow-up round identical on both clients, skip, override review/send, lower heat, end session to the closing screen. Screenshots viewed: logic correct, layout unstyled (12.4).
**Not Tested:** live database and RLS, real two-player timing, mobile, reduced-motion visual, Safari/Firefox.

## Task 12.4: Captain's Quarters entry and AIRLOCK visual design (SD-12)
**Status:** Implemented and verified on automated checks. The completed-room journal exposes the adult-only Captain's Quarters entry; the route presents the 18+ gate, AIRLOCK hub and AIRLOCK screen using the existing 12.1-12.3 controller and API. The visual layer uses CSS-only dim cabin ambience in burgundy, violet and warm amber, restrained typography, a fogged prompt reveal, reduced-motion states, stable accessible markup and no WebGL dependency.
**Files:** `css/after_hours.css`; `js/after_hours/airlock_art.js`, `airlock_ui.js`, `quarters_ui.js`, `quarters_view.js`; `js/main.js`; `index.html`; `tests/unit/after_hours_quarters.test.js`; `tests/unit/after_hours_airlock.test.js`; `tests/unit/after_hours_generator.test.js` (generator-only hygiene scan excludes visual DOM modules).
**Checks:** focused AIRLOCK tests 29 passed; full `node --test` 345 passed, 3 skipped, 0 failed; `node --check` passed for `js/after_hours/*.js`; `git diff --check` passed; AIRLOCK security markup grep found no `innerHTML`, `insertAdjacentHTML`, `service_role` or inline style writes. No Chrome/Chromium/Playwright executable or repository visual harness was available, so live browser visual checks, mobile widths and WebGL-off rendering remain **Not Tested**. SQL application and two-player verification remain task 12.5.

## Task 12.5: AIRLOCK two-player verification, privacy checks and regression
**Status:** **Open; not accepted.** Verification was run only through the existing target guard. The approved throwaway hostname was reached, but the database does not contain `start_after_hours`, so the user has not applied `sql/05_after_hours.sql`. The task remains open and no live AIRLOCK acceptance is claimed.

**Target safety:** `.env.test` resolved to `dqzzmdwimuwdtpfpwhcp.supabase.co`, which is the single hostname hard-coded as approved by both `tests/sql/basic.test.js` and `tests/sql/after_hours.test.js`. No other hosted target was used. The existing basic Layer A test against that approved target passed, including unrevealed decision privacy, outsider isolation, rejected direct writes and third-player rejection.

**Checks run:**
- Focused AIRLOCK and target-guard command: `node --test tests/unit/after_hours_airlock.test.js tests/unit/after_hours_generator.test.js tests/unit/after_hours_quarters.test.js tests/unit/after_hours_sql.test.js tests/sql/basic.test.js` — **58 passed, 0 failed, 1 skipped**. The one skip was the no-approved-target fallback test.
- Guarded AIRLOCK database command: `node --test tests/sql/after_hours.test.js` — the live test reached the approved host, then **skipped as pending user SQL application** because `start_after_hours` was missing; the fallback guard test also skipped. Result: **0 passed, 0 failed, 2 skipped**. This is an SQL-application blocker, not a passing privacy result.
- Full regression command: `node --test` — **348 tests, 345 passed, 0 failed, 3 skipped**. The skips include the guarded AIRLOCK test and target-guard fallback paths.
- Syntax: `node --check` passed for **127 JavaScript files** under `js/` and `tests/`.
- `git diff --check`: **passed**.
- Required security grep, `grep -rnE "innerHTML|insertAdjacentHTML|service_role|\.style\." js index.html`: returned only existing comments in `js/render.js`, `js/svg.js` and `js/dom_update.js`, plus existing CSS-variable writes in `js/explore_ui.js:121-122` (`style.setProperty('--p'/'--z')`. No `innerHTML`, `insertAdjacentHTML` or `service_role` code was found.

**Not Tested:** both AIRLOCK clients seeing identical live prompts; partner sealed-answer privacy in the AIRLOCK tables; answer deletion after `end_after_hours` or skip; fingerprint-only persistence after a live session; live stale-session purge; live consent/pressure/wildcard behavior; live two-player timing; browser visual, mobile, reduced-motion and WebGL-off checks. These require the user to apply `sql/05_after_hours.sql` in the approved throwaway project's SQL Editor, after the existing SQL files, and then rerun `node --test tests/sql/after_hours.test.js`. Task 12.5 stays `[-]` in `tasks.md` until those live acceptance checks genuinely pass.


## Targeted visual fix: Mission 1 opening, authoritative travel and treasure art

**Status:** Implemented in code; browser screenshots were not run because no Chrome/Chromium, Playwright, Puppeteer or CDP screenshot tooling is installed in this environment. The task remains open for visual acceptance until the requested 320/768/1440 checks are performed.

**Diagnosis and changes**
- Mission 1 had diverged views: the persistent cockpit shell loaded the extracted `assets/elysium/destinations/01_arrival_valley.webp`, while Explore Mode loaded the established `assets/elysium/elysium_desktop.webp`. The manifest now uses the original 1881x836 bioluminescent night panorama for Mission 1 and uses the same image as its fallback. Explore Mode and the cockpit therefore share one Mission 1 source. The extracted arrival frame remains present for provenance and is not used as the opening frame.
- The Continue handler now waits for the resolved `advance_mission` RPC result before sending the local departure hint to the presentation controller. The transition video still begins only when `travel.observe()` sees the next mission in an authoritative room snapshot. The controller's existing high-water mark and `sessionStorage` key continue to prevent duplicate, stale, reconnect and refresh replay. No gameplay or database state was changed.
- Explore Mode's placeholder glint circles were replaced by distinctive inline SVG artefacts built only through `js/svg.js`: Whispering Seed, Suspicious Mushroom, Vine Bulb and Glowing Pebble for the current Mission 1 spots. The 44px buttons, location-only accessible labels, local demonstration state and no-write behaviour remain unchanged. No treasure raster artwork was supplied in `assets/`; the allowed SVG fallback was used instead. Painted production sprites remain an optional future art upgrade, not a blocker for this fallback criterion.

**Files changed:** `js/cinematic/manifest.js`, `js/main.js`, `js/art/treasure_art.js`, `js/content/treasures.js`, `js/explore_ui.js`, `css/explore.css`, focused unit tests, this record.

**Checks:** focused tests passed 63/63. The full `node --test` run passed 347 tests with 2 intentional skips and 0 failures. `node --check` passed for every JavaScript module, and `git diff --check` passed. The required security grep found only the existing plain-text comments and the pre-existing CSSOM `setProperty` calls in `js/explore_ui.js`; no unsafe HTML API or privileged-key use was introduced.

**Browser screenshots:** Not Tested. No Chrome/Chromium binary or Playwright, Puppeteer or CDP screenshot tooling is installed here, so 320/768/1440 offline screenshots could not be captured. The visual acceptance remains open for that check.

**Not changed:** gameplay, Supabase, SQL, RLS, RPC contracts, authentication, Ship's AI, AIRLOCK, ending cinematic logic and Phase 5D scope. No Phase 5D work was started.

## AIRLOCK route-render regression follow-up (task 12.5 remains open)
**Status:** Client fix and automated route/view checks implemented. Browser acceptance is **Not Tested** because Firefox/Playwright/browser automation tooling is unavailable in this workspace.

**Finding:** The explicit `#/room/<id>/after-hours` route was vulnerable to a stale completed-room mount. `createRoomSync` callbacks checked `routeGeneration`, but later room-only callbacks such as `setLocal`/`rerenderRoom` and the delayed ending notification called `mountRoom` without checking the current route. If one completed-room render finished after navigation, it could replace the Quarters/AIRLOCK screen.

**Fix:** Added the testable hash-route helper in `js/route.js` and made `mountRoom` return unless `isRoomRoute(window.location.hash)` is true. The explicit After Hours route now wins over late completed-room state, refresh, reconnect and animation callbacks. No SQL, AIRLOCK presentation, RPC, RLS or database behavior changed.

**Coverage added:** `tests/unit/after_hours_route.test.js` checks the direct route, both completed-room entry-button paths, the Quarters gate/hub/AIRLOCK screen for Captain and Co-Pilot, completed versus ineligible rooms, non-member non-disclosure, authoritative state refresh, failed refresh retention and reconnect recovery, plus the stale-render guard.

**Checks:** Focused AIRLOCK route/view suite: 34 tests, 34 pass. Full `node --test`: 354 tests, 352 pass, 0 fail, 2 skipped (existing guarded Layer A database tests). JavaScript syntax check passed for all `js/**/*.js` and `tests/**/*.js` after the final duplicate-parser correction. Required security grep found no production `innerHTML`, `insertAdjacentHTML` or `service_role`; existing CSSOM `style.setProperty` calls remain in `js/explore_ui.js`. `git diff --check` passed for the scoped files.

**Browser acceptance — Not Tested:** The exact manual steps remain: open a completed room as Captain, enter the Quarters from the room screen, confirm the 18+ gate, open AIRLOCK, then return and repeat from the Adventure Journal entry as both Captain and Co-Pilot; reload directly at `#/room/<id>/after-hours`; trigger a room state update and reconnect while the route is open; verify active/ineligible rooms stay locked and non-members receive no room content; navigate back and confirm no late room render replaces AIRLOCK. Run these in Firefox with the app configured against the approved throwaway project, and record the browser/version and screenshots or console result before closing task 12.5.

## AIRLOCK 2.0 SQL compatibility audit

**Status:** SQL compatibility changes implemented; focused static checks pass. The guarded live test reached the approved throwaway host, detected that the prior AIRLOCK SQL is still installed, and skipped with `pending user SQL application`. No production target was used.

**Scope:** `sql/05_after_hours.sql` retains `after_hours_answers.prediction_choice` and `prediction_text` and keeps the optional prediction parameters on `seal_answer` so already-deployed AIRLOCK 1.x callers and stored rows remain readable. AIRLOCK 2.0 seals now write only `answer_choice` and `answer_text`; prediction inputs are accepted and ignored, and pressure is no longer derived from prediction matching. No columns, tables, rows, fingerprints or functions are dropped. The existing `kind` field remains the only round category contract; no speculative category column or RPC was added before the generator/UI contract is defined.

**Preserved:** RLS policies and SELECT-only grants, own/partner privacy, Black Box reveal path, session-end and stale-session round/answer deletion, fingerprint persistence, SECURITY DEFINER/fixed `search_path`/grants, and the five-table Realtime publication.

**Focused checks:**
- `node --test tests/unit/after_hours_sql.test.js`: **7 passed, 0 failed**.
- `node --test tests/sql/after_hours.test.js`: **0 passed, 0 failed, 2 skipped**. The approved throwaway target still has the pre-audit function, so the live test intentionally stopped at the compatibility gate. This is not live acceptance of AIRLOCK 2.0.
- `node --check tests/sql/after_hours.test.js`: passed.
- `git diff --check` for the scoped files: passed.

**Manual SQL application:** **Required.** In the approved non-production throwaway project's SQL Editor, rerun `sql/05_after_hours.sql` after the existing base SQL and seed files. The script is non-destructive and replaces `seal_answer` in place. Then rerun `node --test tests/sql/after_hours.test.js`. Do not point the test at production.

**Not changed:** generator, API wrappers, view-models, UI, CSS and route behavior. AIRLOCK 2.0 generator/UI work remains out of scope for this audit.

## Task 12.3 (AIRLOCK 2.0 integration): category generator in the client (SD-12)
**Status:** Implemented on automated checks. Browser harness, real two-player run and the SQL 2.0 compat step on the throwaway project are **Not Tested** (see below). Credits: no reading supplied; no estimate.
**Files:** `js/after_hours/airlock_view.js` (CATEGORY_NAMES/CATEGORY_IDS, `categorySubtitle`, `decoratePrompt`, no prediction fields, `sealPayload` needs only the own answer, neutral `revealView`, Spicy gate and Read More state, `canSwap`), `airlock_ui.js` (category picker, Spicy 18+ inline adult step, scenario card with Read more/less, optional conversation starter, Swap button in the sealing row, no guess panels or match/miss text), `airlock_controller.js` (seal sends answer only, `swapQuestion`, `confirmSpicyAdult`, `toggleDescription`), `airlock_prompt.js` (prediction data dropped from the follow-up context), new `preview_ui.js`, `js/main.js` (gated preview branch only; `route.js` and navigation untouched); tests `after_hours_airlock.test.js` (28), new `after_hours_preview.test.js` (2), `after_hours_quarters.test.js` (two 12.4 tests moved from prediction/level wording to category wording). `tasks.md` 12.3 marked done (12.2 was already done).
**Decision (category as level):** the session keeps the SQL `level` fields. Level 1-4 means romantic, deep, funny, spicy_18, which the generator already accepts as aliases. Effective category was the lower of the two picks (**SUPERSEDED by strict agreement, see "12.3 targeted fix" and "Current AIRLOCK rule" below**). No SQL change. `js/api.js` still sends the legacy null `p_prediction_*` arguments so the deployed 5-argument `seal_answer` keeps resolving.
**Prediction removal evidence:** `grep -n redict js/after_hours/airlock_*.js` shows only comments; `sealPayload` returns `{answerChoice}` or `{answerText}`; the fake-API check asserts `prediction_choice`/`prediction_text` stay null; reveal object has no `pressureUp`, `followUpHint`, match or miss; screen text test finds no guess/miss/Breach wording.
**Swap:** reuses `skip_round` (server deletes draft answers) then `open_round` for the next round with the current fingerprint in history, so the swapped question is not repeated; same session and category.
**Finding (not changed, generator is 12.2):** the generator shuffles Black Box options, so the output's `mutualReveal.yesIndex: 0` is not reliable. The client is unaffected because it sends the option text. The old test assumed index 0 was Yes and now picks by label.
**Dev preview:** open `/?preview=airlock#/preview/airlock`. The query string is checked once at startup in `main.js`; without it the branch is dead and `preview_ui.js` is never fetched. It uses no room or server, renders the real `buildAirlockScreen` sealing block, and offers category buttons, Generate one, Generate 10, Read more/less, local answer selection and Copy list. Remove the `AIRLOCK_PREVIEW` lines in `main.js` and `preview_ui.js` before a production release if desired.
**Tests:** `node --test tests/unit/after_hours_airlock.test.js` 28/28. Full `node --test`: 356 tests, 354 pass, 0 fail, 2 skipped (baseline about 354 passing). `node --check` clean on changed JS. Security grep: no new `innerHTML`, `insertAdjacentHTML`, `service_role` or `.style.` (existing hits are comments and `explore_ui.js`). `git diff --check` clean.
**Live DB:** guarded `node --test tests/sql/after_hours.test.js` passed (1 pass, 1 skip) against the approved target. Whether the 2.0 compat edit of `sql/05_after_hours.sql` (optional prediction parameters, no prediction pressure) is applied there is **not confirmed**; rerun the SQL file in the throwaway project to be sure.
**Browser:** no headless browser run this task. Spicy gating, Read more/less, Swap and two-player consent to reveal per category are covered only by fake-DOM and fake-API tests. **Not Tested** in a browser.

### 12.3 targeted fix: AIRLOCK preview category tabs and production category agreement

- **Diagnosis.** The four category buttons were present in the DOM and switched categories in a fake-DOM probe and in headless Chrome. The earlier build had two real defects: the selected state was styled only under `.quarters` (the preview panel is outside it), so no tab looked selected, and after Generate the page grew tall with the tabs scrolling out of view. Together this reads as "only Romantic". The user's own browser was not observed; a stale cached `css/after_hours.css` or module is also possible (headless Chrome with a warm profile showed unstyled sticky/tabs until the cache was cleared).
- **Fix.** `js/after_hours/preview_ui.js`: sticky `role=tablist` with four `role=tab` buttons (`aria-selected`, arrow-key navigation, 44 px, highlighted), shared module-level state (survives re-render and re-mount), per-category history and round counters (switching never leaks history; "Reset question history" clears all), Generate next / 10 / 50, batch cards with category, format, topic family, full description (Read more/less), choices, copy as plain text, local in-memory 18+ confirmation before any Spicy content. CSS in `css/after_hours.css`.
- **Gate.** New `js/after_hours/preview_gate.js` `isPreviewAllowed({hostname, search})`: host must be localhost, 127.0.0.1 or [::1] AND `preview=airlock`. `js/main.js` uses it. The preview module has no api/supabase/session/sync/storage access (tested).
- **Production selector (lower-pick part SUPERSEDED by strict agreement, see "Current AIRLOCK rule" below).** `airlock_ui.js` `categoryPicker` offers all four categories at consent with no level gating; Spicy keeps its adult confirmation. Server `effective_level = least(captain, copilot)` (`sql/05_after_hours.sql`) silently downgraded a mismatch (e.g. Funny vs Deep to Deep). Minimal client-only fix (no SQL change): `levelsView` reports `mismatch`; the UI shows both picks and asks players to choose the same category; the next transmission and "Write your own" stay disabled until they match. The server value is unchanged; a strict server-side agreement rule would need an SQL change and was not made.
- **Tests.** `tests/unit/after_hours_preview.test.js` rewritten (9 tests); `consentBoth` default in `after_hours_airlock.test.js` changed from 3/2 to 2/2 (same effective level 2) because mismatched picks now block opening. Full run: 363 tests, 361 pass, 2 skipped.
- **Browser.** Headless Chrome (CDP) against `http://localhost:8000/?preview=airlock#/preview/airlock`: all tabs visible, each switches content, Spicy gate, 50-item list, Read more/less, sticky tabs verified by screenshot. Production mismatch UI with a live room, other browsers and real devices: Not Tested.
- **Semantic change: strict category agreement at every step (user decision, final).** A session starts, and a round opens, only while both players hold the same category. This supersedes the lower-pick rule in this 12.3 entry (the "effective intensity is the lower pick" and "lower of the two picks" wording above). A pick change that makes the two differ does not end the session. It blocks new rounds until the partner matches. Seal and skip on a round that is already open are not blocked. Server draft: `sql/08_after_hours_category_agreement.sql`, which replaces `set_after_hours_consent` and `open_round` only. (This description is out of date. `sql/08` also replaces `set_after_hours_level`, `seal_answer` and `after_hours_reveal` and adds the Spicy flags; see "Current AIRLOCK rule" below.) It is **not applied** yet; the user applies it to the throwaway project after `sql/05_after_hours.sql`. Live checks that depend on it stay **Blocked-on-apply**. `sql/05` is unchanged.

### Current AIRLOCK rule: category agreement and Spicy consent (SD-12, task 12.3 and 12.5)

**Status:** This is the current rule. It supersedes the lower-pick rule wherever that rule appears above (marked SUPERSEDED in place). The client code is in the working tree and covered by automated checks only. The database change is one atomic draft and **not applied**: `sql/08_after_hours_category_agreement.sql` (legacy cleanup, schema, guards and RPCs in one transaction). `sql/09` is retired. Nothing here was run against a database or in a browser. Live and browser checks are **Not Tested**. See the correction record below.

**Category agreement**
- Each player keeps an independent category pick. The session does not use the lower of the two picks.
- Activating a session and opening a round need both general consents and matching picks.
- A mismatch keeps the session active but blocks new rounds. A round that is already open is not blocked.
- Either player resolves a mismatch by changing their own pick.

**Spicy consent**
- Separate per player: `captain_spicy_consent` and `copilot_spicy_consent`. General consent is a different flag and is not changed by Spicy.
- Two separate confirmations: general 18+ (`p_confirm_adult`) and Spicy 18+ (`p_confirm_spicy`). Level 4 needs `p_confirm_spicy = true`. General confirmation never grants Spicy. There is no auto-confirm.
- Leaving Spicy by either player clears BOTH Spicy confirmations and voids the session's unrevealed level-4 rounds permanently (deleting their sealed answers). Before another Spicy round opens, both players reconfirm with `p_confirm_spicy = true`. General consent and the session status are unchanged, and an agreed non-Spicy category continues without a restart.
- Returning to Spicy needs fresh explicit confirmation. An interrupted round is not restored.
- Spicy answers revealed before a withdrawal keep their existing visibility. Nothing is hidden retrospectively.
- `effective_level` (`least(captain_level, copilot_level)`) is kept for compatibility only. It is not an authorisation input.

**Where it lives**
- Apply order: `sql/01` to `04`, `seed_outcomes`, then `sql/05_after_hours.sql` once (it refuses to run again after sql/08), then `sql/08_after_hours_category_agreement.sql`. A read-only check is `sql/08_after_hours_category_agreement_preview.sql`.
- Draft SQL: `sql/08_after_hours_category_agreement.sql` (one transaction: lock, state check, legacy cleanup on a fresh migration only, Spicy columns, guard triggers, private helper `airlock_void_interrupted_spicy`, RPC replacements, marker).
- Client: `js/after_hours/airlock_view.js` (view model, mismatch state, Spicy gate), `airlock_ui.js` (category picker, adult step), `airlock_controller.js` (consent and Spicy confirmation actions), `js/api.js` (RPC wrappers).

**Not Tested:** applying sql/08 to the throwaway project, the live two-player checks, and the browser checks for the mismatch and Spicy flows.

#### Correction pass after the independent review (not applied, not committed)
- Single atomic migration: sql/09 retired; no timestamp to copy; repeat application skips legacy cleanup by a v2 marker; a partial state stops before any change.
- Guard triggers: a new level-4 round needs both Spicy flags; a Spicy flag may only be true while its pick is 4, and a flag that turns false voids unrevealed level-4 rounds. These close stale pre-migration writers.
- Separate confirmations `p_confirm_adult` and `p_confirm_spicy` (SQL, wrappers, controller, fake API, tests). Older argument forms still work below level 4 and are refused at level 4.
- Voided rounds keep the authored question text; sealed answers are deleted.
- Pressure gauge removed from the screen; no prediction, matching or Breach scoring. Fields kept for compatibility.
- Stale controller race fixed (`js/after_hours/airlock_launch.js`); Seal is off for a Spicy round without mutual Spicy consent; swap follows `view.canSwap`.
- Acceptance: NOT RUN and Blocked fail the run when `AIRLOCK_LIVE_ACCEPTANCE=1`; a skip is never a pass. The Section 12 editorial evidence survives regeneration.
- Live status: unchanged. Task 12.5 stays in progress. B13 stays Blocked until a positive control is received.

#### Final checkpoint before disposable migration (no database touched in this checkpoint)
- Prerequisite probes run first, with an anonymous client, no sign-in and no write (`tests/sql/airlock_live_prereq.js`). Rooms and anonymous users are created only when `AIRLOCK_LIVE_ACCEPTANCE=1` and both probes pass. Verified with a localhost mock (`tests/unit/after_hours_live_exit.test.js`), which checks exit codes and request order.
- Fresh mutual Spicy reconfirmation: a withdrawal by either player clears both confirmations and voids unrevealed Spicy rounds. Verified from both roles (`tests/unit/after_hours_reconfirm.test.js`).
- Guard triggers G1 to G5 (`sql/08` section 5): category agreement and activation for new rounds, activation and no return to consent for sessions, answers only into open rounds, closed rounds never reopen. Ordinary category disagreement still lets an open non-Spicy round be answered, revealed or skipped.
- Parser validation: pglast 8.3 in an isolated venv outside the repository. Parser only, not PostgreSQL execution (see the handoff for the result).
- Live suites updated for the approved rule. Not executed in this checkpoint.

#### Task 12.5 live database acceptance (approved disposable project, after the owner applied sql/08)
- **Target:** the configured live target is exactly `dqzzmdwimuwdtpfpwhcp.supabase.co` (checked by host; no credentials printed). PostgreSQL 17.12 (owner evidence).
- **Migration (owner-reported structural verification):** marker "AIRLOCK category agreement v2"; 2 Spicy columns; 4 guard triggers; 2 updated RPCs; 0 open Spicy rounds. The pre-migration impact preview was not captured before application. **Runtime verification of legacy cleanup, the guarded sql/05 replay and stale-writer behaviour is outstanding** (no local PostgreSQL is installed; nothing was reapplied remotely).
- **Required acceptance run** (`AIRLOCK_LIVE_ACCEPTANCE=1 node --test tests/sql/after_hours.test.js tests/sql/after_hours_acceptance.test.js`): exit 0. Layer A passed in full. Acceptance matrix: 27 checks Pass, 0 Fail, 0 Blocked, 0 NOT RUN; NT-1, NT-2, NT-3 Not Tested by design.
- **B13 (Realtime):** passed. The earlier Blocked result was a test-design defect: the four unpublished AIRLOCK negative bindings sat on the same channel as the positive control, and the server refuses the channel's bindings for those tables. The corrected test uses a separate positive channel (players, this room) and one negative channel per AIRLOCK table. Each refusal names its table as not subscribable. The publication was not changed.
- **Diagnostics (outside the repository, four runs):** the captain's own players UPDATE and the copilot's arrived on a clean channel, so the JWT context, the heartbeat throttle and the filter were all sound. The same-channel run reproduced the failure with the server message "Unable to subscribe ... table: after_hours_fingerprints".
- **Concurrency evidence:** B7, B17 and B18 send parallel RPCs through PostgREST. They show that concurrent requests end in one consistent state. They do not show lock interleaving. The row locks in the RPCs make a serial outcome likely, but no test observed a lock wait. B18's three rounds always ran the seal before the withdrawal; the reverse order is covered sequentially by B16 (withdrawal, then seal and reveal give wrong_round).
- **Added coverage (minimal):** B21 (strict agreement at all four categories), B22 (captain withdrawal clears both Spicy confirmations), B23 (revealed Spicy answers stay visible after withdrawal, and both players continue on an agreed non-Spicy category without restart).
- **Browser acceptance:** Google Chrome is installed, but no automation driver is present. Two-profile multiplayer verification is **Not Tested** in this checkpoint.
- **Task 12.5 status:** remains in progress. Verdict recorded in the handoff: BLOCKED, required verification outstanding (two-profile browser checks; migration replay and stale-writer runtime checks).

#### Task 12.5 closure checkpoint (owner review pending; task stays in progress)
**Verdict (recommended):** PASSED — READY TO CLOSE TASK 12.5 WITH DOCUMENTED LIMITATIONS. The owner closes the task. No commit, push, merge, deploy, migration application, remote reset, publication change or full regression run was part of this checkpoint. Task statuses in `tasks.md` are unchanged here. This block supersedes the BLOCKED verdict above.

**Owner acceptances (recorded):**
- Stale-writer residual: the exact case where a pre-migration invocation loads its old function body before commit and resumes after commit is accepted as a **documented residual verification limitation**. It is **not** marked as passed. Other concurrency, guard, replay and partial-state evidence is accepted.
- Migration operational prerequisite for production (not implemented here, no deployment): quiesce AIRLOCK traffic, prevent new AIRLOCK requests, allow outstanding requests to drain, and coordinate the migration with the client deployment. No maintenance infrastructure was built.
- Quarters 18+ gate: after refresh or navigation, a player returns through the 18+ gate. Accepted for this release. Session and round restoration are preserved. Routing and consent UX were not redesigned.

**Results accepted for this checkpoint (approved disposable project; PostgreSQL 17.12 for local runs):**
- Live database acceptance: 27/27 pass, exit 0 (`AIRLOCK_LIVE_ACCEPTANCE=1`), with B13 Pass (see the earlier block for the test-design correction).
- Migration runtime, isolated: 17/17, exit 0.
- Concurrency, isolated: 12/12, exit 0, with observed `Lock` waits (`pg_blocking_pids`). This replaces the earlier "no lock wait observed" caveat.
- Purge / expiry (NT-1), isolated: 3/3, exit 0.
- Two-profile browser acceptance, headless Chrome 158.0.8127.88: 39 pass, 1 **Not Tested** (E2, swap needs an open round; the closed-round path was exercised as open-next), exit 0, 0 page errors.
- Read More (deterministic live fixture, `tests/browser/formats_acceptance.mjs`): RM1–RM7 pass. Both players see the same question. The stored fingerprint equals the prediction. Expanding the card leaves the question and round unchanged. Six answer controls; smallest side 48 px. The round completes.
- Black Box (same fixture): BB1–BB8 pass. Black Box was found after 13 session starts. Both players see two answer controls ("Your answer: Yes" / "Your answer: No"). The partner's answer is private before the seal. Both players see the same "The black box stays sealed." text. Individual answers are not disclosed. Continuation opens the next round.
- Formats harness final run: 19/19 pass, exit 0, 0 page errors.
- Focused AIRLOCK unit tests (`node --test tests/unit/after_hours*.test.js`): 185/185, exit 0 (no product code changed in this checkpoint, so no broader regression run).
- Parser check (pglast, PG17 grammar) on the three AIRLOCK SQL files: exit 0. This scratch check is not preserved in the repo.
- Bank strict and final strict: exit 0, 0 flags. Artwork verify: exit 0, 44 files and 17 SVG builders match the baseline JSON.

**Responsive review (existing screenshots, not recreated):** 320, 390, 768 and 1440 px, Captain round at the seal step.
- 320 px (accepted earlier): clear layout, readable options, disabled seal visible.
- 390 px: no clipping or overlap. The four options wrap cleanly. The seal, swap and hatch controls stack full width and are readable. The lower controls sit below the 800 px capture fold and are reached by scrolling.
- 768 px: no clipping. Options and the three action buttons sit on one row. The shared-category line is at the capture edge and is reached by scrolling.
- 1440 px: a centred column with no overlap. Controls and the selected option state are clear.
- Numeric checks (earlier): no horizontal overflow and no button under 44 px at any of the four widths.
- No real layout defect found. No CSS or markup change.

**Tooling preserved in the repository (dev-only, env-driven paths, no production dependency):**
- `tests/local-db/` (`README.md`, `env.mjs`, `lib.mjs`, `setup.mjs`, `make_base.mjs`, `migration_test.mjs`, `conc_test.mjs`, `purge_test.mjs`). Environment: `AIRLOCK_TOOLS_DIR`, `AIRLOCK_PG_BIN`, `AIRLOCK_PG_DATA`, `AIRLOCK_EVIDENCE_DIR`, `AIRLOCK_LOCAL_PG_PORT` (default 54329). Connects only to `127.0.0.1`.
- `tests/browser/` (`README.md`, `browser_env.mjs`, `browser_acceptance.mjs`, `formats_acceptance.mjs`). Environment: `AIRLOCK_TOOLS_DIR`, `AIRLOCK_APP_URL` (default `http://127.0.0.1:8787/`), `AIRLOCK_EVIDENCE_DIR`. `approvedPublicConfig()` refuses any host other than the approved disposable project and never prints values.
- Pinned versions: `embedded-postgres` 17.12.0-beta.19 (PostgreSQL 17.12, arm64), `pg` 8.23.1, `playwright-core` 1.65.1, Chrome 158.0.8127.88 (existing install, `channel: 'chrome'`, no browser download). Repository `supabase-js` devDependency resolves to 2.119.2 for Node tooling; the browser uses 2.45.4 from the CDN import map.
- Excluded from the repo: `node_modules`, PostgreSQL binaries and data, browser profiles and auth storage, `config.js`, keys and JWTs, private answer contents, and temporary files. The pglast parser script is not preserved.
- Syntax: `node --check` passed for every preserved `.mjs` file.

**Fixtures and cleanup (approved project; disposable):**
- Each harness run created its own room and two anonymous users. Earlier runs created roughly 10 rooms and 29 users (live), roughly 15 rooms and 16 users (browser), and 4 rooms (earlier checkpoint). This checkpoint's formats runs created three or four rooms (including one failed first attempt) and about 128 session start/end pairs in total. These are estimates from run logs, not counted from the database.
- Sessions were ended through the normal `end_after_hours` RPC after evidence capture, including the new `finally` cleanup.
- **Open session:** formats run 1 (room `f77eb0d8`) crashed before cleanup and left one AIRLOCK session open. Its two identities existed only inside that process, so the session cannot be ended through its original authorised context. It expires after 24 hours. RPCs return `session_ended` and RLS hides its answers.
- Earlier browser-created sessions cannot be identified through their original contexts.
- No bulk cleanup was run. Broader cleanup needs owner approval.

**Repository changes in this checkpoint:** new `tests/local-db/` and `tests/browser/` tooling files listed above. No product code, SQL, migration or publication change.

**Accepted limitations (documented, not passed):**
- Stale-writer in-flight case (above).
- Browser coverage is headless Chrome only. Safari, Firefox, real touch devices, real GPU rendering and audible audio are **Not Tested**.
- Browser E2 is **Not Tested** (1 of 40).
- Production migration requires the traffic quiescence prerequisite above. It is a release requirement, not a completed control.

#### Task 12.5 owner acceptance (closed)
- **Status:** Task 12.5 is marked `[x]` in `tasks.md`. The owner accepted the closure handoff above with documented limitations. Tasks 12.2 and 14 remain `[x]`.
- **Browser E2 (historical):** the 39-pass browser run recorded E2 as Not Tested, because the swap check needed an open round at that time. That historical result is preserved as recorded. The subsequent live Read More (RM1–RM7) and Black Box (BB1–BB8) verification in `tests/browser/formats_acceptance.mjs` satisfies that outstanding criterion.
- **Accepted limitations (carried forward, not passed):**
  - Exact in-flight pre-migration writer execution (an invocation that loads its old function body before commit and resumes after commit) remains Not Tested.
  - Production migration requires AIRLOCK traffic quiescence: block new AIRLOCK requests, drain outstanding requests, and coordinate the migration with the client deployment. No production maintenance infrastructure was built.
  - The Quarters 18+ gate, after refresh or navigation, is accepted as release behaviour.
  - Physical devices, real GPU rendering and audible audio remain manual release checks.
- **Scope:** no AIRLOCK implementation, editorial work or consent design was reopened.

#### Task 13.4 integrated acceptance: checkpoint (task stays `[-]` until owner review)
**Verdict: FAILED — APPLICATION CORRECTIONS REQUIRED.** A live compatibility defect in the deployed `submit_decision` was reproduced. The wider integrated acceptance (browser flows, four endings in the browser, cross-feature navigation, responsive and cross-browser) was not performed in this pass and remains outstanding.

**Acceptance matrix**

| Area | Status | Evidence or note |
| --- | --- | --- |
| Nine physical treasures, reward assignments, five-name mapping | Previously verified, reused | Task 13.1 audit, 13.2 renderer and corrections, `docs/ELYSIUM_TREASURE_REWARDS.md` |
| Discovery, auto-deposit, independent entitlements, Golden Ticket | Previously verified, reused | 13.3 live checks A–J (two Chrome profiles, real application) |
| Expiry (both cases) and PNG export | Previously verified, reused | Four live SQL expiry tests (fresh 900-second fixture); user Firefox Treasure Chest acceptance |
| Story and Feed voucher exports, optional names off, no private identifiers | Previously verified, reused (static and export review) | 13.2 exports in `docs/screenshots/vouchers/` |
| Legacy cockpit Collectibles and Keepsakes presentation removed | Previously verified, reused | 13.3 SD-14 final cleanup |
| Four ending answer combinations, selection, parity | Previously verified, reused | `ending_parity.test.js` live: 15 disposable rooms, 75 mission resolutions, JS and `ending_code` agree |
| Ending playback, destination transitions, cinematic replay after refresh | Outstanding | Not run in a browser in this pass. Playback Not Tested |
| Repeat-submit compatibility (`submit_decision`) | **Defect confirmed (live)** | See below |
| Focused Elysium and ending unit tests | Passed, run now | 170/170, exit 0, 17 files |
| Treasure discovery, chest, redemption request/accept/decline/defer/cancel/fulfil in browser | Outstanding | Not run. The live browser harness (`browser_acceptance.mjs`) covers AIRLOCK and the main room flow, not the Elysium chest |
| Refresh, back, forward, reconnect restoration (Elysium and AIRLOCK) | Outstanding | Not run in this pass |
| Cross-feature navigation and isolation | Outstanding | Not run in this pass |
| Responsive 320, 390, 768, 1440 for treasure cards, chest filters, dialogs, notices, voucher previews, ending destinations | Outstanding | Not run in this pass. Existing AIRLOCK screenshots reviewed earlier do not cover treasure screens |
| Cross-browser smoke (Firefox, Safari) | Not Tested | Firefox and Safari are installed. No Playwright Firefox or WebKit build is installed. Firefox Treasure Chest acceptance was user evidence (13.3) |
| Physical touch devices, real GPU rendering, audible audio | Manual release checks | Not automatable here |

**Demonstrated defect: deployed `submit_decision` repeat-submit after completion**
- Check: `tests/sql/live_submit_repeat_check.mjs` (gated by `LIVE_SUBMIT_CHECK=1`). It runs on the approved disposable project only. It creates one room and two anonymous users, completes five missions, and records result shapes and error codes. It never logs invite tokens.
- Run: exit 1. Result: S0 pass, S1 fail, S2 fail, S3 pass.
- Missions 1–4: repeat submits before and after reveal return `already_locked: true`, with no error and the original choice kept. This matches the repository contract.
- Mission 5 after completion: a repeat submit by either player returns `room_not_active`. The repository `sql/03_rpc.sql` checks for a stored decision and returns `already_locked` before the room-status check, and its comment says repeats stay idempotent after Mission 5 completes. The deployed function therefore differs from the repository contract.
- Classification: **actual compatibility defect**, not the expected rejection. The expected rejection is S3, a submit for a new mission number after completion, which returned `wrong_mission` as designed.
- Client impact: `js/api.js` maps `room_not_active` to "This mission is not underway yet.", which is misleading for a stale repeat after the ending. The impact is limited to a stale tab after completion.
- Correction options (owner decision needed): (a) re-apply the repository `sql/03_rpc.sql` `submit_decision` to the deployed project. This is a database change and needs owner approval. (b) Map `room_not_active` on a completed room to a read-only completed state in the client. This is a client change and does not fix the database contract. No correction was applied in this pass.
- Completed-room existing state: not modified. The new fixture room is completed and disposable.

**Fixtures created in this pass (approved project)**
- One room (prefix `c6aa6e64`), two anonymous users. Completed through the public RPCs. No AIRLOCK sessions created. No bulk cleanup. The room is kept as evidence and can be removed by the owner if wanted.

**Tooling checks in this pass**
- Relocated local DB harness, `tests/local-db/purge_test.mjs`, run from its environment-driven path (`AIRLOCK_TOOLS_DIR`, `AIRLOCK_LOCAL_PG_PORT=54329`): 3/3 pass, exit 0. Without `AIRLOCK_TOOLS_DIR` it exits 1 with a clear message, so it does not fall back to a hardcoded path.
- Browser harness module resolution from `AIRLOCK_TOOLS_DIR`: `playwright-core` resolves and exposes `chromium.launch`. Full browser run not repeated.
- Existing isolated Postgres (PID 51714, port 54329) is still running. A `pg_ctl start` attempt correctly reported that the server was already running. The static app server on 8787 is still running. The unrelated Python process on 8765 was left alone.

**Static and regression checks in this pass**
- `node --check` for the new live check: ok. Syntax for `tests/local-db/*.mjs` and `tests/browser/*.mjs` (from the previous pass): ok.
- Focused Elysium and ending unit tests (17 files): 170/170, exit 0.
- Bank strict and final strict: exit 0 each.
- Artwork verify: exit 0, 44 files and 17 SVG builders.
- `git diff --check`: exit 0.
- Security grep for `innerHTML`, `insertAdjacentHTML`, `service_role` in `js/` and `index.html`: only explanatory comments, no code use.
- No product code, SQL, migration, Realtime publication or reward content was changed.

**Outstanding before 13.4 can close:** the repeat-submit defect correction (or owner decision on it), browser runs for Elysium discovery, chest and redemption, the four ending playbacks, refresh/back/forward/reconnect, cross-feature isolation, the four-width responsive set, and a cross-browser smoke. These are Not Tested in this checkpoint.

#### Task 13.4 checkpoint 2: submit_decision correction (sql/09) and ending cinematics (task stays `[-]`)
**Owner decision:** targeted database correction approved. Tasks 12.2, 12.5 and 14 stay `[x]`. Task 13.4 stays `[-]`. Nothing was applied remotely, committed, pushed or deployed.

**Migration readiness: READY, pending owner application.** `sql/09_submit_decision_idempotency.sql` (number 09 was free).
- Replaces only `public.submit_decision(uuid, integer, integer)` with the approved body copied verbatim from `sql/03_rpc.sql` lines 117–239. The embedded body was byte-compared with the source (identical). `sql/03` is not reapplied.
- Signature, return contract, `SECURITY DEFINER`, `search_path = public, pg_temp`, owner `postgres`, `revoke` from public/anon, and `grant execute` to authenticated are unchanged. Mission decisions, reveal, outcomes, `compute_ending` and all other objects are untouched.
- Replay safe: `create or replace` plus restated owner and grants. Wrapped in `begin`/`commit` with `lock_timeout 5s` and a self-check.
- Rollback: the repository never held the deployed body. Save it before applying (see below).

**Isolated verification (local PostgreSQL 17.12, `tests/local-db/submit_idempotency_test.mjs`): 16/16, exit 0.**
- Reproduction (R0–R1): a reconstructed pre-correction body (sql/03 with the status check moved ahead of the stored-decision lookup) reproduces `room_not_active` on repeats after Mission 5 completion. This is an approximation; the deployed body was not available to the repository.
- Migration replay (M1): applied twice, identical definition hash.
- Metadata and grants (G1–G2): SECURITY DEFINER, fixed search_path, owner postgres; authenticated may execute; anon and public may not.
- Completed-room preservation (C1–C2): rooms, missions, decisions, collectibles and log rows unchanged by the correction; repeats after completion return `already_locked` for both players.
- Repeats (K1–K2): stored decision returned before reveal and after reveal for all five missions; after Mission 5 completion for both players.
- Completion and ending parity (K3–K4): completion still sets `ending_code`; same choices give the same ending before and after.
- Unauthorized (U1–U2): non-member gets `not_member`; anon gets `permission denied`.
- Invalid new submissions (I1–I3): mission 6 gives `wrong_mission`; choice 7 gives `bad_choice`; rejected calls leave the completed room unchanged.

**Apply (owner, after approval):**
1. Before applying, save the deployed definition outside the repository. In the approved project's SQL Editor run `select pg_get_functiondef('public.submit_decision(uuid,integer,integer)'::regprocedure);` and keep the output as the rollback.
2. Confirm the target is `dqzzmdwimuwdtpfpwhcp.supabase.co`, then run the full contents of `sql/09_submit_decision_idempotency.sql` in the SQL Editor. Do not run `sql/03` again.
3. Confirm the file reports success and the self-check passes.

**Post-application live verification:** `LIVE_SUBMIT_CHECK=1 node tests/sql/live_submit_repeat_check.mjs`. Expected: S0 pass, S1 pass, S2 pass, S3 pass, exit 0. It creates one room and two anonymous users. Before the correction the live run gave S1 and S2 failures (exit 1).

**Live result before the correction (for comparison):** the same script exited 1 with S1 and S2 failing. The room `c6aa6e64` is kept as evidence.

**Ending cinematics (browser, headless Chrome 158, `tests/browser/ending_acceptance.mjs`): 32/32 pass, exit 0.**
- Method: four rooms, each completed to Mission 4 through the RPCs. The captain's browser waited on Mission 5, then the copilot submitted Mission 5 through the RPC. The cinematic must start from that live reveal. The first attempt loaded completed rooms cold, and no cinematic ran. That is the designed behaviour (`js/main.js` `renderReveal` sets the ending input), so the test was changed, not the app.
- Per ending: database `ending_code` matched; cinematic reached `loading`/`playing` and then `resting`; the approved title and destination were shown; the Adventure Journal offer was present; a reload did not replay the cinematic; no page errors.

| Ending | Title | Destination | Phases observed |
| --- | --- | --- | --- |
| Starlight Synchrony | STARLIGHT SYNCHRONY | The Lantern Reach | idle > hud-out > cockpit-out > loading > playing > resting |
| Glorious Detour | GLORIOUS DETOUR | The Golden Side Route | idle > hud-out > cockpit-out > playing > resting |
| Beautifully Unqualified | BEAUTIFULLY UNQUALIFIED | Somewhere Technically Navigable | idle > hud-out > cockpit-out > playing > resting |
| Questionable Success | QUESTIONABLE SUCCESS | The Place Marked "Probably Fine" | idle > hud-out > cockpit-out > playing > resting |

- Observation (not changed): on the Questionable Success resting frame at 1440 px, the title is faint over the bright tarmac. Layout is otherwise clear. This is artwork and cinematic content, so it was not altered.
- Not Tested here: the Revisit and treasure-revisit paths, the copilot's own browser playback, and treasure discovery during these runs.

**Still outstanding for 13.4 (not done in this checkpoint):**
- Elysium chest, treasure detail and redemption browser flows (the 13.3 live A–J evidence and the user's Firefox Treasure Chest acceptance are reused).
- Navigation and isolation across Cockpit, Ship's Log, Chest, Quarters and AIRLOCK, with refresh, back/forward and reconnect. Only the reload-without-replay case was exercised.
- Responsive 320, 390, 768 and 1440 px for treasure screens. Only the 1440 px ending frame was inspected.
- Cross-browser smoke: Not Tested. Safari WebDriver needs `safaridriver --enable` (a system approval the owner must give). No geckodriver is installed, and no Playwright Firefox or WebKit build is installed. Firefox and Safari are installed as applications. A manual checklist is needed if no driver is approved.

**Fixtures (approved project, disposable):** the live submit check room `c6aa6e64`; four ending rooms from the first aborted ending run (two rooms, completed to Mission 5 and left) plus four from the passing run; each room has two anonymous users. Total: about 7 rooms and 14 anonymous users. No AIRLOCK sessions were created. No bulk cleanup was done.

**Local resources:** the local database `submit_fix_test` is a scratch copy on the isolated cluster and can be dropped. The cluster (PID 51714, port 54329) and static server (port 8787) are still running. The unrelated process on 8765 was left alone.

**Checks run this checkpoint:** focused Elysium and ending unit suites (170/170, exit 0, earlier in this checkpoint); bank strict and final strict (exit 0 each); artwork verify (exit 0); `git diff --check` (exit 0); syntax checks on new scripts (exit 0).

#### Task 13.4 correction: revisit Look Around layout and cockpit-news carryover (cross-browser defect, task stays `[-]`)
**Reported:** the revisit "Explore Elysium" view renders as a narrow strip with clipped copy, the live scene shows behind it, and the pane has the wrong size. It reproduces in Firefox and in Safari on macOS. The revisit view also shows "The ship has news. Return to the cockpit when you are ready."

**Root cause (shared implementation, not browser-specific):**
- `css/discovery.css` already defines `.revisit-explore { position: fixed; inset: 0; z-index: 20; background: #070a24 }`. The revisit route (`js/main.js` `mountRevisit`) never applied that class. It rendered the pane inside a plain `section.screen.glass-panel` with no height. `.explore` is `position: absolute; inset: 0; container-type: size`, so its size came from a zero-height parent. That gave the strip. Nothing covered the page, so the live Three.js backdrop showed (spaceship and planet).
- The in-mission Look Around is correct because it lives in `.mission-stage`, which has a defined height, and `syncScene` covers the scene while the stage is staged. The revisit route did neither.
- The cockpit-news line comes from `needsNudge(s, phase)`: it is true whenever the phase differs from the phase that opened the pane. The revisit pane opens with `openPhase = 'route'`, and its context passes `'revisit'`. The cockpit message therefore always appeared. It is carry-over logic from the mission Look Around and is wrong for the revisit route.

**Changes (minimal, shared layout and rule):**
- `js/main.js` `mountRevisit`: the explore screen uses the existing `.revisit-explore` class (fixed full viewport) and has an `aria-label`. The duplicate heading and "Back to the worlds" button under the pane are removed; the pane's own return control does that job. `coverScene(true)` runs while exploring, and `coverScene(false)` runs on the list.
- `js/explore.js` `needsNudge`: a pane opened from the route (`openPhase === 'route'`) never shows the cockpit nudge. Mission behaviour is unchanged.
- `tests/unit/explore.test.js`: adds the route case to the nudge test.

**Verification:**
- Focused explore, discovery, revisit and Elysium unit suites (12 files): 142/142, exit 0.
- `node --check` on `js/explore.js` and `js/main.js`: exit 0.
- `tests/browser/revisit_explore_check.mjs` (headless Chrome, one completed fixture room, 1440 and 390 px): 6/6 pass, exit 0. The pane fills the viewport, no news line appears, and no page errors occur. Screenshot: `explore-1440.png` shows the full-viewport Twin Falls view with the hotspots and controls in place.
- Fixture: one room `0c1b7827` and two anonymous users (this check only). No AIRLOCK sessions.

**Not verified in this pass:**
- Worlds 1, 3, 4 and 5 in the browser. They use the same container and the same `.revisit-explore` path, but only world 2 was opened in a browser.
- Safari. The Safari run was user evidence and has not been repeated here. The owner should re-check both Firefox and Safari on the new build.
- Mission state, treasure hotspots, discovery state, artwork and ending outcomes were not changed. The unit suites cover the hotspot data and the discovery logic.

#### Lightweight release-readiness checkpoint (verdict: BLOCKED — SPECIFIC RELEASE PREREQUISITE OUTSTANDING)
**1. Automated regression (`npm test` = `node --test`, run once, branch `feature/ending-balance`, HEAD `e896d43`).** Total 627, pass 621, fail 0, skipped 6, exit 0. The 6 skips are the opt-in guard tests that run without credentials or an approved target (none counted as passed). The first run failed with exit 1 (2 failures, 631 total). Root cause: Node's default pattern matches `*_test.mjs`, so three local-cluster harnesses (`conc_test`, `purge_test`, and the submit harness) ran as unit tests. `conc_test` and `purge_test` need the `legacy_fresh` template that `migration_test` creates, and the parallel run started them first (`template database "legacy_fresh" does not exist`). Fix: harness files renamed to `*_check.mjs` (`migration_check`, `concurrency_check`, `purge_check`, `submit_idempotency_check`); README updated to state they run outside `npm test`. No assertion was weakened and no product behaviour changed. Total fell from 631 to 627 because the four harness files are no longer counted as tests.

**2. Security (release-focused, reusing accepted evidence).**
- No credential or key files are tracked. `config.js`, `.env.test` are git-ignored. `git grep` found no JWT, `service_role` value, secret key, private key or password literal in tracked files. The only `service_role` mentions are negative assertions in tests.
- Publicly shipped configuration is the anon key only (client-side, public by design).
- No private answers or sensitive evidence in the repo. Browser and live evidence lives under the OS temp directory (`AIRLOCK_EVIDENCE_DIR`).
- Preview gates (`js/ending_preview_gate.js`, `js/after_hours/preview_gate.js`) allow only local hosts.
- Realtime publication (`sql/02_rls.sql`) is exactly `rooms, players, missions, ships_log_entries, collectibles`. Decisions and AIRLOCK tables are excluded.
- RLS, grants and RPC permissions: no changes in this checkpoint. `sql/09` restates the approved `submit_decision` grants (revoke from public and anon, grant to authenticated). Earlier AIRLOCK privacy, RLS and live evidence is reused.
- `package.json` and `package-lock.json` are unchanged. The browser and local-DB tools use isolated tool directories through env vars and add no production dependency.

**3. Content and artwork.** `bank_check --strict`: exit 0. `bank_check --final --strict`: exit 0, 0 flags. Totals: Romantic 250, Deep 250, Funny 300, Spicy 18+ 250 (1,050). `artwork_baseline --verify`: exit 0 (44 files, 17 SVG builders). Syntax (`node --check`) on all `js/*.js`, `js/*/*.js`, changed tests, scripts and SQL-adjacent `.mjs`: pass. `git diff --check`: exit 0.

**4. Git inventory.**
- Branch `feature/ending-balance` at `e896d43`, 10 commits ahead of `main`, 0 behind.
- `feature/elysium-treasure-overhaul` (`01efb40`) is an ancestor of HEAD, so it needs no merge.
- 22 modified tracked files (about 1,026 insertions, 174 deletions), including `sql/05_after_hours.sql` and the AIRLOCK, explore, main and test files.
- Untracked work to commit: `sql/08_*` (two files; the `_preview` file is read-only and should be committed as documentation only), `sql/09_submit_decision_idempotency.sql`, `js/after_hours/airlock_launch.js`, `tests/browser/`, `tests/local-db/`, `tests/sql/after_hours_acceptance.test.js`, `tests/sql/airlock_live_prereq.js`, `tests/sql/live_submit_repeat_check.mjs`, and the new unit tests under `tests/unit/after_hours_*.test.js`.
- Not for commit: evidence and logs (all under `/tmp` and `AIRLOCK_EVIDENCE_DIR`), `node_modules`, `config.js`, `.env.test`, screenshots of private play, and the isolated PostgreSQL data directory.
- Proposed reconciliation (no action taken): commit in logical groups on `feature/ending-balance`: (a) AIRLOCK SQL and client (`sql/05`, `sql/08`, `sql/09`, `js/after_hours`, `js/api.js`, `js/main.js`); (b) Elysium explore and revisit correction (`js/explore.js`, `js/main.js`, `tests/unit/explore.test.js`); (c) test infrastructure (`tests/local-db`, `tests/browser`, `tests/sql`, `tests/unit`); (d) docs and specs (`tasks.md`, `tasks.meta.json`, `docs/PROJECT_RECORD.md`, `design.md`, AIRLOCK docs). Then merge `feature/ending-balance` into `main` after owner approval. The Elysium branch can be deleted after merge.

**5. Production migration sequence (proposed; production state unknown from the repository).**
Dependencies from the files: `01` schema; `02` RLS, policies and publication (replay-safe: `drop policy if exists`, publication set to the five tables); `03` RPCs (`create or replace` for seven RPCs; its `submit_decision` body is byte-identical to `09`, so a `03` replay does not revert the fix, but it replaces six unrelated RPCs and should not be replayed unless a listed RPC is missing); `04` `compute_ending` (`create or replace`; changes future endings only, stored `ending_code` is kept); `seed_outcomes` (`on conflict`); `05` AIRLOCK tables and RPCs (refused by its own guard once `08` is installed); `06` Elysium tables and RPCs (`if not exists`, policies dropped and recreated); `07` public snapshots (`if not exists`); `08` AIRLOCK category agreement (requires `05`; single transaction; `lock_timeout 5s`; `access exclusive` locks; drops old overloads and triggers; voids unrevealed Spicy rounds, so it changes data); `09` `submit_decision` idempotency (requires `03`).

Sequence by preflight result:
- If AIRLOCK is absent: `01`, `02`, `03`, `04`, `seed_outcomes` if not present, `05`, `08`, then `09` (`09` after `03` and any `03` replay). Elysium `06`, `07` as needed.
- If AIRLOCK `05` present and `08` marker absent: pause traffic, back up, apply `08`, then `09`. Do not reapply `05`.
- If `08` marker present: do not apply `05` or `08`. Apply only `09` if its check fails and `04` if the ending check fails.
- Do not replay `03` unless the preflight shows one of its RPCs missing. `09` is needed only when the production `submit_decision` body differs from the repository body (preflight S6).
- `06` and `07` are required by the current Elysium client; check whether they are applied before deploying the client.

**6. Read-only preflight (run in the production SQL Editor inside `begin read only; ... rollback;`).**
```sql
-- Q1 schema markers
select to_regclass('public.elysium_entitlements') is not null as elysium_06,
       to_regclass('public.elysium_public_snapshots') is not null as elysium_07,
       to_regclass('public.after_hours_sessions') is not null as airlock_05,
       obj_description('public.after_hours_sessions'::regclass, 'pg_class') = 'AIRLOCK category agreement v2' as airlock_08_marker,
       exists (select 1 from information_schema.columns where table_schema='public' and table_name='after_hours_sessions' and column_name='captain_spicy_consent') as spicy_columns;
-- Q2 function state: submit_decision idempotency order (true = sql/09 or equivalent), and compute_ending text for review
select p.proname, pg_get_function_identity_arguments(p.oid) as args,
       case when p.proname = 'submit_decision' then
         strpos(pg_get_functiondef(p.oid), 'select choice into v_stored_choice') < strpos(pg_get_functiondef(p.oid), 'room_not_active')
       end as idempotent_first
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('submit_decision', 'compute_ending', 'set_after_hours_consent', 'set_after_hours_level', 'open_round', 'seal_answer', 'after_hours_reveal', 'airlock_void_interrupted_spicy');
-- Q3 Realtime publication: expect exactly these five tables
select coalesce(array_agg(tablename order by tablename), '{}') as realtime_tables
from pg_publication_tables where pubname = 'supabase_realtime';
-- Q4 grants: expect compute_ending false/false; submit_decision anon false, authenticated true
select has_function_privilege('anon', 'public.compute_ending(uuid)', 'execute') as anon_compute,
       has_function_privilege('authenticated', 'public.compute_ending(uuid)', 'execute') as auth_compute,
       has_function_privilege('anon', 'public.submit_decision(uuid,integer,integer)', 'execute') as anon_submit,
       has_function_privilege('authenticated', 'public.submit_decision(uuid,integer,integer)', 'execute') as auth_submit;
-- Q5 AIRLOCK traffic before quiescence: open sessions and open Spicy rounds
select status, count(*) from public.after_hours_sessions group by status;
select count(*) as open_spicy_rounds from public.after_hours_rounds r
  join public.after_hours_sessions s on s.id = r.session_id
 where s.status = 'active' and r.level = 4 and not r.revealed and not r.skipped;
-- Q6 backup baseline counts (record them before any change)
select (select count(*) from public.rooms) as rooms, (select count(*) from public.after_hours_sessions) as airlock_sessions,
       (select count(*) from public.elysium_entitlements) as entitlements;
```
Only Q2 fields are compared with the repository; Q2 `compute_ending` text must be reviewed against `sql/04`.

**7. Deployment prerequisites.**
- Backup or recovery point confirmed before `08`: dashboard backup or point-in-time recovery, plus a `pg_dump` of the AIRLOCK and submit-related objects if available. Save the current definitions of `submit_decision` and `compute_ending` (`pg_get_functiondef`) outside the repository.
- AIRLOCK quiescence (owner's accepted prerequisite): block new AIRLOCK requests at the client or the edge, wait for outstanding requests to drain (Q5 count and `pg_stat_activity`), then apply `08`. The `08` lock wait is 5 s; a failed attempt changes nothing.
- Coordinated deployment: the new client calls the `08` RPC signatures and Spicy consent. Deploy the database and client together while AIRLOCK traffic is paused. Re-enable AIRLOCK only after the smoke checks pass.
- Post-deployment smoke (manual, no test harness targets production under the target guard): create a room, complete a mission pair, see a revealed result; open AIRLOCK consent and confirm the Spicy confirmation step; Realtime updates for rooms and log; Q1–Q4 results match the expected values.

**8. Recovery.**
- `09` and `04`: re-run the saved function definitions (`submit_decision` pre-correction body; `compute_ending` previous body).
- `08`: no automatic rollback. Restore from the backup, or re-create the saved definitions. The voided Spicy rounds cannot be restored from the database alone.
- If the client was deployed with the database and fails, roll back the client first, then the database if needed, keeping AIRLOCK paused.

**9. Remaining manual release checks (not automated, not claimed as passed):** physical touch devices, audible audio, real GPU rendering. Also owner decisions: `sql/09` production application (owner status: applied to the approved disposable project only), and production state for `04`–`09`.

**Verdict:** BLOCKED — SPECIFIC RELEASE PREREQUISITE OUTSTANDING. Required before release preparation: the owner's Q1–Q6 preflight results for production, the owner's approval of the commit groups and merge plan, and the owner's decision on the backup and AIRLOCK quiescence window. No migration was applied, no commit, push, merge or deploy was made, and no historical fixture was cleaned up.

#### Production database installation (owner-operated; accepted) and deployment preparation
**Production database.** The owner applied these migrations to the production project, the one that is not the disposable testing project. The production project reference is held by the owner and is not recorded in the repository.
- Applied in order: `sql/03_rpc.sql` (full file), `sql/04_compute_ending.sql`, `sql/05_after_hours.sql`, `sql/06_elysium_treasures.sql`, `sql/07_elysium_public_snapshots.sql`, `sql/08_after_hours_category_agreement.sql`.
- Not replayed, with reason: `sql/01` and `sql/02` (all nine core tables, all eight core policies and the exact five-table publication were already present); `sql/09` (superseded because the full `sql/03` carries the identical `submit_decision` body and grants); `seed_outcomes` (80 distinct rows already present).
- Pre-migration findings: five production function bodies differed from the repository (`create_room`, `join_room`, `regenerate_invite`, `submit_decision`, `compute_ending`). The three RPC differences were pgcrypto qualification (`extensions.` prefix missing) and, in `join_room`, the missing post-lock recheck and the `room_not_waiting` guard. Production held an earlier revision; the repository text is the approved one.
- Post-migration verification (owner-run Stage 1 and Stage 2): nine Stage 1 checks passed; 17/17 expected tables present with RLS enabled; 15/15 policies present; 41/41 function checks passed; the Realtime publication is exactly the five approved tables; the AIRLOCK v2 marker, two Spicy consent columns and four security triggers are present; the legacy two-argument `set_after_hours_level` is absent; `submit_decision` matches `sql/03` and `sql/09`; `compute_ending` matches the revised `sql/04`. All gameplay, AIRLOCK and Elysium record counts remain zero. Seed outcomes: 80 total, 80 distinct.
- **Backup.** A pre-migration public-schema database backup was created manually by the owner and stored outside the repository. It has been archive-list verified. It has **not** been restore-tested. Restore testing is an owner-operated item that is not part of this record's verification.
- Accepted: the production database installation is complete. No further migrations or database access are authorised.

**Deployment preparation (on `feature/ending-balance`; not merged, pushed, enabled or deployed).**
- `tests/sql/basic.test.js`: the production reference in the target-guard rejected list is replaced with `https://fictitious-example-project.supabase.co`. The guard and its assertions are unchanged. The focused test (`target guard accepts only local hosts`) passes 1/1. No Git history was rewritten.
- `scripts/build_pages_site.mjs`: builds the Pages artifact from an allow-list of runtime entries (`index.html`, `css/`, `js/`, `assets/`). It validates `SUPABASE_URL` (https, bare Supabase project origin, not the disposable host) and `SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_` format; rejects secret, service-role and JWT-style values). It writes `config.js` into the artifact only, using `JSON.stringify`, with exports `SUPABASE_URL` and `SUPABASE_ANON_KEY` (the names read by `js/api.js`). It never prints values. Post-build checks: top-level entries exactly as expected, SHA-256 identity with the source for every runtime file, dotfiles excluded, no forbidden key material and no disposable host in the artifact.
- `.github/workflows/pages.yml`: deploys on pushes to `main` and manually. Permissions: top-level `contents: read`; build job `contents: read` and `pages: read`; deploy job `pages: write` and `id-token: write`. The workflow reads repository variables `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.
- Local `config.js` (git-ignored, disposable testing configuration) is unchanged (SHA-256 verified).
- Preview modules: retained in the artifact with their existing localhost-only hostname guards. Reason: `js/main.js` imports `after_hours/preview_gate.js`, `vouchers/preview_gate.js` and `ending_preview_gate.js` statically, and the dynamic preview UI imports sit beside them. Removing them needs code changes, which are out of scope for this step.
- Simulation (fictitious values, no Supabase access): the good run produced 211 files (assets 44, css 25, js 140, index.html, config.js). The trailing-space folder `assets/Transitions ` is byte-identical to its source. Ten negative cases (disposable host, secret key, JWT-style key, service-role marker, http, path in URL, non-Supabase host, missing URL, missing key, malformed key) each exit 1 with no value printed. Output inside the repository is refused.
- Workflow syntax: parsed as valid YAML (Ruby psych). Not validated against the GitHub Actions schema, because no linter was installed (no infrastructure added).

#### Production preflight correction (documentation only; supersedes sections 2, 5 and 6 of the release checkpoint above)
**Scope.** Documentation and read-only preflight only. No application, SQL, grant, publication or production change. The four local feature commits are unchanged. Production was not accessed and no migration was applied.

**`sql/03` versus `sql/09` (resolved from the committed files).** The committed `sql/03_rpc.sql` `submit_decision` body was already in the corrected order (stored-decision lookup before the room-status check) from its first commit (`7521efd`). It has never contained the defective ordering. `sql/09` is byte-identical to it (5,639 bytes of function body and grants). So:
- Replaying `sql/03` would install the same `submit_decision` body as `sql/09`. It would not revert the fix.
- `sql/03` still replaces six unrelated RPCs (`create_room`, `join_room`, `regenerate_invite`, `advance_mission`, `add_inside_joke`, `touch_presence`). Do not replay it unless one of them is missing in production.
- The defective body seen in production was therefore not the repository body. It is detected by preflight S6: `body_equals_repository_sql03_and_sql09` is false there.

**Production preflight (`docs/release/production_preflight.sql`).**
- Stage 1 is schema-independent. It names no AIRLOCK or Elysium table in a `FROM` clause. It uses catalogue views, `to_regclass` and `to_regprocedure`, which return NULL rather than failing. It was executed successfully against eight isolated databases: an empty schema, the baseline (`sql/01` to `04` and seed), AIRLOCK `05` only, `05` plus `09`, `05` to `08` (legacy), two partial states, and `05` to `07`.
- Each function is checked for exact body (MD5 of `pg_proc.prosrc` against the body the committed SQL installs, validated on local databases built from the same files), owner, `SECURITY DEFINER`, fixed search path, and grants (`anon`, `authenticated`, `PUBLIC`).
- `submit_repeat_contract_order` requires both markers (`select choice into v_stored_choice` and `room_not_active`) to be found before their order is compared.
- `compute_ending` is checked for the exact body and the three rule thresholds plus the special-collectible metric (`collectible_code in ('emergency_chocolate', 'golden_ticket')`). Logic is also verified on data in stage 2 block 2B: the rules are recomputed independently in SQL for every completed room and compared with `compute_ending()` and the stored `ending_code`.
- Stage 2 blocks are separate. Each runs only when stage 1 row `S8_stage2_to_run` says its tables are present.
- Markers: `sql/08` is recognised by the table comment marker and the two Spicy columns and four triggers. A single table never counts as evidence of an installed migration.

**Migration requirements, decided per migration.**
- Core baseline (`01`, `02`, `03`, `04`, seed): stage 1 `core_state` and `S4`. Reapply only a missing or mismatched object, and only after the owner has reviewed it. Do not reapply `02` or reseed to "refresh" a working baseline: `02` resets the publication to the five approved tables, and seed rows are `on conflict` but are not otherwise intended to change.
- `sql/04`: applies only if `compute_ending` is absent or its body differs. It changes future endings, not stored ones.
- `sql/05`: never run after `sql/08`. Apply only if AIRLOCK is absent and `08` is intended in the same release.
- `sql/08`: single-use. Requires `05`. Voids unrevealed Spicy rounds. Apply only when S5 reads "AIRLOCK sql/05 present, sql/08 not installed". Not guarded against replay; do not rely on the replay behaviour.
- `sql/06` and `sql/07`: apply when S1 or S5 reports Elysium objects missing, and only the missing ones after review.
- `sql/09`: apply only when S6 reads "sql/09 required". Otherwise the production body already equals the repository body.

**Production identification.** The repository does not contain the production project reference. `config.js` is git-ignored and holds only the public URL and anon key. The disposable testing project is `dqzzmdwimuwdtpfpwhcp`. Do not treat any other project as production by default. To identify production: (1) read the `SUPABASE_URL` host that the deployed frontend uses (the `config.js` served by the production site, or the deployment configuration that writes it; never copy the anon key into notes); (2) in the Supabase dashboard, compare that `<ref>.supabase.co` host with each project's Reference ID under Project Settings. The project whose ref matches the deployed frontend is production.

**AIRLOCK maintenance (two cases).**
- AIRLOCK absent (S5 "absent"): no AIRLOCK traffic is possible. Nothing to drain. Confirm S5 before applying `05` and `08` as part of the release.
- AIRLOCK available (`05` present): the frontend pause does not stop existing browser sessions. The enforceable control is database-side grants, which need owner approval. Proposed restriction, not executed: revoke `execute` on the eight AIRLOCK RPCs from `authenticated` and `select` on the four AIRLOCK tables from `authenticated`. The client reads these tables directly in `readAfterHours` (`js/api.js`), so both are required. Grant checks happen per call, so this blocks existing sessions on their next call. Restore with the matching `grant` statements (the same RPC and table list from `sql/05` and `sql/08`). A zero active-backend count (`Q2C`) is a point-in-time observation only: it proves no request is running now, not that none will start. The `lock_timeout 5s` in `sql/08` makes it fail rather than queue behind a straggler.

**Recovery.**
- A failed `sql/08` run is one transaction: an error before `commit` rolls back everything. Check with stage 1 afterwards. In the SQL Editor, run `rollback;` if the editor leaves the transaction open.
- A committed `sql/08` cannot be reversed by a script in the repository. Its voided Spicy rounds and deleted answers are not restorable from the database alone. The owner should take a backup first, and the pre-08 definition capture (below) allows the `sql/05` functions to be reinstated.
- `sql/09` and `sql/04`: reapply the saved definitions of `submit_decision` and `compute_ending` (captured by the preflight output).
- Client rollback is compatible only with a matching database. After `sql/08`, the old client's `set_after_hours_consent` (three arguments) and `set_after_hours_level` (two arguments) calls fail. Roll back the client and the database together, or keep AIRLOCK paused.

#### Task 13.4 closure (owner accepted; task marked `[x]`)
**Final live verification: SQL/09 `submit_decision` idempotency (approved disposable project `dqzzmdwimuwdtpfpwhcp.supabase.co`, host confirmed).** Owner applied `sql/09_submit_decision_idempotency.sql`. Command `LIVE_SUBMIT_CHECK=1 node tests/sql/live_submit_repeat_check.mjs`: S0 pass (fixture room and two anonymous players joined), S1 pass (repeat submits return `already_locked` without error for every mission, before and after reveal), S2 pass (repeat for revealed Mission 5 after completion returns `already_locked`, not `room_not_active`), S3 pass (out-of-range new mission rejected with `wrong_mission`). 4/4 pass, exit 0. Fixture: room `aec8d713` and two anonymous users. The earlier pre-correction run (exit 1, S1 and S2 failing) is preserved above as the reproduction.

**Owner acceptance.** The owner accepted the final integrated browser acceptance (36/36, exit 0), the Revisit Explored Worlds correction, and SQL/09 application. Task 13.4 is complete.

**Integrated acceptance results (preserved):** the Revisit Explored Worlds layout and news-message correction (142/142 focused unit tests, 6/6 Chrome checks, owner visual acceptance); SQL/09 isolated verification (16/16, exit 0) and live verification (4/4, exit 0); integrated treasure run (36/36, exit 0; incoming request banner, accept and server state, refresh, back and forward, detail routes, navigation to the cockpit, Elysium revisit, journal and Captain's Quarters, room-switching isolation, non-member refusal, ending state unchanged, responsive overflow and 44 px checks at 320, 390, 768 and 1440 px).

**Accepted limitations (owner accepted; not recorded as passed):**
- Voucher preview at every responsive width.
- Redemption dialogs at every responsive width.
- Stale-controller stress testing.
- Integrated network reconnect.
- Firefox and Safari automation. Firefox and Safari evidence is owner manual verification only.
- Worlds other than the one checked in the automated exploration run. Owner visual review covers the corrected build.

**Remaining manual release checks:** physical touch devices, audible audio, and real GPU rendering.

**Changed files in this closure:** `.kiro/specs/two-strangers-one-spaceship/tasks.md` (13.4 `[x]`), `docs/PROJECT_RECORD.md`. Working-tree additions from earlier in this checkpoint: `sql/09_submit_decision_idempotency.sql`, `tests/local-db/submit_idempotency_test.mjs`, `tests/browser/ending_acceptance.mjs`, `tests/browser/revisit_explore_check.mjs`, `tests/browser/integrated_acceptance.mjs`, `tests/sql/live_submit_repeat_check.mjs`, plus the exploration correction in `js/main.js`, `js/explore.js` and `tests/unit/explore.test.js`.

**Task status:** 12.2, 12.5, 13.4 and 14 are `[x]`.

#### Task 13.4 closure checkpoint: exploration acceptance and integrated treasure run (historical record)
**Owner acceptance: revisit Explored Worlds rendering defect (accepted).** The owner inspected the corrected build manually and accepted it. Evidence preserved from the correction:
- Shared layout root cause identified: the revisit explore pane rendered inside a plain glass section without a defined height, so `.explore` collapsed to a strip, and the live scene showed behind it.
- The existing full-viewport explore class (`.revisit-explore`, `css/discovery.css`) is applied to the revisit explore pane.
- The underlying spaceship scene is covered while exploring (`coverScene`) and restored on the worlds list.
- The incorrect cockpit news message is removed for route-opened panes (`needsNudge`).
- 142/142 focused unit tests passed (12 files, exit 0).
- 6/6 headless Chrome checks passed (`tests/browser/revisit_explore_check.mjs`, exit 0). Those checks covered one completed room at 1440 and 390 px, the Twin Falls view, and the absence of the news line. No other viewport and no other world was checked in a browser.
- Owner visual acceptance received. Worlds other than the one checked, and Safari, are covered only by the owner's manual review, not by any recorded automated run.

**SQL/09 status (`submit_decision` idempotency): pending owner confirmation.** The owner has not confirmed that `sql/09_submit_decision_idempotency.sql` was applied to `dqzzmdwimuwdtpfpwhcp.supabase.co`. The live check was not run, because running it before confirmation could not show whether the correction is in place. Post-application command when confirmed: `LIVE_SUBMIT_CHECK=1 node tests/sql/live_submit_repeat_check.mjs`, expecting S0–S3 pass and exit 0. The local isolated verification (16/16, exit 0) stands.

**Integrated treasure run (`tests/browser/integrated_acceptance.mjs`, headless Chrome): 36/36 pass, exit 0 on the final run.** Setup through RPCs: a completed room, one discovery (`whispering_seed`), and one request from the captain. The browser checks are assertions on visible text, routes and server state, not on internal sequencing.
- Incoming requests: the banner shows on the cockpit for the partner (N1). Opening it reaches the incoming treasure in the chest (N2). The accept action is offered (N3). The server records the captain entitlement as accepted (N4). After refresh the request is no longer incoming (N5). Back and forward keep the chest route (N6). No page errors (N7).
- Captain status and navigation: the accepted status shows on the card (C1). Detail renders with its return control (C2). Detail survives refresh (C3). Back returns to the list (C4). Forward returns to detail (C5). The cockpit, Elysium revisit, journal and Captain's Quarters routes each load without error (X-checks).
- Cross-feature isolation: ending code and room status are unchanged by treasure actions and navigation (I1).
- Room switching: room B shows no room A card or banner (R1, R2). A non-member is refused room A content (R3).
- Responsive at 320, 390, 768 and 1440 px: no horizontal overflow on the chest list or detail (P-checks). Chest controls are at least 44 px (numeric check). No page errors. Screenshots: `chest-320.png` read and checked. It shows the Ship's Log chest with the filter pills wrapping and no clipped text.
- Defect in the first run, fixed in the test: N1 sampled the banner before the async incoming list loaded (a test-timing defect, not an app defect). The script now waits for the banner. The first run was 35/36 with that single failure; the final run is 36/36.

**Not covered by this run (not repeated, or not in the required scope):**
- Redemption request-to-fulfilment lifecycle and its status changes beyond accept: accepted in 13.3 (live checks A–J).
- Voucher preview and redemption dialog layouts at four widths: not checked in this run. The earlier 13.2 voucher exports remain the reference.
- Stale-controller stress and network reconnect: not exercised by this run. Only refresh and history navigation were tested.
- AIRLOCK isolation: the ending-state check covers treasure and navigation effects. The full AIRLOCK suite is not repeated.

**Fixtures created in this checkpoint (approved project, disposable):** two runs, each creating a completed room (A), an outsider's room (B), and three anonymous users. Four rooms and six anonymous users in total. The first run aborted after creating its fixtures. No AIRLOCK sessions were created. No bulk cleanup was done.

**Changed files in this checkpoint:**
- New: `tests/browser/integrated_acceptance.mjs`.
- Earlier correction (already recorded): `js/main.js`, `js/explore.js`, `tests/unit/explore.test.js`, `tests/browser/revisit_explore_check.mjs`.
- `docs/PROJECT_RECORD.md`: this checkpoint.
- No product code, artwork, question content, rewards, mission content, ending balance, cinematics or database objects were changed in this checkpoint.

**Checks run in this checkpoint:** integrated browser run, final: 36/36, exit 0. `node --check` on the new script: exit 0. Bank strict: exit 0 (earlier in this checkpoint). Artwork verify: exit 0 (earlier). `git diff --check`: exit 0 (earlier).

**Cross-browser:** no new Firefox or Safari automation was installed. Firefox and Safari evidence is the owner's manual verification (exploration and Treasure Chest). Physical touch devices, audible audio and real GPU rendering remain manual release checks. Safari and Firefox were not automated in this checkpoint.

**Task 13.4 closure recommendation:** BLOCKED — SPECIFIC REQUIRED VERIFICATION OUTSTANDING. The blocker is the owner's confirmation of `sql/09` application and, after that, the post-application live `submit_decision` check (expected S0–S3 pass, exit 0). The remaining items above are optional limitations unless the owner wants them tested before release.

## Task 12.2 content revision, stage 1 of 4: authored question bank (architecture only; task 12.2 stays OPEN)

**What the user said.** They reviewed generated AIRLOCK output and rejected the writing: questions read as fragments with interchangeable slogans in front and situations bolted on behind, they were repetitive and abstract, the Spicy tier was mild, and the pool-size figure we reported did not match how it felt in play.

**Root causes (confirmed by reading the code).**
1. *Slogan and suffix composition.* `grammar.js` held per-category `openers` ("For the record, this is about care.", "Keep it specific.", "No performance required.", "Take the honest route.", "The committee has requested honesty.", "Confidential, allegedly.", "No dignity points are awarded.", "Bold, kind, and optional.", "For consenting adults only.", "Say yes only when you mean yes.", and others) and `settings` ("on an ordinary Tuesday", "during a quiet evening", "alone at home", "during a very serious workday", "in the kitchen", "at home with the door closed", "while imagining the next few years", "in a private cabin with an easy way to pause", and others). `generator.js` multiplied card x setting x opener.
2. *Fragment stems.* The cards were short stems with `{setting}` slots, not written questions, so the slot often produced awkward or illogical sentences.
3. *Fabricated uniqueness metric.* `estimateSpace` and the fingerprint (`category:format:family:core:setting:vN`) counted every opener/setting combination as a distinct question. Different fingerprints were the same question with different decoration.
4. *Mild Spicy vocabulary.* `validate.js` blocked `explicit_anatomy` and `explicit_act` terms in every category and mode, and the tier design (SD-12 "never graphically explicit") assumed that ceiling, so no direct adult question could be written or pass the validator.

**New architecture (hybrid, authored).**
- `js/after_hours/bank/` (`romantic.js`, `deep.js`, `funny.js`, `spicy.js`, `index.js`): one authored entry per question `{ id, category, topic, family, format, title?, description?, question, options, shuffle, starter?, timerSeconds?, allowsFreeText?, placeholder? }`. Ids are stable and never reused (`rom-001`, `dep-001`, `fun-001`, `spi-001`). Formats: `choice`, `nhie`, `scenario`, `black_box`, `hold_breath`. Scenario descriptions are authored paragraphs of 60-120 words. NHIE options are `['I have.', "I haven't."]`; the Spicy interest scale is fixed order (`shuffle: false`). `bank/index.js` validates every entry with `validateEntry` and the bank with `bankDuplicateIssues`; invalid entries are left out of `BANK` and listed in `BANK_ISSUES` (the tests require it to be empty).
- `generator.js` keeps `generate(seed, round, category, pressure, history, previousReveal?, salt?)` but only *selects*: unused entries (by id), tiers that avoid the last 6 topics, the last family and back-to-back wildcard formats, a seeded weighted pick favouring unused topics, and a per-question seeded option shuffle (never for scales, NHIE or black box). Fingerprint is `q:<id>` (for example `q:rom-001`), which satisfies the SQL pattern `^[a-z0-9:_-]{8,128}$` (checked against `sql/05_after_hours.sql` in a test). Selection does not depend on pressure.
- *Honest exhaustion.* When every question of the category is in the room's history, `generate` returns `{ exhausted: true, category, text: 'You have seen every question in this category. Pick another category or end the session.', options: [], skipAllowed: true, fingerprint: null }`; nothing is fabricated. Client: `categoryExhausted` feeds `airlock_view.js` (`view.exhausted`, `canOpenNext` false, `canSwap` false when no question would remain), `airlock_ui.js` shows `#airlock-exhausted`, and `airlock_controller.js` never opens a round from an exhausted plan.
- *Follow-ups* are optional authored conversation starters (`followup.js`): consent only, never after black box, the entry's `starter` when present, otherwise one of five neutral lines chosen deterministically. Fingerprint `fu:<id>`. Players' own words are no longer quoted back.
- *Removed:* `grammar.js`, prefix/suffix composition, `estimateSpace`, the combinatorial fingerprint parser, token-window near-duplicate machinery. `dedupe.js` now holds stable-id helpers and bank-time duplicate checks (duplicate ids, identical question text, identical answer sets on `choice` questions, Jaccard >= 0.6 semantic duplicates).
- *Stage 1 content:* 2 tiny entries per category marked `placeholder: true` (plumbing only; they cover choice, NHIE, scenario, black box, hold breath and the Spicy scale). Stages 2-4 replace them.

### Scope_Decision SD-13: Spicy 18+ direct adult terminology (APPROVED by the user's explicit direction)
- **Direction.** Spicy 18+ uses direct, anatomically appropriate adult terminology and covers masturbation, oral sex, positions, toys, edging, orgasm, roleplay, consensual dominance/submission and strip poker. The writing is informative, not an erotic narrative.
- **Refines SD-12.** The SD-12 ceiling "never graphically explicit" is replaced by: no pornographic narrative or descriptions written for arousal. Still never: minors or age ambiguity, non-consent or coercion, violence or injury, bestiality, incest, illegal content, humiliation or degradation of a person, real-person details, required substances.
- **Implementation (`validate.js`).** Validation is category- and mode-aware. The `explicit_anatomy`, `explicit_act` and new `power_play` (obey/submit/submission/beg) rule groups are skipped only for category `spicy_18` in the authored modes (`authored`, `scenario`, `option`). They stay blocked in romantic/deep/funny and in every player-written mode (Manual Override and fragments stay conservative). The hard denylist (minor_or_age, nonconsent_coercion, violence, humiliation_hate, substances_illegal, real_person) applies to every category and mode. Two small additions: `vibrator(s)`/`dildo(s)` joined `explicit_act`, and "could not say no"/"cannot say no" joined the non-consent list.
- **Structural checks for entries (`validateEntry`).** No banned prefix slogan or suffix phrase (lists in `validate.js`), no short-sentence slogan opener, question complete and ending in `?` (NHIE: "Never have I ever ..." ending in `:` or `.`), no unfilled slots, scenario title plus a single-paragraph description of 60-120 words, 2-5 unique non-empty options, fixed order for scales/NHIE/black box, spaceship terms in at most 15% of a category. Whether a question is good, fair or funny cannot be tested automatically; only structure is tested.
- **Open item.** The consent notice and category blurb in `quarters_view.js` still say "never graphic". They need a copy decision before Spicy content is written (stage 2); not changed in stage 1 because they are player-facing gameplay copy.

**Dev preview.** Tabs, controls, batch, history and the localhost gate are unchanged. Added: nine rating buttons per question (Love it, Acceptable, Too boring, Too abstract, Too repetitive, Not funny enough, Too mild, Awkward wording, Reject) plus optional notes, kept in memory and in one preview-only `localStorage` key (`airlock_preview_review_ratings_v1`; `preview_review.js`, no network, never answers); a *Pilot review* mode listing every bank entry of the category with Read more/less and the rating controls; *Export pilot (Markdown)* and *Export my ratings (JSON + Markdown)* (Blob download, clipboard fallback; Spicy is left out of the pilot export until the local 18+ confirmation). `node scripts/export_pilot.mjs` writes `docs/AIRLOCK_PILOT_QUESTIONS.md`. `node scripts/replayability.mjs` reports per category: authored questions, topics, scenario cards, topic repetition over 100 simulated rooms, in-room repeats, identical answer sets, exact and semantic duplicates, format mix and the exhaustion round. It makes no fingerprint-count claims.

**Authoring workflow (stages 2-4).** Write entries straight into `bank/<category>.js` (next free id, never reuse or renumber); run `node scripts/export_pilot.mjs`; review in `?preview=airlock` Pilot review or in the Markdown; rate with the controls and export ratings; revise by editing the entry text but keeping its id (an id change is a new question). Run `node --test`; `BANK_ISSUES` must be empty. Remove `placeholder: true` entries when real ones exist.

**Tests.** `tests/unit/after_hours_generator.test.js` rewritten (19 tests); the obsolete combinatorial assertions (fingerprint-space size, `estimateSpace`, opener/setting composition, near-duplicate windows, long uniqueness walks) were deleted with the code they covered. New `tests/unit/after_hours_replayability.test.js` (1). `after_hours_preview.test.js` gained 2 tests and two assertions changed for the 2-entry bank (history length, batch start). `after_hours_airlock.test.js`: the four tests that needed a free-text round now open it through a Manual Override round (`openFreeText`), because the bank no longer produces free-text questions; assertions unchanged. Full `node --test`: **370 tests, 368 pass, 0 fail, 2 skipped** (baseline 363 / 361 / 2). `node --check` on every changed module and script passed; `git diff --check` clean; security grep shows no new `innerHTML`, inline style or `service_role` hits.

**Not Tested.** Browser rendering of the new review controls and pilot list, a live two-player room with the new fingerprints and the exhausted message, real devices. SQL unchanged and not re-run.

**Model note.** The model that executes this work is chosen by Kiro (the session shows *Auto*); the agent cannot switch it. For stages 2-4 (the actual writing) it is worth manually selecting the strongest creative-writing model available in Kiro's model picker before starting each stage.

**Stage 2 should author:** Romantic and Spicy 18+ (replace `rom-001/002` and `spi-001/002`; keep `rom.`/`spi.` topic prefixes), each with a spread of topics and families, scenario cards of 60-120 words, NHIE items, the interest scale where suitable, optional starters, and no more than 15% spaceship references. Task 12.2 is NOT complete.

## Task 12.2 content revision, stage 2 of 4: Romantic and Deep pilot banks (task 12.2 stays OPEN)

**Done.** `js/after_hours/bank/romantic.js` and `deep.js` now hold 30 authored choice questions each (the stage 1 placeholders are gone). Romantic: 8 benchmark questions verbatim plus 22 new, 30 distinct topics, 19 families (affection, service, sleep, outings, comfort, messages, travel, celebration, routines, home, reunion, distance, care, companionship, humour, appreciation, reassurance, thoughtfulness, dates, words). Deep: 10 benchmark questions verbatim plus 20 new, 30 distinct topics, 25 families (identity, places, self, connection, childhood, being-seen, trust, future, family, dreams, regrets, unsaid, achievements, friendship, love, choices, growth, misunderstood, safety, memories, strengths, joy, influences, being-understood). Zero spaceship references in both. Benchmark questions are capitalised at the start; wording and options are otherwise verbatim.
**Workflow.** Wrote all 60 in one pass, then reread each against: would a partner want to know this, specific rather than abstract, options distinct, no slogans/suffixes/therapy-speak, would it start a conversation. Reworded vague options, removed "child" (blocked word) and "guess" (blocked prediction term).
**Validator change (needs your approval, flagged).** Two benchmark questions could not pass the stage 1 word lists: dep-005 ("younger") matched `young\w*` (minor_or_age) and dep-008 ("hurt me") matched `hurt\w*` (violence). The lists were narrowed in `js/after_hours/validate.js`: `young\w*` became `young(?:ster\w*)?`; `hurt\w*` became `hurt(?:s|ing)? (?:them|him|her|you|someone|anyone|people|others)`. "Hurt" aimed at another person, "kill", "abuse", "child", "kids", and the rest of the hard denylist are unchanged. Revert if you prefer to reword the two benchmarks instead.
**Tests.** New `tests/unit/after_hours_pilot_bank.test.js` (6 tests: counts, topics, families, benchmarks verbatim, option sets, slogans/suffixes/therapy-speak). Stage 1 tests that relied on placeholder entries were adjusted, not weakened: scenario fixtures now come from the Spicy placeholder, the NHIE validator test uses an inline fixture, the preview batch size follows the bank size, and the Read more/less check runs only when a long description exists. Export regenerated: `docs/AIRLOCK_PILOT_QUESTIONS.md`.
**Not Tested.** Browser rendering of the new lists, live rooms. Quality of the writing is for you to judge in Pilot review.

## Task 12.2 content revision, stage 3 of 4: Funny pilot bank (task 12.2 stays OPEN)

- **Done.** `js/after_hours/bank/funny.js` now holds 30 authored entries (`fun-001..030`, 30 distinct topics): 14 Never Have I Ever (verbatim clauses, fixed options `I have.` / `I haven't.`), 14 multiple choice (8 benchmark questions plus 5 new, plus the one AI-report question), 1 black box and 1 hold breath. One entry mentions the spaceship (the AI habit report). No prefixes, suffixes or slogans; the two placeholders are gone.
- **Wording deviations (deliberate).** Benchmark options are capitalised at the start. "Which minor inconvenience" became "Which tiny inconvenience" because the hard validator rule `minor_or_age` rejects the word "minor". Validator rules were not changed.
- **Tests.** One additive test in `tests/unit/after_hours_pilot_bank.test.js` (counts, NHIE options, wildcards, spaceship limit, benchmark items, banned phrases). `docs/AIRLOCK_PILOT_QUESTIONS.md` regenerated.
- **Not Tested:** whether the humour lands; that is a human review in the dev preview.
## Task 12.2 content revision, stage 4 of 4: Spicy 18+ pilot bank (task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/spicy.js` now holds 30 authored entries (`spi-001..030`, 30 distinct topics, 26 distinct families); the stage 1 placeholders are replaced (the two placeholder ids were reused, as in stages 2-3, since they never shipped). Formats: 20 scenario cards (60-120 word single paragraphs; counts 76-97), 5 short choices, 5 Never Have I Ever. Direct adult terminology, factual and nonjudgmental, no erotic narrative, no disclaimers or consent slogans in any text.
- **Titles (scenario):** Being Watched; Edging; Strip Poker; Sexual Positions; Oral Sex Preferences; The Unspoken Fantasy; Sex Toys; Mutual Masturbation; Watching a Partner; Masturbation in a Relationship; Orgasm Preferences; Power Exchange; Playing a Character; Adult Games; Sensory Play; Talking During Sex; Still on the List; After Trying It; Saying It Out Loud; How Preferences Change.
- **Families:** being-watched, edging, strip-poker, positions, oral-sex, fantasy, sex-toys, mutual-masturbation, watching-partner, masturbation, orgasm, power-exchange, roleplay, erotic-games, sensory, communication, curiosity, already-tried, fantasy-sharing, change-over-time, initiation, novelty, fantasy-vs-reality, leading, desire, self-discovery.
- **Benchmarks.** Being Watched and Edging use the exact interest scale (shuffle off). Strip Poker, Positions, Oral Sex, The Unspoken Fantasy use the exact options given; Sex Toys uses bespoke comfort options. All five NHIE statements are present with `I have.` / `I haven't.`. Mutual masturbation, roleplay and sensory play ask "what/which" questions with bespoke options instead of the scale, because several scale entries trip the bank's semantic-duplicate check (shared scale tokens push Jaccard above 0.6) and the dedupe rules were out of scope.
- **Deviations from the brief (deliberate).** The brief listed 8 short choices plus 5 NHIE, which cannot coexist with at least 20 scenarios in 30 entries, so 5 choices were kept (initiating, familiar vs different, imagination vs real life, lead/follow/alternate, feeling desired). "Introducing sex toys" is covered by the Sex Toys card, "discussing a never-shared fantasy" became the scenario Saying It Out Loud, and the spontaneity choice was dropped. Wording was kept clear of "guess" and "predict" because the generator test's prediction-term regex matches substrings.
- **Validator changes: none.** No legitimate wording was rejected, so `js/after_hours/validate.js` is unchanged. The SD-13 relaxation (anatomy, act and power-play word groups skipped for authored spicy_18 text only) still applies; those words stay blocked in other categories, Manual Override and fragments.
- **Tests (additive, `tests/unit/after_hours_pilot_bank.test.js`, 6 new).** Counts, 30 topics, >= 20 scenarios, >= 20 families, 60-120 words, exact scale, benchmarks verbatim, no slogans or consent phrases, mood-only topics under 10%, hard denylist across all categories and modes, anatomy allowed only in authored spicy_18 text. `docs/AIRLOCK_PILOT_QUESTIONS.md` regenerated.
- **Checks.** `node --test tests/unit/*.test.js`: 378 tests, 378 pass (note: on Node 24, pass a glob; the directory argument `tests/unit` is treated as one failing test). `node --check` and `git diff --check` clean; the security grep only shows pre-existing comments and CSS custom-property writes.
- **Layer A (approved throwaway project), run one file at a time, 90 s apart:** `tests/sql/basic.test.js` 2 pass, 1 skip (the no-credentials guard); `tests/sql/after_hours.test.js` 1 pass, 1 skip (same guard). No rate limit this time; the earlier failure was not reproduced (cause not established, so not claimed fixed).
- **Observed flake, unrelated to this change.** `tests/unit/cockpit.test.js` (untracked, SD-11) hung once or twice in a full run ("Promise resolution is still pending") and passed in other runs. Not investigated here.
- **Not Tested:** browser rendering of the new cards, live two-player rooms with Spicy content, and whether the writing reads well (human review in Pilot review).

## Task 12.2 editorial revision, Pass B of 2: Spicy 18+ rewrite and revision documents (task 12.2 stays OPEN)
- **Editorial feedback received (Actual, from the user).** Ratings: Romantic 8.5, Deep 8, Funny 9, Spicy 5.5. The Spicy problem was voice: every description defined the act, said "some people enjoy it, others do not", reassured beginners and ended on a broad preference question, so the cards read like a sex-education article. The eligibility and consent screens already exist, so card copy must not keep telling players their preferences are valid.
- **Pass A (done earlier, summarised here).** Dedupe fix: the standard scales (interest scale, Never Have I Ever, Yes/No) are exported from `js/after_hours/scales.js` and `dedupe.js` no longer treats cards that share one as duplicates or semantically close. Romantic, Deep and Funny were revised, and the user's benchmark questions and answers were restored verbatim (full stops included). The 120-card BEFORE snapshot was taken before any Pass A edit (`/tmp/airlock_pilot_before.json`, outside the repo).
- **Pass B, `js/after_hours/bank/spicy.js`.** 30 entries, 30 topics, 27 families (being-watched, edging, strip-poker, positions, oral-sex, fantasy, sex-toys, mutual-masturbation, watching-partner, masturbation, orgasm, power-exchange, roleplay, erotic-games, sensory, communication, foreplay, location, fantasy-sharing, change-over-time, initiation, novelty, fantasy-vs-reality, messages, desire, asking, curiosity). 20 scenario cards (30-130 word single paragraphs, 31-57 words in practice), 5 short choices, 5 Never Have I Ever. All reassurance, definition and "some people... others" sentences were removed and not replaced. Ids spi-001..030 and the preview/feedback controls are unchanged.
- **Cards revised, by the user's list.** Description-only rewrites: spi-001, 002, 003, 005, 008, 009, 012, 015. Question and answers reworked to a specific preference: spi-004 (position types), spi-007 (ways of using a toy together), spi-010 (openness only; frequency and privacy no longer mixed; retitled Solo Time), spi-011 (four non-overlapping orderings; retitled Orgasm Order), spi-013 (which roleplay scenario). Replaced concept: spi-017 (The Slow Build), spi-018 (Beyond the Bed), spi-024 (After-Dark Messages; replaces lead/follow/alternate, which overlapped spi-012). spi-020 converted to a short question (same question and answers). Confessions made specific: spi-027 (asking for something I expected a no to; new topic and family), spi-029 (ruled it out, tried it once, changed my mind). Every id on the list changed; none was left unchanged.
- **Deviations.** (1) spi-020 became a short question, so spi-024 (a weaker short question) became a scenario to keep 20 scenarios. (2) spi-006, 014, 016 and 019 were not on the list but contained reassurance or "some... others" framing, so they received hygiene edits (questions and answers unchanged). (3) spi-010 keeps only the openness aspect; the frequency aspect was dropped rather than moved, because no card was free to take it. (4) The roleplay answers use pairings the user suggested (boss and assistant, doctor and patient) plus strangers at a bar and old flames; teacher and student was left out as age-ambiguous. (5) spi-005's question stays as the generic "Which best describes my personal preference?" (kept on request); the title and description carry the topic.
- **Validator change (spicy_18 only).** `js/after_hours/validate.js` gained `SCENARIO_WORDS` and `scenarioWordRange(category)`: scenario descriptions are 30-130 words in spicy_18 and still 60-120 elsewhere (applied in `validatePrompt` scenario mode and `validateEntry`). No other rule changed; the SD-13 relaxation and the hard denylist are untouched.
- **Tests.** `after_hours_pilot_bank.test.js`: the 60-120 test became 30-130 plus at least 20 scenario cards with a title, a real description and a question; added a banned reassurance and "some people" scan, a revised-cards test, an answer-choice scan over all 120 cards (no repeated option inside a card, no two options above 0.6 content-word Jaccard) and a test that the pilot export uses the revised bank; benchmarks and NHIE lists updated to the kept cards. `after_hours_generator.test.js`: the word-count assertions use `scenarioWordRange`, plus a lower-bound check. Hard denylist and category-awareness tests are unchanged.
- **Answer-choice scan, all 120 cards.** No exact duplicate options. With the dedupe tokenizer (content words of 4+ letters) no pair exceeds 0.6. With a raw all-words tokenizer one pair exceeds it: spi-021 ("I prefer to initiate" vs "I prefer my partner to initiate", 0.67). It is a genuine contrast (who initiates), so it was left unchanged.
- **Checks (Actual).** Focused run (pilot bank, generator, dedupe, preview): 52 tests, 52 pass. `node --test tests/unit/*.test.js`: 387 tests, 387 pass (Pass A: 383). `node --check` on `validate.js`, `spicy.js` and `scripts/export_pilot.mjs` and `git diff --check` clean; the security grep found nothing in `js/after_hours`. No live Supabase test was run.
- **Deliverables.** `docs/AIRLOCK_PILOT_QUESTIONS.md` regenerated with `scripts/export_pilot.mjs` (the preview and the export import the same `bank/index.js`, now covered by a test). New `docs/AIRLOCK_PILOT_REVISIONS.md`: BEFORE and AFTER for the 57 changed cards (Romantic 15, Deep 17, Funny 2, Spicy 23), a one-line note each, and unchanged ids per category.
- **Model note.** The session context now reports Claude Sonnet 5.5 as the current model. Whether sub-agents run on that model cannot be verified from the agent, so no model switch is claimed.
- **Not Tested:** how the new cards read to players (human review in Pilot review), browser rendering, and live two-player rooms with Spicy content. Task 12.2 stays open; no other task was marked complete.

## Task 12.2 full-bank expansion, step 0: technical prep (task 12.2 stays OPEN; no questions written)
- **Targets.** Romantic 250, Deep 250, Funny 300, Spicy 18+ 250 (1,050 total). The pilot holds 30 per category. Exported from `js/after_hours/bank/index.js` as `BANK_TARGETS`, `PILOT_COUNTS`, `bankProgress()`, `bankProgressProblems()` and `BANK_PROGRESS`.
- **Black Box fix.** `generator.js` hard-coded `mutualReveal.yesIndex: 0`. Now `mutualRevealFor(options)` computes `yesIndex` from the options as shown (and adds `yesText`), `optionsFor` never shuffles a `black_box`, and the validator requires a black box to be exactly Yes and No in either order (`options:black_box_yes_no`). The client already compared answer text; `bothYes` in `airlock_controller.js` now uses the shared `isAffirmative` from `scales.js`. Regression tests in `tests/unit/after_hours_bank_targets.test.js`: every black box card over 100 seeds, both option orders, and the sealed-answer text through `sealPayload` and `bothYes` for all four answer pairs.
- **Batch structure.** `bank/<category>.js` stays the public module and composes `bank/<category>/pilot.js` (the 30 existing cards moved verbatim) plus later `b01.js`, `b02.js`, ... through `bank/batches.js` (`collectBatches`, sorted by id number). `bank/index.js` collects, validates and exports the same shape as before. Check: `RAW_BANK` and `BANK` serialised to JSON before and after the move are byte-identical. New ids continue at `rom-031`, `dep-031`, `fun-031`, `spi-031` (zero-padded to 3 digits).
- **Target-aware tests.** Count-based pilot assertions in `after_hours_pilot_bank.test.js` now read the pilot slice (ids 001-030); every structural and wording rule still runs over all cards. The default run asserts pilot count <= count <= target. `AIRLOCK_EXPECT_FINAL=1 node --test tests/unit/after_hours_bank_targets.test.js` asserts exact targets and fails until the bank is complete (confirmed: it fails now). Added tests: scenario fields only in spicy_18, no `placeholder`/`todo`/`lorem`, unique ids, contiguous zero-padded ids, batch ordering.
- **Editorial checker (dev-only).** `node scripts/bank_check.mjs [--final] [--strict]`: count vs target, format counts, family concentration (flag above 12%), identical and near-duplicate questions (token Jaccard 0.6), duplicate topics and bespoke option sets, repeated options and option pairs over 0.6, banned slogans/suffixes, therapy-speak (romantic, deep) and reassurance phrases (spicy), US spellings (allowlist `BENCHMARK_IDS`: the 27 approved benchmark cards), placeholder markers, spaceship share (note above 10%, flag above 12%). Exits 1 on hard errors. `node scripts/bank_batch_report.mjs --since rom-030 [--since dep-030 ...]` (or `--since 30`) prints only newer cards. Current pilot: no hard errors; two flags, Funny families `phones` and `social-awkwardness` at 4/30 (13.3%), left as approved.
- **Checks (Actual).** Focused bank, dedupe, preview, generator and replayability tests pass; `node --check` on every changed file and `git diff --check` clean; `node --test tests/unit/*.test.js`: 401 tests, 401 pass (was 387). No gameplay, SQL, asset, dependency or preview-behaviour change; no live Supabase tests.
- **Not Tested:** browser rendering and live rooms. Task 12.2 stays open.

## Task 12.2 full-bank expansion, Romantic batch 1 of 4 (rom-031..rom-085; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/romantic/b01.js` holds 55 new cards (`rom-031..085`, 55 distinct topics, 24 family slugs), registered in `bank/romantic.js`. The pilot file is untouched. Romantic is now 85 of 250. New shared guides: `docs/AIRLOCK_AUTHORING_GUIDE.md` (schema, writing rules, answer-choice rules, banned phrases, voice by category, formats, workflow, check commands) and `docs/AIRLOCK_TOPIC_PLAN.md` (Romantic plan for all 250 cards: 20 required families plus a capped care cluster, batch allocation 1-4; Deep, Funny and Spicy sections are placeholders).
- **Family counts (new cards, equal to the plan).** chemistry 3, flirting 4, first-impressions 2, dates 4, surprises 3, affection 3, closeness 3, distance 3, reunion 2, travel 3, traditions 2, milestones 2, future 2, gifts 2, preferences 3, gestures 2, moments 2, domestic 2, playful 2, compliments 2, care 1, comfort 1, reassurance 1, companionship 1. Largest slug in the category so far: travel 6 of 85 (7.1%). Care cluster (care, comfort, reassurance, companionship, service) is 4 of the 55 new cards.
- **Formats.** 52 choice (all four options) and 3 hold_breath (15 s: rom-036, 045, 059). No black_box (none planned before batch 3). 18 cards carry a conversation starter. Zero spaceship terms.
- **Deviations from the plan.** None in counts. The plan examples were treated as angles, not a list; "first message" and "time zones" were left for later batches.
- **Quality loop.** `bank_check.mjs`: no hard errors (the two flags are the existing Funny pilot families). Family counts compared with the plan by script. A cold reread changed five cards: rom-031 (tense and wording), rom-035 (a harsher option softened), rom-044 (a vague option made concrete), rom-057 (an option that repeated rom-054), rom-077 (clumsy option). Checked by script: no option reused anywhere in the category, question overlap with the pilot at most 0.56 on raw words (well under the 0.6 gate on content words), and no US spellings.
- **Checks (Actual).** Focused run (pilot bank, bank targets, dedupe, preview, generator, replayability): 67 tests, 67 pass. `node --check` on `b01.js` and `romantic.js` and `git diff --check` clean. The full suite was not run, and no live Supabase test was run.
- **Model note.** The agent cannot verify which model executed this batch (the orchestrator or session picks it), so no model claim is made.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the humour and warmth land is for human review in Pilot review.

## Task 12.2 full-bank expansion, Romantic batch 2 of 4 (rom-086..rom-140; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/romantic/b02.js` holds 55 new cards (`rom-086..140`, 55 distinct topics, 24 family slugs), registered in `bank/romantic.js`. The pilot and batch 1 files are untouched. Romantic is now 140 of 250.
- **Family counts (new cards, equal to the plan row for batch 2).** chemistry 3, flirting 3, first-impressions 2, dates 3, surprises 3, affection 2, closeness 2, distance 3, reunion 2, travel 3, traditions 2, milestones 3, future 3, gifts 2, preferences 3, gestures 2, moments 2, domestic 3, playful 3, compliments 2, care 1, comfort 1, reassurance 1, service 1. Care cluster (care, comfort, reassurance, companionship, service) is 4 of the 55 new cards and 13 of the 140 so far (9.3%; plan ceiling 20 of 250).
- **Formats.** 52 choice (all four options) and 3 hold_breath (15 s: rom-090, 097, 127). No black_box. 17 cards carry a conversation starter. Zero spaceship terms. Question openings: If 14, How 10, Which 8, When 8, What 7, Where 2, On 2, one each of Who, Over, At, After.
- **Deviations from the plan.** None in counts. "First message" (first-impressions) and "time zones" (distance), left open by batch 1, were used here. Angles used instead of plan examples: a stargazing card for closeness, a "who pays" card for dates, a power cut and a sunrise after a night out for moments.
- **Quality loop.** `bank_check.mjs`: one hard error on the first run (rom-102, two options over 60% overlap), fixed; then no hard errors (the two flags are the existing Funny pilot families). A cold reread rewrote four cards: rom-111 (awkward "on walking into"), rom-125 (clumsy question), rom-126 (an option that was not a thing to lend), rom-140 (the question said meal but one option was a drink).
- **Checks (Actual).** Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass. `node --check` on `b02.js` and `git diff --check` clean. The full suite was not run, and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the humour and warmth land is for human review in Pilot review.
## Task 12.2 full-bank expansion, Romantic batch 3 of 4 (rom-141..rom-195; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/romantic/b03.js` holds 55 new cards (`rom-141..195`, 55 distinct topics), registered in `bank/romantic.js`. The pilot, batch 1 and batch 2 files are untouched. Romantic is now 195 of 250.
- **Family counts (new cards, equal to the plan row for batch 3).** chemistry 3, flirting 3, first-impressions 2, dates 3, surprises 3, affection 3, closeness 3, distance 3, reunion 2, travel 3, traditions 3, milestones 2, future 2, gifts 2, preferences 3, gestures 2, moments 3, domestic 2, playful 3, compliments 3, care 1, companionship 1. Care cluster is 2 of the 55 new cards and 15 of the 195 so far (7.7%).
- **Formats.** 52 choice and 3 hold_breath (15 s: rom-146, 159, 184). 18 cards carry a conversation starter. Zero spaceship terms. Question openings: What 13, If 12, Which 9, How 7, When 5, At 4, On 2, one each of Where, Once, Within. Angles added: how a name is said, how someone walks into a room, nerves and shy affection, a time capsule, a tiny business, a bet forfeit, a "first" that tests a couple.
- **Black box (deviation).** No black_box card. One Yes/No confession was drafted (rom-144, hiding how keen I was), but `tests/unit/after_hours_pilot_bank.test.js` requires 3-5 options on every Romantic and Deep card, so a two-option card fails it. rom-144 shipped as a four-option choice instead. Allowing a black_box in Romantic needs a user-approved test change.
- **Quality loop.** `bank_check.mjs`: first run found five hard errors from the validator wording rules (a word read as power play in rom-160, "ugly" in rom-170, "guess" variants in rom-183, 184 and 189); all fixed in b03. A cold reread then rewrote: rom-143 (nonsense lift option), rom-150 (chips on a wall repeated rom-128), rom-181 (two options both opened "Pulling me"), plus rom-141, 157, 170, 189 wording, and 19 openers moved off "Which" (28 of 55 to 9).
- **Checks (Actual).** `bank_check.mjs`: no hard errors (the two flags are the existing Funny pilot families). Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests; the generator property test failed once on a random seed and passed on two reruns (19 of 19). Cause is frozen batch 2 card rom-105, whose option "Start a guessing game that gets sillier each round" matches the test's `guess` regex whenever the seed draws that card. Not edited here; it needs a user-approved reword of rom-105. `node --check` on `b03.js` and `romantic.js` and `git diff --check` clean. The full suite was not run, and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the humour and warmth land is for human review in Pilot review.

## Task 12.2 full-bank expansion, Romantic batch 4 of 4 and Romantic audit (rom-196..rom-250; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/romantic/b04.js` holds 55 new cards (`rom-196..250`, 55 distinct topics), registered in `bank/romantic.js`. Romantic is now exactly 250 of 250. The pilot (`rom-001..030`) is untouched.
- **Fixes first.** (1) `rom-105` (batch 2, post-pilot): option "Start a guessing game..." reworded to "Invent a quiz about our own lives that gets sillier each round", so the generator property test's `guess` regex no longer matches. The test was not changed. A scan of all 250 cards for guess/predict/misread finds no other hit. (2) `rom-190` rewritten into a romantic mishap ("Which moment you meant to be smooth would I never let you live down?": clashing noses, spinach in teeth, a sneeze mid-whisper, candles and the smoke alarm). It no longer repeats the Funny pilot waving and wrong-person jokes.
- **Pilot-overlap scan (rom-031..).** Three more cards were minimally reworked because they sat on approved Funny pilot concepts: `rom-121` (a gift that missed the mark, close to fun-027) became "What would I write on the gift tag for you?"; `rom-130` (choosing what to watch, fun-008) became a "where to eat" deadlock question (topic `rom.dinner-deadlock`); `rom-187` option "A perfectly stacked dishwasher" (fun-017) became "A bathroom mirror with every streak hunted down". Topic `rom.gift-miss` renamed `rom.gift-tag`. Left as is after review: rom-131 (heating, loosely near fun-017 room temperature) and rom-135 (small thing I hope you notice, loosely near dep-006), since the angle, options and tone differ. No pilot card was edited.
- **Family counts (new cards, equal to the plan row for batch 4).** chemistry 3, flirting 3, first-impressions 3, dates 4, surprises 3, affection 2, closeness 2, distance 3, reunion 2, travel 3, traditions 2, milestones 2, future 3, gifts 2, preferences 3, gestures 2, moments 2, domestic 2, playful 2, compliments 2, care 1, comfort 1, reassurance 1, companionship 1, service 1.
- **Final Romantic family counts (plan families, pilot slugs folded in) versus the plan.** chemistry 12/12, flirting 14/14, first-impressions 9/9, dates 15/15, surprises 12/12, affection 13/13, closeness 12/12, distance 14/14, reunion 10/10, travel 15/15, traditions 10/10, milestones 11/11, future 10/10, gifts 10/10, preferences 12/12, gestures 9/9, moments 9/9, domestic 11/11, playful 11/11, compliments 11/11, care cluster 20/20. Every family equals the plan (limit +/-2). Largest slug: dates and travel, 15 each (6.0%; limit 12%).
- **Care cluster share.** care, comfort, reassurance, companionship, service together: 20 of 250 cards (8.0%; ceiling about 20%).
- **Question openers (all 250).** Which 72 (28.8%), If 50 (20.0%), What 47 (18.8%), When 29 (11.6%), How 29 (11.6%), other 23 (9.2%: On, At, Where, After, In and single uses). No opener above 35%. Batch 4 openers: If 16, Which 13, What 12, When 6, How 5, others 3.
- **Formats and options.** Batch 4: 52 choice and 3 hold_breath (15 s: rom-202, 216, 242), 18 conversation starters (78 of 250 overall, 31%). Option counts in batch 4: 3 options on rom-209, 218, 244; 5 options on rom-205, 223, 232; the rest four. Whole bank: 238 choice, 12 hold_breath.
- **Black box (deliberate deviation).** The Romantic validator and `tests/unit/after_hours_pilot_bank.test.js` require 3-5 options, so a Yes/No black_box is not representable in Romantic. The rule was not changed. Romantic ends with zero black_box cards; Black Box belongs in Funny and Spicy where it fits.
- **Audit.** `bank_check.mjs --final`: Romantic 250/250, no Romantic errors or flags, zero spaceship terms (0%; limit 10%), 250 unique topics, no repeated option sets or repeated single answers, no prediction wording, no US spellings (British copy per the guide). Near-duplicate scan: all 250 questions read in full. The checker found one near-duplicate (a draft of rom-228 against rom-098, reworded before commit); manual reading moved rom-202 off a "said something silly" idea shared with rom-139 (now "if our first conversation went completely quiet") and rom-232 off regifting jokes shared with fun-027 (now an enormous box with a tiny item). No edited card is a pilot card; all ids kept.
- **Checks (Actual).** `bank_check.mjs --final`: no Romantic issues; the only errors are the other three categories being below their targets (deep, funny, spicy_18), and the existing two Funny pilot family flags. Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass, 0 fail. `node --check` on `b02.js`, `b03.js`, `b04.js` and `romantic.js` and `git diff --check` clean. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the humour and warmth land is for human review in Pilot review. Task 12.2 stays open: Deep, Funny and Spicy banks are still at their pilot size.
## Task 12.2 full-bank expansion, Deep batch 1 of 4 (dep-031..dep-085; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/deep/b01.js` holds 55 new cards (`dep-031..085`, 55 distinct topics, 24 family slugs), registered in `bank/deep.js`. The Deep pilot and all Romantic files are untouched. Deep is now 85 of 250. `docs/AIRLOCK_TOPIC_PLAN.md` gained the Deep section: 24 plan families with pilot slugs folded in (30 pilot cards counted first), a mode mix (T thinks, S story or light, V vulnerable), authoring rules specific to Deep and the batch allocation table.
- **Family counts (new cards, equal to the plan row for batch 1).** values 3, childhood 2, memories 2, dilemmas 4, ambition 2, career 3, money 3, friendship 2, traditions 2, identity 2, trust 2, regrets 2, priorities 2, independence 2, expectations 2, growth 2, decisions 2, success 2, keepsakes 2, future 2, public-private 2, opinions 3, changed-mind 2, meaning 3.
- **Mode mix (author's tags, Estimate).** T 36, S 16, V 3 of 55. Batch 1 leans thoughtful because the pilot is feelings-heavy (pilot Estimate T 6, S 16, V 8); the plan gives batches 2-4 most of the vulnerable cards (whole-bank plan: T 49%, S 36%, V 15%).
- **Formats.** 52 choice (54 of 55 cards have four options, dep-040 has three) and 3 hold_breath (15 s: dep-035, 078, 085). 18 cards carry a conversation starter. Zero spaceship terms. Question openers: What 14, Which 14, If 13, When 4, How 4, Where 3, one each of Would, Compared, About.
- **Black box (deviation).** None written. `tests/unit/after_hours_pilot_bank.test.js` requires 3-5 options on every Deep card, so a Yes/No black_box is not representable in Deep without a user-approved test change.
- **Quality loop.** `bank_check.mjs`: no hard errors on the first run (the two flags are the existing Funny pilot families). A cold reread changed seven cards: six questions reworded to bring "Which" from 36% to 25% of openers (dep-044, 056, 060, 071, 074, 077), and dep-075 replaced (a "skill to get good at by next year" card sat too close to rom-228) with a "have a go before I get older" card. A 0.35 token-overlap scan against the pilot, all Romantic cards and earlier Deep cards found no other close pair.
- **Checks (Actual).** Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass. `node --check` on `b01.js` and `deep.js`, and `git diff --check`, clean. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the tone lands is for human review in Pilot review.
## Task 12.2 full-bank expansion, Deep batch 2 of 4 (dep-086..dep-140; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/deep/b02.js` holds 55 new cards (`dep-086..140`, 55 distinct topics, 24 family slugs), added to `DEEP_BATCHES` in `bank/deep.js` (the existing registration point; `batches.js` is only the sorter). The Deep pilot, Deep batch 1 and all Romantic files are untouched. Deep is now 140 of 250.
- **Family counts (new cards).** values 3, childhood 3, memories 3, dilemmas 3, ambition 2, career 2, money 3, friendship 3, traditions 3, identity 2, trust 2, regrets 3, priorities 2, independence 2, expectations 3, growth 2, decisions 2, success 1, keepsakes 1, future 1, public-private 3, opinions 3, changed-mind 1, meaning 2. Deviations from the plan row, all within +/-2: childhood, memories, friendship, traditions, regrets, expectations and public-private +1 (more family, memory, friendship and heavier-human cards, as asked); success, keepsakes, future and changed-mind -1 (batch 1 already covered those angles).
- **Mode mix (author's tags, Estimate).** T 29, S 19, V 7 of 55. Whole Deep bank so far (pilot Estimate T 6, S 16, V 8; batch 1 T 36, S 16, V 3): T 71, S 51, V 18 of 140, so thinking cards are about 51% and vulnerable cards about 13%.
- **Formats.** 52 choice and 3 hold_breath (15 s: dep-119, 128, 135). 18 cards carry a conversation starter. Five cards have five options (dep-089, 090, 107, 108, 109; the rest four). One spaceship term (dep-131, "another planet"). Openers: Which 22, What 11, If 9, When 7, How 4, Where 2. Family cards (dep-089, 090, 102, 108, 109) do not assume a present or happy family and carry a neutral option or a plain-fact option; the money cards assume neither wealth nor debt.
- **Black box.** None (Deep requires 3-5 options; see batch 1).
- **Quality loop.** `bank_check.mjs`: one hard error on the first run (dep-126, option used the blocked word "guess", reworded). A cold reread changed four more cards: dep-087 (unclear last option), dep-105 (an option echoed a pilot answer on turning up when inconvenient), dep-139 (stakes wording softened) and dep-122/123 (questions reworded away from dep-064). A 0.35 question and 0.30 question-plus-options token scan against all Deep and Romantic cards found no other close pair.
- **Checks (Actual).** `bank_check.mjs`: no hard errors; the two flags are the existing Funny pilot families. Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass. `node --check` on `b02.js` and `deep.js`, and `git diff --check`, clean. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the tone lands is for human review in Pilot review.
## Task 12.2 full-bank expansion, Deep batch 3 of 4 (dep-141..dep-195; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/deep/b03.js` holds 55 new cards (`dep-141..195`, 55 distinct topics, 24 family slugs), added to `DEEP_BATCHES` in `bank/deep.js` (same registration as b01 and b02; `batches.js` is only the sorter). The Deep pilot, batches 1-2 and all Romantic files are untouched. Deep is now 195 of 250.
- **Family counts (new cards, equal to the plan row for batch 3).** values 3, childhood 2, memories 2, dilemmas 3, ambition 2, career 2, money 2, friendship 2, traditions 2, identity 2, trust 2, regrets 2, priorities 2, independence 2, expectations 3, growth 2, decisions 3, success 3, keepsakes 2, future 2, public-private 2, opinions 3, changed-mind 3, meaning 2. No deviations.
- **Mode mix (author's tags, Estimate).** T 30, S 19, V 6 of 55. Whole Deep bank so far (earlier Estimate T 71, S 51, V 18 of 140): T 101, S 70, V 24 of 195, so thinking cards are about 52% (floor 35%) and vulnerable cards about 12% (ceiling 20%). Joyful cards in this batch include dep-147 (a day to relive), 158 (an old friend), 159 (inventing a holiday), 161 (a new name), 175 (a favourite bad habit), 185 (designing a town), 190 (a much-mocked food).
- **Formats.** 52 choice and 3 hold_breath (15 s: dep-161, 167, 190). 53 cards have four options, 2 have five (dep-144, 168); none have three. 18 cards carry a conversation starter. One organic star idea (dep-194, "a clear night sky"); the checker counts 0 new spaceship terms (bank still 1 of 195). No black_box (Deep requires 3-5 options; see batch 1).
- **Openers.** Batch 3: If 10, Which 10, What 9, When 7, How 5, Of 2, After 2, On 2, At 2, and one each of Where, Who, Given, To, Suppose, In (What 16%, Which 18%). Whole Deep bank (195): Which 56 (28.7%), What 45 (23.1%), If 36 (18.5%), When 21, How 13, others 24. Batch 2 was Which-heavy (22 of 55) and What led batch 1; this batch brings both below the 30% limit.
- **Sensitive-topic checks.** Family and tradition cards (dep-159, 160) name no parent or family; dep-160 offers friends, a meal, a reunion and a place. Money cards (dep-155, 156) assume neither wealth nor debt. Trade-off cards (dep-148, 149, 153, 178) have defensible options throughout.
- **Quality loop.** `bank_check.mjs`: one hard error on the first run (dep-184 option used the blocked word "beating", reworded). A cold reread changed eight cards: dep-141 (filler "really"), dep-151 (awkward "with them"), dep-155 (an option that was not long-lasting), dep-161 (starter echoed the question), dep-166 (grammar), dep-165 (an option repeated dep-166's friendship idea), dep-192 (replaced: "once called a waste of time" sat too close to dep-082, now "once certain I would never"), dep-193 (options sat on dep-081's money and career topics, now meals, parties, holidays and tidiness). A word-overlap scan of every new card against all Deep and Romantic cards found no other close pair; dep-166 (giving a second chance) and dep-059 (receiving one) are kept as distinct ideas.
- **Checks (Actual).** `bank_check.mjs`: no hard errors; the two flags are the existing Funny pilot families. Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass. `node --check` on `b03.js` and `deep.js`, and `git diff --check`, clean. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the tone lands is for human review in Pilot review.
## Task 12.2 full-bank expansion, Deep batch 4 of 4 (dep-196..dep-250) and Deep audit (task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/deep/b04.js` holds 55 new cards (`dep-196..250`, 55 distinct topics), registered in `DEEP_BATCHES` in `bank/deep.js`. Deep is now exactly 250 of 250 (30 pilot + 220 new). The pilot and all Romantic files are untouched. Scope: no other category, gameplay, SQL, assets, dependencies, preview code or live tests.
- **Final family counts (plan families with pilot slugs folded in; equal to the plan total for every family).** values 12, childhood 10, memories 10, dilemmas 14, ambition 9, career 10, money 11, friendship 10, traditions 9, identity 10, trust 10, regrets 10, priorities 10, independence 10, expectations 12, growth 10, decisions 11, success 10, keepsakes 9, future 11, public-private 10, opinions 12, changed-mind 9, meaning 11. Largest is dilemmas at 5.6%; the 12% ceiling is not approached.
- **Batch 4 new cards per slug (deviation from the plan row, all within +/-1).** The row was re-based on what batches 1-3 delivered so that each family lands exactly on its plan total: values 2, childhood 0 (row 1), memories 1 (row 2), dilemmas 4, ambition 2, career 3, money 3, friendship 2 (row 3), traditions 1 (row 2), identity 1, trust 2, regrets 1 (row 2), priorities 4 (row 3), independence 4 (row 3), expectations 1 (row 2), growth 2, decisions 3 (row 2), success 3 (row 2), keepsakes 2 (row 1), future 4 (row 3), public-private 1 (row 2), opinions 3, changed-mind 3 (row 2), meaning 3.
- **Mode mix (author's tags, Estimate).** Batch 4: T 36, S 19, V 0 of 55. The earlier batches' tags shifted after the audit fixes (dep-065, 074, 104, 190 now T; b01 T 36 / S 16 / V 3, b02 T 30 / S 18 / V 7, b03 T 31 / S 18 / V 6). Whole bank with the pilot Estimate (T 6, S 16, V 8): T 139 (56%), S 87 (35%), V 24 (10%). Thinking is well above the 35% floor and vulnerable is well under the 20% ceiling (the plan expected V about 15%; batch 4 took no vulnerable cards because the earlier batches already carried most of them).
- **Formats.** Whole bank: 240 choice, 10 hold_breath (dep-035, 078, 085, 119, 128, 135, 167 and new dep-220, 231, 238). No black_box (Deep requires 3-5 options; see batch 1). Batch 4: 52 choice, 3 hold_breath (15 s), 7 cards with five options, 18 cards with a starter (whole bank 74 of 250, 30%). Options per card across the bank: one with three, 235 with four, 14 with five.
- **Openers (whole bank, 250).** Which 65 (26.0%), What 63 (25.2%), If 51 (20.4%), When 23 (9.2%), How 20 (8.0%), Would 1, other 27 (10.8%: Where, Who, Whose, Given, In, At, After, On, Of, and others). None above the 30% limit. Batch 4: What 18, If 15, Which 7, How 5, When 3, At 2, and one each of Where, Whose, Given, Who, In.
- **Audit fixes.**
  - dep-190 (the much-mocked food card, a Funny-style food joke) replaced with an earnest opinion card in the same `opinions` family: "Which unpopular view about how to live would I defend to the end?" (boredom, being early, small talk, staying in one place). Topic is now `dep.unpopular-view-on-living`; format changed from hold_breath to choice.
  - Funny drift rewritten as Deep cards (same ids and families): dep-161 (a made-up name for a year, now "Which part of my name feels most like me?"), dep-175 (a favourite bad habit, now habits I have stopped apologising for), dep-077 (two jokey options, "singing very loudly and badly" and "making up words and voices", replaced by plain private habits), dep-107 (option "suggests the bad idea" now "pushes us to try something new").
  - Deep versus Romantic duplicate concepts, the later (Deep) card rewritten each time: dep-052 (a tradition to start; sat on rom-061, now a tradition with far-away friends), dep-065 (after a disagreement; sat on rom-115, now what I expect when someone borrows something), dep-074 (where to live in ten years; same options as rom-117, now how close to live to my closest people), dep-104 (splitting the bill; sat on rom-096, now tipping). In batch 4 before it shipped: dep-213 (seeing in the new year, rom-113, now hosting one gathering a year), dep-224 (being ill, rom-014, now what I would rather work out myself), dep-226 (greeting, rom-047, now a good house guest), dep-235 (photo to keep, rom-151, now souvenirs from a trip), dep-238 (dream home features, rom-116 options, now the life stage I look forward to).
  - Deep versus Deep near-duplicate concepts fixed in batch 4: dep-214 (the role people see me in, close to dep-107, now what I carried from where I grew up), dep-216 (how I decide to trust someone, close to pilot dep-018, now whose recommendation I trust), dep-241 (how I change with company, close to dep-076, now where I feel most on show), dep-248 (a moment to bottle, close to dep-139, now a comforting everyday sound). Shared options reworded: dep-232 (a decades-long friendship, dep-071), dep-237 (waking without an alarm, dep-025), dep-222, dep-231 and dep-176 (single options that repeated dep-063, dep-125 and dep-135), dep-063 (cooking from nothing, dep-033). One checker-blocked phrase reworded (dep-201, "my name is" inside an option). One word swapped in dep-091 ("journey" to "trip", a guide-listed corporate word).
  - Pilot cards (dep-001..030) were not edited.
- **Scans run (Actual).** `bank_check.mjs`: no hard errors in Deep; `--final` also shows only Funny and Spicy below target. Unique topic ids: 250 of 250; unique card ids: 250 of 250. A token-overlap scan (question 0.4, question-plus-options 0.3, and a looser 0.22 pass over all 250 Deep cards) plus a full read of all 250 Romantic questions found no other close pair; the remaining hits are shared stop-word effects, for example dep-079 and dep-246 (an unwritten social rule versus a rule I set myself). Keyword scans found no therapy-speak, no US spellings and no corporate words in Deep. Spaceship terms: 1 card (dep-131, "another planet"; dep-194 "a clear night sky" is an organic star idea the checker does not count), 0.4% against the 10% target. Answer sets: every option set is unique, and the three single options that repeated across cards ("Fixing things when they break", "Saying no", "What to wear") were reworded.
- **Quality notes.** No batch 4 card assumes a present or happy family; dep-214 asks about "where I grew up", not a family. Money cards (dep-208, 209, 210) assume neither wealth nor debt; dep-208 is an explicit hypothetical. Dilemma cards (dep-199 to 202) have defensible options throughout. dep-247 and dep-245 are tagged T but touch on feeling wrong or needing help; they are the nearest the batch comes to the vulnerable tag.
- **Checks (Actual).** Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass, 0 fail. `node --check` on `b01.js`, `b02.js`, `b03.js`, `b04.js` and `deep.js`, and `git diff --check`, clean. The full suite was not run and no live Supabase test was run.
- **Deviations.** (1) Batch 4 row re-based to plan totals (above). (2) Earlier Deep files b01-b03 edited for the audit fixes only; no ids changed, no cards added or removed. (3) V tag zero in batch 4.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the tone lands is for human review in Pilot review. Task 12.2 stays open: Funny (30 of 300) and Spicy (30 of 250) are still at pilot size.
## Task 12.2 full-bank expansion, Funny batch 1 of 5 (fun-031..fun-084; task 12.2 stays OPEN)
- **Done.** Added the Funny section to `docs/AIRLOCK_TOPIC_PLAN.md` (31 families for 300 cards, formats, batch-by-batch allocation; no slug above 9.7%). `js/after_hours/bank/funny/b01.js` holds 54 new cards (`fun-031..084`, 54 distinct topics, 30 family slugs), registered in `FUNNY_BATCHES` in `bank/funny.js`. The Funny pilot and all Romantic and Deep files are untouched. Funny is now 84 of 300.
- **Plan decisions.** `phones` and `social-awkwardness` are 13% each of the pilot, so `phones` gets no new cards and `social-awkwardness` gets two (batches 3 and 5); phone and awkwardness humour is spread into `tech`, `queueing`, `embarrassing` and others. Spaceship family `crew-incidents` is 28 new + fun-028 = 29 of 300 (9.7%). Bank targets: 112 Never Have I Ever, 176 choice, 5 black_box, 7 hold_breath.
- **Batch 1 counts.** Equal to the plan row: disasters 3, tech 2, internet 2, food 3, shopping 2, travel 2, pets 2, dating 3, household 2, work 2, arguments 2, childhood 2, embarrassing 2, overconfidence 2, hypotheticals 2, procrastination 2, preferences 2, confessions 2, crew-incidents 5, sleep 1, driving 1, cooking 1, gifts 1, performing 1, gym 1, weather 1, queueing 1, mornings 1, misheard 1. No deviations.
- **Formats.** 19 Never Have I Ever, 32 choice, 1 black_box (fun-069, a "would you" confession), 2 hold_breath (15 s: fun-039, 082). 15 cards carry a starter (28%). Choice openers: What 13, Which 9, How 4, If 3, When 2, one each of Once, Caught, Would, Why.
- **Spaceship terms.** The checker counts 4 of 84 Funny cards (4.8%): pilot fun-028 and new fun-070, 071, 072 (they say "the ship"); the other crew cards (cabin-mate complaint, control-panel ban) carry no checker term.
- **Quality loop.** `bank_check.mjs`: one hard error on the first run (fun-037, "minor" is on the minor/age denylist; now "mild ache"). A cold reread changed 13 cards: eight repeated "What do I do when" openers varied (fun-032, 033, 035, 046, 075, 076, 078, 081), fun-073 (an option echoed the pilot's "Eleven ... naps" and the alarm concept of fun-026, now sleep-talking), fun-071 (option grammar made consistent), fun-061 and fun-067 (options sharpened). A token-overlap scan against every Romantic, Deep and earlier Funny card found no close pair (best hit: fun-048 against rom-080 at 0.33 on "replay in my head", different concept). No pilot idea was reused.
- **Checks (Actual).** `bank_check.mjs`: no hard errors, 0 flags, 0 notes. `bank_batch_report.mjs --since fun-030` read. Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass. `node --check` on `b01.js` and `funny.js`, and `git diff --check`, clean. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the jokes land is for human review in Pilot review.
## Task 12.2 full-bank expansion, Funny batch 2 of 5 (fun-085..fun-138; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/funny/b02.js` holds 54 new cards (`fun-085..138`, 54 distinct topics, 29 family slugs), registered in `FUNNY_BATCHES` in `bank/funny.js`. The Funny pilot, Funny batch 1 and all Romantic and Deep files are untouched. Funny is now 138 of 300.
- **Counts.** Equal to the batch 2 plan row, no deviations: disasters 2, tech 2, internet 2, food 2, shopping 2, travel 2, pets 2, dating 2, household 3, work 2, arguments 2, childhood 2, embarrassing 2, overconfidence 2, hypotheticals 2, procrastination 2, preferences 2, confessions 2, crew-incidents 6, sleep 1, driving 2, cooking 1, gifts 1, performing 1, gym 1, weather 1, queueing 1, mornings 1, misheard 1 (`social-awkwardness` and `phones` 0 by plan). Whole Funny bank: crew-incidents 11 of 138 (8%), the largest family.
- **Formats.** 20 Never Have I Ever, 32 choice, 1 black_box (fun-121, buying something out of politeness to a helpful shop assistant), 1 hold_breath (15 s: fun-136, a lift door and a sprinter). 13 cards carry a starter (24%).
- **Crew incidents (fun-122..127).** The AI's reply to "I will fix it myself", lunch during a safety drill, decorating a tiny cabin wall, naming the noise in the walls, an irrational opinion on day ninety, a first mistake on the intercom. None repeats fun-028's report frame or batch 1's galley, night watch, zero-gravity log, cabin-mate complaint and control-panel ban. Only fun-122 names "the ship"; the checker counts 5 of 138 Funny cards (3.6%).
- **Quality loop.** `bank_check.mjs` found three errors on the first run: fun-103 ("forces" is on the coercion denylist, now "demands"), fun-116 ("guess" is blocked, now "knew roughly what it said"), fun-127 (near-duplicate of fun-083 on "mistake ... first", now "what would go wrong the first time I speak on the intercom"). A cold reread also reworded fun-086 (a "deliberate" option echoed fun-032), fun-092, fun-090 ("obey" is on the power-play list), fun-135 (a repeated "regret" ending) and fun-138 (two "so I" endings). A scan of Romantic, Deep and Spicy for goodbye, thermostat, lift, noise and dessert found only different concepts (rom-131 is a thermostat preference, fun-101 a secret nudge and denial).
- **Checks (Actual).** `bank_check.mjs`: no hard errors, 0 flags, 0 notes. `bank_batch_report.mjs --since fun-084` read (54 cards). Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass. `node --check` on `b02.js` and `funny.js`, and `git diff --check`, clean. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the jokes land is for human review in Pilot review.
## Task 12.2 full-bank expansion, Funny batch 3 of 5 (fun-139..fun-192; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/funny/b03.js` holds 54 new cards (`fun-139..192`, 54 distinct topics, 30 family slugs), registered in `FUNNY_BATCHES` in `bank/funny.js`. The Funny pilot, batches 1-2 and all Romantic and Deep files are untouched. Funny is now 192 of 300.
- **Counts.** Equal to the batch 3 plan row, no deviations: disasters 2, social-awkwardness 1, tech 1, internet 2, food 3, shopping 2, travel 2, pets 2, dating 2, household 2, work 2, arguments 2, childhood 2, embarrassing 2, overconfidence 2, hypotheticals 2, procrastination 1, preferences 2, confessions 2, crew-incidents 6, sleep 2, driving 1, cooking 2, gifts 1, performing 1, gym 1, weather 1, queueing 1, mornings 1, misheard 1 (`phones` 0 by plan). Whole Funny bank: crew-incidents 17 of 192 (8.9%), the largest family.
- **Formats.** 20 Never Have I Ever, 32 choice, 1 black_box (fun-174, rehearsing lines aloud before ringing to book an appointment), 1 hold_breath (15 s: fun-141, a stranger holding a door open from far away). 15 cards carry a starter (28%). Question stems vary: Never Have I Ever 20, Which 8, How 6, When 4, If 3, After 3, Where 2, Who 1, plus statement-led stems; no choice card opens "What".
- **Crew incidents (fun-175..180).** The AI's answer to a privacy request, an unfamiliar warning light, ration-pack longing, the AI introducing me to a visiting crew, how the crew finds out I broke something small, a first house rule. None repeats fun-028's report frame or the earlier galley, night-watch, log, cabin, control-panel, intercom, drill, noise-in-the-walls or day-ninety cards. Two name "the ship's AI"; the checker counts 7 of 192 Funny cards (3.6%).
- **Quality loop.** `bank_check.mjs` found one hard error on the first run (fun-188: two question marks from a quoted question; now reworded). A cold reread changed two cards: fun-182 (two options both opened "One"), and fun-155, which was a date-bill card and overlapped rom-096 "How would I like us to handle the bill on a date?" in Romantic batch 2; it is now arriving far too early for a date. A scan of Romantic, Deep and Spicy for wrapping, airport, bill, hold, suitcase, pillow, gadget, trolley and outfit found only different concepts (a Romantic option about a wrapped gift is not the same idea as the gift-wrapping card fun-186). No earlier Funny idea was reused.
- **Checks (Actual).** `bank_check.mjs` and `--strict`: no hard errors, 0 flags, 0 notes. `bank_batch_report.mjs --since fun-138` read (54 cards). Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass. `node --check` on `b03.js`, and `git diff --check`, clean. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the jokes land is for human review in Pilot review.

## Task 12.2 full-bank expansion, Funny batch 4 of 5 (fun-193..fun-246; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/funny/b04.js` holds 54 new cards (`fun-193..246`, 54 distinct topics, 28 family slugs), registered in `FUNNY_BATCHES` in `bank/funny.js`. The Funny pilot, batches 1-3 and all Romantic and Deep files are untouched. Funny is now 246 of 300.
- **Counts.** Equal to the batch 4 plan row, no deviations: disasters 2, tech 2, internet 2, food 3, shopping 2, travel 2, pets 2, dating 2, household 2, work 3, arguments 2, childhood 2, embarrassing 2, overconfidence 2, hypotheticals 2, procrastination 2, preferences 2, confessions 2, crew-incidents 6, sleep 1, driving 2, cooking 1, performing 1, gym 1, weather 1, queueing 1, mornings 1, misheard 1 (`social-awkwardness` and `gifts` 0 and `phones` 0 by plan). Whole Funny bank: crew-incidents 23 of 246 (9.3%), the largest family.
- **Formats.** 20 Never Have I Ever, 32 choice, 1 black_box (fun-230, taking a longer route to avoid greeting the same acquaintance twice in one day), 1 hold_breath (15 s: fun-244, which of four checkout queues to join in two seconds). The Funny bank now has 5 black_box (plan: 5). 14 cards carry a starter (26%).
- **Skew correction.** Before this batch the 119 non-NHIE Funny questions opened "What" 42 times (35%) and "If" 11 times, and 37 options began "I". In this batch no choice card opens "What" or "If" (stems: 19 scene-led, a statement then a question; Which 7 and When 2 as direct openers; Why 1, In 1, and the black box Would 1); no option begins "I"; options use gerunds, quoted lines, "Because" clauses and prepositional openers as well as noun phrases. Bank-wide "What" is now 27% of non-NHIE questions.
- **Crew incidents (fun-231..236).** Why I always get the smallest cabin, the inquiry about the missing emergency chocolate, the AI's reply when I forget "please", a sock that goes missing on the ship, a birthday halfway to a planet, and the AI's meeting minutes about me. None repeats fun-028's report frame or an earlier crew card. The checker counts 11 of 246 Funny cards with spaceship terms (4.5%).
- **Quality loop.** `bank_check.mjs` found three error lines on the first run (fun-201 "slapping" read as violence; fun-211 the banned phrase "in the kitchen", reported twice); both cards reworded. A cold reread changed: fun-238 (a roundabout wrong exit disguised as a choice repeated the cover-story idea of fun-129, now turning the music down to park), fun-222 (two options both opened "Ten minutes of work"), fun-241 and fun-205 (unclear options), fun-197 (weak ending), and about a dozen option openers to cut the repeated "A ...". No earlier Funny idea was reused; no Romantic or Deep concept is repeated.
- **Checks (Actual).** `bank_check.mjs` and `--strict`: no hard errors, 0 flags, 0 notes. `bank_batch_report.mjs --since fun-192` read (54 cards). Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass. `node --check` on `b04.js`, and `git diff --check`, clean. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the jokes land is for human review in Pilot review.

## Task 12.2 full-bank expansion, Funny batch 5 of 5 and Funny audit (fun-247..fun-300; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/funny/b05.js` holds 54 new cards (`fun-247..300`, 54 distinct topics), registered in `FUNNY_BATCHES` in `bank/funny.js`. Funny is now **300 of 300** valid cards, 300 unique ids and 300 unique topics. Romantic and Deep files are untouched. Pilot `fun-001..030` untouched. No SQL, gameplay, assets, dependencies, preview code or live tests.
- **Batch counts.** Plan row met for every slug within +/-1: disasters 3, social-awkwardness 1, tech 1, internet 2, food 3, shopping 2, travel 2, pets 1, dating 3, household 3, work 3, arguments 1, childhood 2, embarrassing 2, overconfidence 1, hypotheticals 3, procrastination 1, preferences 1, confessions 2, crew-incidents 5, sleep 1, driving 1, cooking 1, gifts 1, performing 2, gym 1, weather 1, queueing 1, mornings 1, misheard 2. After the audit edits fun-119 moved from preferences to sleep (a 3 a.m. sound), so the batch stands as written and the bank has preferences 9 (plan 10) and sleep 8 (plan 7).
- **Final family counts (plan families, pilot slugs folded in).** disasters 13/13, social-awkwardness 6/6, phones 4/4, tech 9/9, internet 11/11, food 16/16, shopping 11/11, travel 10/10, pets 10/10, dating 12/12, household 12/12, work 13/13, arguments 10/10, childhood 10/10, embarrassing 10/10, overconfidence 10/10, hypotheticals 15/15, procrastination 8/8, preferences 9/10, confessions 10/10, crew-incidents 29/29 (9.7%, the largest), sleep 8/7, driving 8/8, cooking 7/7, gifts 5/5, performing 6/6, gym 6/6, weather 5/5, queueing 5/5, mornings 6/6, misheard 6/6. Nothing is over 10% of 300 and nothing is more than 1 from plan.
- **Final format distribution.** 117 Never Have I Ever (39.0%), 171 choice (57.0%), 5 black_box (1.7%), 7 hold_breath (2.3%). Batch 5 is 24 NHIE, 29 choice, 0 black_box, 1 hold_breath (fun-274, the first two seconds after a friend shows a new haircut and asks for a verdict). **Deviation from the plan row** (19 NHIE, 34 choice): five choice slots were written as NHIE so the bank lands at 39% NHIE, inside the 35-40% target, and choice at 57% rather than 59%. Black box stays at 5 (the plan needed none), hold_breath reaches 7 (target at least 6). 73 cards carry a starter (24%).
- **Opener distribution (183 non-NHIE questions, NHIE excluded).** What 44 (24.0%), Which 39 (21.3%), When 18 (9.8%), How 15 (8.2%), If 15 (8.2%), Who 1 (0.5%), other 51 (27.9%, spread over A, The, My, I, We, Would, Why, After and a few others, no single one above 8%). Nothing is above 30%.
- **Spaceship share.** 12 of 300 cards (4.0%) trip the checker's spaceship terms. crew-incidents holds 29 cards (9.7%); the new five (fun-284..288) are a hobby that annoys a crew, first words on a new planet, a small talent that would make me popular on a long voyage, a thing borrowed "for a minute" fifty days ago, and a four-minute weekly shower allowance. Each works without the setting.
- **Audit scans.** (1) `bank_check.mjs` and `--strict`: no hard errors, 0 flags, 0 notes; first batch 5 run had five errors (fun-249 starter "hurt you" read as violence; fun-250 and fun-274 and fun-297 failed the question-mark and slogan-opener rules; fun-288 "wasted"), all reworded. (2) All 300 Funny questions printed compactly and read; plus a word-overlap scan inside Funny and between Funny and Romantic/Deep (no pair at or above the thresholds) and a keyword scan of the other two categories. (3) Object and gag counts for door, tea, queue, alarm, fridge, sock, label, warning, nod and wave. (4) US-spelling check is the checker's own; no hits.
- **Duplicate and repeated-gag fixes.** Later card rewritten in every case; ids kept.
  - Cross-category: fun-264 (the bill on a first date) duplicated rom-096 and is now what I say when a date asks what I do for fun. fun-272 (the giggles in a silent assembly) echoed rom-185 and is now inventing something impressive for show and tell. Left as written: fun-249 (my own reaction to stubbing a toe) versus rom-137 (how I want my partner to react), since the angles differ.
  - Repeated gags inside Funny: "nod" was a punchline in eight cards, now reduced in fun-167, fun-169, fun-192, fun-236 and fun-245; "wave" reduced in fun-076 and fun-115 and in new fun-291 (fanned, not waved); fun-168 repeated fun-100's walk in the wrong direction (now an argument with an automatic door); fun-178 repeated the warning-sticker gag; new fun-258 (socks), fun-267 (fridge), fun-260 (walking past the same shop, as in fun-114 and fun-155), fun-278 (tea), fun-277 (door), fun-282 (second lateness excuse after fun-068), fun-283 (alarm), fun-286 (the habit premise of fun-073), fun-289 (the "felt clever" shape of fun-181), fun-292 (birthday wish, near rom-008) and fun-300 (a third wrong-for-years card after fun-084 and fun-299) were rewritten before the batch was finished.
- **Humour quality pass (about ten weakest cards rewritten).** fun-067 (the last two options were flat), fun-107 (the argument endings), fun-119 (generic noise question, now sounds at 3 a.m.; family changed to sleep, topic `fun.three-am-sound`), fun-172 (door rule, now how I fold things; topic `fun.folding-method`), fun-173 (generic relief, now typing "what a shame" while getting into pyjamas), fun-211 (long options tightened), fun-213 (the "one pen that works" cliche, now a desk drawer; topic `fun.desk-drawer-contents`), and from batch 5 fun-279 (ten-minute talk, now a museum room about me) and fun-296 (umbrella options). Earlier cards were edited in place only for these audit fixes, so their text changed but ids did not.
- **Checks (Actual).** `bank_check.mjs --strict`: Funny 300/300 valid, no errors, 0 flags, 0 notes. Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass. `node --check` on `funny.js` and `funny/pilot.js, b01..b05.js` clean; `git diff --check` clean. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview with real players, browser rendering, live rooms. Whether the jokes land is for human review in Pilot review. Task 12.2 stays open until Spicy is at target and the user approves.
## Task 12.2 full-bank expansion, Spicy 18+ batch 1 of 4 (spi-031..spi-085; task 12.2 stays OPEN)
- **Done.** `docs/AIRLOCK_TOPIC_PLAN.md` now has the Spicy plan (pilot families counted first: 30 cards, 27 slugs; 32 plan slugs, none above 5.2% of 250; batch allocation 55 per batch). `js/after_hours/bank/spicy/b01.js` holds 55 new cards (`spi-031..085`, 55 distinct topics, 32 family slugs), added to `SPICY_BATCHES` in `bank/spicy.js`. The Spicy pilot and the other three categories are untouched. Spicy is now 85 of 250.
- **Formats.** 23 scenario (five on the standard interest scale), 25 choice, 6 Never Have I Ever, 1 hold_breath (15 s, spi-055), 0 black_box. 14 cards carry a starter. Whole-bank plan: 110 scenario, 28 NHIE, 3 black_box, 3 hold_breath, 106 choice.
- **Family counts (new cards, equal to the plan row for batch 1).** preferences 3, attraction 2, initiation 2, anticipation 3, fantasy-vs-reality 2, roleplay 3, communication 3, dirty-talk 1, long-distance 3, erotic-games 2, chemistry 2, experiences 3, novelty 2, confidence 2, change-over-time 2, turn-ons 2, compatibility 2, masturbation 1, mutual-masturbation 1, being-watched 1, oral-sex 1, positions 1, sex-toys 1, edging 1, orgasm 1, power-exchange 2, sensory 1, striptease 1, location 1, timing 1, afterwards 1, clothing 1. Largest slug in the live bank: communication, initiation and roleplay 4 each (4.7%).
- **Deviations from the plan.** None in counts. Three plan angles were replaced because they repeated a pilot concept: a "how I communicate during sex" card (pilot spi-016), a hotel-bar stranger roleplay (spi-013) and a late-night message card (spi-024). Lighting and mood-only angles were dropped (they belong to Romantic).
- **Two decisions needing the user.** (1) **Black box.** `tests/unit/after_hours_pilot_bank.test.js` line 149 requires every non-NHIE Spicy card on a standard scale to equal the interest scale, so a Spicy Yes/No card would fail it. The plan therefore schedules the 3 Spicy black_box cards for batches 2-4 and needs a one-line, user-approved test change (exempt `black_box`). None was added and no test was weakened. (2) **Test edit made.** `tests/unit/after_hours_bank_targets.test.js` hardcoded `['spi-030']` as the Spicy cards after `spi-029`; it now derives the list from the bank (as the Romantic line already did) and still asserts that the first card is `spi-030`. This was required by the bank growing, not a loosening.
- **Quality loop.** `bank_check.mjs` and `--strict` passed on the first run (0 errors, 0 flags, 0 notes). A cold reread changed about 20 cards: spi-038 (overlapped the no-touch card spi-076), spi-042 (restated the pilot's "keep a fantasy private" option, now staged versus surprise), spi-053 (unclear slip rule), spi-066 (description repeated its options), spi-034 and spi-067 (both used voice as an option), and the question openers (How was 22 of 49 before, now 11; the rest spread over Which, What, When, After, In and others). Checked by script: description lengths 33-43 words, no question pair above 0.5 token overlap, no card pair above 0.3 on question + description + bespoke options, zero spaceship terms.
- **Checks (Actual).** `bank_check.mjs --strict`: no hard errors, 0 flags, 0 notes. `bank_batch_report.mjs --since spi-030` read (55 cards). Focused run (pilot bank, bank targets, dedupe, preview, generator): 66 tests, 66 pass. `node --check` on `b01.js` and `spicy.js` clean; `git diff --check` clean. The denylist grep on `js/after_hours/bank` found nothing. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview or in a room with real adults, browser rendering, the adult eligibility and consent screens in front of these cards, live rooms. Whether the tone lands is for human review in Pilot review.
## Task 12.2 full-bank expansion, Spicy 18+ batch 2 of 4 (spi-086..spi-140; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/spicy/b02.js` holds 55 new cards (`spi-086..140`, 55 distinct topics, 31 family slugs), added to `SPICY_BATCHES` in `bank/spicy.js`. The Spicy pilot, batch 1 and the other three categories are untouched. Spicy is now 140 of 250.
- **Formats.** 24 scenario (six on the standard interest scale), 23 choice, 6 Never Have I Ever, 1 hold_breath (15 s, spi-122), 1 black_box (spi-124, options exactly Yes and No). 14 cards carry a starter. The plan row for batch 2 is scenario 22, choice 25; this batch is two scenarios over and two choices under. The request text said "at least about 40 scenarios per the plan"; the plan says 22, so the plan figure was followed. If about 40 is wanted, say so and the formats of this and later batches need a plan change.
- **Family counts (new cards, equal to the plan row for batch 2).** preferences 3, attraction 3, initiation 3, anticipation 2, fantasy-vs-reality 2, roleplay 3, communication 2, dirty-talk 1, long-distance 3, erotic-games 2, chemistry 3, experiences 2, novelty 2, confidence 2, change-over-time 2, turn-ons 3, compatibility 3, masturbation 1, being-watched 1, oral-sex 1, positions 1, sex-toys 1, edging 1, orgasm 1, power-exchange 1, sensory 1, striptease 1, location 1, timing 1, afterwards 1, clothing 1 (mutual-masturbation 0, as planned). Largest slugs in the live bank: initiation and roleplay 7 each (5.0%).
- **Test change (user-approved).** `tests/unit/after_hours_pilot_bank.test.js` (the standard-scale assertion around line 149) now exempts a `black_box` card whose options are exactly `Yes` and `No`, through a small helper `needsInterestScale`. Every other assertion is unchanged (NHIE exemption, "How interested/appealing" scale rule, first-option scale rule). One new test checks that a Yes/No black box is accepted and that a Yes/No choice card, a black box with other standard options and a scenario with NHIE options are still rejected. The earlier `after_hours_bank_targets.test.js` edit (post-spi-029 list built from the bank) is acknowledged.
- **Quality loop.** `bank_check.mjs --strict` passed on the first run. A cold reread changed 10 cards: spi-098 (repeated the acted-out fantasy card spi-041, now the cast of a fantasy), spi-101 (a third strangers-meet setup after spi-013 and spi-044, now neighbours), spi-123 (the same "ordinary thing that turns me on" as spi-066, now dressed versus undressed), spi-132 (a finish-delay rule duplicated edging spi-002 and the no-touch rule spi-076, now stopping partway and resuming the next day), spi-089 (reused "back of the neck" from spi-087), spi-108 (a forfeit option repeated the instruction idea of spi-134), spi-130 (mixed option forms), spi-133 (question shape matched spi-047), spi-134 and spi-120/spi-089 (opener and starter wording). Two checker errors on rewrites were fixed: "young" in spi-132 and a swapped-roles option pair in spi-123. Question openers (non-NHIE, 49 cards): Which 8, What 6, How 5, When 5, Would 3, and 17 others at 2 or fewer. Checked by script: description lengths 32-51 words, highest question overlap with any earlier card 0.50 before the spi-133 reword, no title reused, zero spaceship terms.
- **Checks (Actual).** `bank_check.mjs --strict`: no hard errors, 0 flags, 0 notes. `bank_batch_report.mjs --since spi-085` read (55 cards). Focused run (pilot bank, bank targets, dedupe, preview, generator): 67 tests, 67 pass. `node --check` on `b02.js` and `spicy.js` clean; `git diff --check` clean. The denylist grep on `js/after_hours/bank` found nothing (the wider `js` grep shows only pre-existing comments and `explore_ui.js` `style.setProperty`). The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview or in a room with real adults, the black box reveal for a Spicy card in a live room, browser rendering, the adult eligibility and consent screens in front of these cards, live rooms. Whether the tone lands is for human review in Pilot review.

## Task 12.2 full-bank expansion, Spicy 18+ batch 3 of 4 (spi-141..spi-195; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/spicy/b03.js` holds 55 new cards (`spi-141..195`, 55 distinct topics, 26 family slugs), added to `SPICY_BATCHES` in `bank/spicy.js`. The Spicy pilot, batches 1-2 and the other three categories are untouched. Spicy is now 195 of 250.
- **Formats.** 23 scenario (five on the standard interest scale: spi-147, 157, 164, 183, 191), 24 choice, 6 Never Have I Ever, 1 hold_breath (15 s, spi-192), 1 black_box (spi-150, options exactly Yes and No; a mutual yes lands as "both of us have been thinking about it"). 13 cards carry a starter. Running Spicy totals: 90 scenario, 77 choice, 23 NHIE, 3 hold_breath, 2 black_box. The bank needs about 110 scenarios; batch 4 needs about 20 (at least 10 for 100), recorded in `docs/AIRLOCK_TOPIC_PLAN.md`.
- **Family counts (new cards, equal to the plan row for batch 3).** preferences 3, attraction 3, initiation 2, anticipation 3, fantasy-vs-reality 3, roleplay 3, communication 3, long-distance 3, erotic-games 2, chemistry 2, experiences 3, novelty 2, confidence 2, change-over-time 2, turn-ons 3, compatibility 2, masturbation 1, mutual-masturbation 1, oral-sex 2, positions 2, sex-toys 1, orgasm 1, power-exchange 2, sensory 1, timing 1, clothing 2 (dirty-talk, being-watched, edging, striptease, location, afterwards 0, as planned). Largest slugs in the live bank: roleplay 10 (5.1%), then communication, initiation, long-distance and preferences 9 each (4.6%).
- **Deviations from the plan.** None in counts. Plan angles used: preferences (after a row, hands over or under clothes, what I lead with), initiation (being woken, how I want to be asked), a stated no-to-an-idea reply, a maybe, a menu game, role swap. Mutual masturbation uses "taking turns" as hands-only turns of receiving, not a repeat of the pilot watching cards.
- **Quality loop.** `bank_check.mjs --strict` found two option-overlap errors on the first run (spi-172, spi-190; both reworded). A cold reread then replaced six cards: spi-146 (a flirting-style card repeated a Romantic card), spi-156 (a masked-stranger card repeated a Romantic "pretend to be strangers" card), spi-177 (a weather card repeated Romantic "which weather"), spi-171 (a surprise-warning card sat too close to Romantic surprise cards), spi-189 (one-or-several repeated spi-077 "another round") and spi-173 (description and options listed the same items). Six descriptions that echoed their own options were rewritten (spi-158, 169, 173, 184, 186, 193). Two question openers were changed to cut the How count. Checked by script: description lengths 34-48 words, no title reused, no question pair above 0.5 token overlap with any earlier Spicy card, zero spaceship terms.
- **Checks (Actual).** `bank_check.mjs --strict`: no hard errors, 0 flags, 0 notes. `bank_batch_report.mjs --since spi-140` read (55 cards). Focused run (pilot bank, bank targets, dedupe, preview, generator): 67 tests, 67 pass. `node --check` on `b03.js` and `spicy.js` clean; `git diff --check` clean. The denylist grep on `js/after_hours/bank` found nothing. No test was changed. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview or in a room with real adults, the black box reveal in a live room, browser rendering, the adult eligibility and consent screens in front of these cards, live rooms. Whether the tone lands is for human review in Pilot review.
## Task 12.2 full-bank expansion, Spicy 18+ batch 4 of 4 and Spicy audit (spi-196..spi-250; task 12.2 stays OPEN)
- **Done.** `js/after_hours/bank/spicy/b04.js` holds 55 new cards (`spi-196..250`, 55 distinct topics), registered in `SPICY_BATCHES` in `bank/spicy.js`. Spicy is now **250 of 250** valid cards, 250 unique ids and 250 unique topics. Pilot `spi-001..030` is untouched. Romantic, Deep and Funny are untouched.
- **Batch formats.** 22 scenario (four on the standard interest scale: spi-207, 215, 240, 244), 27 choice, 5 Never Have I Ever (spi-203, 217, 222, 239, 248), 1 black_box (spi-250, options exactly Yes and No; a mutual yes lands as "we would both spend a day with nothing on"), 0 hold_breath. 14 cards carry a starter. This matches the plan row for batch 4.
- **Final Spicy formats (250).** 112 scenario (44.8%; 22 on the interest scale), 104 choice, 28 NHIE, 3 hold_breath (spi-055, 122, 192), 3 black_box (spi-124, 150, 250). The third black box was written because the confession lands as a shared yes. 55 cards carry a starter (22.0%). Every scenario has a title, a 31-63 word single-paragraph description and a specific question, so all 112 count as real scenarios (at least 100 required).
- **Family counts (plan families, pilot slugs folded in, actual / plan).** preferences 12/12, attraction 11/11, initiation 12/12, anticipation 11/11, fantasy-vs-reality 13/13, roleplay 13/13, communication 12/12, dirty-talk 3/3, long-distance 13/13, erotic-games 9/9, chemistry 10/10, experiences 10/10, novelty 9/9, confidence 8/8, change-over-time 9/9, turn-ons 10/10, compatibility 11/11, masturbation 5/5, mutual-masturbation 3/3, being-watched 5/5, oral-sex 6/6, positions 6/6, sex-toys 7/7, edging 4/4, orgasm 6/6, power-exchange 7/7, sensory 5/5, striptease 4/4, location 4/4, timing 4/4, afterwards 3/3, clothing 5/5. Every family is on plan; the largest are fantasy-vs-reality, roleplay and long-distance at 13 (5.2% of 250). No family is above 10%.
- **Opener distribution (222 non-NHIE questions).** Which 52 (23%), How 48 (22%), What 34 (15%), When 25 (11%), In 11 (5%), Where 8 (4%), the rest spread over After, Do, If, Would, On, During, Who, Is, At, Why and others. Nothing is near 30%. The most repeated two-word opener is "How appealing" at 17 (8%), all on the interest scale.
- **Plan angles used in batch 4.** Chest attention, a mid-session handover of the lead, body hair; a language I do not speak, strength or softness; saying not tonight, an exit line from a dinner, a regretted refusal (NHIE); the day before a first night, an intermission between rounds; a dress rehearsal for a fantasy, how a fantasy has drifted; an interpreter pairing, strangers at a wedding table, what rescues a stalled scene; how a partner signals they are about to finish, one truthful question; being a talker or a listener; a read-aloud call, a directed video call, a scheduled message; bingo, a deliberately lost game (NHIE); a key-card corridor, testing whether it is mutual, where chemistry lands in the body; a courier at the door (NHIE), what surprised me about myself; how much of a night is new, what I would mark down on a first attempt; undressing the first time, what I do when self-conscious; desire before or after touching, what has improved; where the eye goes, a way of moving; ideal week, trying one thing once, different speeds; when solo time rises; being watched while dressing; what to hear while giving oral sex; a position I keep wondering about; a toy in the luggage (NHIE), a remote; what breaks my control when teased; how many orgasms, what my hands do at the finish; being set the pace by a count; a blindfold tasting; an hourly clothing forfeit; the unused room; an early alarm (NHIE); the clean-up; a clothes-free day (black box).
- **Quality loop on batch 4.** `bank_check.mjs --strict` found three errors on the first run (spi-218 option overlap, spi-243 and spi-242 question overlap), all reworded. A cold reread then replaced seven cards that asked a preference already in the bank: spi-201 (reading a partner's signals repeated spi-055 and spi-092; now how I say not tonight), spi-204 (getting ready repeated spi-095; now the day before a first night), spi-213 (length of dirty talk repeated spi-049; now talker or listener), spi-220 (a lift scene repeated the speak, move closer or hold the tension triad of spi-111 and spi-112 and a Romantic lift option; now a key-card corridor asking what I want them to do), spi-225 (a rating format overlapped spi-061 and spi-158; now what I would mark down), spi-231 (banter repeated rom-198; now a way of moving), spi-243 (what my partner does at the moment I finish overlapped spi-077; now what my hands do). Three option sets and one question were also reworded: spi-237 (its "warning before the finish" option repeated spi-211), spi-229 (an option repeated spi-113), spi-216 (now the sender's side, so it does not repeat spi-024), spi-202 (question made distinct from spi-036).
- **Spicy audit (all 250 cards).**
  - `bank_check.mjs --strict` and `--final --strict`: no errors, 0 flags, 0 notes. All four categories are at target (250, 250, 300, 250).
  - Banned phrase scan over every title, description, question, starter and option: the guide and test lists plus completely normal, perfectly, nothing wrong, no right answer, everyone is different, varies, common, it is okay, no pressure, plenty of people, some people, optional, you must, 18+. Three hits were rewritten (spi-110 "in common" now "shared none of my interests", spi-157 "know each other perfectly" now "inside out", spi-194 "fits perfectly" now "fits exactly"). The remaining hits are "normally" in spi-118, 136 and 191, which is an adverb and not reassurance.
  - Near-duplicate preference scan: all 250 questions and options printed and read. Besides the batch 4 replacements above, two earlier post-pilot cards asked a preference already in the bank and were rewritten with the same ids: spi-176 (what taught me most repeated spi-119; now how my first reaction to a new idea has changed, topic `spi.reaction-to-new-ideas`) and spi-195 (the accessory on a partner repeated the partner-outfit card spi-140; now the one item I keep on when everything else comes off, topic `spi.keeping-one-thing-on`). Pilot cards were not edited.
  - Romantic-filler scan (lighting, candles, cuddling, kissing, hugging, comfort, reassurance, romance): no card is built on atmosphere. Only spi-117 "Lights On" has lighting as its subject, and it is about being seen in full light, which is a planned confidence angle; it was kept. Kissing appears as one option each in the pilot cards spi-004 and spi-017 and the spi-112 option list, none as a topic.
  - Spicy against Romantic, Deep and Funny: question and answer similarity above 0.34 listed 16 pairs, all surface word overlap (spi-083 against rom-113 and similar). Keyword scan for the batch 4 concepts (courier, alarm, luggage, lift, wedding, forfeit, banter, score, mirror, towel) found only rom-198 (banter, fixed), rom-143 and rom-145 (lift, fixed by replacing spi-220) and rom-188 (a forfeit, a different card from spi-217). No identical option text appears across categories.
  - Answer sets: new options were checked for overlap, parallel form, one obviously better answer and mixed subjects; six sets were made grammatically parallel (spi-199, 202, 205, 210, 219, 229). No option pair is above 60% overlap.
  - Description lengths: 31-63 words (limit 30-130). Titles are all distinct. Spelling: no US spellings (the only hits are the approved benchmark spi-003 "organized", "practice" as a noun in spi-012 and 063, and "fall" as a verb in spi-234). Spaceship terms: 0 cards (0%).
  - Spicy hard limits: nothing in the batch involves minors or age cues, coercion, violence, public sex, bestiality, incest, substances, degradation or real persons. Answers describe interest only.
- **Checks (Actual).** `bank_check.mjs --strict` and `--final --strict`: no errors, 0 flags. Focused run (pilot bank, bank targets, dedupe, preview, generator): 67 tests, 67 pass. `after_hours_bank_targets.test.js` with `AIRLOCK_EXPECT_FINAL=1`: 14 pass, 0 fail. `node --check` on `spicy.js` and `spicy/b02.js`, `b03.js`, `b04.js` clean; `git diff --check` clean (the AIRLOCK files are still untracked, so it only covers tracked changes; trailing whitespace in `b02..b04.js` was grepped separately). The denylist grep (`innerHTML|insertAdjacentHTML|service_role|\.style\.`) found only the pre-existing comments and `explore_ui.js` `style.setProperty`. No test was changed. The full suite was not run and no live Supabase test was run.
- **Not Tested.** How the cards read in the preview or in a room with real adults, the black box reveal for spi-250 in a live room, browser rendering, the adult eligibility and consent screens in front of these cards, live rooms. Whether the tone lands is for human review in Pilot review. All four categories are now at target; task 12.2 stays open until the user approves.

## Task 12.2 full-bank expansion, expansion documents generated (final step part 1 of 2; task 12.2 stays OPEN)
- **Done.** Three review documents were generated from the live bank by dev-only scripts (no dependencies, no network). Re-run a script after any bank change.
  - `docs/AIRLOCK_FULL_QUESTION_BANK.md` from `scripts/export_full_bank.mjs`: all 1,050 cards by category and id, with a contents list and counts.
  - `docs/AIRLOCK_EXPANSION_REVIEW.md` from `scripts/export_expansion_review.mjs`: 25 newly authored cards per category (100 total, pilot ids 001-030 excluded). Stratified by format (largest-remainder, proportional to the new-card format mix) and then by family (round-robin, unused families first), mulberry32 seed 20240601. Method and strata table are in its header. Rare formats can receive zero seats (Funny black_box, Spicy 18+ black_box and hold_breath).
  - `docs/AIRLOCK_BANK_AUDIT.md` from `scripts/export_bank_audit.mjs`: every number computed from the bank (counts, formats, families, topics, scenarios, special formats, starters, openers, spaceship share, options, scales, duplicate checks, content scans, consistency, `bank_check --final --strict` output), plus the model note and known limitations. Its last section, "Verification results (stress tests, full suite, preview)", is a placeholder for part 2; re-running the script keeps whatever is written there.
- **Small script change.** `scripts/bank_check.mjs` now exports `THERAPY_SPEAK` and `REASSURANCE` so the audit reuses the same phrase lists. No behaviour change.
- **Checks (Actual).** `node --check` on the three new scripts and `bank_check.mjs`; `bank_check.mjs --final --strict`: no errors, 0 flags; regenerating all three documents gives byte-identical output; `git diff --check` clean; no trailing whitespace in the new documents or scripts.
- **Found while auditing.** Spicy starters of spi-053 and spi-108 are identical (no check covers starters). The bank validator does not require 3-5 options for black_box; Romantic and Deep have none by authoring choice.
- **Not Tested.** Stress tests, the full suite and the preview run (part 2), and editorial quality. No task status was changed.

## Task 12.2 full bank expansion complete (editorial approval pending; final step part 2 of 2; task 12.2 stays OPEN)
- **Final counts (Actual).** 1,050 cards: Romantic 250, Deep 250, Funny 300, Spicy 18+ 250. 930 are new (pilot ids 001-030 per category are the frozen floor). Formats: Romantic choice 238 / hold_breath 12; Deep choice 240 / hold_breath 10; Funny nhie 117 / choice 171 / black_box 5 / hold_breath 7; Spicy 18+ scenario 112 / choice 104 / nhie 28 / hold_breath 3 / black_box 3. 0 placeholders, 0 duplicate ids or topic ids, scenario cards only in Spicy 18+.
- **New files.** Bank batch files: `js/after_hours/bank/romantic/b01-b04.js`, `deep/b01-b04.js`, `funny/b01-b05.js`, `spicy/b01-b04.js` (plus `bank/batches.js` from step 0). Scripts: `scripts/export_full_bank.mjs`, `export_expansion_review.mjs`, `export_bank_audit.mjs`, `bank_stress.mjs` (also `bank_check.mjs` and `bank_batch_report.mjs` from step 0). Test: `tests/unit/after_hours_bank_stress.test.js` (10 tests). Documents: `docs/AIRLOCK_FULL_QUESTION_BANK.md` (all 1,050 cards), `docs/AIRLOCK_EXPANSION_REVIEW.md` (100-card stratified sample for editorial review), `docs/AIRLOCK_BANK_AUDIT.md` (generated numbers plus the hand-written verification section).
- **Verification (Actual).**
  - `AIRLOCK_EXPECT_FINAL=1 node --test` over the bank-target, pilot-bank, dedupe, generator, preview and stress files: 77 tests, 77 pass, 0 fail, 0 skipped. `bank_check.mjs --final --strict`: no errors, 0 flags, 0 notes.
  - Full unit suite `node --test tests/unit/*.test.js`: 412 tests, 412 pass, 0 fail, 0 skipped (also with `AIRLOCK_EXPECT_FINAL=1`). One run each; the cockpit test did not hang.
  - `scripts/bank_stress.mjs`: 100 seeded sessions per category played to exhaustion; 0 problems. Every session served all N cards and was first exhausted at round N+1 (251 / 251 / 301 / 251). Replay deterministic every round, no repeats, exhausted object always the safe one. Max consecutive same family: 1 in the first 50 rounds, 2-3 over a whole session. Black Box detection correct in both option orders on all 8 black_box cards; Hold Breath never forces an answer; 1,000 random calls produced no category leak. In the first 20 rounds one card appears in at most 14-21 of 100 sessions (uniform expectation 6.7-8). Details in the audit's verification section.
  - Preview: same bank modules, 250 / 250 / 300 / 250 in pilot review on all four tabs, histories independent, local-host gate unchanged, no logging or answer storage (grep and test). One headless Chrome 158 run through a temporary local server and the DevTools protocol: all four tabs, pilot counts, Generate 10 and Generate 50 worked with no console errors; screenshots viewed; temp files deleted.
  - `node --check` clean on `js/after_hours/**`, `scripts/*.mjs` and the new test; `git diff --check` clean; no trailing whitespace in untracked bank files; security grep over `js/` and `index.html` shows only comments and the existing `explore_ui.js` `style.setProperty` calls.
- **Flaky tests.** None seen. The intermittent `cockpit.test.js` did not recur in the runs above. Earlier in the expansion the generator property test failed once on a random seed because of rom-105 (fixed, see below).
- **Defect fixed in this step.** spi-053 and spi-108 had identical conversation starters; spi-108 now has its own (one line in `js/after_hours/bank/spicy/b02.js`). The three documents were regenerated.
- **Deviations from the prompt.**
  - Romantic and Deep have no black_box cards, by authoring choice (a black box is a two-option Yes/No card, the guide asks for 3-5 options on choice cards). Funny has 5 and Spicy 18+ has 3.
  - Test edits made during the expansion: `tests/unit/after_hours_bank_targets.test.js` list building (batch-based), and a black_box exemption from the interest-scale rule in `tests/unit/after_hours_pilot_bank.test.js`. No test was weakened to get green otherwise.
  - rom-105: the option wording that matched the generator test's `guess` regex was reworded (the test was not changed).
  - Earlier validator word-list changes during the expansion (banned, reassurance and US-spelling lists; `THERAPY_SPEAK` and `REASSURANCE` are exported from `bank_check.mjs`). See the earlier expansion entries for each change.
  - Spicy 18+ scenario descriptions are 31-63 words, shorter than the 60-120 aspiration, because of the no-padding instruction. The validator range stays 30-130.
  - 930 new cards were written; the 120 pilot cards were kept unchanged as the floor of the 1,050.
- **Model note.** The session context reports Claude Sonnet 5.5. Which model executed each sub-agent batch cannot be verified from the agent, so no per-batch attribution is claimed.
- **Known limitations.** Editorial quality is unrated and the checks are mechanical; jokes, tone and fairness need the user's review of the three documents. Duplicate detection is lexical. spi-117 ("Lights On") was kept and may be replaced. The review sample has no seat for rare formats. Starters are not checked for repeats by the validator. Browser behaviour beyond the one headless Chrome run (Safari, Firefox, real phones, real GPU), the production game route, and live Supabase behaviour are Not Tested. At 1280 x 900 the Romantic generator view shows a large empty area above the quarters panel (existing layout, not changed).
- **Status.** Task 12.2 stays open pending editorial approval. No other task status was changed. No gameplay, SQL, asset, dependency or Captain's Quarters behaviour changed.

## Scope_Decision SD-14: Elysium treasure hunt, redeemable favours and shareable vouchers (APPROVED by the user)

Documentation record only. Implementation is phased; only phases 1-2 are authorised now.

- **Baseline.** Commit `7521efd`, tag `checkpoint-pre-elysium-overhaul`, branch `feature/elysium-treasure-overhaul`; clean tree verified before work began.
- **Golden Ticket reference asset.** `assets/Artwork relics/ElysiumTicket.png`, 846x900 px, sha256 `2a73acb26e3d3cc775750b8b707784e4edf7d384db32fe4bc666ae69bb3fc5fc`, tracked in git. Preserve byte-for-byte (no edit, re-encode or move).
- **Scope summary.**
  - Every physical treasure is obtainable and auto-deposited into the Elysium Treasure Chest. Existing artwork and quirky names are unchanged.
  - An authored bank of exactly 50 favours with stable ids replaces the decorative descriptions.
  - Five preferred fixed mappings: One Very Dramatic Lightbulb -> 01 The Confession Pass; Magical Mushroom -> 11 Netflix Royalty Pass; Rock With Confidence Issues -> 21 The Wardrobe Director; Whispering Seed -> 31 The Golden Ticket (with `ElysiumTicket.png` as its dedicated reward artwork); Pebble That Will Not Be Taking Autographs -> 02 Love Letter Delivery. Any name discrepancy against the real catalogue is reported, not silently fixed.
  - Assignment is deterministic, adventure-stable, independent of discovery order, and versioned.
  - One reusable, data-driven voucher renderer modelled on the Golden Ticket design.
  - Exports: original voucher (about 0.94 aspect), Instagram Story 1080x1920, feed 1080x1350. Web Share API with save and copy fallbacks.
  - Single-use redemption with states Available, Requested, Accepted/Awaiting fulfilment, Redeemed, Expired. Separate redemption and fulfilment deadlines. Redeemed and expired vouchers are kept as souvenirs.
  - The cockpit Collectible section is removed completely.
  - Post-adventure Elysium revisit and missed-treasure hunting, without replaying missions or cinematics.
  - Existing saves stay compatible.
  - Local-only treasure preview through the existing preview gate.
  - Excluded: new artwork, AI services, new dependencies, production deploy, AIRLOCK changes (task 12.2 stays open; 12.4 and 12.5 are not started by this decision).
- **Headline deviation (deliberate, user's explicit instruction).** The voucher headline is the ARTIFACT name. The reference artwork uses the reward title as headline with the artifact on a small line above it.
- **Visual reference observations** (from inspecting the actual image): deep navy background; centred three-line header (TWO STRANGERS, ONE SPACESHIP / gold "✧ ELYSIUM ✧" / TREASURE REWARD CERTIFICATE); diagonal trail of small grey star dots; two soft purple concentric ellipses as a halo behind a central gold illustration; two gold four-point sparkles; small-caps "DISCOVERED ARTIFACT · NAME" line; gold bold title; white description; muted italic note; thin divider; two-column grey labels with gold values (VALIDITY / REDEMPTIONS); outlined gold rounded status pill (UNREDEEMED); centred footer "Some treasures are worth more than gold." The text is embedded in the PNG, so other vouchers recreate the layout on canvas, and the Golden Ticket uses a non-destructive source-rectangle draw of the ticket and halo region.
- **Phases.**
  1. Audit and reward foundation (task 13.1).
  2. Voucher renderer, five-voucher preview and PNG export; STOP for user visual approval (task 13.2).
  3. Integration (task 13.3), only after approval.
  4. Final verification (task 13.4).
- **Authorisation.** Only phases 1-2 now. No SQL migrations are applied in phases 1-2.
- **Credits.** Per SD-08; no estimate given.
- **Status.** Planned / Not Implemented. Browser and device checks Not Tested.

## SD-14 Phase 1 (task 13.1): audit and reward foundation (checkpoint)
- **Delivered (not wired into the game):** `docs/ELYSIUM_TREASURE_REWARDS.md` (audit, 50-favour table, mappings, rules, versioning, Phase 3 SQL needs); `scripts/artwork_baseline.mjs` and `docs/ELYSIUM_ARTWORK_BASELINE.json` (44 asset hashes plus 17 SVG builder markup hashes; `--verify` also compares against `7521efd`; ElysiumTicket.png sha256 `2a73acb2...c5fc` confirmed); `js/content/rewards.js` (50 rewards, `BANK_VERSION` 1); `js/content/reward_assignment.js` (`ASSIGNMENT_VERSION` 1, `assignRewards`, `assignmentFor`); `tests/unit/rewards.test.js`.
- **Findings.** 5 catalogue treasures, only Whispering Seed reachable (Mission 1 is the only Explore Mode mission). Four of the five user names (lightbulb, mushroom, rock, pebble) are Mission 1 red-herring lines, not catalogue treasures, and "rock" and "pebble" are the same hotspot, so rewards 01, 02, 11, 21 are reserved and unassigned pending a user decision. Discovery and chest are in-memory only; PROP-03 SQL is not deployed (proposal file only). Collectibles (6, server, feed endings) and treasures (5, local) are separate systems. The cockpit Collectible section is the `collectible-chip` block in `renderReveal` (`js/main.js`) with CSS in `css/stage.css`.
- **Tests.** Focused run (rewards, treasure-chest, explore): 34 pass, 0 fail. Full suite not run. Browser checks Not Tested. No SQL applied, no artwork, AIRLOCK or gameplay change.

## SD-14 Phase 2 (task 13.2): voucher renderer, five-voucher preview and PNG export (checkpoint)
- **Delivered (not wired into the game):** `js/vouchers/` (layout, renderer, preview data, gate, preview UI), `css/voucher_preview.css`, one gated branch in `js/main.js`, `tests/unit/vouchers.test.js`, screenshots in `docs/screenshots/vouchers/`. Details, measured reference colours, headline decision, Golden Ticket handling, export sizes and fidelity assessment: `docs/ELYSIUM_TREASURE_REWARDS.md` section "Voucher renderer".
- **Preview:** `/?preview=treasure#/preview/treasure`, local host only.
- **Decisions.** Artifact name is the headline (user override), reward title is the small line `UNLOCKED · TITLE`; the Golden Ticket voucher follows the reference exactly. Rock and pebble share one existing sprite (no distinct art).
- **Tests.** `vouchers.test.js` 15 pass; with `rewards.test.js` 24 pass, 0 fail. `node --check` clean, `git diff --check` clean, security grep adds no new hits (pre-existing `.style.setProperty` in `js/explore_ui.js`). `node scripts/artwork_baseline.mjs --verify`: 44 files and 17 SVG builders match.
- **Browser (headless Chrome, macOS, local http server).** Preview at 1440x900 and 390x844 (no horizontal overflow); 11 PNG exports viewed and compared with `ElysiumTicket.png`; click-to-open, status/format change, longest-name toggle and Save PNG blob (image/png, named file) exercised through CDP; forced image failure returns `ok:false` with a non-blank canvas.
- **Not Tested.** Safari, Firefox, real phones, native share, disk download, production.
- **Status.** Implemented on automated checks and headless Chrome; the user's visual approval is PENDING. **13.3 must not start** until the user approves. No SQL, no artwork, no AIRLOCK change.

## SD-14 Phase 2 corrections (task 13.2 follow-up)
- **Scope.** User-approved voucher design, corrections only; 13.3 not started (no gameplay wiring, chest, cockpit, hotspots, SQL, persistence or sharing integration). No artwork, AIRLOCK, task 12.2 or dependency change. Branch `feature/elysium-treasure-overhaul`; nothing committed.
- **Catalogue (user decision, supersedes the earlier no-new-treasures limit).** Nine physical treasures in `PHYSICAL_TREASURES` (`js/content/treasures.js`): the five catalogue treasures plus `dramatic_lightbulb`, `magical_mushroom`, `confident_rock`, `autograph_pebble`. `TREASURES` stays five (chest and Explore tests unchanged). Fixed rewards 01/11/21/31/02; the other four draw from 45, keyed by treasure id only. `ASSIGNMENT_VERSION` 2; no persisted assignment exists, so no migration.
- **Rock and Pebble artwork.** Still the shared `glow_pebble` sprite. Inspected the art library, `assets/elysium/*` and the three relic JPEGs; none fits (reasons in the doc). Needs new artwork if the user wants a difference.
- **Validity root cause.** The stress fixture kept reward 31 but swapped in Netflix text, and validity was a pre-computed string on the data. Now derived only from reward definition plus timestamps via the new `js/content/reward_timing.js` (redemption deadline, fulfilment deadline, active duration, `isExpired` applying only to the redemption deadline).
- **Presentation.** New status labels (internal ids kept); divider and bar inset 40; art +15%; balanced headline wrap; Story recomposed (1.2 scale over 846x1600 logical, safe zones asserted); personalisation by owner role; preview extended to nine treasures, 50 rewards, fixtures labelled as test fixtures; `voucher_export.js` returns images only.
- **Tests (focused only).** reward-timing, rewards, vouchers, treasure-chest, explore: 67 pass, 0 fail. `node --check` clean on `js/content` and `js/vouchers`, `git diff --check` clean, security grep on `js/vouchers`, `js/content`, `index.html` finds nothing. `node scripts/artwork_baseline.mjs --verify`: 44 files and 17 SVG builders match the JSON and 7521efd. Full suite not run.
- **Browser (headless Chrome 2x, local http.server, temp harness deleted).** 17 PNGs plus a preview screenshot in `docs/screenshots/vouchers/`, all viewed. Observed: ticket crop is the real PNG; divider and bar now clearly inset; Netflix 31-days-ago voucher shows `Until <date>`, EXPIRED, dimmed art; two-line headline balanced after a fix (first export left "Me" alone on the second line); Story keeps header, art, text and bar inside the safe zones with empty bands only in the safe areas; personalised line reads `For Sam · from Alex` for a Co-Pilot owner; redeemed stamp overlaps the halo edge as designed. Honest caveats: the compass and the mushroom art now slightly exceed the inner halo (still inside the outer one); the shared rock/pebble art looks identical; the preview reference image is the unedited original and still reads UNREDEEMED. Not Tested: Safari, Firefox, real phones, share sheets, real GPU, production.
- **Phase 3 plan** written in `docs/ELYSIUM_TREASURE_REWARDS.md` (placements per frame, revisit flow, migration, collectible removal and ending-independence tests, SQL `sql/06_elysium_treasures.sql`, sharing). Pending user decisions: entitlement ownership (A independent per player, recommended, or B per discoverer); moving the Whispering Seed to M5 and Heart to M4; fate of the `river` herring.
- **Status.** 13.2 corrections complete on automated checks and headless Chrome. 13.3 not started and still needs the user's approval.
## SD-14 Phase 2 final approval (task 13.2 closed)
- **Approval.** The user gave FINAL visual approval of Phase 2 (voucher design and revised Story composition). 13.3 not started.
- **Final corrections.** Validity wording now comes from one rule in `js/content/reward_timing.js` (`validityLabelAt(now)`): expired -> `Expired on D`, active timed -> `Until D`, unknown deadline -> `Within 30 days of discovery`, no expiry -> `Anytime`. Dates are en-GB, always UTC. The Golden Ticket (31) shows `Anytime`, following the user's rule for rewards without expiry. Expired artwork is no longer faded; only the EXPIRED pill marks it. REDEEMED stamp unchanged.
- **Fixture finding.** The 31-day fixture uses the real clock (system date 28 Nov 2026): discovered 28 Oct 2026 + 30 days = 27 Nov 2026, so the old "Until 27 Nov 2026" was correct arithmetic. Only the wording was wrong. No date bug.
- **Exports.** `feed-lightbulb.png` opened and inspected: no defects. `expired-netflix-31-days.png` re-exported (full colour, "Expired on 27 Nov 2026").
- **Tests.** rewards, reward-timing, vouchers: 44 pass, 0 fail. Baseline `--verify` passes.
- **Approved decisions for Phase 3 (not implemented).** Ownership Option A: one shared room discovery plus independent per-player entitlements, both referencing the same assigned reward. Nine treasures and five fixed mappings approved. Assignment version 2 is persisted with the reward-definition version. Locations: M1 lightbulb in the yellow vine lights, mushroom is the large purple mushroom; M2 Babel Pearl in blue sparks between the falls, Pebble on wet shoreline rocks (replaces the old river decoy); M3 Starlight Compass on the floating islands, Rock on the cliff beside the falls; M4 Frozen Memory Shard in cyan root veins, Heart of the Cosmos at the light at the tunnel's end; M5 Whispering Seed and Golden Ticket in the roots of the sunlit tree. Mission fields of Whispering Seed and Heart of the Cosmos change accordingly. Shared `glow_pebble` sprite accepted for Rock and Pebble. Minor illustration overlap approved.
- **Not Tested.** Safari, Firefox, real phones, production.

## SD-14 Phase 3 step 1 (task 13.3, STEP 1 of 3; task 13.3 stays OPEN)
- **Scope.** Catalogue consolidation and persistence layer only. No player-facing UI, Explore Mode behaviour, AIRLOCK/After Hours, task 12.2, artwork, dependencies, mission content, endings or cinematics changed. No SQL applied to any database. Branch `feature/elysium-treasure-overhaul` on top of ca75374; nothing committed.
- **Delivered.** One nine-treasure `TREASURE_CATALOGUE` with derived `TREASURES`, `PHYSICAL_TREASURES`, `SORTED_TREASURE_IDS`; `sql/06_elysium_treasures.sql` (3 tables, 5 client RPCs, internal assignment and timing helpers, RLS SELECT only); `js/api.js` wrappers and error messages; `js/elysium/treasure_state.js`; tests `elysium_sql`, `elysium_parity`, `treasure_state`, guarded live `tests/sql/elysium_treasures.test.js`. Details and changed assertions: `docs/ELYSIUM_TREASURE_REWARDS.md`, "Phase 3 step 1".
- **Decisions.** Gating: mission <= current_mission or room completed. Second fulfil raises invalid_transition. `active_until` is set at fulfil (matches `reward_timing.js`).
- **Results.** Focused run (treasure-chest, explore, rewards, vouchers, reward-timing, elysium_sql, elysium_parity, treasure_state, live): 92 tests, 91 pass, 0 fail, 1 skipped (live test: "pending user SQL application"). `node --check` clean, `git diff --check` clean, security grep clean (pre-existing `.style.setProperty` in explore_ui.js only). Artwork baseline `--verify`: 44 files, 17 builders match. Full regression suite not run by instruction.
- **Not Tested.** The SQL has never run on Postgres (no local server): syntax, bigint operator resolution, concurrency and the live assignment parity are unverified until the user applies 06 and runs the live test. Browser behaviour of the nine-compartment chest is Not Tested.

## SD-14 Phase 3 step 2 (task 13.3, STEP 2 of 3; task 13.3 stays OPEN)
- **Scope.** Explore Mode generalised to all five missions, the discovery and notification flow, the Golden Ticket reveal, and the "Revisit Explored Worlds" post-adventure feature. No chest/redemption/sharing UI (step 3), no AIRLOCK/After Hours/task 12.2, no artwork edits, no mission/question/ending/cinematic content changes, no new dependencies, no SQL file changes beyond client-side awareness of a missing server object. `sql/06_elysium_treasures.sql` is still not applied to any database. Branch `feature/elysium-treasure-overhaul`; nothing committed.
- **Delivered.** Frame-aware hotspot geometry (`frameFor`/`aspectFor`/`geometryFor` in `js/content/treasures.js`, reading `js/cinematic/manifest.js`); full `SPOTS`/`VIEWPOINTS` data for all 5 missions; `js/elysium/discovery.js` (discovery session controller: polling, dedup, offline "pending" queue, partner-notice detection); `js/elysium/discovery_ui.js` and `css/discovery.css` (notice, partner notice, Golden Ticket); `js/elysium/revisit_view.js` and `revisit_ui.js` plus a new `#/room/<id>/explore` route (`js/route.js` `isRevisitRoute`) and `main.js` wiring for both the cockpit's Explore and a standalone Revisit Explore. `js/api.js` gained a `not_deployed` error code for missing SQL objects, and a `session_expired` check fixing a pre-existing `'expired'` substring collision with "JWT expired". Details, the full hotspot table and the M3/M4 real-frame adaptation: `docs/ELYSIUM_TREASURE_REWARDS.md`, "Phase 3 step 2".
- **Decisions.** The real `03_ancient_treeline.webp`/`04_planet_vista.webp` frames show different content than the approved plan assumed (a river forest and a great tree with floating islands, respectively, rather than floating islands and root veins). Each treasure was kept in its approved mission and placed on the closest matching real feature instead of the literal wording; placement checked visually and adjusted twice. Mission 1's `river` herring was removed (its mission now holds the M2 shoreline pebble) rather than kept as a decoy with a new sprite, since it had become a duplicate-risk once the pebble moved to M2.
- **Results.** New `tests/unit/explore_missions.test.js` plus updated `tests/unit/explore.test.js` pass. Full regression sweep (cockpit, treasure-chest, treasure_state, elysium*, after_hours_route, stage, ending-controller, cinematic-manifest, rewards, vouchers, elysium_parity, remote-sync, after_hours_airlock) passes after the `api.js` error-mapping fix. `node --check` clean on all touched files, `git diff --check` clean, security grep clean. `node scripts/artwork_baseline.mjs --verify`: 44 files and 17 builders still match. An offline, temporary CDP/headless-Chrome harness against a fake backend (built and deleted in this session, not part of the repo) ran 39 scripted browser checks at 1440x900 and 390x844, all passing: per-mission Explore, mission gating, discovery dedup, notice content and viewport fit, focus management, already-found no-duplicate, call-surface restriction, herring no-op, partner notification and its self-clear, completed-room revisit list and counts, the Golden Ticket's exact asset and dimensions, revisit across all 4 ending codes, and the missing-SQL degrade-then-save-on-retry path. Screenshots reviewed visually.
- **Not Tested.** Real GPU, Safari/Firefox, real phones, and any live run against a real Supabase database (the SQL from step 1 is still not applied). The chest UI itself is unchanged in this step, so "View Treasure" still opens the existing, not-yet-redesigned chest tab. The old in-memory Whispering Seed prototype discovery remains unrecoverable (no timestamp, nothing to copy); players simply rediscover it once the SQL is applied.

## SD-14 Phase 3 step 3 (task 13.3, STEP 3 of 3; task 13.3 stays OPEN)
**Done (client, static tests, offline browser harness):** server-backed "Your Elysium Treasures" chest (progress n / 9, concealed slots, five filters, voucher detail with my and my copilot's status), redemption workflow UI on the step 1 RPCs (confirm, request, cancel, accept, defer, decline, fulfil, busy state, re-read after each RPC, incoming-request banner), sharing (Web Share Level 2, Save PNG, Copy Message, three formats, personalisation off by default), cockpit collectible chip and CSS removed, ending logic unchanged (fixture table and file hashes pinned). New files: `js/elysium/{chest_view,collection,chest_ui,share}.js`, `css/treasure_collection.css`, `tests/unit/treasure_collection.test.js`. Edited: `js/main.js`, `js/elysium/discovery.js` (`reload()`, signature includes entitlements), `js/treasure_chest_ui.js` (two exports), `css/stage.css`, `index.html`; two assertions in `tests/unit/treasure-chest.test.js` follow the new wiring (main.js strings), nothing weakened. No SQL, artwork, dependency, mission content or ending change; AIRLOCK untouched.
**Checks:** focused suites 210 tests, 210 pass after the two assertion updates (treasure-chest, elysium*, vouchers, rewards, reward-timing, cockpit, explore*, journal*, endings, route, treasure_state, stage, new file); `node --check`, `git diff --check`, security grep (only pre-existing comment and CSS custom-property hits), artwork baseline verify pass. Live test `tests/sql/elysium_treasures.test.js`: skipped, "pending user SQL application". Full regression is 13.4.
**Not Tested:** live database and RPCs, `main.js` in a browser (harness used the modules directly), cockpit reveal screen in a browser, native share sheets, real devices, Safari/Firefox. **Blocker:** user must apply `sql/06_elysium_treasures.sql`, then run the live test and a two-browser run. Details and suggested commit message: `docs/ELYSIUM_TREASURE_REWARDS.md` "Phase 3 step 3". Credits: no new figures supplied (Actual not recorded).
## SD-14 Phase 3 live verification: database (task 13.3, step 1 of 2; task 13.3 stays OPEN)
**Done:** `sql/06_elysium_treasures.sql` (applied by the user) verified live on the approved throwaway project (`dqzzmdwimuwdtpfpwhcp.supabase.co`, hostname checked first). `tests/sql/elysium_treasures.test.js` extended: shared three-user setup, an RLS/grants/RPC-access test, a nine-treasure collection test driven through real missions (assignment and timing parity, gating), and an opt-in expiry test with `docs/sql_test_snippets/elysium_expiry_fixture.sql`.
**Actual results:** two live runs, each 3 pass, 0 fail, 1 skipped; static `elysium_sql`/`elysium_parity`/`treasure_state` 22 of 22 pass. No defects found; no corrective SQL (`sql/07` not needed). No rate limit hit.
**Not Tested / pending user action:** expired-request refusal and accepted-past-deadline fulfilment (need the fixture snippet), live two-browser run (step 2). Detail in `docs/ELYSIUM_TREASURE_REWARDS.md` "Phase 3 live verification: database".

## SD-14 Phase 3 live verification: application (task 13.3, step 2 of 2)
- **Result.** A-D, F-H passed; E and I passed except the expired-request cases, which stay pending the user's SQL fixture; J passed in headless Chrome only. Full table, method and observations: `docs/ELYSIUM_TREASURE_REWARDS.md` ("Phase 3 live verification: application"). Screenshots: `docs/screenshots/elysium_live/` (13 small JPEGs).
- **Defects fixed.** (1) Incoming-favour banner covered the "Look around" button. (2) Local finds and Explore state leaked into a second room opened without a reload. Regression tests added; `node --test`: 542 tests, 539 pass, 0 fail, 3 skipped. `node scripts/artwork_baseline.mjs --verify` passed (44 files, 17 svg builders).
- **Not Tested.** Expiry live cases, Firefox (screenshot blank), Safari, real devices, native share sheets, audible audio. The throwaway project only; production untouched. No rate limit hit (2 anonymous sign-ins).


## SD-14 Task 13.3 corrective pass: route restoration and multiplayer UI defects

**Status at the time of this corrective pass:** code checks passed while the two expiry fixture cases were still pending. The fixture evidence was completed afterward and is preserved in the final checkpoint below. Task 13.4 was not started.

### Root causes and corrections

- The room hash was previously a single cockpit/revisit distinction. Explore mission selection, chest/detail selection and journal visibility were transient, so refresh and browser history could lose the active screen. Added guarded room routes for Elysium list, mission Explore, chest list, treasure detail, journal and cockpit compatibility. Late state callbacks now render only the current room-scoped route.
- Favour notices were not present in the standalone Explore pane, and the temporary request acknowledgement remained after a fresh entitlement read. The existing polling/discovery read now supplies stable request-id notices on cockpit/reveal, Explore, revisit, chest and detail screens; request acknowledgement clears after authoritative reload.
- Long discovery and favour text lacked enough width constraints at narrow viewports. Added wrapping/max-width/header-clearance CSS and focused assertions.

### Verification record

- Focused route/Explore/discovery/chest/treasure-state/reward/voucher/parity/catalogue tests: **127 passed, 0 failed**.
- Changed JavaScript syntax checks: **passed**.
- `git diff --check`: **passed**.
- `node scripts/artwork_baseline.mjs --verify`: **passed**; protected artwork and SVG builder baseline unchanged.
- Security scan found no new `service_role`, unsafe HTML or inline style changes. Existing CSSOM camera writes in `js/explore_ui.js` remain the approved camera mechanism.

### Required live expiry run

Command:

```sh
ELYSIUM_EXPIRY_FIXTURE=1 ELYSIUM_EXPIRY_WAIT_SECONDS=300 node --test tests/sql/elysium_treasures.test.js
```

The first three tests passed. The process reached the manual fixture wait and printed disposable ids `66a26661-ebf2-4ac5-8dc3-494eb4cfc538` (available) and `befe63a9-fc2d-4dbb-9ea6-7de12b612dbf` (accepted). It was stopped before the fixture was applied. The populated SQL is recorded in [docs/ELYSIUM_TREASURE_REWARDS.md](ELYSIUM_TREASURE_REWARDS.md); both expiry cases remain **Not Tested**.

### Browser verification

Firefox, Firefox ESR, Chrome and Chromium binaries were unavailable. Real Firefox console/import/mount/network evidence, browser route restoration, element hit testing, Safari and real-device checks are **Not Tested**. Manual Firefox checklist and exact routes are recorded in [docs/ELYSIUM_TREASURE_REWARDS.md](ELYSIUM_TREASURE_REWARDS.md).

## SD-14 final cleanup: legacy Keepsakes and route restoration

**Scope:** final cleanup only. The visible legacy Keepsakes section was removed from the live server-backed Treasure Chest. Internal mission collectibles and endings were not removed or changed: collectible rows, outcome acquisition, `collectibleCode` fields, Mission Log `found:` text, journal Collectibles and `computeEnding` remain in place. AIRLOCK, artwork, rewards, missions, endings and task 13.4 were not touched by this cleanup.

**Route result:** route restoration is fixed in the current implementation. Fresh room loads for `/elysium`, `/treasure`, `/treasure/<discovered-id>` and `/journal` are dispatched through the room loader and mount their route-specific screens after the authoritative snapshot. Unknown or undiscovered treasure ids fall back to Elysium without rendering reward data. The previous live record saying that refresh returned to the cockpit is stale and superseded. The new route assertions are automated source/unit checks only; a fresh full browser route run remains separate.

**Firefox evidence:** the user performed the manual Firefox Treasure Chest acceptance. This is recorded as **User-performed**, not automated. Other Firefox route/browser checks remain **Not Tested** unless separately recorded.

**Expiry status:** the fresh 900-second expiry-fixture run passed both expiry cases after the user applied the two-row backdating fixture in the approved throwaway project's SQL Editor. The user-performed Firefox Treasure Chest acceptance is recorded separately as manual evidence. The live expiry evidence is preserved and was not rerun because no relevant SQL or expiry code changed.

## SD-14 final cleanup verification result

**Expiry fixture:** Passed on a fresh 900-second run against the approved throwaway project. The user applied the generated two-row fixture and confirmed exactly two rows returned. The live test completed **4 passed, 0 failed, 0 skipped**. It verified both required cases: an available entitlement past its deadline is refused with `expired` and remains available; an already accepted entitlement past its deadline remains fulfillable and becomes redeemed.

**Cleanup checks:** Focused SD-14 checks passed **74/74**. JavaScript syntax, `git diff --check`, the required security grep and `node scripts/artwork_baseline.mjs --verify` passed. The visible legacy Keepsakes section is no longer mounted; mission collectible data and ending logic remain intact. The user-performed Firefox Treasure Chest acceptance remains recorded as user evidence, not automation.

**Final regression checkpoint:** The stale implementation-specific source assertion in `tests/unit/after_hours_route.test.js` was replaced with behavioral route protection. The focused AIRLOCK route suite completed **5 passed, 0 failed**. The AIRLOCK controller, SQL, question bank and gameplay were not changed. The primary `node --test tests/unit/*.test.js` run completed under a five-minute bound with **533 passed, 0 failed, 0 skipped** after per-file isolation; the earlier 120-second attempt is recorded as a timeout diagnosis, not a test failure. Task 13.3 is complete. Task 13.4 is now closed by the later SD-14 closure entry.

## SD-14 task 13.4 final verification and feature freeze (closed; production pending)

**Baseline and scope.** The final verification uses the accepted `d014fb8` baseline on `feature/elysium-treasure-overhaul`. No production code, SQL, artwork, reward bank or assignment, AIRLOCK, mission, ending or voucher-design changes were made for this pass. The 533-test full-regression result, four live expiry tests, artwork baseline, user Firefox Treasure Chest acceptance and recorded real Chrome two-profile evidence are reused rather than repeated.

### Verification classification

- **Automated accepted evidence:** `d014fb8` recorded `node --test tests/unit/*.test.js` as **533 passed, 0 failed, 0 skipped**. The full suite was not rerun because no relevant production change followed it. The current focused SD-14 boundary run completed **194 passed, 0 failed, 0 skipped**.
- **Static checks:** relevant changed JavaScript passed `node --check`; `git diff --check` passed. The nine catalogue/assignment mappings, reward timing/expiry labels, local route guard, sharing renderer privacy boundary and no-treasure-import boundary passed their focused checks. Mission collectibles/endings and the AIRLOCK bank are unchanged from the pre-SD-14 checkpoint. The live chest has no visible Keepsakes mount; the legacy demo-only builder remains isolated and is not used by the server-backed chest.
- **Security:** the required grep completed. Its only matches are pre-existing plain-text comments and the approved CSSOM camera writes in `js/explore_ui.js`; no new `innerHTML`, `insertAdjacentHTML`, `service_role` or unsafe inline-style hit was introduced.
- **Artwork:** `node scripts/artwork_baseline.mjs --verify` passed with 44 files and 17 SVG builders. `ElysiumTicket.png` remains at SHA-256 `2a73acb26e3d3cc775750b8b707784e4edf7d384db32fe4bc666ae69bb3fc5fc`.
- **Live SQL:** accepted fresh expiry evidence remains **4 passed, 0 failed, 0 skipped**, covering both available-expired refusal and accepted-after-deadline fulfilment. It was not rerun.
- **Browser evidence:** the user-performed Firefox Treasure Chest acceptance remains accepted user evidence, not automation. The recorded real Chrome two-profile run remains accepted for its A–J checks, including five environments, 9/9 chest, redemption, route restoration, Golden Ticket, sharing, four ending rooms and no mission/ending changes. No new browser smoke was possible because no browser binary is installed.

### Remaining manual acceptance

Reuse an existing completed room. The following are the required concise Firefox/two-player checks. Anything not actually run is **Not Tested**: cockpit → Explore, all five environments and 9/9 chest; detail → Back; one request/accept/fulfil plus decline/defer; refresh cockpit, Explore, Elysium, chest, detail and journal routes; Back/Forward; switch rooms without a reload; no visible Keepsakes; Golden Ticket; original/Story/feed Save PNG and Copy Message; all four ending rooms and confirmation that missions/endings are unchanged. The existing Chrome evidence is recorded separately and is not transferred to Firefox.

### Freeze decision

SD-14 is closed on `d014fb8` with the user's approval. Production application remains pending, and ending gameplay balance verification is deferred. The closure does not claim unrecorded browser/device, production or gameplay-balance checks.

## User-directed SD-14 bulk Treasure Chest export follow-up

This pass implements only bulk Elysium voucher export. At the time of that follow-up, task 13.4 was not yet closed; the later SD-14 closure records the final verification and user approval.

**Changed:** `js/vouchers/bulk_export.js` (pure discovered-voucher data mapping and dependency-free store ZIP writer), `js/elysium/collection.js` (read-only bulk render/save controller), `js/elysium/chest_ui.js`, `js/main.js`, `css/treasure_collection.css` (two Chest actions and accessible format/personalisation dialog), and `tests/unit/bulk_export.test.js`.

**Unchanged by scope:** catalogue and rewards data, redemption/API surface, AIRLOCK, SQL, artwork, and the existing single-voucher renderer/design. Bulk export reads the existing collection states, renders through the existing PNG hook, and never calls a redemption or discovery operation.

**Focused verification:** `node --test tests/unit/bulk_export.test.js tests/unit/treasure_collection.test.js tests/unit/vouchers.test.js tests/unit/treasure-chest.test.js` passed **64/64**, with 0 failures and 0 skips. `node --check` on all changed JavaScript passed. `git diff --check` passed. The required security grep reported only pre-existing comments and approved CSSOM camera writes; no new unsafe sink was introduced. `node scripts/artwork_baseline.mjs --verify` passed with 44 files and 17 SVG builders, including the unchanged `ElysiumTicket.png` hash.

**Not run:** full `node --test`, live SQL, and browser verification. Browser status for this follow-up is **Not Tested**, including actual multi-file download and ZIP inspection in a browser.

## SD-14 collection-sharing correction and public snapshot follow-up (closed in SD-14 closure)

**Status:** Implemented in the working tree; final verification and closure are recorded below.

- Removed the combined collection/poster image surface, collection caption controls and role-label controls. Preserved individual voucher Share, Save PNG, Copy Message and ZIP export of individual vouchers.
- Applied `sql/07_elysium_public_snapshots.sql` to the approved throwaway target `https://dqzzmdwimuwdtpfpwhcp.supabase.co`; production application remains pending. The migration source is retained as the repeatable SQL record. It adds owner-only create/revoke RPCs and a public token read RPC; the public read surface returns a frozen individual-voucher payload only and has no room or redemption access.
- Added the read-only `#/gallery/<token>` route. It does not start a room session, load room state or expose redemption controls.
- Focused verification for this follow-up: `node --test tests/unit/bulk_export.test.js tests/unit/treasure_collection.test.js tests/unit/public_snapshot.test.js tests/unit/vouchers.test.js` passed **60/60**.
- Static checks for this follow-up: changed JavaScript `node --check` passed; `git diff --check` passed; the required security grep found only the existing text-only comments and approved CSSOM camera writes in `js/explore_ui.js`; `node scripts/artwork_baseline.mjs --verify` passed for 44 files and 17 SVG builders.
- Full suite, live database application, real-browser route checks and deployment checks are **Not Tested**.

## SQL/07 public snapshot verification (task 13.4 complete)

**Scope:** This pass verified `sql/07_elysium_public_snapshots.sql` after it was applied to the approved throwaway target `https://dqzzmdwimuwdtpfpwhcp.supabase.co`. The source file remains the migration record for repeatable application; production application is pending. It used fresh disposable anonymous sessions and a newly created room. No reset, production target, full suite, or expensive regression run was performed.

### Exact live evidence

Command:

```text
node --test tests/sql/public_snapshots.test.js
```

Result: **1 passed, 0 failed, 0 skipped** in 7.526 seconds.

The focused live test created a Captain, Co-Pilot and unrelated non-member with the public anon key, then verified:

- owner snapshot creation succeeds and returns a 32-character opaque hexadecimal token;
- direct reads of `elysium_public_snapshots` are denied to the owner client;
- the payload contains only version plus individual `treasure_id`, `reward_id`, `status` and `discovered_at` fields;
- the owner receives only the one discovered `magical_mushroom` entitlement, not the partner entitlement or undiscovered treasures;
- an unauthenticated client and an authenticated non-member can read the same public payload without original room membership;
- the payload contains no room id, owner id, token hash or entitlement id;
- public readers cannot query entitlements or call `elysium_request`;
- the non-owner revoke call fails with `snapshot_not_found`;
- the owner revoke call succeeds;
- malformed, unknown and revoked tokens all fail with `invalid_snapshot`;
- both entitlements remain `available` before and after public reads and snapshot revocation.

No genuine defect was found in the tested SQL/07 behavior.

### Focused local evidence

Command:

```text
node --test tests/sql/public_snapshots.test.js tests/unit/public_snapshot.test.js tests/unit/bulk_export.test.js
```

Result: **11 passed, 0 failed, 0 skipped**. This included the read-only gallery assertions, no-room/no-redemption route boundary, discovered-owner-only data mapping, individual PNG/ZIP behavior, deterministic ZIP entry names, duplicate/unsafe path rejection, and the no-redemption-API export assertion.

Additional checks:

| Command | Result |
|---|---|
| `node --check` on changed JavaScript, including `tests/sql/public_snapshots.test.js` | Pass; no syntax errors |
| `git diff --check` | Pass; no whitespace errors |
| `grep -rnE "innerHTML|insertAdjacentHTML|service_role|\\.style\\." js index.html` | Pass; only pre-existing text comments and approved CSSOM camera custom-property writes in `js/explore_ui.js` matched |
| `node scripts/artwork_baseline.mjs --verify` | Pass; 44 files and 17 SVG builders match the JSON baseline and `7521efd` |

### Browser and broader verification limits

Browser verification is **Not Tested** by automated smoke in this pass because no browser binary was available; the user's final Treasure Chest and collection-sharing browser verification is accepted as manual evidence in the closure section below. Full `node --test`, SQL/07 privileged catalog assertions, deployment checks and production checks were also not run. Task 13.4 is complete; this focused SQL verification is retained as its evidence.

## Scope_Decision SD-14 closure: Treasure Chest and collection sharing

**Status:** Closed by user approval. Section 13 and task 13.4 are complete.

- `sql/07_elysium_public_snapshots.sql` is applied and verified on the approved throwaway target `https://dqzzmdwimuwdtpfpwhcp.supabase.co`. Production application remains pending. No production mutation, push or deployment was performed.
- The user-performed final Treasure Chest and collection-sharing browser verification is accepted as manual user evidence, not automation. The previously recorded real Chrome two-profile application run and its A–J checks are accepted prior evidence. The browser evidence covers the approved individual-voucher sharing and collection flows; no broader browser result is inferred.
- Accepted prior verification was reused without rerunning expensive tests: the `d014fb8` baseline recorded 533 unit tests passed, the focused SD-14 boundary run recorded 194/194, the four live Elysium SQL expiry tests passed, and the focused SQL/07/unit run recorded 11 passed. These results remain evidence, not a new test execution in this closure pass.
- Ending balance is implemented and exhaustively simulated; live SQL application and browser playback remain Not Tested. Production checks, other browser/device coverage, and any checks not explicitly recorded above remain pending or Not Tested.
- The SD-14 implementation and documentation changes are limited to the approved Treasure Chest, collection-sharing and public snapshot scope. Credentials, AIRLOCK gameplay and unrelated files are excluded from this closure commit.

## AIRLOCK Spicy 18+ final editorial acceptance (task 12.2 stays in progress)

**Status:** Final editorial acceptance recorded by the user. The accepted text is committed with the AIRLOCK finalize commit on `feature/ending-balance` (see `git log`). Task 12.2 stays in progress until the orchestrator marks it completed. No push, merge, deploy or SQL change was made.

- **Bank.** 1,050 cards in total: Romantic 250, Deep 250, Funny 300, Spicy 18+ 250. All ids are unique. Only `js/after_hours/bank/spicy/b01.js` to `b04.js` changed. The Spicy pilot (spi-001..030), `pilot.js` and the Romantic, Deep and Funny banks are byte-identical to HEAD.
- **Spicy refinement, card decisions (computed from the diff against HEAD).** 159 retained, 57 rewritten (same id and topic), 34 replaced (same id, new topic). The 30 pilot cards were not modified.
- **Intensity tiers (W / D / B / A).** 21 / 95 / 93 / 41. Format mix (scenario / choice / Never Have I Ever / Hold Breath / Black Box): 102 / 95 / 37 / 8 / 8. Spaceship-themed cards: 8 of 250 (3.2%). The full distributions and the reasons are in the review document.
- **Accepted decisions.** The working-tree version of spi-044 is accepted (not HEAD). The six final corrections are accepted: spi-037, spi-128, spi-147, spi-149, spi-199 and spi-208. Black Box spi-149 and spi-199 have options exactly Yes and No.
- **Frozen.** Romantic, Deep, Funny and the pilot banks are unchanged from HEAD.
- **Documents (generated, do not hand-edit).** Review: `docs/AIRLOCK_SPICY_REFINEMENT_REVIEW.md` (`scripts/spicy_review_report.mjs`). Full bank: `docs/AIRLOCK_FULL_QUESTION_BANK.md` (`scripts/export_full_bank.mjs`). Sample: `docs/AIRLOCK_EXPANSION_REVIEW.md` (`scripts/export_expansion_review.mjs`). Audit: `docs/AIRLOCK_BANK_AUDIT.md` (`scripts/export_bank_audit.mjs`). Plan and change log: `scripts/spicy_refinement_plan.json`, `scripts/spicy_refinement_changes.json`.
- **Validation at acceptance (this run).**
  - `node scripts/bank_check.mjs --strict` and `--final --strict`: no hard errors, 0 flags, 0 notes.
  - `AIRLOCK_EXPECT_FINAL=1 node --test tests/unit/after_hours_bank_targets.test.js`: 14 pass, 0 fail.
  - Focused AIRLOCK set (pilot bank, bank targets, dedupe, generator, bank stress, preview, AIRLOCK): 105 pass, 0 fail.
  - `node scripts/artwork_baseline.mjs --verify`: 44 files and 17 builders match.
  - `node --check` clean on the changed bank modules and scripts. `git diff --check` clean.
  - Denylist grep: only the known hits (comments in `js/render.js`, `js/svg.js`, `js/dom_update.js`, and `style.setProperty` in `js/explore_ui.js`).
  - The export scripts were re-run. Their output matched the committed working-tree files byte for byte.
- **Not run in this step.** The full regression suite. Live database tests. Browser checks. Any AIRLOCK two-player run with real players. These are **Not Tested** for this acceptance.
- **Editorial limits.** The tier labels are editorial classification outside the bank schema. The text is an author's self-assessment, and the tier mix is 4 short of the W target and 7 short of the B target. The review document lists the known limits.

## Ending regression reconciliation (task 14, treasure fixtures vs approved ending balance)

**Status:** Test and documentation reconciliation only. No ending logic, SQL, AIRLOCK, artwork or Elysium code changed. Commits: `5caa47b` holds the approved ending balance; the commit that carries this entry holds the test reconciliation. Nothing was pushed, merged or deployed.

- **Root cause 1 (fixture model).** The `computeEnding` table in `tests/unit/treasure_collection.test.js` placed special codes only in the `collectibles` inventory, which is the pre-balance model. The approved balance counts special collectible moments on revealed mission rows (`js/content/endings.js`, `sql/04_compute_ending.sql`). Resolution: the builder now sets `collectibleCode` on each revealed mission row. The expected seven endings are unchanged, and `collectibles` is kept.
- **Root cause 2 (pinned hashes).** The two SHA-256 pins in the same file matched the pre-balance bytes at `7521efd`. `5caa47b` changed both files on purpose, and the pins were not updated. Resolution: the pins now equal the `5caa47b` bytes. `js/content/endings.js` `aff3de6444af155484ef83dff7070273557c65075e779c7f9570ba0b4a88a2bf`; `sql/04_compute_ending.sql` `326d394fd64e34f541a03585bf067c5335c12736bfb30bbae815cc07fdfe9cce`. The hash test is kept and now pins the approved bytes.
- **Renamed tests.** The ending table test now describes the approved ending-balance table. The hash test now describes pinning the `5caa47b` bytes.
- **Documentation corrected.** `.kiro/steering/storytelling.md` ending rule now counts special collectible moments on revealed mission rows, and it points to `tests/sql/ending_parity.test.js` as the live parity test.
- **Not run in this checkpoint.** The full `node --test` suite and the live parity test `tests/sql/ending_parity.test.js` were not run here. Both are **Not Tested** in this checkpoint and remain for integrated acceptance.

## Narrative-weighted ending computation V2 (Model E): start and disposable checkpoint
**Start record:** Approved Model E integer scoring, implemented as `sql/10_compute_ending_v2.sql` and the JavaScript mirror. Stored `ending_code` values are never recomputed. Scoring design not reopened. Branch: `feature/narrative-weighted-endings-v2` (local, uncommitted at this record). Production not started.
**Actual, disposable checkpoint (owner-applied `sql/10`):**
- Installed body `md5(prosrc)` `e7efb2f7a57a36e9a44116c7c5c65a7b`; owner `postgres`, SECURITY DEFINER, STABLE, `search_path=public, pg_temp`, ACL `{postgres=X/postgres}`.
- Disposable rollback reference: pre-migration body `md5(prosrc)` `92e88d59a5dfbe2a5974b10e63a129cd`, which is the repository V1 logic without the four comment lines and with one different line wrap (token-identical; verified by comparison).
- Live SQL/JavaScript parity: 14/14 fixtures pass (`tests/sql/ending_parity.test.js`).
- Browser, captain's page, four endings: 32/32 pass (`tests/browser/ending_acceptance.mjs`).
- One two-player Starlight Synchrony adventure (one-off script, not committed): shared database ending on both sides; both cinematics played and reached rest; the Adventure Journal listed the earned collectibles on both pages; no page errors. **Ship's Log: not verified.** The script navigated to a wrong route. The correct route (`#/room/<id>/chest`) is from code reading, not a test run.
- Targeted live AIRLOCK suite (`AIRLOCK_LIVE_ACCEPTANCE=1`): database-level acceptance passed. Not Tested by design: NT-1 (stale-session purge), NT-2 (publication catalogue read), NT-3 (legacy pre-sql/08 session).
- Live repeat-submit check (`tests/sql/live_submit_repeat_check.mjs`, `LIVE_SUBMIT_CHECK=1`): 4/4 pass.
- Not Tested: copilot browser cinematics across all four endings (one copilot adventure only); a live Adventure Journal suite; real GPU; other browsers; the disposable release preflight (owner-run, pending).

**Ship's Log follow-up (disposable, one additional Starlight adventure, route `#/room/<id>/treasure`):** Two runs were needed. The first used the wrong route (`/chest`, not a valid route) and created a completed room that was not checked for the log. The second is the one reported here. Results: room completed with `starlight_synchrony`; Ships Log opens for the captain and the copilot; the Treasure Chest tab renders (Elysium treasures 0/9, expected with no treasure found); no page errors. **Mission Log content: not verified.** The tab click did not switch tabs in the captured screenshot, so the five-entry and found-collectible checks never ran. Disposable gameplay acceptance is therefore **not complete** until the Mission Log is checked.

**Decision (owner, Option 2):** Disposable gameplay acceptance is complete with one documented exception. The Mission Log tab content (five mission entries and found collectibles) is **unverified**. It is deferred to a manual check during the existing production smoke adventure, for both players, with no separate production test adventure. The owner accepts the residual risk. No further disposable adventures, browser tests or regression suites were run for this decision.
**Remaining gates before production:** (1) disposable release preflight results (owner-run); (2) confirmation of production repository variables; (3) production baseline verification and exact rollback backup; (4) explicit production release approval. Nothing has been committed, pushed, merged, deployed or changed in production.

**Disposable Stage 1 result and documented exception (owner decision):** Stage 1 returned 40/41 function checks. The only discrepancy is `join_room(text)`: installed body `57cd1d4267b6a7e0f206085bcee07a8c` against the committed body `89e8dc18c72da78a8084105ea3a37aa7` (`sql/03_rpc.sql`). The installed body keeps the room-level `for update` lock, `room_not_waiting` and `room_full` guards, and the schema-qualified `extensions.digest`. It lacks the post-lock invite-token recheck (`invite_hash` references: 1, not 2). The difference predates V2 (`sql/10` does not touch `join_room`). It is a documented pre-existing disposable baseline discrepancy and is not repaired. Accepted for the V2 release, conditional on production `join_room` matching `89e8dc18c72da78a8084105ea3a37aa7`, verified in the read-only production baseline before `sql/10` is applied. No further investigation or gameplay tests were run for this decision.

**Disposable Stage 2 Q2B and closure (owner acceptance):** Completed rooms 254. Compatible with both revised V1 and V2: 167. Compatible with revised V1 only: 66. Compatible with V2 only: 15. Matches neither revised V1 nor V2: 6. Incomplete data: 0. Q2A, Q2C, Q2D and Q2E accepted. All six exceptional stored endings match the pre-revision inventory-based algorithm at commit `7521efd`. Their provenance as scripted test artifacts and the exact historical disposable migration timing are not conclusively established. No evidence indicates a V2 implementation defect. Accepted as a documented historical compatibility exception for the V2 release. The preflight SQL, the ending algorithm, stored endings and acceptance expectations are unchanged.
**Disposable validation closed with documented exceptions:** (1) `join_room` body mismatch (`57cd1d4267b6a7e0f206085bcee07a8c` against `89e8dc18c72da78a8084105ea3a37aa7`), conditional on production matching the committed hash; (2) the six historical ending compatibility discrepancies above; (3) Mission Log manual verification deferred to the production smoke adventure.
**Production gate:** before applying `sql/10`, run Q2B in the read-only baseline. If production reports any `matches_neither_defect`, evaluate those rooms against the verified historical algorithm before proceeding. Any unexplained discrepancy is a release blocker. Production remains unauthorised for commit, push, merge, migration or deployment until explicit owner approval.

**Disposable validation closed (owner acceptance):** Q2A, Q2C, Q2D and Q2E accepted. Six historical compatibility exceptions accepted, explained by the pre-revision algorithm at `7521efd`. Documented exceptions: `join_room` mismatch (conditional on production), historical compatibility (Q2B), and the deferred Mission Log check.
**Simplified production release, four steps (`docs/ENDING_V2.md`):** (1) production readiness and backup, using one consolidated read-only statement (S0–S8, Q2A–Q2E, J1 join_room hash, R1 room counts, R2 rollback source); (2) apply `sql/10` and verify its hash and metadata; (3) deploy the frontend through the existing Pages workflow after steps 1 and 2 pass; (4) one two-player production smoke adventure, including the Mission Log check. The consolidated statement was checked on the local scratch database for syntax and shape only (17 rows). It is not a gameplay test. Q2B must be read before `sql/10`. Any unexplained `matches_neither_defect` blocks the release.

**Production migration verified (owner-operated, Steps 1 and 2 accepted):** The owner confirmed the production configuration, saved the original V1 rollback definition and metadata outside the repository, applied `sql/10_compute_ending_v2.sql`, and ran the consolidated post-migration preflight. Results: S4 41/41 with core_state complete and no function mismatches; S7 all checks true; `compute_ending` body `md5(prosrc)` `e7efb2f7a57a36e9a44116c7c5c65a7b`, function definition `md5` `c34d326d936bf7e18a031dc139674190`, owner `postgres`, SECURITY DEFINER, STABLE, `search_path=public, pg_temp`, ACL `{postgres=X/postgres}`; J1 `join_room` hash exact match; Q2B 5 completed rooms, 3 compatible with both algorithms, 2 `matches_v1_historical`, 0 `matches_neither_defect`, 0 incomplete data; Q2E 80 rows, 80 distinct triples. All other preflight checks accepted. Core, AIRLOCK and Elysium counts unchanged from baseline.


## Narrative-Weighted Endings V2 (Model E): release closure
**Status:** Complete and accepted. Task 15 complete.
**Production release date:** 2 December 2026.
**Production deployment commit:** `1a885d1e1004f6ded6b578a2b5c39edb37bda526` (`feat(endings): narrative-weighted ending computation V2 (Model E)`), fast-forward merged into `main`.
**GitHub Pages workflow run:** `46914360933`. Build and deploy jobs succeeded. The deployed frontend uses the owner-confirmed production configuration.
**Production database:** `sql/10_compute_ending_v2.sql` applied by the owner. Body `md5(prosrc)` `e7efb2f7a57a36e9a44116c7c5c65a7b`. Post-migration preflight: 41/41 function checks, zero historical ending defects (`matches_neither_defect` 0, `incomplete_data` 0, `defect_room_ids` `[]`). Q2B: 5 completed rooms, 3 compatible with both algorithms, 2 `matches_v1_historical`. Q2E: 80 rows, 80 distinct triples. J1 `join_room` hash exact.
**Production smoke acceptance:** 15/15 checks passed in one two-player Starlight Synchrony adventure. Both players completed all five missions, reached the expected ending, viewed the cinematic, opened the Adventure Journal and verified earned collectibles, opened the Ship's Log and verified the Mission Log's five entries. An existing completed room retained its original stored ending.
**Mission Log deferral:** resolved by the production smoke acceptance above.
**Disposable exceptions (documented and closed):** (1) `join_room` body mismatch on disposable, `57cd1d4267b6a7e0f206085bcee07a8c` against `89e8dc18c72da78a8084105ea3a37aa7`, which predates V2. Production matches the committed hash. (2) Six historical compatibility discrepancies on disposable, matching the pre-revision inventory-based algorithm at `7521efd`. No corresponding production discrepancy was found (`matches_neither_defect` 0). (3) Mission Log manual check, resolved in production.
**Rollback:** the owner retains the original V1 `compute_ending` definition and metadata outside the repository. Rollback for the database restores that definition exactly. The frontend rollback reverts the merge commit on `main`. Stored endings are never recomputed or backfilled.
**Governance:** no runtime code, SQL, tests, configuration or production data changed in this closure. Documentation-only commit.

## Luminous Grove ambient soundtrack (feature/ambient-soundtrack): implementation and focused local verification
**Status:** Implemented on `feature/ambient-soundtrack` (local). Not merged, pushed or deployed; awaiting owner approval. The V2 release is unchanged.
**Asset:** `assets/Audio/luminous-grove.mp3` (repository folder convention; 2,752,940 bytes; 172.03 s). Published unchanged in the Pages artifact.
**Behaviour:** one persistent controller per browser session (`js/ambient_music.js`). Starts on the room screen in the waiting or active state. Fades in over 3 s to 25%. Loops. Continues through mission changes and realtime renders (idempotent). Stops on Journal, Ship's Log, treasure, home and other routes. Fades out over 3 s at adventure completion. The ending footage's sound waits only for the remaining fade, through an optional `beforeSound` gate on the video adapter. Muted playback and travel footage are not gated. Autoplay refusal shows "Tap to play music" and retries only on an explicit tap.
**Control:** discreet `Music on / paused / off / Tap to play music` button (`js/ambient_toggle.js`, `css/ambient.css`), 44 px minimum target, mute preference in `localStorage` key `tssos.ambientMuted`. Separate from the cinematic audio preference (`terminalAudio`).
**Credit:** on the opening screen (`ambient-credit`). The app has no credits screen, and the README has no credits section.
**Focused verification (local, no browser run):** `tests/unit/ambient_music.test.js` 11/11 pass (lobby fade-in, continuity across renders, stop and resume, mute persistence, autoplay refusal, completion fade and silence gate, stale-timer cancellation, audio failure, cinematic isolation, asset path). Existing cinematic suites `travel-controller`, `ending-controller` and `cinematic-ambient` with the new tests: 65/65 pass. Pages build to a local directory outside the repository: `assets/Audio/luminous-grove.mp3` present and byte-identical. Security grep on added lines: no hits.
**Not Tested:** real autoplay behaviour on Chrome, Safari (macOS and iOS) and Firefox; audible playback; the fade and gate in a live two-player run; the toggle layout on real devices.

**Luminous Grove: disposable browser acceptance (one two-player Beautifully Unqualified adventure, owner-accepted).** Actual browser observations, recorded by a page-side sampler: lobby audio started (autoplay allowed in this headless Chrome); one `Audio` instance per page throughout; captain mute silenced only the captain and unmute resumed the same instance; the mute preference persisted after reload; home stopped playback and returning to the room resumed it; ambient was already silent at the first sound-bearing ending frame on both pages; both reached `resting` with no stall (first sound frame 1.4 s and 1.5 s after the ending began); both players received Beautifully Unqualified; the database holds `beautifully_unqualified` and status `completed`; no page errors. Toggle sizes: 84x44 px desktop, 80x44 px on a 390x844 emulated mobile viewport.
**Inconclusive or accepted by unit evidence:** check 1b (fade-in timing) was inconclusive because sampling began after the fade. The three-second fade is covered by `tests/unit/ambient_music.test.js`. The tap-to-play fallback was not exercised in a browser; it is covered by unit tests.
**Documented limitations:** decisions were driven by RPC, not UI clicks; mobile was Chromium emulation, not iOS Safari; the copilot-mutes-captain direction was not tested; the loop wrap at 172 s was not reached; reload restarts the track from the beginning by design; no one has listened to the track, so audible loop quality, music balance and seamlessness are unverified; real-device listening is deferred to the owner's production smoke check. Travel transitions keep the ambient track playing; any overlap with travel footage sound is accepted by the owner.
**Decision:** production deployment of Luminous Grove explicitly authorised by the owner. Closure follows the owner's production listening check.

## Luminous Grove ambient soundtrack: release closure
**Status: COMPLETE / CLOSED.**
**Owner production acceptance:** 10/10 checks passed by production listening, dated 3 December 2026.
**Production deployment commit:** `ad19ee96121630b8b598b0a025b71079d4fb483c`.
**GitHub Pages workflow:** run `47029278366`, `build` and `deploy` succeeded. The deployed MP3 is at `assets/Audio/luminous-grove.mp3` (case-sensitive path, HTTP 200, 2,752,940 bytes, SHA-256 matches the repository file).
**Approved configuration (final):** track Luminous Grove; default volume 25% (0.25); three-second fade-in and fade-out; continuous looping from the spaceship lobby through all five missions; independent, locally persisted mute preferences per browser; existing travel and ending cinematic behaviour preserved; ElevenMusic attribution retained on the opening screen.
**Verification recorded earlier (unchanged):** automated unit results (`tests/unit/ambient_music.test.js`, 11/11, and 65/65 across the existing cinematic suites with the new tests); local Pages build verification; one disposable two-player browser acceptance run (Beautifully Unqualified). Its results and limitations are recorded in the earlier entry above.
**Documented limitations (accepted):** check 1b (fade-in sampling) inconclusive, covered by unit tests; tap-to-play fallback not exercised in a browser, covered by unit tests; mobile tested as Chromium emulation only, not iOS Safari; the copilot-mutes-captain direction not tested in a browser; loop wrap at 172 s not reached in the browser run; reload restarts the track from the beginning by design. Audible quality, music balance, loop seamlessness and real-device behaviour were verified by the owner's production listening check.
**Task tracking:** no outstanding Luminous Grove task existed in `tasks.md`. Task 11.4 (scene ambient animation) is a separate visual item and is unchanged.
**Scope of this closure:** documentation only. No runtime code, audio asset, volume, styling, gameplay, cinematic behaviour, Supabase, SQL or the V2 ending system was changed.
