import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initialLocal, selectOption, beginSubmit, submitFailed, submitSucceeded,
  buildMissionView, reconcileLocal, revealedHistory, waitingStatusLines,
} from '../../js/mission_view.js';

const ME = 'u-captain';
const PARTNER = 'u-copilot';

function makeState({ mission = {}, decisions = [], room = {}, logEntries = [], userId = ME } = {}) {
  return {
    roomId: 'r1',
    userId,
    room: { id: 'r1', status: 'active', current_mission: 1, ending_code: null, ...room },
    players: [
      { user_id: ME, role: 'captain' },
      { user_id: PARTNER, role: 'copilot' },
    ],
    missions: [{
      id: 'm1', mission_number: 1, captain_submitted: false, copilot_submitted: false,
      revealed: false, outcome_category: null, collectible_code: null, ...mission,
    }],
    decisions,
    logEntries,
    collectibles: [],
    connection: 'connected',
    error: null,
  };
}

const local = (over = {}) => ({ ...initialLocal(), missionNumber: 1, ...over });

test('unsubmitted mission shows choosing with no confirm until selection', () => {
  const view = buildMissionView(makeState(), local());
  assert.equal(view.phase, 'choosing');
  assert.equal(view.canConfirm, false);
  assert.equal(view.submitted, false);
});

test('local selection is not treated as submitted', () => {
  const view = buildMissionView(makeState(), selectOption(local(), 2));
  assert.equal(view.submitted, false);
  assert.equal(view.phase, 'choosing');
  assert.equal(view.selected, 2);
  assert.equal(view.canConfirm, true);
  assert.equal(view.myChoice, null);
});

test('submitting keeps phase submitting and not submitted', () => {
  const view = buildMissionView(makeState(), beginSubmit(selectOption(local(), 1)));
  assert.equal(view.phase, 'submitting');
  assert.equal(view.submitted, false);
});

test('unrevealed partner choice never appears in the view model', () => {
  const state = makeState({
    mission: { captain_submitted: true, copilot_submitted: false },
    decisions: [{ mission_id: 'm1', user_id: ME, choice: 1 }, { mission_id: 'm1', user_id: PARTNER, choice: 3 }],
  });
  const view = buildMissionView(state, local());
  assert.equal(view.phase, 'waiting');
  assert.equal(view.partnerChoice, null);
  assert.equal(view.copilotChoice, null);
  assert.equal(view.captainChoice, null);
  assert.equal(view.pendingRole, 'copilot');
  assert.equal(view.myChoice, 1);
  assert.ok(!JSON.stringify(view).includes('"choice":3'));
});

test('unrevealed server response partner_choice is ignored', () => {
  const state = makeState({ mission: { captain_submitted: true } });
  const l = submitSucceeded(local(), { mission_number: 1, my_choice: 0, already_locked: false, revealed: false, partner_choice: 2 });
  const view = buildMissionView(state, l);
  assert.equal(view.partnerChoice, null);
  assert.equal(view.phase, 'waiting');
});

test('submit response alone proves lock when read has not caught up', () => {
  const l = submitSucceeded(local(), { mission_number: 1, my_choice: 2, already_locked: false, revealed: false });
  const view = buildMissionView(makeState(), l);
  assert.equal(view.submitted, true);
  assert.equal(view.myChoice, 2);
  assert.equal(view.phase, 'waiting');
});

test('selection is preserved on error and is retryable for network errors', () => {
  let l = beginSubmit(selectOption(local(), 3));
  l = submitFailed(l, { code: 'network', message: 'x', retryable: true });
  const view = buildMissionView(makeState(), l);
  assert.equal(view.phase, 'choosing');
  assert.equal(view.selected, 3);
  assert.equal(view.submitted, false);
  assert.equal(view.retryable, true);
  assert.equal(view.canConfirm, true);
  assert.equal(view.error.code, 'network');
});

test('selecting again clears the error, selection changes allowed', () => {
  let l = submitFailed(beginSubmit(selectOption(local(), 3)), { code: 'network' });
  l = selectOption(l, 0);
  assert.equal(l.error, null);
  assert.equal(l.selected, 0);
});

test('invalid choices are ignored and selection is frozen while submitting', () => {
  assert.equal(selectOption(local(), 7).selected, null);
  assert.equal(selectOption(local(), -1).selected, null);
  const l = beginSubmit(selectOption(local(), 1));
  assert.equal(selectOption(l, 2).selected, 1);
});

test('already_locked uses stored my_choice and flags alreadyLocked', () => {
  const l = submitSucceeded(local({ selected: 0 }), { mission_number: 1, my_choice: 2, already_locked: true, revealed: false });
  const view = buildMissionView(makeState(), l);
  assert.equal(view.alreadyLocked, true);
  assert.equal(view.myChoice, 2);
  assert.equal(view.phase, 'waiting');
  assert.equal(view.selected, null);
});

test('refresh restoration: submitted from server rows with no local state', () => {
  const state = makeState({
    mission: { captain_submitted: true },
    decisions: [{ mission_id: 'm1', user_id: ME, choice: 0 }],
  });
  const view = buildMissionView(state, initialLocal());
  assert.equal(view.phase, 'waiting');
  assert.equal(view.myChoice, 0);
  assert.equal(view.pendingRole, 'copilot');
});

test('refresh restoration: unsubmitted and revealed states', () => {
  assert.equal(buildMissionView(makeState(), initialLocal()).phase, 'choosing');
  const state = makeState({
    mission: { captain_submitted: true, copilot_submitted: true, revealed: true, outcome_category: 'chaos', collectible_code: 'broken_navigation' },
    decisions: [{ mission_id: 'm1', user_id: ME, choice: 0 }, { mission_id: 'm1', user_id: PARTNER, choice: 0 }],
  });
  const view = buildMissionView(state, initialLocal());
  assert.equal(view.phase, 'revealed');
  assert.equal(view.captainChoice, 0);
  assert.equal(view.copilotChoice, 0);
  assert.equal(view.partnerChoice, 0);
  assert.equal(view.canAdvance, true);
  assert.equal(view.outcomeCategory, 'chaos');
});

test('copilot perspective: pending role is captain and partner choice is captain choice on reveal', () => {
  const waiting = makeState({
    userId: PARTNER,
    mission: { copilot_submitted: true },
    decisions: [{ mission_id: 'm1', user_id: PARTNER, choice: 1 }],
  });
  assert.equal(buildMissionView(waiting, local()).pendingRole, 'captain');
  const revealed = makeState({
    userId: PARTNER,
    mission: { captain_submitted: true, copilot_submitted: true, revealed: true },
    decisions: [{ mission_id: 'm1', user_id: ME, choice: 2 }, { mission_id: 'm1', user_id: PARTNER, choice: 1 }],
  });
  const view = buildMissionView(revealed, local());
  assert.equal(view.partnerChoice, 2);
  assert.equal(view.captainChoice, 2);
  assert.equal(view.copilotChoice, 1);
});

test('mission 5 reveal exposes ending code and no advance', () => {
  const state = makeState({
    room: { current_mission: 5, status: 'completed', ending_code: 'glorious_detour' },
    mission: { id: 'm5', mission_number: 5, revealed: true },
  });
  state.missions[0].id = 'm5';
  const view = buildMissionView(state, initialLocal());
  assert.equal(view.phase, 'revealed');
  assert.equal(view.isFinal, true);
  assert.equal(view.endingCode, 'glorious_detour');
  assert.equal(view.canAdvance, false);
});

test('local state resets when the server moves to another mission', () => {
  const l = reconcileLocal(local({ selected: 2 }), makeState({ room: { current_mission: 2 } }));
  assert.equal(l.selected, null);
  assert.equal(l.missionNumber, 2);
});

test('missing next mission row yields preparing phase', () => {
  const view = buildMissionView(makeState({ room: { current_mission: 2 } }), initialLocal());
  assert.equal(view.phase, 'preparing');
});

test('revealedHistory is ordered and capped at the shown mission', () => {
  const state = makeState({
    logEntries: [
      { kind: 'mission', mission_number: 3 }, { kind: 'inside_joke', mission_number: null },
      { kind: 'mission', mission_number: 1 }, { kind: 'mission', mission_number: 2 },
    ],
  });
  assert.deepEqual(revealedHistory(state, 2).map((e) => e.mission_number), [1, 2]);
});

test('waitingStatusLines names the pending role and the already-locked case', () => {
  for (const [pendingRole, who] of [['captain', 'Captain'], ['copilot', 'Co-Pilot']]) {
    const fresh = waitingStatusLines({ pendingRole, alreadyLocked: false });
    assert.equal(fresh[0], `Decision locked — Waiting for the ${who}`);
    assert.equal(fresh[1], 'Your choice is locked in and saved.');
    assert.equal(fresh[2], 'The reveal begins when both players have submitted.');
    assert.equal(waitingStatusLines({ pendingRole, alreadyLocked: true })[0], `Decision already locked — Waiting for the ${who}`);
  }
});
