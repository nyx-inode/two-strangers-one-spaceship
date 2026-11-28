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
 * Mirrors compute_ending exactly: harmony wins ties, then special collectibles,
 * then chaos, then the fallback. Inputs are plain saved mission/collectible data.
 */
export function computeEnding(input = {}) {
  const missions = listFrom(input, 'missions').filter((mission) => mission?.revealed !== false);
  const collectibles = listFrom(input, 'collectibles');
  const harmony = missions.filter((mission) => categoryOf(mission) === 'harmony').length;
  const chaos = missions.filter((mission) => categoryOf(mission) === 'chaos').length;
  const special = collectibles.filter((collectible) =>
    ['emergency_chocolate', 'golden_ticket'].includes(codeOf(collectible)),
  ).length;

  if (harmony >= 3) return 'starlight_synchrony';
  if (special >= 2) return 'glorious_detour';
  if (chaos >= 3) return 'beautifully_unqualified';
  return 'questionable_success';
}

export function getEnding(code) {
  return ENDING_INDEX.get(code) || null;
}

export default ENDINGS;
