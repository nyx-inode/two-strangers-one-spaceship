import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDocument, allNodes } from './fake-dom.js';

const doc = makeDocument();
globalThis.document = doc;
const { el, mount } = await import('../../js/render.js');
const { buildStage } = await import('../../js/stage_ui.js');
const { createSceneShell, showMissionEnvironment, SHELL_LAYERS } = await import('../../js/cinematic/scene_shell.js');
const { environmentFor } = await import('../../js/cinematic/manifest.js');
const { buildMissionView } = await import('../../js/mission_view.js');
const stateFor = (mission) => ({
  roomId: 'r', userId: 'uc', connection: 'connected',
  room: { id: 'r', status: 'active', current_mission: mission, ending_code: null },
  players: [{ user_id: 'uc', role: 'captain', last_seen: new Date().toISOString() }, { user_id: 'up', role: 'copilot', last_seen: new Date().toISOString() }],
  missions: [{ id: `m${mission}`, mission_number: mission, captain_submitted: false, copilot_submitted: false, revealed: false }],
  decisions: [], logEntries: [], collectibles: [],
});

const okLoader = () => Promise.resolve({ width: 1280, height: 720 });
function makeShell(extra = {}) {
  return createSceneShell({
    doc, win: null, loadImage: okLoader, sample: () => null, requestSpores() {}, ...extra,
  });
}
const settle = () => new Promise((resolve) => setImmediate(resolve));

test('layer order is environment, animation, atmosphere, glass, cockpit, dashboard, each decorative', () => {
  const shell = makeShell();
  const kids = shell.root.childNodes;
  assert.deepEqual(kids.map((k) => k.getAttribute('data-layer')), [...SHELL_LAYERS]);
  assert.deepEqual(kids.map((k) => Number(k.getAttribute('data-z'))), [1, 2, 3, 4, 5, 6]);
  for (const layer of kids) assert.equal(layer.getAttribute('aria-hidden'), 'true');
  assert.equal(shell.root.getAttribute('aria-hidden'), 'true');
  // no interactive element, no inline style anywhere in the shell
  for (const n of allNodes(shell.root)) {
    assert.ok(!['BUTTON', 'A', 'INPUT', 'TEXTAREA', 'SELECT'].includes(n.tagName), n.tagName);
    assert.equal(n.getAttribute('style'), null);
    assert.equal(n.getAttribute('tabindex') === null || n.getAttribute('tabindex') === '-1', true);
  }
});

test('environment layer holds an <img>, a hidden video slot without a source, and a hidden fallback', () => {
  const shell = makeShell();
  const [img, video, fallback] = shell.layers.environment.childNodes;
  assert.equal(img.tagName, 'IMG');
  assert.equal(img.getAttribute('alt'), '');
  assert.equal(video.tagName, 'VIDEO');
  assert.equal(shell.getVideoSlot(), video);
  assert.equal(video.getAttribute('src'), null, 'no video is loaded in 11.2');
  assert.notEqual(video.getAttribute('hidden'), null);
  assert.equal(video.getAttribute('preload'), 'none');
  assert.notEqual(fallback.getAttribute('hidden'), null);
  assert.equal(shell.getAnimationSlot().childNodes.length, 0);
});

test('CSS keeps decorative layers off the pointer and shares one focus point between image and video', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../../css/shell.css', import.meta.url), 'utf8');
  assert.match(css, /\.scene-shell\s*\{[^}]*pointer-events:\s*none/s);
  assert.match(css, /\.shell-layer\s*\{[^}]*pointer-events:\s*none/s);
  assert.match(css, /\.shell-media\s*\{[^}]*object-fit:\s*cover[^}]*object-position:\s*var\(--shell-focus\)/s);
  assert.doesNotMatch(css, /backdrop-filter|filter:\s*blur/);
});

test('setEnvironment shows the manifest frame, and a new mission only swaps the image source', async () => {
  const shell = makeShell();
  const img = shell.image;
  assert.ok(showMissionEnvironment(shell, 'elysium', 1));
  assert.equal(shell.state(), 'pending');
  await settle();
  assert.equal(shell.state(), 'image');
  assert.equal(img.getAttribute('src'), 'assets/elysium/elysium_desktop.webp');
  assert.equal(img.getAttribute('hidden'), null);
  const nodes = allNodes(shell.root);
  for (let m = 2; m <= 5; m += 1) {
    showMissionEnvironment(shell, 'elysium', m);
    await settle();
    assert.equal(img.getAttribute('src'), environmentFor('elysium', m).image);
  }
  assert.deepEqual(allNodes(shell.root), nodes, 'same node objects, none added or removed');
  assert.equal(showMissionEnvironment(shell, 'elysium', 9), null);
  assert.equal(showMissionEnvironment(shell, 'nope', 1), null);
});

test('repeating the same environment does not reload it', async () => {
  let loads = 0;
  const shell = makeShell({ loadImage: () => { loads += 1; return Promise.resolve({}); } });
  const env = environmentFor('elysium', 3);
  shell.setEnvironment(env); shell.setEnvironment(env);
  await settle();
  shell.setEnvironment(env);
  assert.equal(loads, 1);
});

test('a failing image falls back to the painter fallback, then recovers on the next mission', async () => {
  let built = 0;
  const shown = [];
  const shell = makeShell({
    loadImage: (url) => (url.includes('02_') ? Promise.reject(new Error('404')) : Promise.resolve({})),
    fallbacks: { elysium: () => { built += 1; return el('div', undefined, { class: 'viewport-world' }); } },
    onFallbackShown: (n) => shown.push(n),
  });
  shell.setEnvironment(environmentFor('elysium', 1));
  await settle();
  assert.equal(shell.state(), 'image');
  assert.equal(built, 0, 'fallback is lazy');
  shell.setEnvironment(environmentFor('elysium', 2));
  await settle();
  assert.equal(shell.state(), 'fallback');
  assert.equal(built, 1);
  assert.equal(shown.length, 1);
  const [img, , fallback] = shell.layers.environment.childNodes;
  assert.notEqual(img.getAttribute('hidden'), null);
  assert.equal(fallback.getAttribute('hidden'), null);
  assert.equal(fallback.childNodes.length, 1);
  shell.setEnvironment(environmentFor('elysium', 3));
  await settle();
  assert.equal(shell.state(), 'image');
  assert.notEqual(fallback.getAttribute('hidden'), null);
  assert.equal(img.getAttribute('src'), environmentFor('elysium', 3).image);
});

test('a late image error event on the visible <img> also falls back', async () => {
  const shell = makeShell({ fallbacks: { elysium: () => el('div') } });
  shell.setEnvironment(environmentFor('elysium', 4));
  await settle();
  assert.equal(shell.state(), 'image');
  shell.image.fire('error');
  assert.equal(shell.state(), 'fallback');
});

test('a stale load never overwrites a newer mission', async () => {
  const resolvers = [];
  const shell = makeShell({ loadImage: () => new Promise((resolve) => resolvers.push(resolve)) });
  shell.setEnvironment(environmentFor('elysium', 2));
  shell.setEnvironment(environmentFor('elysium', 3));
  resolvers[1]({}); await settle();
  resolvers[0]({}); await settle();
  assert.equal(shell.image.getAttribute('src'), environmentFor('elysium', 3).image);
});

test('modes, activation and destroy', () => {
  const shell = makeShell();
  assert.equal(shell.getMode(), 'cockpit');
  assert.equal(shell.setMode('external'), 'external');
  assert.equal(shell.setMode('bogus'), 'external');
  assert.equal(shell.isActive(), false);
  shell.setActive(true);
  assert.equal(shell.isActive(), true);
  const host = el('div');
  host.append(shell.root);
  shell.destroy();
  assert.equal(shell.root.parentNode, null);
  shell.setActive(false); // no throw after destroy
});

test('persistent shell and its nodes keep identity across room renders, phases and missions', async () => {
  const host = el('div', undefined, { id: 'host' });
  const app = el('main', undefined, { id: 'app' });
  host.append(app);
  const shell = makeShell();
  host.insertBefore(shell.root, app); // sibling before #app, outside the mount() tree
  const watched = allNodes(shell.root);
  const render = (mission, phase) => {
    const state = stateFor(mission);
    const view = { ...buildMissionView(state), missionNumber: mission, phase };
    const panel = el('section', undefined, { class: 'screen', 'aria-labelledby': 'room-title' });
    panel.append(el('h1', 'Room', { id: 'room-title' }));
    const box = el('section', undefined, { class: 'mission-play' });
    box.append(buildStage(state, view, {}, { journey: { phase: 'idle' }, persistentScene: true }));
    panel.append(box);
    mount(app, panel);
    showMissionEnvironment(shell, 'elysium', mission);
    return panel;
  };
  const first = render(1, 'choosing');
  const stage = first.childNodes[1].childNodes[0];
  assert.equal(stage.getAttribute('data-scene'), 'shell');
  assert.equal(stage.childNodes[0].childNodes.length, 0, 'the stage window is empty: no per-render environment or cockpit');
  for (const [m, p] of [[1, 'waiting'], [1, 'revealed'], [2, 'choosing'], [2, 'revealed'], [3, 'choosing'], [5, 'revealed'], [5, 'choosing']]) {
    render(m, p);
    await settle();
    assert.equal(host.childNodes[0], shell.root, 'shell is still the same first child');
    assert.deepEqual(allNodes(shell.root), watched, `shell nodes unchanged at mission ${m} ${p}`);
  }
  assert.equal(shell.image.getAttribute('src'), environmentFor('elysium', 5).image);
  assert.ok(!allNodes(app).some((n) => String(n.getAttribute('class') ?? '').includes('bridge-cockpit')), 'no per-render cockpit canvas');
});

test('a journey flight still draws the legacy window; without persistentScene nothing changes', () => {
  const state = stateFor(2);
  const view = { ...buildMissionView(state), missionNumber: 2, phase: 'choosing' };
  const flying = buildStage(state, view, {}, { journey: { phase: 'flying', from: 1 }, persistentScene: true });
  assert.equal(flying.getAttribute('data-scene'), 'legacy');
  assert.ok(flying.childNodes[0].childNodes.length > 0);
  const plain = buildStage(state, view, {}, { journey: { phase: 'idle' } });
  assert.equal(plain.getAttribute('data-scene'), null);
  assert.ok(plain.childNodes[0].childNodes.length > 0);
});

test('shell paints both canvases once per size and repaints when sized again', () => {
  const calls = [];
  const ctxFor = (name) => ({ name });
  const shell = makeShell({
    painters: { frame: (c, w, h) => calls.push(['frame', w, h]), dashboard: (c, w, h) => calls.push(['dash', w, h]) },
    win: { devicePixelRatio: 2, addEventListener() {}, removeEventListener() {}, requestAnimationFrame: (fn) => fn() },
  });
  shell.cockpitCanvas.getContext = () => ctxFor('a');
  shell.dashCanvas.getContext = () => ctxFor('b');
  assert.equal(shell.repaint(), false, 'unsized root does not paint');
  shell.root.clientWidth = 1000; shell.root.clientHeight = 600;
  assert.equal(shell.repaint(), true);
  assert.deepEqual(calls[0], ['frame', 1500, 900], 'DPR capped at 1.5');
  assert.equal(shell.repaint(), false, 'same size: no repaint');
  shell.root.clientWidth = 700;
  assert.equal(shell.repaint(), true);
  assert.equal(shell.paintCount(), 2);
});

test('without a 2D context the shell marks the canvas fallback and stays usable', () => {
  const shell = makeShell();
  shell.root.clientWidth = 800; shell.root.clientHeight = 500;
  assert.equal(shell.repaint(), false);
  assert.equal(shell.root.getAttribute('data-canvas'), 'off');
});
