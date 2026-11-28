import test from 'node:test';
import assert from 'node:assert/strict';
import { mapError } from '../../js/api.js';
import { createRoomState, mergeRoomState, partnerStatus } from '../../js/state.js';
import { createRoomSync } from '../../js/sync.js';

const snapshot = {
  room: { id: 'room-1', status: 'active', current_mission: 1 },
  players: [
    { user_id: 'captain', role: 'captain', last_seen: '2025-01-01T00:00:00.000Z' },
    { user_id: 'copilot', role: 'copilot', last_seen: '2025-01-01T00:00:00.000Z' },
  ],
  missions: [{ id: 'mission-1', mission_number: 1, captain_submitted: false, copilot_submitted: false }],
  decisions: [],
  logEntries: [],
  collectibles: [],
  readAt: 123,
};

test('room state merge preserves unsent selections and excludes transport readAt', () => {
  const previous = { ...createRoomState('room-1', 'captain'), pendingSelection: 2 };
  const merged = mergeRoomState(previous, snapshot);

  assert.equal(merged.pendingSelection, 2);
  assert.equal(merged.lastReadAt, 123);
  assert.equal('readAt' in merged, false);
  assert.equal(merged.connection, 'connected');
});

test('partner status becomes offline at the 30-second boundary', () => {
  const state = { ...createRoomState('room-1', 'captain'), players: snapshot.players };
  const now = Date.parse('2025-01-01T00:00:30.000Z');

  assert.equal(partnerStatus(state, now).status, 'offline');
  assert.equal(partnerStatus({ ...state, players: [state.players[0], { ...state.players[1], last_seen: null }] }, now).status, 'offline');
});

test('room sync uses Realtime as a nudge and keeps polling available', async () => {
  let reads = 0;
  let presences = 0;
  let nudge;
  const statuses = [];
  const sync = createRoomSync({
    roomId: 'room-1',
    userId: 'captain',
    read: async () => {
      reads += 1;
      return snapshot;
    },
    subscribe: async (_roomId, onEvent, onStatus) => {
      nudge = onEvent;
      onStatus('SUBSCRIBED');
      return () => {};
    },
    presence: async () => { presences += 1; },
    onStatus: (status) => statuses.push(status),
    intervalMs: 5000,
    heartbeatMs: 15000,
  });

  await sync.start();
  assert.equal(sync.getState().connection, 'connected');
  assert.equal(reads, 1);
  assert.equal(presences, 1);

  await nudge();
  assert.equal(reads, 2);
  assert.ok(statuses.includes('connected'));
  sync.stop();
});

test('room sync retains prior state after a failed refresh', async () => {
  let shouldFail = false;
  const sync = createRoomSync({
    roomId: 'room-1',
    userId: 'captain',
    read: async () => {
      if (shouldFail) throw { code: 'network', message: 'network' };
      return snapshot;
    },
    subscribe: async (_roomId, _onEvent, onStatus) => {
      onStatus('SUBSCRIBED');
      return () => {};
    },
    presence: async () => {},
  });

  await sync.start();
  sync.getState().pendingSelection = 3;
  shouldFail = true;
  await sync.refresh();

  assert.equal(sync.getState().pendingSelection, 3);
  assert.equal(sync.getState().connection, 'reconnecting');
  assert.equal(sync.getState().error.code, 'network');
  sync.stop();
});

test('error mapping keeps unique submit races and auth failures distinct', () => {
  assert.equal(mapError({ code: '23505', message: 'duplicate key' }).code, 'already_locked');
  assert.equal(mapError({ status: 401, message: 'JWT expired' }).code, 'session_expired');
});
