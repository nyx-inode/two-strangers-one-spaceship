# Ending computation V2 (approved Model E)

Status: **complete and accepted.** Released to production on 2 December 2026 (deployment commit `1a885d1e1004f6ded6b578a2b5c39edb37bda526`; GitHub Pages run `46914360933`). Production database preflight 41/41, zero historical ending defects. Production smoke acceptance 15/15. Details: `docs/PROJECT_RECORD.md`.

## Verification status

| Stage | Status | What it covers |
|---|---|---|
| Local database validation | Passed (isolated local PostgreSQL 17, scratch databases) | Function body, grants, replay, RPC play-through of 323 reachable classes, manual sequences, guards, historical classification, rollback |
| Disposable Supabase validation | **Passed (owner-applied `sql/10`; installed body `e7efb2f7a57a36e9a44116c7c5c65a7b`).** Live SQL/JS parity 14/14 fixtures, live AIRLOCK database-level acceptance (3 items Not Tested by design), 32/32 browser checks. The updated preflight is owner-run (see Release preflight). An earlier parity run before `sql/10` failed as expected on V1 and is superseded. | Live parity, targeted AIRLOCK live suite, Stage 1 and Stage 2 preflight |
| Browser acceptance testing | **Passed for the captain's browser, four endings (32/32).** Copilot browser cinematics: **Not Tested** (the copilot is driven through RPC only). Adventure Journal: offer control checked, journal itself not opened (no live Journal suite). | Four-ending sequences through the real UI, reveal, reload and error checks |
| Production deployment | **Not run.** Requires owner approval after disposable acceptance. | Nothing. Production has not been accessed for this work. |

Only the first row has been run. Prepared or simulated checks are not reported as passed.

## Algorithm

Integer arithmetic only, on a common scale of 140. The same algorithm exists in SQL (`sql/10_compute_ending_v2.sql`) and JavaScript (`js/content/endings.js`).

- H = revealed harmony outcomes, C = revealed chaos outcomes, S = revealed special moments (`emergency_chocolate` or `golden_ticket`, counted per mission).
- points = sum of all ten zero-based choices + 10 (range 10 to 40). pick = points mod 4: 0 Starlight Synchrony, 1 Beautifully Unqualified, 2 Glorious Detour, 3 Questionable Success.
- Eligibility: Starlight if H ≥ 2; Beautifully Unqualified if C ≥ 2; Glorious Detour if S ≥ 2; Questionable Success always.
- Scores: Starlight 112 × H; Beautifully 112 × C; Glorious 64 × S; Questionable 112. The preferred ending gets +28.
- Ineligible endings are excluded. The highest score wins. Exact ties go to the first in the order Starlight > Beautifully > Glorious > Questionable.

```
pick  = [Starlight, Beautiful, Glorious, Questionable][(sum_of_choices + 10) mod 4]
bonus = 28 for the pick, 0 otherwise
candidates in order: Starlight (H>=2, 112H+bonus), Beautiful (C>=2, 112C+bonus),
                     Glorious (S>=2, 64S+bonus), Questionable (always, 112+bonus)
winner = first candidate with the maximum score
```

The bonus is a tie-breaker in near-ties, not a percentage weight. Players never see the numbers.

## Distribution (uniform choices, 16^5 = 1,048,576 journeys)

| Ending | Count | Share |
|---|---|---|
| Starlight Synchrony | 254,772 | 24.30% |
| Beautifully Unqualified | 248,633 | 23.71% |
| Glorious Detour | 321,882 | 30.70% |
| Questionable Success | 223,289 | 21.29% |

Pre-V2 (V1) counts for comparison: Starlight 60,264; Glorious 576,634; Beautifully 39,648; Questionable 372,030. The JavaScript V2 distribution matches the validated counts exactly.

Biased-choice checks: the smallest ending share in the centre-heavy model is 19.22%. The bonus changes 5.67% of endings (Glorious to Questionable 4.55%, Starlight to Beautifully 1.12%).

## Mixed V1 and V2 population

- Rooms completed before cutover keep their stored V1 `ending_code`, even when V2 would produce a different ending for the same choices. The code is never recomputed.
- Rooms that reveal Mission 5 after cutover use V2.
- No `rule_version` column exists, and no historical rows are changed.
- The preflight block 2B classifies each completed room's stored code against both rules, using only room data (`compute_ending` is not called):
  - `same_under_v1_and_v2`: both rules agree.
  - `matches_v2_only`: stored code matches V2 only.
  - `matches_v1_historical`: stored code matches V1 only. Expected for rooms completed before V2.
  - `matches_neither_defect`: a defect. Must be zero.
  - `incomplete_data`: fewer than five revealed missions or ten decisions. Must be zero.
- Fixture: `tests/local-db/historical_endings_check.mjs` (7/7 pass). It builds a V1 room whose V1 and V2 results differ, V2 rooms, a room completed after rollback, and one corrupted room as a negative control. It classifies the corrupted room as a defect only.
- The six legacy rooms in the local `legacy_fresh` copy all classify as `same_under_v1_and_v2`. They do not cover V1 ≠ V2, which is why the dedicated fixture exists.

## Invariants and guards

- Exactly five revealed missions, each with exactly two decisions (one per player). The `decisions` primary key `(mission_id, user_id)` prevents duplicates.
- Every choice is between 0 and 3 (table check constraint, re-checked in the function).
- Violations raise an error. A malformed room never gets a silent ending.
- `submit_decision` reveals a mission only after both players have chosen.

## What changes and what does not

- Changed: `compute_ending(uuid)` (same signature, return type, language, STABLE volatility, SECURITY DEFINER, `search_path = public, pg_temp`, owner `postgres`, and no execute for `public`, `anon` or `authenticated`).
- Changed: the JavaScript mirror (`computeEnding` now takes `{ missions, choices }`), preview examples, release preflight, and tests.
- Not changed: tables, RLS, RPCs, mission content, outcome matrices, collectibles, cinematics, ending narratives, Ship's Log, Adventure Journal, AIRLOCK, sealed-answer privacy, and stored `ending_code` values.
- Historical migrations are not rewritten. `sql/04` remains the record of the pre-V2 rule.

## Local verification detail

- `tests/local-db/ending_v2_check.mjs`: 15/15 pass, exit 0. Covers function identity and grants, replay safety, completed-room preservation, all 323 reachable (harmony, chaos, special, preference) classes played through the real RPCs with database results compared to JavaScript, four manual sequences, duplicate submissions, sealed-answer privacy, the invariant guard and the Ship's Log.
- `tests/local-db/historical_endings_check.mjs`: 7/7 pass, exit 0 (see Mixed V1 and V2 population).
- Focused unit suites (`endings`, `ending_v2_hand`, `ending-simulation`, `treasure_collection`, `ending-controller`, `ending-preview`): 64/64, exit 0.
- AIRLOCK and Journal targeted unit suites (`tests/unit/after_hours*.test.js`, `tests/unit/journal*.test.js`): 193/193, exit 0. These are unit tests only, not live.
- Release preflight block 2B on the read-only `legacy_fresh` copy: completed 6, `same_under_v1_and_v2` 6, defects 0.
- Rollback: re-running `sql/04` restores the pre-V2 body exactly (MD5 `a3fe0903520c9adedcb9a7906cb1c3fe`). Verified on a scratch copy with completed rooms unchanged.

## Disposable runbook (owner runs; manual steps marked)

Never use the production project for these steps. Credentials are not pasted into chat or committed.

1. **Manual:** Confirm the disposable project is not production. Check the host in the local `config.js` without printing the key:
   ```sh
   node -e "const s=require('fs').readFileSync('config.js','utf8');console.log(new URL(s.match(/SUPABASE_URL\s*=\s*['\"]([^'\"]+)/)[1]).hostname)"
   ```
   The printed host must be the approved disposable project. If it is not, stop.
2. **Manual:** In the disposable project's SQL Editor, save the current definition outside the repository: `select pg_get_functiondef('public.compute_ending(uuid)'::regprocedure);`. Expected body MD5 (prosrc) `a3fe0903520c9adedcb9a7906cb1c3fe`.
3. **Manual:** Apply `sql/10_compute_ending_v2.sql` in the disposable SQL Editor as one script.
4. **Manual or agent:** Confirm the body MD5 is `e7efb2f7a57a36e9a44116c7c5c65a7b`.
5. Run the live SQL/JS parity test. It reads `.env.test` (git-ignored) or environment variables and skips unless the host is approved:
   ```sh
   node --test tests/sql/ending_parity.test.js
   ```
   Expected: 14 fixtures pass, the Starlight fixture check passes, and the incomplete-room test passes. Any skip is a failure for this stage.
6. Run browser four-ending acceptance (set `AIRLOCK_TOOLS_DIR`, `AIRLOCK_APP_URL=http://127.0.0.1:8787/`, `AIRLOCK_EVIDENCE_DIR`; serve the working tree with `python3 -m http.server 8787 --bind 127.0.0.1`):
   ```sh
   node tests/browser/ending_acceptance.mjs
   ```
   Expected: all four endings reached through the UI, exit 0.
7. Run targeted AIRLOCK and Journal live suites, only if the owner wants them:
   ```sh
   AIRLOCK_LIVE_ACCEPTANCE=1 node --test tests/sql/after_hours.test.js tests/sql/after_hours_acceptance.test.js
   ```
8. **Manual:** Run the updated preflight stage 1 and the stage 2 blocks marked true, against the disposable project, inside read-only transactions where the file uses them. Expected:
   - S4 41/41 ok.
   - S7 `body_equals_repository_sql10_v2` true.
   - Block 2B: `matches_neither_defect` 0 and `incomplete_data` 0. `matches_v1_historical` equals the number of rooms completed before V2 (zero on a fresh disposable project).
9. Pass criteria: steps 4 to 8 succeed with the expected values above. Record actual outputs in `docs/PROJECT_RECORD.md`, labelled as Actual.

## Production release: four steps (complete)

Status: all four steps complete and accepted. Steps 1 and 2 complete and verified (migration body `e7efb2f7a57a36e9a44116c7c5c65a7b`, S4 41/41, Q2B 0 defects). See `docs/PROJECT_RECORD.md`.

Disposable validation is closed, with the documented exceptions in `docs/PROJECT_RECORD.md`: the `join_room` body mismatch (conditional on production matching `89e8dc18c72da78a8084105ea3a37aa7`), the six historical compatibility exceptions explained by the pre-revision algorithm at `7521efd`, and the deferred Mission Log check.

1. **Production readiness and backup.** Confirm the project identity. Run the single consolidated read-only readiness statement in the production SQL Editor. It returns S0–S8, Q2A–Q2E, the `join_room` hash check (J1), room counts by status and mission (R1), and the exact `compute_ending` definition and metadata for rollback (R2). Save the R2 output outside the repository. Before `sql/10`, expected: S4 and S7 report only the `compute_ending` body mismatch (the V2 body is not yet installed). Q2B must be read first. Any `matches_neither_defect` must be explained against the verified pre-revision algorithm before approval. Any unexplained discrepancy is a release blocker. Also confirm that `join_room` (J1) matches `89e8dc18c72da78a8084105ea3a37aa7`.
2. **Apply the V2 database migration.** Apply `sql/10_compute_ending_v2.sql` in one script. Verify `md5(prosrc)` = `e7efb2f7a57a36e9a44116c7c5c65a7b`, owner `postgres`, SECURITY DEFINER, `provolatile` `s`, `search_path=public, pg_temp`, and `proacl` `{postgres=X/postgres}`. Rollback source: the R2 output from step 1.
3. **Deploy the frontend.** Merge to `main` only after steps 1 and 2 pass. The existing Pages workflow deploys on that push.
4. **Final smoke test and close.** Run one two-player production adventure in two browsers (Starlight or Beautifully Unqualified). Check both cinematics, the Journal, the Ship's Log, and the Mission Log (five mission entries and collectibles for both players). Confirm that an existing completed room still shows its stored ending.

Rollback: restore the R2 definition and permissions exactly, as described in the production rollback section below. Revert the merge commit on `main` for the frontend.

## Production preparation (detail, not executed)

0. Read-only baseline (SQL Editor, inside `begin read only; … rollback;`). Confirm `join_room(text)` `md5(prosrc)` = `89e8dc18c72da78a8084105ea3a37aa7`. The disposable Stage 1 exception (40/41, `join_room` body `57cd1d4267b6a7e0f206085bcee07a8c`) is accepted only if production matches the committed body. Any other value stops the release.
0b. Read-only Q2B (historical compatibility) before applying `sql/10`. If any `matches_neither_defect` is reported, evaluate those rooms against the verified historical algorithm (the pre-revision inventory-based rule at commit `7521efd`, applied to their stored choices) before proceeding. Any unexplained discrepancy is a release blocker. Disposable reference: 254 completed rooms, 6 `matches_neither_defect`, all explained by that rule.
1. Read-only room counts before cutover (SQL Editor, inside `begin read only; … rollback;`):
   ```sql
   select status, current_mission, count(*) from public.rooms group by status, current_mission order by 1, 2;
   ```
   Rooms with `current_mission = 5` and status `active` will use V2 when they reveal Mission 5. Completed rooms keep their stored code.
2. Save the current function definition outside the repository (`pg_get_functiondef`, as in step 2 above). Expected MD5 `a3fe0903520c9adedcb9a7906cb1c3fe`.
3. Apply `sql/10_compute_ending_v2.sql` in the production SQL Editor as one script (one transaction). Expected body MD5 `e7efb2f7a57a36e9a44116c7c5c65a7b`.
4. Run the updated release preflight with the same expected values as disposable step 8.

Deployment order: database migration first, then the frontend release. The server decides gameplay endings. The frontend displays the stored code and uses the mirror only for preview examples and tests.

## Smoke tests after cutover

- Preflight S4, S7 and block 2B as above.
- A two-player room played to Mission 5 with one of the four sequences. The ending from `submit_decision` must equal the expected name.
- Completed rooms before cutover still show their original `ending_code`.
- The browser ending cinematic for one sequence plays and reaches rest.

## Rollback

Rollback is needed only if a defect appears in V2 itself. Rooms completed under V2 keep their V2 codes after any rollback, so a rollback produces a mixed population. Do not recompute or backfill endings. The two environments have different rollback sources.

**Disposable (exact restore).** The disposable V1 function was not byte-identical to `sql/04`. It had the same logic, without the four comment lines and with a different line wrap. Its body hash is `92e88d59a5dfbe2a5974b10e63a129cd` (`md5(prosrc)`). Restore the saved pre-migration definition, not `sql/04`:

1. Run the saved `CREATE OR REPLACE FUNCTION public.compute_ending(p_room_id uuid) ...` text (the owner's saved `pg_get_functiondef` output, kept outside the repository) as one script in the disposable SQL Editor.
2. Verify: `md5(prosrc)` = `92e88d59a5dfbe2a5974b10e63a129cd`; `md5(pg_get_functiondef(oid))` = `b4a85874a481998f010f5a26ec467a26`; owner `postgres`; `prosecdef` true; `provolatile` `s`; `proconfig` `{search_path=public, pg_temp}`; `proacl` `{postgres=X/postgres}`.

**Production (verify before any migration).** Production was reported (owner's post-migration check) to match the repository `sql/04` body, hash `a3fe0903520c9adedcb9a7906cb1c3fe`. Do not assume that stays true. Before any production change, save the exact installed `pg_get_functiondef` output and metadata (owner, `prosecdef`, `provolatile`, `proconfig`, `proacl`, `md5(prosrc)`) outside the repository. The default rollback is to restore that saved definition and its permissions exactly. Use `sql/04_compute_ending.sql` instead only if its full contents have been confirmed safe and the saved definition shows it is the function that was installed.

Verified on a scratch copy: rolling back to `sql/04` returns the body hash to `a3fe0903520c9adedcb9a7906cb1c3fe`, and completed rooms are unchanged.

## Manual test sequences

Human-facing option numbers (captain, copilot), missions 1 to 5. Zero-based stored values are one less.

| Ending | Human-facing | Zero-based |
|---|---|---|
| Starlight Synchrony | (4,2) (1,1) (1,1) (1,1) (1,1) | (3,1) (0,0) (0,0) (0,0) (0,0) |
| Glorious Detour | (4,1) (1,1) (1,1) (1,1) (1,1) | (3,0) (0,0) (0,0) (0,0) (0,0) |
| Beautifully Unqualified | (1,1) (4,2) (1,1) (1,1) (1,1) | (0,0) (3,1) (0,0) (0,0) (0,0) |
| Questionable Success | (1,1) (1,1) (1,1) (1,1) (1,1) | (0,0) (0,0) (0,0) (0,0) (0,0) |

Verified through the RPCs in the local database. Confirm once in the disposable multiplayer environment (step 6) before production.

## Frontend

- Gameplay: the server computes and stores `ending_code`. The frontend displays it.
- Preview and tests: `computeEnding` requires the choices. A frontend release keeps the preview and the mirror aligned with the deployed database.
- The mirror is used only by `ending_examples.js` (preview) and tests. Checked by grep. It is not called in the production gameplay path.

## Remaining risks

- The distribution depends on uniform choices. Real player behaviour may shift it. The centre-heavy model above gives the smallest ending share at 19.22%.
- Rooms that reach Mission 5 after cutover use V2, which can change an ending a player might have predicted. This is accepted.
- Not Tested: copilot browser cinematics, real GPU and other browsers, a live Adventure Journal suite, the three AIRLOCK items listed as Not Tested in the live run, and the preflight on the disposable project (owner-run, pending).
