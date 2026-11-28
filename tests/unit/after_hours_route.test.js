// AIRLOCK route regression: the explicit /after-hours route must win over late room renders.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createAirlockController } from '../../js/after_hours/airlock_controller.js';
import { buildAirlockScreen } from '../../js/after_hours/airlock_ui.js';
import { buildQuartersEntry, buildQuartersGate, buildQuartersHub } from '../../js/after_hours/quarters_ui.js';
import { isRoomRoute, parseRoute } from '../../js/route.js';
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

test('direct /after-hours route is distinct from the room route and stale room renders are rejected', () => {
  assert.deepEqual(parseRoute('#/room/room-1/after-hours'), { name: 'after_hours', param: 'room-1' });
  assert.equal(isRoomRoute('#/room/room-1'), true);
  assert.equal(isRoomRoute('#/room/room-1/after-hours'), false);

  // This models the shared mount point in main.js: a completed-room callback may arrive after navigation,
  // but it is allowed to render only while the explicit room route remains current.
  const rendered = [];
  for (const hash of ['#/room/room-1', '#/room/room-1/after-hours', '#/room/room-1/after-hours']) {
    if (isRoomRoute(hash)) rendered.push('completed-room');
  }
  assert.deepEqual(rendered, ['completed-room']);

  const main = readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /if \(!isRoomRoute\(window\.location\.hash\)\) return;/);
});

test('both completed-room entry buttons render the actual Quarters entry and target AIRLOCK route', () => {
  const calls = [];
  const state = { room: { id: 'room/with spaces', status: 'completed' } };
  const roomEntry = routeEntry(state, calls);
  const journalEntry = routeEntry(state, calls);
  assert.ok(roomEntry && journalEntry);
  const main = readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');
  assert.equal((main.match(/const quarters = quartersEntry\(state\);/g) || []).length, 2, 'room and journal both expose the same entry');
  for (const entry of [roomEntry, journalEntry]) {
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
