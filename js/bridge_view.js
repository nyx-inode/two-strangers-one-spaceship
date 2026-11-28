// Pure bridge configuration for the mission stage (SD-09 Phase 5B). No DOM, never throws.
// The colours mirror css/theme.css (mission accents, Captain and Co-Pilot tokens); a unit test keeps them in sync.
// The visual itself is drawn by CSS (css/bridge.css) and svg() art; this module only names the variant to use.

import { ELYSIUM_LAYER_IDS, ELYSIUM_PALETTE } from './elysium_view.js';

/** Default view names accepted by bridgeConfig (stays 'space'). Mapped environments live in BRIDGE_ENVIRONMENTS below. */
export const BRIDGE_VIEWS = Object.freeze(['space']);
export const DEFAULT_BRIDGE_VIEW = 'space';

/**
 * Window environment registry (SD-09 Phase 5C). Presentation only: it picks which view the observation window shows
 * and never changes mission content, choices, outcomes or scoring.
 * MAPPING DECISION (user-directed, task 9.3 corrective): ELYSIUM is the permanent exterior for missions 1-5. The generic
 * 'space' view stays registered only as the default for unknown or invalid mission numbers. To change it, edit `missionNumbers`
 * below; to add a planet,
 * add an entry with its own `layers` and `palette` (null missionNumbers means "the default for every other mission").
 */
export const BRIDGE_ENVIRONMENTS = Object.freeze([
  Object.freeze({ id: 'space', missionNumbers: null, layers: Object.freeze([]), palette: null }),
  Object.freeze({ id: 'elysium', missionNumbers: Object.freeze([1, 2, 3, 4, 5]), layers: ELYSIUM_LAYER_IDS, palette: ELYSIUM_PALETTE }),
]);

/** Environment entry for a mission number. Total: any invalid value or unmapped mission gives the default 'space'. */
export function environmentForMission(missionNumber) {
  const hit = BRIDGE_ENVIRONMENTS.find((env) => env.missionNumbers?.includes(missionNumber));
  return hit ?? BRIDGE_ENVIRONMENTS[0];
}

/** bridgeConfig plus the mapped environment: `view` is the data-view value and `environment` is the registry entry. */
export function resolveBridge(missionNumber) {
  const base = bridgeConfig(missionNumber);
  const environment = environmentForMission(base.mission);
  return { ...base, view: environment.id, environment };
}

export const STATION_ACCENTS = Object.freeze({ captain: '#ff6a3d', copilot: '#2de2d0' });

const MISSION_LIGHTS = Object.freeze({
  0: { accent: '#2de2d0', accent2: '#3da9ff', light: 'teal' },
  1: { accent: '#ffb347', accent2: '#2de2d0', light: 'amber' },
  2: { accent: '#ff4fd8', accent2: '#a98bff', light: 'magenta' },
  3: { accent: '#ff8a2b', accent2: '#7a7dff', light: 'orange' },
  4: { accent: '#c9a7ff', accent2: '#2de2d0', light: 'violet' },
  5: { accent: '#ffd34d', accent2: '#3da9ff', light: 'gold' },
});

/**
 * Bridge variant for a mission number. Any value other than an integer 1-5 gives the neutral variant (mission 0).
 * `view` is the window environment (data-view hook); `palette` is the view colours; `stations` are the role accents.
 */
export function bridgeConfig(missionNumber, view = DEFAULT_BRIDGE_VIEW) {
  const n = Number.isInteger(missionNumber) && missionNumber >= 1 && missionNumber <= 5 ? missionNumber : 0;
  const { accent, accent2, light } = MISSION_LIGHTS[n];
  return {
    mission: n,
    view: BRIDGE_VIEWS.includes(view) ? view : DEFAULT_BRIDGE_VIEW,
    light,
    palette: { accent, accent2 },
    stations: { captain: STATION_ACCENTS.captain, copilot: STATION_ACCENTS.copilot },
  };
}
