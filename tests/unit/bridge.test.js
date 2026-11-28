import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bridgeConfig, BRIDGE_VIEWS, STATION_ACCENTS } from '../../js/bridge_view.js';
import { buildMissionView } from '../../js/mission_view.js';
import { makeDocument, allNodes } from './fake-dom.js';

const doc = makeDocument();
globalThis.document = doc;
const { mount, el } = await import('../../js/render.js');
const { buildStage } = await import('../../js/stage_ui.js');
const { buildBridgeFrame, buildNavHologram } = await import('../../js/art/bridge_art.js');

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const WEIRD = [undefined, null, NaN, Infinity, -1, 0, 6, 2.5, '3', {}, [], true];

test('bridgeConfig is total for missions 1-5 and invalid input, and stable', () => {
  for (let n = 1; n <= 5; n += 1) {
    const c = bridgeConfig(n);
    assert.equal(c.mission, n);
    assert.equal(c.view, 'space');
    assert.match(c.palette.accent, /^#[0-9a-f]{6}$/);
    assert.deepEqual(bridgeConfig(n), c);
  }
  for (const bad of WEIRD) {
    const c = bridgeConfig(bad);
    assert.equal(c.mission, 0);
    assert.equal(c.view, 'space');
  }
  assert.equal(bridgeConfig(1, 'nope').view, 'space');
  assert.deepEqual(BRIDGE_VIEWS, ['space']);
});

test('each mission has its own light and palette; role accents are distinct and match the theme tokens', () => {
  const lights = new Set([1, 2, 3, 4, 5].map((n) => bridgeConfig(n).light));
  assert.equal(lights.size, 5);
  assert.notEqual(STATION_ACCENTS.captain, STATION_ACCENTS.copilot);
  const theme = read('css/theme.css');
  assert.ok(theme.includes(`--captain: ${STATION_ACCENTS.captain}`));
  assert.ok(theme.includes(`--copilot: ${STATION_ACCENTS.copilot}`));
  for (let n = 1; n <= 5; n += 1) {
    const { accent, accent2 } = bridgeConfig(n).palette;
    const line = theme.split('\n').find((l) => l.startsWith(`.theme-mission-${n} `));
    assert.ok(line.includes(`--stage-accent: ${accent}`) && line.includes(`--stage-accent-2: ${accent2}`), `mission ${n}`);
  }
});

test('bridge art builds through svg() and is aria-hidden with no style attributes', () => {
  for (const art of [buildBridgeFrame(doc), buildNavHologram(doc)]) {
    assert.equal(art.getAttribute('aria-hidden'), 'true');
    assert.equal(allNodes(art).some((node) => node.getAttribute('style') !== null), false);
  }
});

function makeState(mission = {}, decisions = []) {
  const now = new Date().toISOString();
  return {
    roomId: 'r', userId: 'uc', connection: 'connected',
    room: { id: 'r', status: 'active', current_mission: 4, ending_code: null },
    players: [{ user_id: 'uc', role: 'captain', last_seen: now }, { user_id: 'up', role: 'copilot', last_seen: now }],
    missions: [{ id: 'm4', mission_number: 4, captain_submitted: false, copilot_submitted: false, revealed: false, ...mission }],
    decisions, logEntries: [], collectibles: [],
  };
}
const panel = (state) => {
  const view = buildMissionView(state);
  const section = el('section', undefined, { class: 'mission-play' });
  section.append(buildStage(state, view, { status: [el('p', view.phase, { role: 'status' })] }));
  return section;
};

test('bridge window, viewport, frame, sheen and nav hologram keep node identity across choosing, waiting, revealed', () => {
  const root = doc.createElement('main');
  doc.roots = [root];
  mount(root, panel(makeState()));
  const shell = root.childNodes[0].childNodes[0];
  const scene = shell.childNodes[0];
  assert.equal(scene.getAttribute('data-view'), 'elysium');
  assert.equal(scene.childNodes[0].getAttribute('class'), 'bridge-viewport');
  assert.equal(scene.childNodes[0].getAttribute('data-view'), 'elysium');
  const seats = shell.childNodes[1];
  const hologram = seats.childNodes[seats.childNodes.length - 1];
  assert.equal(hologram.getAttribute('aria-hidden'), 'true');
  const before = allNodes(scene).concat(allNodes(hologram));
  const labels = [...seats.childNodes].map((s) => s.getAttribute('aria-label'));

  mount(root, panel(makeState({ captain_submitted: true }, [{ mission_id: 'm4', user_id: 'uc', choice: 1 }])));
  mount(root, panel(makeState({ captain_submitted: true, copilot_submitted: true, revealed: true })));

  assert.equal(shell.getAttribute('data-phase'), 'revealed');
  assert.equal(root.childNodes[0].childNodes[0], shell);
  assert.equal(shell.childNodes[0], scene);
  assert.equal(seats.childNodes[seats.childNodes.length - 1], hologram);
  assert.deepEqual(allNodes(scene).concat(allNodes(hologram)), before);
  assert.equal(scene.childNodes.length, 3);
  assert.equal(labels.length, 3);
  assert.equal(labels[2], null, 'decorative hologram slot has no accessible name');
});

test('bridge code and CSS keep to the safe rules and animate only transform and opacity', () => {
  for (const file of ['js/bridge_view.js', 'js/art/bridge_art.js', 'css/bridge.css']) {
    assert.doesNotMatch(read(file), /innerHTML|outerHTML|insertAdjacentHTML|<style|setAttribute\(\s*['"]style|https?:\/\/|@import|url\(/, file);
  }
  const css = read('css/bridge.css');
  const keyframes = [...css.matchAll(/@keyframes [\w-]+ \{(.*)\}/g)].map((m) => m[1]);
  assert.equal(keyframes.length, 5);
  for (const body of keyframes) assert.doesNotMatch(body.replace(/transform|opacity/g, ''), /\b(top|left|width|height|margin|background|color|filter)\s*:/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});
