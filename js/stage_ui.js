// DOM builders for the mission stage. The shell always has the same regions in the same order, so mount() keeps the
// wrapper, scene and seats alive across phase changes. Text goes in through el() (textContent) only.
import { el, on } from './render.js';
import { seatViews } from './avatar_view.js';
import { buildSeat } from './art/avatars.js';
import { buildStageScene } from './art/stage_scene.js';
import { themeClass, themeName } from './theme.js';
import { progressPips } from './stage_view.js';
import { resolveBridge } from './bridge_view.js';
import { deviceTier } from './scene/capability.js';
import { buildElysiumWorld, buildCockpit, canvasAvailable } from './art/elysium_art.js';
import { isArtEnabled } from './elysium_assets.js';
import { buildBridgeFrame, buildNavHologram } from './art/bridge_art.js';
import { buildExplore } from './explore_ui.js';

// Device tier is read once so the node set of the ELYSIUM view cannot change between renders (keeps node identity).
let tierCache;
const viewTier = () => (tierCache ??= deviceTier());

export const STAGE_REGIONS = Object.freeze(['banner', 'caption', 'cards', 'result', 'action', 'status']);

/** Title plus progress pips. The pips are decorative; the visually hidden label is the text equivalent. */
export function buildBanner(title, missionNumber, total) {
  const progress = progressPips(missionNumber, total);
  const pips = el('span', undefined, { class: 'pips', 'aria-hidden': 'true' });
  progress.items.forEach((item) => pips.append(el('span', undefined, { class: `pip pip-${item.state}` })));
  const line = el('p', undefined, { class: 'mission-progress' });
  line.append(el('span', progress.label, { class: 'sr-only' }), pips);
  return [el('h2', title), line];
}

/** Intro caption bubble. The full intro is always shown and always in the DOM; there is no clamp or toggle. */
export function buildCaption(text) {
  return [el('p', typeof text === 'string' ? text : '', { class: 'mission-intro', id: 'mission-intro' })];
}

/**
 * Stage shell. regions maps each name in STAGE_REGIONS to an array of nodes (missing names are empty).
 * Seat data comes from seatViews, which never reads decisions or choices.
 */
export function buildStage(state, view, regions = {}, opts = {}) {
  const shell = el('div', undefined, {
    class: `mission-stage ${themeClass(view.missionNumber)}`,
    'data-phase': view.phase,
    'data-theme': themeName(view.missionNumber),
  });
  // Journey presentation (PROP-02): the resting camera viewpoint follows the committed mission number; `journey` only adds
  // the departing/flying phase. Both are derived from snapshots, so reloads show the resting view directly.
  const journey = opts.journey ?? { phase: 'idle' };
  if (Number.isInteger(view.missionNumber) && view.missionNumber >= 1 && view.missionNumber <= 5) shell.setAttribute('data-vp', view.missionNumber);
  if (journey.phase === 'departing' || journey.phase === 'flying') shell.setAttribute('data-journey', journey.phase);
  if (journey.phase === 'flying' && Number.isInteger(journey.from)) shell.setAttribute('data-vp-from', journey.from);
  // Observation window (reusable component, SD-09 5B). `.bridge-viewport` is the inner region that holds the view;
  // `data-view` names the environment: 'elysium' for missions 1-5, 'space' only as the fallback for unknown numbers (registry in bridge_view.js,
  // presentation only). A different environment swaps what goes inside the viewport and sets another data-view value;
  // the frame, sheen and station layout stay as they are.
  const bridge = resolveBridge(view.missionNumber);
  const scene = el('div', undefined, { class: 'stage-scene bridge-window', 'aria-hidden': 'true', 'data-view': bridge.view });
  // SD-11 11.2: with opts.persistentScene the resting environment, glass and cockpit come from the persistent scene shell
  // (js/cinematic/scene_shell.js, outside this tree), so the window stays empty and hidden. Only the legacy journey flight
  // (kept until 11.3 replaces it) still draws the window here, over the shell.
  if (opts.persistentScene) {
    const shellDriven = journey.phase !== 'flying';
    shell.setAttribute('data-scene', shellDriven ? 'shell' : 'legacy');
    if (shellDriven) return finishStage(shell, scene, state, view, regions, opts, journey);
  }
  const viewport = el('div', undefined, { class: 'bridge-viewport', 'data-view': bridge.view });
  // PROP-02 exterior scenes (opts.sceneBackdrop, experimental): missions 2-5 use a concept plate behind the same cockpit. Mission 1
  // and any mission without a plate keep the approved ELYSIUM world. The cockpit frame and the HUD are unchanged.
  const sceneBackdrop = bridge.view === 'elysium' && opts.sceneBackdrop ? opts.sceneBackdrop(view.missionNumber, document, journey.phase === 'flying' && Number.isInteger(journey.from) ? journey.from : null) : null;
  if (sceneBackdrop) viewport.append(sceneBackdrop);
  else viewport.append(bridge.view === 'elysium' ? buildElysiumWorld(document, viewTier(), { art: isArtEnabled() }) : buildStageScene(view.missionNumber, document));
  // Interior: a painted cockpit canvas when canvas works, else the older SVG frame (hidden by panorama.css).
  scene.append(viewport, canvasAvailable(document) ? buildCockpit() : buildBridgeFrame(document), el('span', undefined, { class: 'bridge-sheen' }));
  return finishStage(shell, scene, state, view, regions, opts, journey);
}

// Seats, HUD regions, Explore pane and journey skip: identical for the shell-driven and legacy window paths.
function finishStage(shell, scene, state, view, regions, opts, journey) {
  const shipAi = el('span', undefined, { class: 'stage-seat seat-ship-ai', 'aria-hidden': 'true' });
  shipAi.append(buildNavHologram(document));
  const seats = el('div', undefined, { class: 'stage-seats', role: 'group', 'aria-label': 'Crew' });
  seats.append(
    ...seatViews(state, view).map((seat) => buildSeat(seat, document)),
    shipAi,
  );
  // The six regions sit in one `.stage-hud` wrapper so CSS can draw a single lower glass panel with its own scroll.
  const hud = el('div', undefined, { class: 'stage-hud' });
  for (const name of STAGE_REGIONS) {
    const node = el('div', undefined, { class: `stage-${name}` });
    node.append(...(regions[name] ?? []));
    hud.append(node);
  }
  shell.append(scene, seats, hud);
  // PROP-03 Explore Mode prototype (opts.explore is null unless the flag is on, Mission 1, stationary). While the pane is open the
  // HUD is inert so Tab and screen readers cannot reach controls hidden beneath it; Return to Cockpit restores it.
  if (opts.explore) {
    if (opts.explore.open) { shell.setAttribute('data-explore', 'open'); hud.setAttribute('inert', ''); }
    shell.append(...buildExplore(document, opts.explore));
  }
  if (journey.phase === 'flying') {
    const skip = el('button', 'Skip', { type: 'button', class: 'journey-skip', id: 'journey-skip', 'aria-label': 'Skip the flight' });
    if (typeof journey.onSkip === 'function') on(skip, 'click', () => journey.onSkip());
    shell.append(skip, el('p', 'Gliding deeper into ELYSIUM.', { class: 'sr-only', role: 'status' }));
  }
  return shell;
}
