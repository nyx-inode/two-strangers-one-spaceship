// Pure view helpers for the Ships_Log and the collectibles inventory.
// Inputs are RLS-filtered rows already held in room state; nothing here reads or writes the server.
import { COLLECTIBLES } from './content/collectibles.js';

const byTime = (a, b) => String(a.created_at || '').localeCompare(String(b.created_at || ''));

/** The log is available once at least one mission entry (first Reveal) exists. */
export function logAvailable(state) {
  return (state?.logEntries || []).some((entry) => entry.kind === 'mission');
}

/** Mission entries ordered by mission number, with the player-visible fields. */
export function missionEntries(state) {
  return (state?.logEntries || [])
    .filter((entry) => entry.kind === 'mission')
    .sort((a, b) => (a.mission_number ?? 0) - (b.mission_number ?? 0))
    .map((entry) => ({
      id: entry.id,
      missionNumber: entry.mission_number,
      text: entry.text ?? '',
      outcomeCategory: entry.payload?.outcome_category ?? null,
      collectibleCode: entry.payload?.collectible_code ?? null,
    }));
}

/** Inside jokes oldest first. `mine` marks the viewer's own jokes. */
export function jokeEntries(state) {
  return (state?.logEntries || [])
    .filter((entry) => entry.kind === 'inside_joke')
    .sort(byTime)
    .map((entry) => ({ id: entry.id, text: entry.text ?? '', mine: entry.author_id === state.userId }));
}

/** All six collectibles in catalogue order; collected iff the room has a row for the code. */
export function inventoryView(state) {
  const have = new Set((state?.collectibles || []).map((row) => row.code));
  return COLLECTIBLES.map((item) => ({
    code: item.code,
    name: item.name,
    description: item.description,
    collected: have.has(item.code),
  }));
}

/** Jokes may be added once the room is active or completed (server enforces this too). */
export function canAddJoke(state) {
  return state?.room?.status === 'active' || state?.room?.status === 'completed';
}
