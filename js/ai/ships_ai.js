// Deterministic, client-side Ships_AI. It never calls a service and only uses
// decisions that are present in a completed/revealed history entry.
import { getMission } from '../content/missions.js';
import {
  AI_TEMPLATES,
  OUTCOME_CATEGORIES,
} from '../content/ai_templates.js';
import { getCollectible } from '../content/collectibles.js';

const CATEGORY_SET = new Set(OUTCOME_CATEGORIES);
const OPTION_COUNT = 4;

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let state = hashString(String(seed)) || 0x6d2b79f5;
  return () => {
    state = Math.imul(state ^ (state >>> 15), state | 1);
    state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
    return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
  };
}

function asChoice(value) {
  const choice = Number(value);
  return Number.isInteger(choice) && choice >= 0 && choice < OPTION_COUNT ? choice : null;
}

function payloadOf(entry) {
  return entry && typeof entry.payload === 'object' && entry.payload !== null
    ? entry.payload
    : {};
}

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null);
}

function rawChoice(entry, role) {
  const payload = payloadOf(entry);
  const key = role === 'captain' ? 'captain' : 'copilot';
  return firstValue(
    entry?.[`${key}Choice`],
    entry?.[`${key}_choice`],
    entry?.[key],
    payload[`${key}Choice`],
    payload[`${key}_choice`],
  );
}

function categoryOf(entry) {
  const payload = payloadOf(entry);
  return firstValue(
    entry?.outcomeCategory,
    entry?.outcome_category,
    entry?.category,
    payload.outcomeCategory,
    payload.outcome_category,
    payload.category,
  );
}

function missionNumberOf(entry, index) {
  const payload = payloadOf(entry);
  const number = Number(firstValue(
    entry?.missionNumber,
    entry?.mission_number,
    entry?.mission,
    payload.missionNumber,
    payload.mission_number,
    payload.mission,
    index + 1,
  ));
  return Number.isInteger(number) && number > 0 ? number : index + 1;
}

function collectibleCodeOf(entry) {
  const payload = payloadOf(entry);
  return firstValue(
    entry?.collectibleCode,
    entry?.collectible_code,
    entry?.collectible,
    payload.collectibleCode,
    payload.collectible_code,
    payload.collectible,
  );
}

/**
 * Keep only complete revealed entries. In particular, a row containing only a
 * player's own choice cannot become AI output for the other player.
 */
function normalizeHistory(history) {
  const entries = Array.isArray(history)
    ? history
    : history && Array.isArray(history.history)
      ? history.history
      : history && Array.isArray(history.logEntries)
        ? history.logEntries
        : [];

  return entries.flatMap((entry, index) => {
    if (!entry || entry.revealed === false || entry.isRevealed === false) return [];
    const captainChoice = asChoice(rawChoice(entry, 'captain'));
    const copilotChoice = asChoice(rawChoice(entry, 'copilot'));
    const outcomeCategory = categoryOf(entry);
    if (captainChoice === null || copilotChoice === null || !CATEGORY_SET.has(outcomeCategory)) {
      return [];
    }
    return [{
      missionNumber: missionNumberOf(entry, index),
      captainChoice,
      copilotChoice,
      outcomeCategory,
      collectibleCode: collectibleCodeOf(entry) || null,
    }];
  });
}

function canonicalHistory(history) {
  return history.map((entry) => [
    entry.missionNumber,
    entry.captainChoice,
    entry.copilotChoice,
    entry.outcomeCategory,
    entry.collectibleCode || '',
  ].join(':')).join('|');
}

function choiceLabel(missionNumber, choice) {
  const mission = getMission(missionNumber);
  const option = mission?.options?.[choice];
  return option ? `option ${choice + 1} (“${option}”)` : `option ${choice + 1}`;
}

function chooseCategoryTemplate(category, usedTemplateIds, random) {
  const templates = AI_TEMPLATES[category] || [];
  const available = templates.filter(({ id }) => !usedTemplateIds.has(id));
  if (available.length === 0) return null;
  const template = available[Math.floor(random() * available.length)];
  usedTemplateIds.add(template.id);
  return template;
}

function replayTemplates(roomId, history) {
  const usedTemplateIds = new Set();
  return history.map((entry, index) => {
    // Seed each replay step from the stable room-history prefix. This keeps a
    // Mission 01 template unchanged when Missions 02-05 are later appended.
    const random = seededRandom(`${roomId}|${canonicalHistory(history.slice(0, index + 1))}`);
    const template = chooseCategoryTemplate(entry.outcomeCategory, usedTemplateIds, random);
    return { entry, template };
  });
}

function currentDecisionComment(entry) {
  return `Mission ${entry.missionNumber}: the Captain chose ${choiceLabel(entry.missionNumber, entry.captainChoice)}, while the Co-Pilot chose ${choiceLabel(entry.missionNumber, entry.copilotChoice)}.`;
}

function earlierCallback(history) {
  if (history.length < 2) return null;
  const earlier = history[history.length - 2];
  const collectible = earlier.collectibleCode ? getCollectible(earlier.collectibleCode) : null;
  const souvenir = collectible ? ` and acquired the ${collectible.name}` : '';
  return `Earlier, on Mission ${earlier.missionNumber}, the crew chose ${choiceLabel(earlier.missionNumber, earlier.captainChoice)} and ${choiceLabel(earlier.missionNumber, earlier.copilotChoice)}${souvenir}. I have retained this evidence.`;
}

function mostFrequent(values) {
  const counts = new Map();
  values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
  return [...counts.entries()].sort((left, right) => right[1] - left[1] || String(left[0]).localeCompare(String(right[0])))[0] || null;
}

function recurringReason(history) {
  const current = history[history.length - 1];
  const captainCount = history.filter(({ captainChoice }) => captainChoice === current.captainChoice).length;
  const copilotCount = history.filter(({ copilotChoice }) => copilotChoice === current.copilotChoice).length;
  const categoryCount = history.filter(({ outcomeCategory }) => outcomeCategory === current.outcomeCategory).length;
  const pairKey = `${current.captainChoice}:${current.copilotChoice}`;
  const pairCount = history.filter(({ captainChoice, copilotChoice }) => `${captainChoice}:${copilotChoice}` === pairKey).length;

  if (captainCount >= 3) return `the Captain has selected ${choiceLabel(current.missionNumber, current.captainChoice)} three times`;
  if (copilotCount >= 3) return `the Co-Pilot has selected ${choiceLabel(current.missionNumber, current.copilotChoice)} three times`;
  if (categoryCount >= 3) return `the crew has produced ${current.outcomeCategory} three times`;
  if (pairCount >= 2) return 'the same Captain and Co-Pilot combination has returned';
  return null;
}

function recurringComment(reason, missionNumber) {
  return `Recurring pattern detected on Mission ${missionNumber}: ${reason}. Captain, I have reviewed your previous decisions. I would like to formally request a different Captain.`;
}

function comparisonComment(history) {
  const captainChoice = mostFrequent(history.map(({ captainChoice }) => captainChoice));
  const copilotChoice = mostFrequent(history.map(({ copilotChoice }) => copilotChoice));
  const captainCategory = mostFrequent(history.map(({ outcomeCategory }) => outcomeCategory));
  const copilotCategory = mostFrequent(history.map(({ outcomeCategory }) => outcomeCategory));
  const captainText = captainChoice ? `option ${captainChoice[0] + 1} (${captainChoice[1]} time${captainChoice[1] === 1 ? '' : 's'})` : 'no option';
  const copilotText = copilotChoice ? `option ${copilotChoice[0] + 1} (${copilotChoice[1]} time${copilotChoice[1] === 1 ? '' : 's'})` : 'no option';
  const categoryText = captainCategory && copilotCategory && captainCategory[0] === copilotCategory[0]
    ? ` Both tend toward ${captainCategory[0]} outcomes.`
    : ` The outcome record currently leans ${captainCategory?.[0] || 'mysterious'}.`;
  return `Captain-versus-Co-Pilot comparison: the Captain favours ${captainText}; the Co-Pilot favours ${copilotText}.${categoryText}`;
}

function parseArguments(roomIdOrInput, maybeHistory) {
  if (roomIdOrInput && typeof roomIdOrInput === 'object' && !Array.isArray(roomIdOrInput)) {
    return {
      roomId: String(firstValue(roomIdOrInput.roomId, roomIdOrInput.room_id, '')),
      history: firstValue(roomIdOrInput.history, roomIdOrInput.logEntries, []),
    };
  }
  return { roomId: String(roomIdOrInput ?? ''), history: maybeHistory || [] };
}

/**
 * Return plain-text comments for the latest revealed mission.
 *
 * @param {string|{roomId:string, history:Array}} roomIdOrInput
 * @param {Array} maybeHistory ordered revealed mission history
 * @returns {string[]} plain-text comments
 */
export function generateShipsAI(roomIdOrInput, maybeHistory) {
  const { roomId, history: inputHistory } = parseArguments(roomIdOrInput, maybeHistory);
  const history = normalizeHistory(inputHistory);
  if (history.length === 0) return [];

  const replay = replayTemplates(roomId, history);
  const current = history[history.length - 1];
  const currentReplay = replay[replay.length - 1];
  const comments = [];
  if (currentReplay.template) comments.push(currentReplay.template.text);
  comments.push(currentDecisionComment(current));

  const callback = earlierCallback(history);
  if (callback) comments.push(callback);

  const recurring = recurringReason(history);
  if (recurring) comments.push(recurringComment(recurring, current.missionNumber));
  if (history.length >= 2) comments.push(comparisonComment(history));

  // Metadata is non-enumerable so the public result remains a normal array of
  // strings, while tests and UI code may inspect the replay without parsing text.
  Object.defineProperties(comments, {
    templateIds: { value: replay.flatMap(({ template }) => template ? [template.id] : []), enumerable: false },
    replay: { value: replay, enumerable: false },
    history: { value: history, enumerable: false },
  });
  return comments;
}

export function generateShipsAIResult(roomIdOrInput, maybeHistory) {
  const comments = generateShipsAI(roomIdOrInput, maybeHistory);
  return {
    comments: [...comments],
    templateIds: [...(comments.templateIds || [])],
    replay: (comments.replay || []).map(({ entry, template }) => ({
      entry: { ...entry },
      template: template ? { ...template } : null,
    })),
  };
}

export const generateShipsAi = generateShipsAI;
export const getShipsAIComments = generateShipsAI;
export const shipsAI = generateShipsAI;
export { normalizeHistory, seededRandom };
export default generateShipsAI;
