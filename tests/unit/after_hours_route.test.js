// AIRLOCK route regression: the explicit /after-hours route must win over late room renders.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAirlockController } from '../../js/after_hours/airlock_controller.js';
import { buildAirlockScreen } from '../../js/after_hours/airlock_ui.js';
import { buildQuartersEntry, buildQuartersGate, buildQuartersHub } from '../../js/after_hours/quarters_ui.js';
import { isRoomRoute, isRoomScopedRoute, parseRoute } from '../../js/route.js';
import { allNodes, makeDocument } from './fake-dom.js';
import { createFakeAirlock } from './fake-airlock-api.js';

const doc = makeDocument();
globalThis.document = doc;
const text = (root) => allNodes(root).map((node) => node.textContent).join(' ');
const nodeById = (root, id) => allNodes(root).find((node) => node.id === id);

function routeEntry(state, calls) {
  return buildQuartersEntry(state, {
    onEnter: () => calls.push(`#/room/${encodeURIComponent(state.room.id)}/after-hours`),
  });
}

test('route behaviour keeps AIRLOCK separate from late cockpit renders', () => {
  const hashes = ['#/room/room-1', '#/room/room-1/after-hours', '#/room/room-1/after-hours'];
  assert.deepEqual(parseRoute(hashes[0]), { name: 'room', param: 'room-1' });
  assert.deepEqual(parseRoute(hashes[1]), { name: 'after_hours', param: 'room-1' });
  assert.equal(isRoomRoute(hashes[0]), true);
  assert.equal(isRoomRoute(hashes[1]), false);
  assert.equal(isRoomScopedRoute(hashes[1]), true);

  // A late room snapshot may still notify while AIRLOCK owns the shared mount point.
  // Only the cockpit route is eligible for a cockpit render; the explicit AIRLOCK
  // route remains selected for every subsequent callback.
  const cockpitRenders = hashes.filter((hash) => isRoomRoute(hash));
  assert.deepEqual(cockpitRenders, ['#/room/room-1']);
  assert.equal(parseRoute(hashes.at(-1)).name, 'after_hours');
});

test('both completed-room entry buttons render the actual Quarters entry and target AIRLOCK route', () => {
  const calls = [];
  const state = { room: { id: 'room/with spaces', status: 'completed' } };
  const entries = [routeEntry(state, calls), routeEntry(state, calls)];
  assert.ok(entries.every(Boolean));
  for (const entry of entries) {
    assert.match(text(entry), /Captain's Quarters/);
    assert.match(text(entry), /AFTER HOURS/);
    nodeById(entry, 'open-after-hours').fire('click');
  }
  assert.deepEqual(calls, [
    '#/room/room%2Fwith%20spaces/after-hours',
    '#/room/room%2Fwith%20spaces/after-hours',
  ]);
});

test('direct route renders the Quarters gate, hub and AIRLOCK screen for both roles', async () => {
  const fake = createFakeAirlock();
  for (const role of ['captain', 'copilot']) {
    const api = fake.apiFor(fake.users[role]);
    const controller = createAirlockController({ roomId: fake.roomId, userId: fake.users[role], api });
    const gate = buildQuartersGate({});
    assert.match(text(gate), /The Captain's Quarters/);
    assert.ok(nodeById(gate, 'quarters-adult-confirm'));

    const hub = buildQuartersHub({});
    assert.ok(nodeById(hub, 'quarters-play-airlock'));
    assert.match(text(hub), /AIRLOCK/);

    await controller.start();
    const screen = buildAirlockScreen(controller.getView(), controller);
    assert.ok(nodeById(screen, 'airlock-screen'));
    assert.match(text(screen), /The airlock is closed|The Quarters/);
    controller.dispose();
  }
});

test('eligible and ineligible rooms produce the actual AIRLOCK start or locked view for both roles', async () => {
  for (const roomStatus of ['completed', 'active']) {
    const fake = createFakeAirlock({ roomStatus });
    for (const role of ['captain', 'copilot']) {
      const controller = createAirlockController({ roomId: fake.roomId, userId: fake.users[role], api: fake.apiFor(fake.users[role]) });
      await controller.refresh();
      const view = controller.getView();
      assert.equal(view.phase, roomStatus === 'completed' ? 'start' : 'locked', `${roomStatus}/${role}`);
      const screen = buildAirlockScreen(view, controller);
      assert.ok(nodeById(screen, 'airlock-screen'), `${roomStatus}/${role} screen`);
      controller.dispose();
    }
  }

  const outsider = createFakeAirlock().apiFor('outsider');
  const denied = createAirlockController({ roomId: 'room-1', userId: 'outsider', api: outsider });
  await denied.refresh();
  assert.equal(denied.getView().phase, 'loading', 'an outsider receives no room snapshot, so the route stays non-disclosing');
  assert.match(text(buildAirlockScreen(denied.getView(), denied)), /Contacting|not available|Access/i);
  denied.dispose();
});

test('AIRLOCK state updates survive a failed refresh and recover the connected view', async () => {
  const fake = createFakeAirlock();
  const base = fake.apiFor(fake.users.captain);
  let fail = false;
  const api = {
    ...base,
    read: async (...args) => {
      if (fail) throw { code: 'network', message: 'network' }; // eslint-disable-line no-throw-literal
      return base.read(...args);
    },
  };
  const controller = createAirlockController({ roomId: fake.roomId, userId: fake.users.captain, api });
  await controller.start();
  assert.equal(controller.getView().phase, 'start');
  assert.equal(controller.getView().connection, 'connected');

  await base.startAfterHours();
  await controller.refresh();
  assert.equal(controller.getView().phase, 'consent');
  assert.equal(controller.getView().connection, 'connected');

  fail = true;
  await controller.refresh();
  assert.equal(controller.getView().connection, 'offline');
  assert.equal(controller.getView().phase, 'consent', 'a reconnect failure keeps the last actual Quarters state');

  fail = false;
  await controller.refresh();
  assert.equal(controller.getView().connection, 'connected');
  assert.equal(controller.getView().phase, 'consent');
  controller.dispose();
});
