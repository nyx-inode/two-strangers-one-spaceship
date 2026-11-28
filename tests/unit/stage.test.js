import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { progressPips } from '../../js/stage_view.js';
import { getMission } from '../../js/content/missions.js';
import { buildMissionView } from '../../js/mission_view.js';
import { makeDocument, allNodes } from './fake-dom.js';

const doc = makeDocument();
globalThis.document = doc;
const { el, mount } = await import('../../js/render.js');
const { STAGE_REGIONS, buildBanner, buildCaption, buildStage } = await import('../../js/stage_ui.js');

const WEIRD = [undefined, null, NaN, Infinity, -1, 0, 6, 2.5, '3', {}, [], true];

test('progressPips is total for missions 1-5 and exactly one pip is current', () => {
  for (let n = 1; n <= 5; n += 1) {
    const p = progressPips(n);
    assert.equal(p.items.length, 5);
    assert.equal(p.label, `Mission ${n} of 5`);
    assert.equal(p.items.filter((i) => i.state === 'current').length, 1);
    assert.equal(p.items.filter((i) => i.state === 'done').length, n - 1);
    assert.equal(p.items[n - 1].state, 'current');
  }
});

test('progressPips never throws on invalid input and shows no current pip', () => {
  for (const bad of WEIRD) {
    const p = progressPips(bad);
    assert.equal(p.current, null);
    assert.ok(p.items.every((i) => i.state === 'todo'));
    assert.equal(p.label, 'Mission progress unavailable');
    assert.equal(p.items.length, 5);
  }
  assert.equal(progressPips(2, 3).label, 'Mission 2 of 3');
});

test('every real intro is shown in full with no toggle and no clamp class', () => {
  for (let n = 1; n <= 5; n += 1) {
    const text = getMission(n).introduction;
    const nodes = buildCaption(text);
    assert.equal(nodes.length, 1);
    assert.equal(nodes[0].id, 'mission-intro');
    assert.equal(nodes[0].textContent, text);
    assert.doesNotMatch(nodes[0].getAttribute('class'), /is-clamped/);
  }
  for (const bad of WEIRD) assert.equal(buildCaption(bad)[0].textContent, typeof bad === 'string' ? bad : '');
});

test('banner has a text equivalent for the pips and caption keeps the full intro text', () => {
  const [heading, line] = buildBanner('Title', 3, 5);
  assert.equal(heading.textContent, 'Title');
  assert.equal(line.textContent, 'Mission 3 of 5');
  const pips = line.childNodes[1];
  assert.equal(pips.getAttribute('aria-hidden'), 'true');
  assert.equal(pips.childNodes.length, 5);
  const long = 'y'.repeat(400);
  const nodes = buildCaption(long);
  assert.equal(nodes.length, 1);
  assert.equal(nodes[0].textContent, long);
  assert.doesNotMatch(nodes[0].getAttribute('class'), /is-clamped/);
});
function makeState({ mission = {}, decisions = [] } = {}) {
  return {
    roomId: 'r', userId: 'uc', connection: 'connected',
    room: { id: 'r', status: 'active', current_mission: 1, ending_code: null },
    players: [{ user_id: 'uc', role: 'captain', last_seen: new Date().toISOString() }, { user_id: 'up', role: 'copilot', last_seen: new Date().toISOString() }],
    missions: [{ id: 'm1', mission_number: 1, captain_submitted: false, copilot_submitted: false, revealed: false, ...mission }],
    decisions, logEntries: [], collectibles: [],
  };
}

function stageFor(state) {
  const view = buildMissionView(state);
  const regions = {
    banner: buildBanner('T', view.missionNumber, 5),
    caption: buildCaption('Intro.'),
    cards: [el('div', view.phase, { class: 'card-table' })],
    action: [el('button', view.phase, { type: 'button', id: view.phase === 'revealed' ? 'advance-mission' : 'confirm-decision' })],
    status: [el('p', view.phase, { role: 'status' })],
  };
  const section = el('section', undefined, { class: 'mission-play', 'aria-label': 'Mission console' });
  section.append(buildStage(state, view, regions));
  return { section, view };
}

test('stage wrapper, scene, seats and region order persist across choosing, waiting and revealed', () => {
  const root = doc.createElement('main');
  doc.roots = [root];
  const choosing = stageFor(makeState());
  mount(root, choosing.section);
  assert.equal(choosing.view.phase, 'choosing');
  const shell = root.childNodes[0].childNodes[0];
  const kids = [...shell.childNodes];
  // Structure change (full-viewport panorama): scene, seats and ONE `.stage-hud` wrapper that holds the regions.
  assert.equal(kids.length, 3);
  const hud = kids[2];
  assert.equal(hud.getAttribute('class'), 'stage-hud');
  assert.equal(hud.childNodes.length, STAGE_REGIONS.length);
  const scene = kids[0];
  const sceneArt = scene.childNodes[0];
  const seats = kids[1];
  const seatNodes = [...seats.childNodes];
  const subtree = allNodes(scene).concat(allNodes(seats));

  const waiting = stageFor(makeState({ mission: { captain_submitted: true }, decisions: [{ mission_id: 'm1', user_id: 'uc', choice: 1 }] }));
  assert.equal(waiting.view.phase, 'waiting');
  mount(root, waiting.section);
  const revealed = stageFor(makeState({ mission: { captain_submitted: true, copilot_submitted: true, revealed: true } }));
  assert.equal(revealed.view.phase, 'revealed');
  mount(root, revealed.section);

  assert.equal(root.childNodes[0].childNodes[0], shell);
  assert.equal(shell.getAttribute('data-phase'), 'revealed');
  assert.deepEqual([...shell.childNodes], kids);
  assert.equal(shell.childNodes[0], scene);
  assert.equal(scene.childNodes[0], sceneArt);
  assert.equal(shell.childNodes[1], seats);
  assert.deepEqual([...seats.childNodes], seatNodes);
  assert.deepEqual(allNodes(scene).concat(allNodes(seats)), subtree);
  // The action button swapped by id between phases is allowed to be replaced; the region itself persists.
  assert.equal(shell.childNodes[2], hud);
  assert.equal(hud.childNodes[2].textContent, 'revealed'); // the cards region (third in STAGE_REGIONS order)
});

test('stage code and CSS keep to the safe rules: no innerHTML, style attributes, <style> or external URLs', () => {
  const files = ['js/stage_view.js', 'js/stage_ui.js', 'js/art/stage_scene.js', 'css/stage.css'];
  for (const file of files) {
    const text = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /innerHTML|outerHTML|insertAdjacentHTML|<style|setAttribute\(\s*['"]style|https?:\/\/|@import|url\(/, file);
  }
});

test('stage scene art builds through svg() for missions 1-5 and for invalid input', async () => {
  const { buildStageScene } = await import('../../js/art/stage_scene.js');
  const shapes = new Set();
  for (const n of [1, 2, 3, 4, 5, 0, 9, undefined, NaN]) {
    const art = buildStageScene(n, doc);
    assert.equal(art.getAttribute('aria-hidden'), 'true');
    assert.ok(allNodes(art).length >= 4);
    assert.equal(allNodes(art).some((node) => node.getAttribute('style') !== null), false);
    if (n >= 1 && n <= 5) shapes.add(allNodes(art).map((node) => node.tagName + node.getAttribute('class')).join('|'));
  }
  assert.equal(shapes.size, 5, 'each mission has its own scene');
});
