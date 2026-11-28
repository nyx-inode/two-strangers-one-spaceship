// Pure render data for the illustrated decision cards. No DOM. Privacy: before reveal, only the player's own
// choice is ever read; the partner side is a generic placeholder with no choice-derived fields.
import { cardOrFallback } from './content/cards.js';

const ROLE_NAME = { captain: 'Captain', copilot: 'Co-Pilot' };
const validChoice = (c) => Number.isInteger(c) && c >= 0 && c <= 3;
const fullText = (mission, choice) => mission?.options?.[choice] ?? `Option ${Number.isInteger(choice) ? choice + 1 : '?'}`;

function build(mission, choice, ariaLabel) {
  const { label, icon, accent } = cardOrFallback(mission?.number, choice);
  return { choice, label, icon, accent, ariaLabel };
}

/** Four selectable cards for the choosing/submitting phase. */
export function choiceCards(mission, view) {
  return [0, 1, 2, 3].map((index) => ({
    ...build(mission, index, `${index + 1}. ${fullText(mission, index)}`),
    index,
    selected: view.selected === index,
    disabled: view.phase === 'submitting',
  }));
}

/** Waiting phase: the player's own locked card plus a placeholder that carries no choice data. */
export function waitingCards(mission, view) {
  const own = validChoice(view.myChoice)
    ? build(mission, view.myChoice, `Your locked choice: ${fullText(mission, view.myChoice)}`)
    : null;
  return {
    mine: own,
    partner: { thinking: true, role: view.pendingRole, roleName: ROLE_NAME[view.pendingRole] ?? 'partner' },
  };
}

/** Revealed phase: both chosen cards, or null for a side that is not known yet. */
export function revealCards(mission, view) {
  const side = (role, choice) => (validChoice(choice)
    ? { role, roleName: ROLE_NAME[role], ...build(mission, choice, `${ROLE_NAME[role]} chose: ${fullText(mission, choice)}`) }
    : null);
  return { captain: side('captain', view.captainChoice), copilot: side('copilot', view.copilotChoice) };
}

/** Arrow-key navigation for the 2x2 radio grid. Returns the new index, or null when the key is not handled. */
export function nextCardIndex(current, key, count = 4) {
  const from = Number.isInteger(current) && current >= 0 && current < count ? current : null;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  const forward = key === 'ArrowRight' || key === 'ArrowDown';
  const back = key === 'ArrowLeft' || key === 'ArrowUp';
  if (!forward && !back) return null;
  if (from === null) return forward ? 0 : count - 1;
  return (from + (forward ? 1 : count - 1)) % count;
}
