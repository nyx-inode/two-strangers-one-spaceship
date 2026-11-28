// Pure view-model logic for the Mission play flow. No DOM, no network.
// Submission is only ever derived from server data: RLS-filtered missions/decisions
// rows or the submit_decision response. A local selection is never proof of submission.

const OPTION_COUNT = 4;

export const initialLocal = () => ({
  missionNumber: null,
  selected: null,
  status: 'idle', // idle | submitting | error
  error: null,
  lockedResult: null, // last server submit response for missionNumber
  advancing: false,
  advanceError: null,
});

const validChoice = (value) => Number.isInteger(value) && value >= 0 && value < OPTION_COUNT;

function findMission(state) {
  return state.missions.find((mission) => mission.mission_number === state.room?.current_mission) || null;
}

function roleOf(state, userId) {
  return state.players.find((player) => player.user_id === userId)?.role || null;
}

/** Reset mission-scoped local data when the server moved to another mission. */
export function reconcileLocal(local, state) {
  const number = state.room?.current_mission ?? null;
  if (local.missionNumber === number) return local;
  return { ...initialLocal(), missionNumber: number };
}

/** Choosing an option is allowed only while nothing is in flight. Never marks submitted. */
export function selectOption(local, choice) {
  if (!validChoice(choice) || local.status === 'submitting') return local;
  return { ...local, selected: choice, status: 'idle', error: null };
}

export function beginSubmit(local) {
  if (!validChoice(local.selected) || local.status === 'submitting') return local;
  return { ...local, status: 'submitting', error: null };
}

/** Failure keeps the unsent selection so the player can retry. */
export function submitFailed(local, error) {
  return { ...local, status: 'error', error: error || { code: 'unknown' } };
}

export function submitSucceeded(local, result) {
  return { ...local, status: 'idle', error: null, lockedResult: result || null };
}

export function beginAdvance(local) {
  return { ...local, advancing: true, advanceError: null };
}

export function advanceFailed(local, error) {
  return { ...local, advancing: false, advanceError: error || { code: 'unknown' } };
}

export function advanceDone(local) {
  return { ...local, advancing: false, advanceError: null };
}

/** Status lines shown after the player locks in. Never mentions the partner's choice. */
export function waitingStatusLines(view) {
  const who = view.pendingRole === 'copilot' ? 'Co-Pilot' : 'Captain';
  return [
    `${view.alreadyLocked ? 'Decision already locked' : 'Decision locked'} — Waiting for the ${who}`,
    'Your choice is locked in and saved.',
    'The reveal begins when both players have submitted.',
  ];
}

/** Mission history for Ships_AI: revealed log entries only, up to the shown mission. */
export function revealedHistory(state, upTo) {
  return state.logEntries
    .filter((entry) => entry.kind === 'mission' && entry.mission_number <= upTo)
    .sort((a, b) => a.mission_number - b.mission_number);
}

/**
 * Build the render model.
 * phase: 'loading' | 'choosing' | 'submitting' | 'waiting' | 'revealed' | 'preparing'
 * partnerChoice is non-null only when the mission is revealed.
 */
export function buildMissionView(state, localIn = initialLocal()) {
  const local = reconcileLocal(localIn, state);
  const role = roleOf(state, state.userId);
  const mission = findMission(state);
  const currentNumber = state.room?.current_mission ?? null;
  const base = {
    role,
    missionNumber: currentNumber,
    missionCount: 5,
    selected: validChoice(local.selected) ? local.selected : null,
    submitted: false,
    myChoice: null,
    alreadyLocked: false,
    pendingRole: null,
    revealed: false,
    captainChoice: null,
    copilotChoice: null,
    partnerChoice: null,
    outcomeCategory: null,
    collectibleCode: null,
    endingCode: null,
    isFinal: currentNumber === 5,
    canConfirm: false,
    canAdvance: false,
    retryable: false,
    error: local.error,
    advanceError: local.advanceError,
    advancing: local.advancing,
  };
  if (!state.room || !role) return { ...base, phase: 'loading' };
  if (!mission) return { ...base, phase: 'preparing' };

  const own = state.decisions.find((d) => d.mission_id === mission.id && d.user_id === state.userId) || null;
  const flagSubmitted = Boolean(role === 'captain' ? mission.captain_submitted : mission.copilot_submitted);
  const locked = local.lockedResult && local.lockedResult.mission_number === mission.mission_number
    ? local.lockedResult : null;
  const submitted = Boolean(own) || flagSubmitted || Boolean(locked && validChoice(locked.my_choice));
  const myChoice = own ? own.choice : (locked && validChoice(locked.my_choice) ? locked.my_choice : null);
  const revealed = Boolean(mission.revealed);
  const view = { ...base, submitted, myChoice, alreadyLocked: Boolean(locked?.already_locked) && submitted };

  if (revealed) {
    const byRole = (r) => state.decisions.find((d) =>
      d.mission_id === mission.id && roleOf(state, d.user_id) === r)?.choice;
    let captainChoice = byRole('captain');
    let copilotChoice = byRole('copilot');
    // Fall back to the server response for the missing side only when it is revealed.
    if (locked?.revealed) {
      const mine = validChoice(myChoice) ? myChoice : null;
      const theirs = validChoice(locked.partner_choice) ? locked.partner_choice : null;
      if (role === 'captain') {
        captainChoice = captainChoice ?? mine; copilotChoice = copilotChoice ?? theirs;
      } else {
        copilotChoice = copilotChoice ?? mine; captainChoice = captainChoice ?? theirs;
      }
    }
    const partnerChoice = role === 'captain' ? copilotChoice : captainChoice;
    return {
      ...view,
      phase: 'revealed',
      revealed: true,
      captainChoice: validChoice(captainChoice) ? captainChoice : null,
      copilotChoice: validChoice(copilotChoice) ? copilotChoice : null,
      partnerChoice: validChoice(partnerChoice) ? partnerChoice : null,
      outcomeCategory: mission.outcome_category ?? null,
      collectibleCode: mission.collectible_code ?? null,
      endingCode: mission.mission_number === 5 ? (state.room.ending_code ?? null) : null,
      canAdvance: mission.mission_number < 5 && state.room.current_mission === mission.mission_number
        && state.room.status === 'active' && !local.advancing,
    };
  }

  if (submitted) {
    const pendingRole = role === 'captain' ? 'copilot' : 'captain';
    return { ...view, phase: 'waiting', pendingRole, selected: null };
  }

  const submitting = local.status === 'submitting';
  return {
    ...view,
    phase: submitting ? 'submitting' : 'choosing',
    canConfirm: validChoice(local.selected) && !submitting && state.room.status === 'active',
    retryable: local.status === 'error' && validChoice(local.selected)
      && Boolean(local.error?.retryable ?? ['network', 'unknown', 'outcome_missing'].includes(local.error?.code)),
  };
}
