---
inclusion: always
---
# Architecture

Specs: `.kiro/specs/two-strangers-one-spaceship/design.md` (what to build). Setup: `docs/SETUP.md`. Testing: `docs/TESTING.md`.

## Stack (actual)
- Static HTML, CSS and vanilla ES modules. **No build step, no bundler, no Edge Functions.** Hosted on GitHub Pages.
- Three.js 0.160.0 and @supabase/supabase-js 2.45.4 are pinned through the import map in `index.html`, loaded from cdn.jsdelivr.net.
- Supabase: anonymous auth, Postgres, RLS, SECURITY DEFINER RPCs, Realtime used only as a state nudge, plus 5 s polling fallback.
- `package.json` holds dev-only tooling (`node --test`, fast-check, supabase-js for tests). Nothing there ships to the browser.
- Public config lives in git-ignored `config.js` (template `config.example.js`).

## Module map (`js/`)
- Backend edge: `api.js` (RPC wrapper, retry on auth refresh), `session.js` (anonymous session restore/refresh), `sync.js` (Realtime nudge + polling, `createRoomSync`).
- State: `state.js` (pure merge/selectors: `mergeRoomState`, `currentMission`, `ownDecision`, `pendingRole`, `partnerStatus`).
- View-models (pure, no DOM): `mission_view.js`, `card_view.js`, `stage_view.js`, `log_view.js`, `journal.js`, `theme.js`, `validate.js`.
- Terminal reveal (10.2): `terminal_view.js` (pure timing and key), `terminal_audio.js` (Web Audio ticks, chime, mute), `terminal_ui.js` (panel and controller).
- DOM layer (thin): `render.js` (`el`, `clear`, `on`, `mount`), `dom_update.js` (`reconcileChildren`), `svg.js` (allow-listed SVG builder), `card_ui.js`, `avatar_view.js`, `stage_ui.js`, `main.js` (entry).
- Cinematic (SD-11): `cinematic/` (`manifest.js` season/ending assets, `scene_shell.js` persistent shell, `cockpit.js` interior painter, `travel_controller.js`/`travel_ui.js` transition videos, `ending_controller.js`/`ending_ui.js` ending videos, `ambient*.js` one-loop scene ambience).
- Art and scene: `art/` (avatars, card icons, stage scene), `scene/` (Three.js: scene, starfield, nebula, planet, ship, capability).
- Content and AI: `content/` (missions, outcomes, cards, collectibles, endings, ai_templates), `ai/ships_ai.js`.

## State flow
1. The server is authoritative. The client sends intents via RPC and re-reads rows it is allowed to see.
2. Snapshot -> `mergeRoomState` -> pure view-model -> `mount` reconciles the DOM.
3. Mount rules: attach handlers with `on()` and read `event.currentTarget`; give elements stable ids/keys so reconciliation preserves focus and listeners; never rebuild from HTML strings.
4. Realtime only says "something changed"; the client refetches. Decisions are never published.

## RPCs (sql/03_rpc.sql, sql/04_compute_ending.sql)
`create_room`, `join_room`, `regenerate_invite`, `submit_decision`, `advance_mission`, `add_inside_joke`, `touch_presence`. `compute_ending` is internal, not client-callable. `js/content/endings.js` `computeEnding` mirrors it for display.
Schema files in order: `01_schema`, `02_rls`, `03_rpc`, `04_compute_ending`, `seed_outcomes`.

## Tests
- `tests/unit/` pure and fake-DOM tests (`node --test`, fast-check).
- `tests/sql/basic.test.js` Layer A: anon key + three real anonymous sessions against local or approved throwaway Supabase.
- Layer B (privileged DB assertions, `tests/db/`) and the attack scripts (`tests/attack/`) are planned in tasks.md, not yet written.
