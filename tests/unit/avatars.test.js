import test from 'node:test';
import assert from 'node:assert/strict';
import { seatViews, MOODS } from '../../js/avatar_view.js';
import { buildAvatar, buildSeat } from '../../js/art/avatars.js';
import { buildMissionView } from '../../js/mission_view.js';
import { partnerStatus } from '../../js/state.js';
import { mount } from '../../js/render.js';
import { makeDocument, allNodes, totalMutations } from './fake-dom.js';

const doc = makeDocument();
globalThis.document = doc;
const NOW = Date.parse('2030-01-01T00:00:30Z');
const fresh = new Date(NOW - 5_000).toISOString();
const stale = new Date(NOW - 60_000).toISOString();
function makeState({ userId = 'uc', mission = {}, decisions = [], capSeen = fresh, coSeen = fresh, connection = 'connected' } = {}) {
  return {
    roomId: 'r', userId, connection,
    room: { id: 'r', status: 'active', current_mission: 1, ending_code: null },
    players: [{ user_id: 'uc', role: 'captain', last_seen: capSeen }, { user_id: 'up', role: 'copilot', last_seen: coSeen }],
    missions: [{ id: 'm1', mission_number: 1, captain_submitted: false, copilot_submitted: false, revealed: false, ...mission }],
    decisions, logEntries: [], collectibles: [],
  };
}
const seatsOf = (state) => seatViews(state, buildMissionView(state), NOW);

test('no field depends on decisions or choices before reveal', () => {
  const a = makeState({ mission: { captain_submitted: true } });
  const b = makeState({ mission: { captain_submitted: true }, decisions: [{ mission_id: 'm1', user_id: 'uc', choice: 2 }, { mission_id: 'm1', user_id: 'up', choice: 1 }] });
  const c = { ...b, decisions: b.decisions.map((d) => ({ ...d, choice: 3 - d.choice })) };
  assert.deepEqual(seatsOf(b), seatsOf(c));
  const json = JSON.stringify(seatsOf(b));
  assert.doesNotMatch(json, /choice|option/i);
  // The captain's own seat is locked either way because the flag says so; the co-pilot seat never learns from decisions.
  assert.equal(seatsOf(a)[1].mood, 'thinking');
  assert.equal(seatsOf(b)[1].mood, 'thinking');
});

test('mood and badge are total and valid for odd states', () => {
  const states = [
    makeState(), makeState({ mission: { captain_submitted: true, copilot_submitted: true } }),
    makeState({ mission: { revealed: true, captain_submitted: true, copilot_submitted: true } }),
    makeState({ coSeen: stale }), makeState({ coSeen: null }), makeState({ connection: 'reconnecting' }),
    { ...makeState(), room: null, missions: [] }, { ...makeState(), missions: [] },
    { ...makeState(), players: [{ user_id: 'uc', role: 'captain' }] }, { ...makeState(), userId: 'nobody' },
  ];
  for (const s of states) {
    const seats = seatsOf(s);
    assert.equal(seats.length, 2);
    for (const seat of seats) {
      assert.ok(MOODS.includes(seat.mood));
      assert.ok(['connected', 'offline', 'unknown'].includes(seat.presence));
      assert.equal(typeof seat.badge, 'string');
      assert.ok(seat.status.startsWith(seat.name));
    }
  }
});

test('moods: thinking, locked, reveal, offline and accessible text', () => {
  assert.equal(seatsOf(makeState())[0].mood, 'thinking');
  const locked = seatsOf(makeState({ mission: { captain_submitted: true } }));
  assert.equal(locked[0].mood, 'locked');
  assert.equal(locked[0].badge, 'Locked in');
  assert.equal(locked[0].status, 'Captain, you, connected, decision locked');
  assert.equal(seatsOf(makeState({ mission: { revealed: true, captain_submitted: true, copilot_submitted: true } }))[1].mood, 'reveal');
  const off = seatsOf(makeState({ coSeen: stale }))[1];
  assert.equal(off.mood, 'offline');
  assert.equal(off.badge, 'Offline');
});

test('offline matches state.partnerStatus; self is never offline', () => {
  for (const coSeen of [fresh, stale, null]) {
    const s = makeState({ coSeen });
    const expected = partnerStatus(s, NOW).status;
    assert.equal(seatsOf(s)[1].presence, expected);
  }
  assert.equal(seatsOf(makeState({ capSeen: stale }))[0].presence, 'connected');
  assert.equal(seatsOf(makeState({ connection: 'reconnecting' }))[0].presence, 'unknown');
});

test('same role gives identical seat data for both viewers apart from isYou and its text', () => {
  const asCap = seatsOf(makeState({ mission: { captain_submitted: true } }));
  const asCo = seatsOf(makeState({ userId: 'up', mission: { captain_submitted: true } }));
  for (let i = 0; i < 2; i += 1) {
    const { isYou: _a, status: _s, badge: _b, name: _n, ...x } = asCap[i];
    const { isYou: _c, status: _t, badge: _d, name: _m, ...y } = asCo[i];
    assert.deepEqual(x, y);
  }
  assert.equal(asCap[0].isYou, true);
  assert.equal(asCo[0].isYou, false);
  const svgText = (role) => allNodes(buildAvatar(role, doc)).map((n) => `${n.tagName}${JSON.stringify([...n.attributes])}`).join('|');
  assert.equal(svgText('captain'), svgText('captain'));
  assert.notEqual(svgText('captain'), svgText('copilot'));
});

test('avatar art is aria-hidden svg and the seat carries the accessible name', () => {
  const [seat] = seatsOf(makeState());
  const node = buildSeat(seat, doc);
  assert.equal(node.getAttribute('aria-label'), seat.status);
  assert.equal(node.getAttribute('role'), 'group');
  assert.equal(node.getAttribute('tabindex'), null);
  assert.equal(node.getAttribute('data-mood'), seat.mood);
  const art = allNodes(node).find((n) => n.tagName === 'SVG');
  assert.equal(art.getAttribute('aria-hidden'), 'true');
  assert.equal(allNodes(node).some((n) => n.getAttribute('style') !== null), false);
});

test('poll-style re-render with unchanged data writes nothing to the seats subtree; mood change is attribute-only', () => {
  const root = doc.createElement('div');
  doc.roots.push(root);
  const build = (state) => {
    const seats = doc.createElement('div');
    seats.setAttribute('class', 'stage-seats');
    seats.append(...seatsOf(state).map((s) => buildSeat(s, doc)));
    return seats;
  };
  const state = makeState();
  mount(root, build(state));
  const seatsNode = root.childNodes[0];
  const kept = allNodes(seatsNode);
  const before = totalMutations(seatsNode);
  mount(root, build(makeState()));
  assert.equal(totalMutations(seatsNode), before);
  assert.deepEqual(allNodes(root.childNodes[0]), kept);
  mount(root, build(makeState({ mission: { captain_submitted: true } })));
  const after = allNodes(root.childNodes[0]);
  assert.equal(after.length, kept.length);
  after.forEach((n, i) => assert.equal(n, kept[i]));
  assert.equal(root.childNodes[0].childNodes[0].getAttribute('data-mood'), 'locked');
  assert.equal(root.childNodes[0].childNodes[0].childNodes[2].textContent, 'Locked in');
});
