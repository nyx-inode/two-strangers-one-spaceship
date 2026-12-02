// Ending copy and the client-side equivalent of sql/10_compute_ending_v2.sql (V2 integer algorithm).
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
// V2 (approved Model E). Narrative eligibility thresholds. Mirrors sql/10_compute_ending_v2.sql exactly.
export const ENDING_RULES = Object.freeze({
  harmonyMinimum: 2,
  specialMomentsMinimum: 2,
  chaosMinimum: 2,
});
// Integer weights on a common scale of 140. Do not change without approval.
const V2_SCORE = Object.freeze({
  harmonyWeight: 112,
  chaosWeight: 112,
  specialWeight: 64,
  fallbackWeight: 112,
  preferenceBonus: 28,
});
// Preference index = (sum of zero-based choices + 10) mod 4. Also the tie-break order (first wins on equal score).
const PREFERENCE_ORDER = Object.freeze([
  'starlight_synchrony',
  'beautifully_unqualified',
  'glorious_detour',
  'questionable_success',
]);
const isChoice = (value) => Number.isInteger(value) && value >= 0 && value <= 3;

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
 * V2 ending (see docs/ENDING_V2.md). Input: { missions, choices }.
 * - missions: exactly five revealed mission rows (outcome fields as in endingScore).
 * - choices: exactly five [captain, copilot] pairs of zero-based choices (0..3), in mission order.
 * Throws on any other input, so a malformed room can never produce an ending silently.
 */
export function computeEnding(input = {}) {
  const missions = listFrom(input, 'missions').filter((mission) => mission?.revealed === true);
  if (missions.length !== 5) throw new RangeError('computeEnding: expected 5 revealed missions');
  const choices = input?.choices;
  if (!Array.isArray(choices) || choices.length !== 5) throw new RangeError('computeEnding: expected 5 choice pairs');
  let choiceSum = 0;
  for (const pair of choices) {
    if (!Array.isArray(pair) || pair.length !== 2 || !isChoice(pair[0]) || !isChoice(pair[1])) {
      throw new RangeError('computeEnding: choices must be zero-based integers 0..3');
    }
    choiceSum += pair[0] + pair[1];
  }
  const pick = PREFERENCE_ORDER[(choiceSum + 10) % 4];
  const bonus = (code) => (code === pick ? V2_SCORE.preferenceBonus : 0);
  const { harmony, chaos, specialMoments } = endingScore({ missions });
  // Candidates in tie-break order: starlight, beautiful, glorious, questionable.
  const candidates = [];
  if (harmony >= ENDING_RULES.harmonyMinimum) {
    candidates.push(['starlight_synchrony', V2_SCORE.harmonyWeight * harmony + bonus('starlight_synchrony')]);
  }
  if (chaos >= ENDING_RULES.chaosMinimum) {
    candidates.push(['beautifully_unqualified', V2_SCORE.chaosWeight * chaos + bonus('beautifully_unqualified')]);
  }
  if (specialMoments >= ENDING_RULES.specialMomentsMinimum) {
    candidates.push(['glorious_detour', V2_SCORE.specialWeight * specialMoments + bonus('glorious_detour')]);
  }
  candidates.push(['questionable_success', V2_SCORE.fallbackWeight + bonus('questionable_success')]);
  let winner = null;
  let best = -1;
  for (const [code, score] of candidates) {
    if (score > best) { best = score; winner = code; }
  }
  return winner;
}
export function getEnding(code) {
  return ENDING_INDEX.get(code) || null;
}

export default ENDINGS;
