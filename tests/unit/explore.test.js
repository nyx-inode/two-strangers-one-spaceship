import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeDocument, allNodes } from './fake-dom.js';
const doc = makeDocument();
globalThis.document = doc;
const { setArtEnabled } = await import('../../js/elysium_assets.js');
setArtEnabled(true);
const T = await import('../../js/content/treasures.js');
const X = await import('../../js/explore.js');
const { buildExplore, createExplore } = await import('../../js/explore_ui.js');
const { buildStage } = await import('../../js/stage_ui.js');
const { buildMissionView } = await import('../../js/mission_view.js');
const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const spots = T.spotsFor(1);
const byId = (root, id) => allNodes(root).find((n) => n.getAttribute?.('id') === id);

test('treasure feature is on by default and gates availability (reached mission, stationary, not settling, real art only)', () => {
  assert.equal(X.isExploreProto(), true);
  const ok = { missionNumber: 1, journeyPhase: 'idle', artOk: true };
  assert.equal(X.exploreAvailable(ok), true);
  assert.equal(X.exploreAvailable({ ...ok, missionNumber: 2 }), true, 'every mission with hotspots is explorable (13.3 step 2)');
  assert.equal(X.exploreAvailable({ ...ok, missionNumber: 6 }), false, 'no hotspots, no Explore');
  assert.equal(X.exploreAvailable({ ...ok, reached: false }), false, 'unreached mission');
  assert.equal(X.exploreAvailable({ ...ok, busy: true }), false, 'travel or ending still settling');
  assert.equal(X.exploreAvailable({ ...ok, journeyPhase: 'flying' }), false);
  assert.equal(X.exploreAvailable({ ...ok, journeyPhase: 'departing' }), false);
  assert.equal(X.exploreAvailable({ ...ok, artOk: false }), false);
  X.setExploreProto(false);
  assert.equal(X.exploreAvailable(ok), false);
});
test('spot data (Mission 1): two genuine, two herrings with three distinct lines, unique ids, inside the master, clear of seats and Return bar, apart', () => {
  assert.equal(spots.length, 4);
  assert.equal(spots.filter((s) => s.kind === 'genuine').length, 2);
  const herrings = spots.filter((s) => s.kind === 'herring');
  assert.equal(herrings.length, 2);
  assert.equal(spots.some((s) => s.id === 'river'), false, 'the old river decoy is gone (the pebble lives in Mission 2)');
  herrings.forEach((h) => { assert.equal(new Set(h.lines).size, 3); h.lines.forEach((l) => assert.ok(l.length > 10 && l.length < 120)); });
  assert.equal(new Set(spots.map((s) => s.id)).size, spots.length);
  const r = T.SPOT_RULES;
  for (const s of spots) {
    assert.ok(s.x >= r.xMin && s.x <= r.xMax && s.y >= r.yMin && s.y <= r.yMax, `${s.id} inside layout limits`);
    assert.ok(s.x <= T.MASTER.w && s.y <= T.MASTER.h);
  }
  for (let i = 0; i < spots.length; i += 1) for (let j = i + 1; j < spots.length; j += 1) {
    assert.ok(Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y) >= r.minGap, `${spots[i].id}/${spots[j].id} apart`);
  }
});
test('CSS positions match the data, one rule per spot; reduced motion stops sprite breathing; transform and opacity only', () => {
  const css = read('css/explore.css');
  for (const s of spots) {
    const p = T.spotPosition(s);
    assert.match(css, new RegExp(`\\.explore-spot-${s.id} \\{ left: ${p.left}%; top: ${p.top}%; \\}`), s.id);
  }
  assert.match(css, /prefers-reduced-motion: reduce\)[\s\S]*\.explore-spot \.treasure-sprite[^}]*animation: none/);
  assert.match(css, /@keyframes explore-sprite-breathe \{ from \{ opacity: 0\.78; transform: translate\(-50%, -50%\) scale\(0\.96\); \} to \{ opacity: 1; transform: translate\(-50%, -50%\) scale\(1\.04\); \} \}/);
  assert.match(css, /\[data-journey\] \.explore/);
  assert.ok(read('index.html').includes('css/explore.css'));
});
test('pure state: open, discover, no repeated line back to back, genuine found then acknowledged, no awards', () => {
  let s = X.initialExplore();
  assert.equal(X.pickSpot(s, 1, 'mushl'), s, 'closed mode ignores picks');
  s = X.openExplore(s, 'choosing');
  assert.equal(X.pickSpot(s, 1, 'nope'), s, 'unknown id ignored');
  const seenLines = [];
  for (let i = 0; i < 7; i += 1) { s = X.pickSpot(s, 1, 'roots'); seenLines.push(s.line.text); }
  seenLines.slice(1).forEach((t, i) => assert.notEqual(t, seenLines[i]));
  assert.ok(seenLines.every((t) => spots.find((x) => x.id === 'roots').lines.includes(t)));
  assert.deepEqual(s.found, []);
  s = X.pickSpot(s, 5, 'sunroots');
  assert.equal(s.line.genuine, true);
  assert.equal(s.line.fresh, true);
  assert.equal(s.line.treasure, 'whispering_seed');
  assert.match(s.line.text, /whispering/i);
  assert.deepEqual(s.found, ['sunroots']);
  const again = X.pickSpot(s, 5, 'sunroots');
  assert.match(again.line.text, /already found/);
  assert.equal(again.line.fresh, false);
  assert.deepEqual(again.found, ['sunroots']);
  const known = X.pickSpot(X.openExplore(X.initialExplore(), 'choosing'), 5, 'sunroots', ['whispering_seed']);
  assert.equal(known.line.fresh, false, 'a treasure the room already has is never announced as new');
  assert.equal(X.closeExplore(again).open, false);
  assert.equal(X.closeExplore(again).line, null);
});
test('nudge appears when the mission phase changes while open; never when closed', () => {
  const open = X.openExplore(X.initialExplore(), 'choosing');
  assert.equal(X.needsNudge(open, 'choosing'), false);
  assert.equal(X.needsNudge(open, 'revealed'), true);
  assert.equal(X.needsNudge(X.initialExplore(), 'revealed'), false);
  // Revisit route: the pane is not tied to a mission phase, so no cockpit "news" line may appear.
  const revisit = X.openExplore(X.initialExplore(), 'route');
  assert.equal(X.needsNudge(revisit, 'revisit'), false, 'revisit never shows the cockpit news nudge');
});
test('pan maths: range, centred start and clamped drag', () => {
  assert.equal(X.panRange(1440, 810), 383);
  assert.equal(X.panRange(2400, 810), 0);
  assert.equal(X.centredScroll(1822, 1440), 191);
  assert.equal(X.centredScroll(1000, 1440), 0);
  assert.equal(X.dragScroll(300, 500, 600, 800), 200);
  assert.equal(X.dragScroll(300, 500, 100, 800), 700);
  assert.equal(X.dragScroll(300, 500, 100, 450), 450);
  assert.equal(X.dragScroll(50, 500, 900, 800), 0);
});
const noop = () => {};
const ctx = (over = {}) => ({
  mission: 1, open: false, seen: [], found: [], line: null, nudge: false, views: T.viewpointsFor(1), viewIndex: 0, cameraTarget: () => ({ p: 0.5, z: 1 }),
  onOpen: noop, onClose: noop, onPick: noop, onLook: noop, onView: noop, onFocusSpot: noop, onDrag: noop, onDragEnd: noop, ...over,
});
test('DOM: closed shows only the launch button; open shows pane, Return, four identical-looking spots, location-only names', () => {
  const closed = buildExplore(doc, ctx());
  assert.equal(closed.length, 1);
  assert.equal(closed[0].getAttribute('id'), 'explore-launch');
  const [pane] = buildExplore(doc, ctx({ open: true }));
  const nodes = allNodes(pane);
  assert.ok(byId(pane, 'explore-return'));
  const buttons = nodes.filter((n) => String(n.getAttribute?.('class') ?? '').split(' ').includes('explore-spot'));
  assert.equal(buttons.length, 4);
  assert.equal(buttons.filter((b) => allNodes(b).some((n) => String(n.getAttribute?.('class') ?? '').includes('treasure-sprite'))).length, 4);
  assert.equal(nodes.some((n) => String(n.getAttribute?.('class') ?? '').includes('explore-spot-art')), false);
  assert.deepEqual([...new Set(buttons.map((b) => b.getAttribute('data-state')))], ['new']);
  const labels = buttons.map((b) => b.getAttribute('aria-label'));
  labels.forEach((l) => { assert.match(l, /^Curious object/); assert.doesNotMatch(l, /genuine|real|fake|treasure|seed|decoy|herring/i); });
  for (const n of nodes) {
    assert.equal(n.getAttribute('style'), null);
    for (const a of n.getAttributeNames()) { assert.doesNotMatch(a, /^on/i); assert.doesNotMatch(String(n.getAttribute(a)), /genuine|herring|kind/i); }
  }
  assert.equal(nodes.some((n) => n.tagName === 'SCRIPT'), false);
});
test('DOM: Return and Escape call onClose; spot click calls onPick with the id; AI text is plain text', () => {
  const calls = [];
  const [pane] = buildExplore(doc, ctx({ open: true, line: { text: '<b>hi</b>', genuine: false }, onClose: () => calls.push('close'), onPick: (id) => calls.push(id) }));
  byId(pane, 'explore-return').fire('click');
  byId(pane, 'explore-spot-vine').fire('click');
  pane.fire('keydown', { key: 'Escape', preventDefault() {} });
  assert.deepEqual(calls, ['close', 'vine', 'close']);
  assert.equal(byId(pane, 'explore-ai').textContent, "Ship's AI: <b>hi</b>");
  assert.equal(allNodes(pane).some((n) => n.tagName === 'B'), false);
});
test('stage: no explore context leaves the stage unchanged; open context makes the HUD inert; never alongside a journey', () => {
  const state = { userId: 'uc', roomId: 'r', room: { id: 'r', status: 'active', current_mission: 1 },
    players: [{ user_id: 'uc', role: 'captain', last_seen: new Date().toISOString() }, { user_id: 'up', role: 'copilot', last_seen: new Date().toISOString() }],
    missions: [{ id: 'm1', mission_number: 1, captain_submitted: false, copilot_submitted: false, revealed: false }], decisions: [], logEntries: [], collectibles: [] };
  const view = buildMissionView(state);
  const plain = buildStage(state, view, {}, { journey: { phase: 'idle' } });
  const off = buildStage(state, view, {}, { journey: { phase: 'idle' }, explore: null });
  assert.equal(allNodes(off).length, allNodes(plain).length);
  assert.equal(off.getAttribute('data-explore'), null);
  assert.equal(allNodes(off).some((n) => /explore/.test(n.getAttribute?.('id') ?? '')), false);
  const closed = buildStage(state, view, {}, { journey: { phase: 'idle' }, explore: ctx() });
  assert.ok(byId(closed, 'explore-launch'));
  assert.equal(closed.getAttribute('data-explore'), null);
  const open = buildStage(state, view, {}, { journey: { phase: 'idle' }, explore: ctx({ open: true }) });
  assert.equal(open.getAttribute('data-explore'), 'open');
  assert.equal(allNodes(open).find((n) => String(n.getAttribute?.('class') ?? '') === 'stage-hud').getAttribute('inert'), '');
});
test('controller: opening and picking re-render, line clears itself, closeQuiet does not re-render', async () => {
  let renders = 0;
  const c = createExplore({ onChange: () => { renders += 1; }, doc });
  c.open('choosing'); assert.equal(c.isOpen(), true); assert.equal(renders, 1);
  c.pick(1, 'mushr'); assert.ok(c.state().line); assert.equal(renders, 2);
  c.closeQuiet(); assert.equal(c.isOpen(), false); assert.equal(c.state().line, null); assert.equal(renders, 2);
  c.pick(1, 'mushr'); assert.equal(renders, 2, 'closed picks do nothing');
});

test('camera: centring, clamping, easing and no exposed edges for any pan and zoom', () => {
  const c = X.cameraFor(940, 1.1, 1440, 810);
  assert.ok(Math.abs(c.p - 0.5) < 0.02 && c.z === 1.1);
  assert.equal(X.cameraFor(0, 1, 390, 844).p, 0);
  assert.equal(X.cameraFor(1881, 1, 390, 844).p, 1);
  assert.equal(X.cameraFor(900, 2, 1440, 810).z, X.ZOOM_MAX);
  assert.equal(X.cameraFor(900, 1, 3000, 800).p, 0.5, 'no pan range on a very wide pane');
  let cam = { p: 0, z: 1 };
  const target = { p: 1, z: 1.15 };
  for (let i = 0; i < 400 && (cam.p !== target.p || cam.z !== target.z); i += 1) cam = X.stepCamera(cam, target, 1 / 60);
  assert.deepEqual(cam, target, 'easing settles exactly so the render loop can stop');
  assert.ok(X.stepCamera({ p: 0, z: 1 }, target, 1 / 60).p < 0.2, 'first frame moves only part of the way');
  for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1440, 810], [1920, 1080], [2560, 1080]]) {
    const Wd = X.worldWidth(w, h);
    const R = X.panRange(w, h);
    for (let p = 0; p <= 1.0001; p += 0.1) for (let z = 1; z <= 1.1501; z += 0.05) {
      const t = -p * R * z + (w / 2) * (1 - z);
      assert.ok(t <= 0.5, `left edge hidden ${w}x${h} p${p} z${z}`);
      assert.ok(t + z * Wd >= w - 0.5, `right edge hidden ${w}x${h} p${p} z${z}`);
    }
  }
});
test('camera: parallax layers are wider than their largest drift (no exposed edge), rates ordered by depth', () => {
  const css = read('css/explore.css');
  const rate = (name) => Number(css.match(new RegExp(`\\.explore-${name}[^{]*\\{[^}]*\\* \\(var\\(--p\\) - 0\\.5\\) \\* ([0-9.]+)\\)`))?.[1]);
  const margin = (name) => Number(css.match(new RegExp(`\\.explore-${name} \\{ inset: 0 -([0-9]+)%`))?.[1]) / 100;
  const mist = { k: rate('mist'), m: margin('mist') };
  const points = { k: rate('points'), m: margin('points') };
  const spores = { k: rate('spores'), m: margin('spores') };
  assert.ok(mist.k > points.k && spores.k > mist.k, 'rates grow with nearness');
  for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1440, 810]]) {
    const Wd = X.worldWidth(w, h);
    const half = 0.5 * X.panRange(w, h);
    assert.ok(half * mist.k + 0.04 * (1 + 2 * mist.m) * Wd <= mist.m * Wd, `mist covered ${w}x${h}`);
    assert.ok(half * points.k <= points.m * Wd, `points covered ${w}x${h}`);
    assert.ok(half * spores.k <= spores.m * Wd, `spores covered ${w}x${h}`);
  }
  assert.match(css, /\.explore-fg \{ inset: 0; transform-origin: 50% 100%; animation: elys-art-sway/, 'foreground stays locked to the base');
});
test('camera: key intents, drag direction, steps and viewpoints', () => {
  assert.deepEqual(X.keyIntent('a'), { look: -1 });
  assert.deepEqual(X.keyIntent('ArrowRight'), { look: 1 });
  assert.deepEqual(X.keyIntent('PageDown'), { view: 1 });
  assert.equal(X.keyIntent('Enter'), null);
  assert.equal(X.keyIntent(' '), null);
  assert.ok(X.dragTarget(0.5, 100, 1440, 810, 1) < 0.5, 'dragging right shows what is to the left');
  assert.equal(X.dragTarget(0.5, 100000, 1440, 810, 1), 0);
  assert.equal(X.dragTarget(0.5, 100, 3000, 800, 1), 0.5);
  assert.ok(X.lookStep(1, 1440, 810, 1) > 0 && X.lookStep(-1, 1440, 810, 1) < 0);
  assert.equal(X.nextPan(0.99, 0.5), 1);
  const views = T.viewpointsFor(1);
  assert.equal(views.length, 4);
  views.forEach((v) => assert.ok(v.z >= 1 && v.z <= X.ZOOM_MAX && v.x > 0 && v.x < T.MASTER.w));
  assert.equal(X.stepViewpoint(4, 0, -1), 0);
  assert.equal(X.stepViewpoint(4, 3, 1), 3);
  assert.equal(X.stepViewpoint(4, 1, 1), 2);
  for (const [w, h] of [[390, 844], [1440, 810], [768, 1024]]) {
    views.forEach((v, i) => assert.equal(X.nearestViewpoint(views, X.cameraFor(v.x, v.z, w, h), w, h), i, `viewpoint ${i} is its own nearest at ${w}x${h}`));
  }
  assert.equal(T.startViewpoint(1), 1);
  // every spot is reachable: some viewpoint frames it on a phone
  for (const s of spots) {
    const framed = views.some((v) => X.spotVisible(X.cameraFor(v.x, v.z, 390, 844), s.x, 390, 844));
    assert.ok(framed, `${s.id} framed by a viewpoint on a phone`);
  }
  assert.equal(X.spotVisible({ p: 0.5, z: 1 }, 940, 1440, 810), true);
  assert.equal(X.spotVisible({ p: 0.5, z: 1 }, 20, 390, 844), false);
});
test('camera loop stops when settled and only runs while moving; reduced motion jumps', () => {
  const frames = [];
  const win = { requestAnimationFrame: (fn) => { frames.push(fn); return frames.length; }, cancelAnimationFrame() {}, matchMedia: () => ({ matches: false }) };
  const fakeDoc = { getElementById: () => ({ clientWidth: 390, clientHeight: 844 }), styleSheets: [] };
  const c = createExplore({ onChange: noop, doc: fakeDoc, win });
  c.open('choosing');
  frames.length = 0;
  c.view(1);
  assert.equal(frames.length, 1, 'one loop starts for a move');
  let now = 0;
  for (let i = 0; i < 600 && frames.length; i += 1) { const f = frames.shift(); now += 16; f(now); }
  assert.equal(frames.length, 0, 'loop ended on its own');
  assert.deepEqual(c.camera(), c.cameraTarget());
  const reduced = createExplore({ onChange: noop, doc: fakeDoc, win: { ...win, matchMedia: () => ({ matches: true }) } });
  reduced.open('choosing');
  frames.length = 0;
  reduced.view(1);
  assert.equal(frames.length, 0, 'reduced motion starts no loop');
  assert.deepEqual(reduced.camera(), reduced.cameraTarget());
});
test('genuine hotspot asks the session once; herrings and repeats ask nothing', async () => {
  const asked = [];
  const c = createExplore({ onChange: noop, doc, win: undefined, onDiscover: async (id) => { asked.push(id); return { status: 'new' }; } });
  c.open('choosing', 1);
  c.pick(1, 'roots');
  assert.deepEqual(asked, [], 'a herring never reaches the server');
  c.pick(1, 'vine');
  c.pick(1, 'vine');
  assert.deepEqual(asked, ['dramatic_lightbulb'], 'a double click sends one request');
  c.closeQuiet();
});
test('a failed save leaves the spot free to try again', async () => {
  const asked = [];
  const c = createExplore({ onChange: noop, doc, win: undefined, onDiscover: async (id) => { asked.push(id); return { status: 'error', error: { message: 'Could not reach the ship.' } }; } });
  c.open('choosing', 1);
  c.pick(1, 'vine');
  await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual(c.state().found, []);
  assert.match(c.state().line.text, /Could not reach/);
  c.pick(1, 'vine');
  assert.equal(asked.length, 2);
  c.closeQuiet();
});
test('the explore world reuses the living layers and adds no ids that clash with the cockpit window', () => {
  const [pane] = buildExplore(doc, ctx({ open: true }));
  const classes = allNodes(pane).map((n) => String(n.getAttribute?.('class') ?? ''));
  const has = (c) => classes.some((x) => x.split(' ').includes(c));
  ['explore-art', 'elys-wf-frame', 'elys-planet-glow', 'explore-mist', 'explore-points', 'explore-spores', 'elys-spore-canvas', 'explore-fg'].forEach((c) => assert.ok(has(c), c));
  const ids = allNodes(pane).map((n) => n.getAttribute?.('id')).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(!ids.includes('elys-spore-canvas') && !ids.includes('elys-art-base'));
  assert.ok(byId(pane, 'explore-prev').disabled === true, 'first viewpoint: previous disabled');
  assert.ok(byId(pane, 'explore-next') && byId(pane, 'explore-view-name').textContent === 'Viewpoint: Mushroom grove');
});
test('13.3 live regression: the incoming-favour banner cannot cover or stretch over the Look around pill', () => {
  const pano = read('css/panorama.css');
  const header = pano.match(/\.glass-panel:has\(> \.mission-play > \.mission-stage\) \{[^}]*\}/)[0];
  assert.match(header, /align-items:\s*flex-start/); // otherwise the status line stretches to the banner's height and intercepts clicks
  assert.match(read('css/explore.css'), /\.glass-panel:has\(> \.treasure-banner\) \.explore-launch/);
});
test('13.3 live regression: resetSession forgets finds from a previous room, so a new room can discover the same spot', async () => {
  const asks = [];
  const e = createExplore({ onChange: () => {}, onDiscover: async (t) => { asks.push(t); return { status: 'new' }; }, knownTreasures: () => [] });
  e.open('cockpit', 1); e.pick(1, 'vine'); await Promise.resolve();
  assert.equal(asks.length, 1);
  e.pick(1, 'vine'); await Promise.resolve();
  assert.equal(asks.length, 1); // same room: asked once
  e.resetSession();
  assert.equal(e.isOpen(), false);
  assert.deepEqual(e.state().found, []);
  e.open('cockpit', 1); e.pick(1, 'vine'); await Promise.resolve();
  assert.equal(asks.length, 2); // new room: asked again
});
