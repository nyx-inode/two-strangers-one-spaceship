// SD-14 13.3 step 2: pure view-model for "Revisit Explored Worlds" (the five environments with found counts). No DOM, no network.
import { MISSION_NUMBERS, TREASURE_CATALOGUE } from '../content/treasures.js';
import { missionReached } from '../explore.js';

const TITLES = Object.freeze({ 1: 'First Contact', 2: 'Lost in Translation', 3: 'The Great Space Heist', 4: 'The Memory Nebula', 5: 'Destination Unknown' });
export const missionTitle = (mission) => TITLES[mission] ?? '';
export const countLabel = (found, total) => `${found} of ${total} ${total === 1 ? 'treasure' : 'treasures'} found`;

/**
 * rows for the revisit list. `counts(mission)` returns { found, total }. A mission the room has not reached is listed but cannot be
 * opened (it says so), so the list always shows all five environments.
 */
export function revisitRows(room, counts) {
  return MISSION_NUMBERS.map((mission) => {
    const { found, total } = counts(mission);
    const open = missionReached(room, mission);
    return Object.freeze({ mission, title: missionTitle(mission), found, total, open, label: countLabel(found, total), status: open ? null : 'Not reached yet' });
  });
}
/** Revisit is offered only once the voyage is finished. */
export const revisitAvailable = (state) => state?.room?.status === 'completed';
export const TOTAL_TREASURES = TREASURE_CATALOGUE.length;
