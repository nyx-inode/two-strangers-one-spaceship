// Pure Adventure_Journal builder. Input is the RLS-filtered room state; no DOM, no network.
// Only revealed data is used: decisions and consequences come from revealed missions,
// the ending only from the server's room.ending_code. Every string is plain text.
import { getMission } from './content/missions.js';
import { getCollectible } from './content/collectibles.js';
import { getEnding } from './content/endings.js';

const validChoice = (value) => Number.isInteger(value) && value >= 0 && value < 4;
const byTime = (a, b) =>
  String(a.created_at || '').localeCompare(String(b.created_at || '')) || String(a.id || '').localeCompare(String(b.id || ''));

function optionText(missionNumber, choice) {
  if (!validChoice(choice)) return null;
  return getMission(missionNumber)?.options?.[choice] ?? `Option ${choice + 1}`;
}

/** True once Mission 05 is revealed or the room is completed: the journal can be shown. */
export function journalAvailable(state) {
  if (!state?.room) return false;
  if (state.room.status === 'completed') return true;
  return (state.missions || []).some((mission) => mission.mission_number === 5 && mission.revealed);
}

/**
 * Build the journal. Returns:
 * { available, title, missions[], collectibles[], destination, outcome, jokes[] }
 * missions[]: { number, title, logText, captainChoice, copilotChoice, captainText, copilotText,
 *               summary, outcomeCategory, collectibleCode }
 */
export function buildJournal(state) {
  const players = state?.players || [];
  const roleOf = (userId) => players.find((player) => player.user_id === userId)?.role || null;
  const revealedMissions = (state?.missions || []).filter((mission) => mission.revealed);
  const logs = state?.logEntries || [];

  // One history row per mission number: from each mission log entry, plus any revealed mission lacking one.
  const rows = new Map();
  logs.filter((entry) => entry.kind === 'mission').forEach((entry) => {
    rows.set(entry.mission_number, { log: entry, mission: null });
  });
  revealedMissions.forEach((mission) => {
    const row = rows.get(mission.mission_number) || { log: null, mission: null };
    row.mission = mission;
    rows.set(mission.mission_number, row);
  });

  const missions = [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([number, { log, mission }]) => {
    let captainChoice = null;
    let copilotChoice = null;
    if (mission) {
      (state.decisions || []).filter((d) => d.mission_id === mission.id).forEach((d) => {
        const role = roleOf(d.user_id);
        if (role === 'captain' && validChoice(d.choice)) captainChoice = d.choice;
        if (role === 'copilot' && validChoice(d.choice)) copilotChoice = d.choice;
      });
    }
    const content = getMission(number);
    const both = captainChoice !== null && copilotChoice !== null;
    return {
      number,
      title: content?.title ?? `Mission ${number}`,
      logText: log?.text ?? '',
      captainChoice,
      copilotChoice,
      captainText: optionText(number, captainChoice),
      copilotText: optionText(number, copilotChoice),
      summary: both ? content?.consequences?.[captainChoice * 4 + copilotChoice] ?? null : null,
      outcomeCategory: mission?.outcome_category ?? log?.payload?.outcome_category ?? null,
      collectibleCode: mission?.collectible_code ?? log?.payload?.collectible_code ?? null,
    };
  });

  // Collectibles: saved room rows that trace back to a revealed mission, in mission order.
  const held = new Set((state?.collectibles || []).map((row) => row.code));
  const collectibles = [];
  const seen = new Set();
  missions.forEach((row) => {
    const code = row.collectibleCode;
    const item = code && held.has(code) && !seen.has(code) ? getCollectible(code) : null;
    if (item) {
      seen.add(code);
      collectibles.push({ code, name: item.name, description: item.description, missionNumber: row.number });
    }
  });

  const jokes = logs
    .filter((entry) => entry.kind === 'inside_joke')
    .sort(byTime)
    .map((entry) => ({ id: entry.id, text: entry.text ?? '', mine: entry.author_id === state.userId }));

  // Ending only when the server has recorded it and Mission 05 is revealed.
  const finalRevealed = revealedMissions.some((mission) => mission.mission_number === 5);
  const ending = finalRevealed ? getEnding(state?.room?.ending_code) : null;

  return {
    available: journalAvailable(state),
    title: 'Adventure Journal',
    missions,
    collectibles,
    destination: ending?.destination ?? null,
    outcome: ending ? { code: ending.code, title: ending.title, text: ending.text } : null,
    jokes,
  };
}
