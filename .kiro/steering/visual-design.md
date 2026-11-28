
---
inclusion: fileMatch
fileMatchPattern: "css/**,js/art/**,js/scene/**,js/*_ui.js,js/svg.js,index.html"
---
# Visual design

Approved direction: SD-06 "Cozy Cosmic Comedy" in `docs/PROJECT_RECORD.md` (warm, hand-drawn-style vector look).
User's stated target art direction (not yet delivered): cinematic, Avatar-inspired alien environments that are bioluminescent, layered and atmospheric. Treat it as the aim for mission environments while keeping the SD-06 cozy, comic character style. Large departures need a Scope_Decision.

## Elements
- Five mission themes (`js/theme.js`, classes `theme-mission-1..5`): contact, translation, heist, memory, destination. Neutral fallback `theme-neutral`.
- Avatars for Captain, Co-Pilot and Ship AI (`art/avatars.js`, `avatar_view.js`); illustrated decision cards (`art/card_icons.js`, `card_ui.js`); six collectibles; stage scene (`art/stage_scene.js`, `stage_ui.js`); Three.js backdrop in `scene/`.
- Inline SVG is created only via `js/svg.js` (allow-listed tags/attributes). No raw SVG strings.

## CSP constraints
No inline `style` attributes, no `<style>`, no external fonts or images. Use classes in `css/`, CSS custom properties and `data:`/`blob:` images only.

## Performance
- Animate `transform` and `opacity` only.
- At most about 6 concurrent animation loops.
- Renderer DPR capped at 1.5; lower particle counts on low-tier devices (`scene/capability.js`).
- Pause loops when the tab is hidden.

## Accessibility
- Touch targets at least 44 px; text contrast at least 4.5:1.
- Honour `prefers-reduced-motion`.
- `aria-label`s carry the full option text even when the card shows a short label.
- A CSS fallback (`css/fallback.css`) must keep the game playable without WebGL.

## Phase status (SD-06)
- Phase A (tokens, themes, SVG helper, keyed DOM, stage foundation): implemented.
- Phase B (8.2.1) completed on recorded automated checks (100 tests, 99 pass, 1 skipped); browser verification outstanding / Not Tested. Task 8.2 "Phases B-F" remains open. See the Phase B summary in `docs/PROJECT_RECORD.md`.
- Phases C-F (8.2.2-8.2.5): planned, not started.
- SD-09 Phase 5A (9.1): tokens in `css/cinematic.css`, layered atmosphere in `js/scene/`, delivered on automated checks (107 tests, 106 pass, 1 skipped); opening screen checked in headless Chrome (WebGL on/off, reduced motion, 320-1440 px); mission interface and other browser checks Not Tested; 5B-5E not started.
- SD-09 Phase 5B (9.2): bridge window, stations and holographic HUD (`css/bridge.css`, `js/bridge_view.js`; the window now fills the viewport with a lower glass HUD via `css/panorama.css`, see the 9.3 follow-up in the record) delivered on automated checks (132 tests, 131 pass, 1 skipped) and an offline harness in headless Chrome; live-room mission screen Not Tested; 5C-5E not started.
- SD-09 Phase 5C (9.3): ELYSIUM layered view in the bridge window (`js/elysium_view.js`, `js/art/elysium_art.js`, `css/elysium.css`, registry in `js/bridge_view.js`) delivered on automated checks and a live two-session run in headless Chrome. 9.3 corrective (user-directed): ELYSIUM is the exterior for missions 1-5, painted at runtime on canvases by a procedural painter (`js/elysium_flora.js` plan, `js/art/elysium_painter.js`, `js/art/cockpit_painter.js`, controller `js/elysium_ui.js`; SVG layers remain the no-canvas fallback) with a painted cockpit interior. 148 tests, 147 pass, 1 skipped. Verdict recorded in `docs/PROJECT_RECORD.md`: clearly better but still stylised illustration, partial result. Real GPU, other browsers and live room Not Tested; 5D-5E not started.
- SD-11 (11.1-11.6): ELYSIUM Season 1 cinematic layer (`js/cinematic/*`, `css/shell.css`, `css/ending.css`): real destination frames, persistent cockpit shell, transition and ending videos, canvas ambience; 11.6 verified in headless Chrome incl. a full live two-player game (290 tests, 289 pass, 1 skipped). Real GPU, Safari/Firefox, real phones and audible audio Not Tested.
- Browser and visual checks are **Not Tested** unless the record says otherwise.
