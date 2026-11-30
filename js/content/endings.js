// Ending copy and the client-side equivalent of sql/04_compute_ending.sql.
// The function returns the persisted ending code, not a mutable record.

export const ENDINGS = [
  {
    code: 'starlight_synchrony',
    title: 'STARLIGHT SYNCHRONY',
    text: 'You and the ship move in improbable harmony. The stars seem to applaud, or possibly emit solar noise. Either way, it is flattering.',
    destination: 'The Lantern Reach',
  },
  {
    code: 'glorious_detour',
    title: 'GLORIOUS DETOUR',
    text: 'You did not arrive where you expected. You arrived somewhere with excellent snacks, stranger souvenirs and a story that will improve with every retelling.',
    destination: 'The Golden Side Route',
  },
  {
    code: 'beautifully_unqualified',
    title: 'BEAUTIFULLY UNQUALIFIED',
    text: 'The ship has concerns about your methods and absolutely no concerns about your confidence. Against several reasonable predictions, you made it.',
    destination: 'Somewhere Technically Navigable',
  },
  {
    code: 'questionable_success',
    title: 'QUESTIONABLE SUCCESS',
    text: 'The plan was questionable, the route was worse and the landing technically happened. The ship calls this a success with a small, legally cautious asterisk.',
    destination: 'The Place Marked “Probably Fine”',
  },
];

export const endings = ENDINGS;

const ENDING_INDEX = new Map(ENDINGS.map((ending) => [ending.code, ending]));

export const SPECIAL_COLLECTIBLE_CODES = Object.freeze(['emergency_chocolate', 'golden_ticket']);
export const ENDING_RULES = Object.freeze({
  harmonyMinimum: 3,
  specialMomentsMinimum: 2,
  chaosMinimum: 3,
});

function listFrom(input, property) {
  if (Array.isArray(input)) return input;
  return Array.isArray(input?.[property]) ? input[property] : [];
}

function categoryOf(mission) {
  return mission?.outcomeCategory ?? mission?.outcome_category ?? mission?.category ?? null;
}

function codeOf(collectible) {
  return typeof collectible === 'string'
    ? collectible
    : collectible?.code ?? collectible?.collectibleCode ?? collectible?.collectible_code ?? null;
}

/**
 * Pure balance inputs shared by the JS ending function and the SQL contract.
 * A special collectible is a mission moment, so repeated chocolate or ticket
 * outcomes count separately even though the inventory stores each code once.
 */
export function endingScore(input = {}) {
  const missions = listFrom(input, 'missions').filter((mission) => mission?.revealed === true);
  const harmony = missions.filter((mission) => categoryOf(mission) === 'harmony').length;
  const chaos = missions.filter((mission) => categoryOf(mission) === 'chaos').length;
  const specialMoments = missions.filter((mission) => SPECIAL_COLLECTIBLE_CODES.includes(codeOf(mission))).length;
  return Object.freeze({ harmony, specialMoments, chaos });
}

/**
 * Mirrors compute_ending exactly. Precedence is harmony, then special
 * collectible moments, then chaos, then the fallback.
 */
export function computeEnding(input = {}) {
  const { harmony, specialMoments, chaos } = endingScore(input);
  if (harmony >= ENDING_RULES.harmonyMinimum) return 'starlight_synchrony';
  if (specialMoments >= ENDING_RULES.specialMomentsMinimum) return 'glorious_detour';
  if (chaos >= ENDING_RULES.chaosMinimum) return 'beautifully_unqualified';
  return 'questionable_success';
}

export function getEnding(code) {
  return ENDING_INDEX.get(code) || null;
}

export default ENDINGS;
