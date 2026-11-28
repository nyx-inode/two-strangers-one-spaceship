---
inclusion: always
---
# Development workflow

## Coding standards
- ES modules only. No new runtime dependencies and no build step without a Scope_Decision.
- Keep logic in pure view-model modules; DOM modules stay thin. Use `on()` for handlers and stable ids (see `architecture.md`).
- Match existing naming and file layout. No unrequested refactors.

## Testing
- Run `node --test` (fast-check for properties; `tests/unit/fake-dom.js` for DOM). Stop at the first failure and diagnose before rerunning.
- Never run mutating tests against production. See `security.md` and `docs/TESTING.md`.
- Anything not run in a real browser or against a live database is labelled **Not Tested**. Do not report it as passing.

## Regression prevention
- Never weaken, skip or delete tests to get green. Fix code or ask.
- Preserve security behaviour (RLS, grants, privacy before reveal). Before finishing a code task, grep for `innerHTML`, inline `style`, `service_role`:
  `grep -rnE "innerHTML|insertAdjacentHTML|service_role|\.style\." js index.html`
- Keep Realtime limited to the 5 tables and decisions out of it.

## Task and credit governance
- Each milestone gets a start record and a checkpoint record in `docs/PROJECT_RECORD.md`.
- Keep **Actual** (user-supplied or panel readings), **Allowance**, **Ceiling** and **Estimate** as separate labelled figures. Never present an estimate as actual.
- Scope changes are logged as numbered Scope_Decisions (SD-nn) and need the user's approval.
- Credits: SD-08 (`docs/PROJECT_RECORD.md`) sets about 350 credits as the planning tolerance, not a strict hard cap. It supersedes the original 200.00 cap (SD-01/SD-06) and the SD-07 about-300 reference. The 5.00 contingency stays locked and the 10.00 usage-panel allowance is unchanged.
- Work one task at a time and stop. The orchestrator owns task status.

## Documentation rules
- After each task update `tasks.md` and `docs/PROJECT_RECORD.md`.
- Steering = rules. Specs = what to build and verify. Record = what was done. Link by path; do not duplicate.
