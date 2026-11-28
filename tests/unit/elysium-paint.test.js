import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import {
  PAINT_LAYERS, PAINT_LAYER_IDS, CANVAS_LAYER_IDS, PAINT_BUDGET, buildPlan, growTree, pathSignature, frondShape, valueNoise,
} from '../../js/elysium_flora.js';
import { seededRandom } from '../../js/elysium_view.js';
import { paintAll, paintLayer } from '../../js/art/elysium_painter.js';
import { paintCockpit, cockpitGeometry } from '../../js/art/cockpit_painter.js';
import { buildMissionView } from '../../js/mission_view.js';
import { makeDocument, allNodes } from './fake-dom.js';

const doc = makeDocument();
// Give fake canvases a recording 2D context so the painted path can be exercised without a browser.
function recordingContext() {
  const calls = [];
  const target = { canvas: { width: 0, height: 0 }, filter: 'none' };
  const ctx = new Proxy(target, {
    get(t, key) {
      if (key === 'calls') return calls;
      if (key in t) return t[key];
      return (...args) => {
        calls.push(String(key));
        if (key === 'createLinearGradient' || key === 'createRadialGradient') return { addColorStop() {} };
        if (key === 'createImageData') return { data: new Uint8ClampedArray(args[0] * args[1] * 4) };
        if (key === 'createPattern') return {};
        return undefined;
      };
    },
    set(t, key, value) { t[key] = value; return true; },
  });
  return ctx;
}
const originalCreate = doc.createElement;
doc.createElement = (tag) => {
  const node = originalCreate(tag);
  if (tag === 'canvas') {
    const ctx = recordingContext();
    node.getContext = () => ctx;
    node.recorded = ctx;
  }
  return node;
};
globalThis.document = doc;
// These tests cover the procedural ELYSIUM world (the permanent fallback); the raster art has tests/unit/elysium-art.test.js.
const { setArtEnabled } = await import('../../js/elysium_assets.js');
setArtEnabled(false);
const { mount, el } = await import('../../js/render.js');
const { buildStage } = await import('../../js/stage_ui.js');
const { buildElysiumWorld, canvasAvailable } = await import('../../js/art/elysium_art.js');
const { ensurePainted, ensureCockpitPainted, paintStats } = await import('../../js/elysium_ui.js');

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

test('paint layers: unique increasing depths in 0..1, nine contract roles present, spores stay SVG', () => {
  const depths = PAINT_LAYERS.map((l) => l.depth);
  assert.equal(new Set(depths).size, depths.length);
  assert.deepEqual([...depths].sort((a, b) => a - b), depths);
  assert.ok(depths.every((d) => d >= 0 && d <= 1));
  for (const id of ['sky', 'ridges', 'giants', 'mist-far', 'canopy', 'glow-a', 'glow-b', 'glow-c', 'spores', 'trunks', 'fronds', 'mist-near']) {
    assert.ok(PAINT_LAYER_IDS.includes(id), id);
  }
  assert.ok(!CANVAS_LAYER_IDS.includes('spores'));
});

test('plan is deterministic per seed, differs between seeds, stays within tier bounds and is finite', () => {
  assert.deepEqual(buildPlan('medium', 900, 600, 5), buildPlan('medium', 900, 600, 5));
  assert.notDeepEqual(buildPlan('medium', 900, 600, 5), buildPlan('medium', 900, 600, 6));
  assert.deepEqual(buildPlan('weird', 900, 600), buildPlan('medium', 900, 600));
  for (const tier of ['low', 'medium', 'high']) {
    const plan = buildPlan(tier, 1400, 800);
    const b = PAINT_BUDGET[tier];
    assert.ok(plan.trees.length <= b.trees + 2 && plan.glows.length === b.glows && plan.sky.stars.length === b.stars);
    assert.doesNotMatch(JSON.stringify(plan), /null|NaN|Infinity/);
  }
  assert.ok(buildPlan('low', 800, 600).trees.length <= buildPlan('high', 800, 600).trees.length);
  const total = (t) => { const p = buildPlan(t, 1200, 700); return p.trees.reduce((n, x) => n + x.tree.segments.length, 0) + p.glows.length + p.mistFar.length; };
  assert.ok(total('low') < total('high'));
  // invalid sizes fall back to defaults instead of throwing
  assert.doesNotThrow(() => buildPlan('high', NaN, -4));
});

test('branching is irregular: tapered, finite and every tree has its own shape', () => {
  const plan = buildPlan('high', 1400, 800);
  const sigs = plan.trees.map((t) => pathSignature(t.tree));
  assert.equal(new Set(sigs).size, sigs.length);
  assert.notEqual(pathSignature(plan.trunks[0].limbs), pathSignature(plan.trunks[1].limbs));
  for (const t of plan.trees) {
    assert.ok(t.tree.segments.length > 8 && t.tree.tips.length > 3);
    const root = t.tree.segments[0];
    assert.ok(t.tree.segments.every((s) => s.w1 <= s.w0 + 1e-9));
    assert.ok(root.w0 > t.tree.segments.at(-1).w1);
  }
  fc.assert(fc.property(fc.integer({ min: 0, max: 2 ** 30 }), (seed) => {
    const a = growTree(seededRandom(seed), { x: 0, y: 0, angle: -1.5, len: 100, width: 10, levels: 4, curve: 0.5, jitter: 0.5, spread: 0.7, branchChance: 0.8 });
    const b = growTree(seededRandom(seed), { x: 0, y: 0, angle: -1.5, len: 100, width: 10, levels: 4, curve: 0.5, jitter: 0.5, spread: 0.7, branchChance: 0.8 });
    assert.deepEqual(a, b);
    assert.ok(a.segments.length >= 4 && a.segments.every((s) => Number.isFinite(s.x1) && Number.isFinite(s.y1)));
    const f = frondShape(seededRandom(seed), { x: 0, y: 0, angle: -1, len: 80, curl: 0.8, pairs: 6 });
    assert.equal(f.leaflets.length, 12);
    const n = valueNoise(seed);
    const v = n(seed % 97 + 0.3, 1.7);
    assert.ok(v >= 0 && v <= 1);
  }), { numRuns: 40 });
});

test('painter draws every canvas layer with a recording context, deterministically, and ignores unknown ids', () => {
  const plan = buildPlan('medium', 640, 360);
  const run = () => {
    const targets = Object.fromEntries(CANVAS_LAYER_IDS.map((id) => [id, { ctx: recordingContext() }]));
    const result = paintAll(targets, plan, { createCanvas: () => ({ getContext: () => recordingContext() }), leaves: 5 });
    return { result, calls: CANVAS_LAYER_IDS.map((id) => targets[id].ctx.calls.join(',')) };
  };
  const a = run();
  assert.deepEqual(a.result.layers, CANVAS_LAYER_IDS);
  assert.ok(a.calls.every((c) => c.length > 0), 'every layer drew something');
  assert.deepEqual(run().calls, a.calls);
  assert.doesNotThrow(() => paintLayer('nope', recordingContext(), plan));
  assert.doesNotThrow(() => paintAll({}, plan));
});

test('cockpit keeps the centre of the window open and mullions stay near the sides', () => {
  for (const [w, h] of [[1400, 810], [421, 844], [800, 600]]) {
    const g = cockpitGeometry(w, h);
    assert.ok(g.topY(w / 2) < g.topY(w * 0.1), 'curved top edge');
    assert.ok(g.topY(w / 2) < h * 0.12 && g.botY(w / 2) > h * 0.9, 'wide centre opening');
    for (const m of g.mullions) assert.ok(m.x0 < w * 0.2 || m.x0 > w * 0.8, `mullion at ${m.x0}`);
    const ctx = recordingContext();
    assert.doesNotThrow(() => paintCockpit(ctx, w, h));
    assert.ok(ctx.calls.includes('clearRect'));
  }
});

function makeState(n) {
  const now = new Date().toISOString();
  return {
    roomId: 'r', userId: 'uc', connection: 'connected',
    room: { id: 'r', status: 'active', current_mission: n, ending_code: null },
    players: [{ user_id: 'uc', role: 'captain', last_seen: now }, { user_id: 'up', role: 'copilot', last_seen: now }],
    missions: [{ id: `m${n}`, mission_number: n, captain_submitted: false, copilot_submitted: false, revealed: false }],
    decisions: [], logEntries: [], collectibles: [],
  };
}
const panel = (state) => {
  const view = buildMissionView(state);
  const section = el('section', undefined, { class: 'mission-play' });
  section.append(buildStage(state, view, { status: [el('p', view.phase, { role: 'status' })] }));
  return section;
};

test('canvas path: world and cockpit canvases persist across re-renders and are painted once per size', () => {
  assert.equal(canvasAvailable(doc), true);
  const root = doc.createElement('main');
  doc.roots = [root];
  mount(root, panel(makeState(1)));
  const shell = root.childNodes[0].childNodes[0];
  const scene = shell.childNodes[0];
  const world = scene.childNodes[0].childNodes[0];
  const cockpit = scene.childNodes[1];
  assert.equal(world.getAttribute('data-paint'), 'canvas');
  assert.equal(cockpit.getAttribute('class'), 'bridge-cockpit');
  assert.equal(cockpit.getAttribute('aria-hidden'), 'true');
  const canvases = allNodes(world).filter((n) => n.tagName === 'CANVAS');
  assert.equal(canvases.length, CANVAS_LAYER_IDS.length);
  assert.equal(world.childNodes.length, PAINT_LAYER_IDS.length);

  const size = { width: 900, height: 560, tier: 'low', dpr: 1, createCanvas: () => ({ getContext: () => recordingContext() }) };
  assert.equal(ensurePainted(world, size), true);
  assert.equal(ensureCockpitPainted(cockpit, size), true);
  const callCounts = canvases.map((c) => c.recorded.calls.length);
  assert.ok(callCounts.every((n) => n > 0));
  assert.ok(paintStats.worlds >= 1 && paintStats.error === null);
  // simulate the bitmap size a real canvas would carry as attributes after painting
  canvases.forEach((c) => c.setAttribute('width', '640'));

  mount(root, panel(makeState(1)));
  mount(root, panel(makeState(2)));
  assert.equal(scene.childNodes[0].childNodes[0], world);
  assert.equal(scene.childNodes[1], cockpit);
  assert.deepEqual(allNodes(world).filter((n) => n.tagName === 'CANVAS'), canvases);
  assert.ok(canvases.every((c) => c.getAttribute('width') === '640'), 'mount() leaves the bitmap size alone');
  assert.equal(ensurePainted(world, size), false, 'same size: no repaint');
  assert.equal(ensureCockpitPainted(cockpit, size), false);
  assert.deepEqual(canvases.map((c) => c.recorded.calls.length), callCounts, 'no drawing calls after re-render');
  assert.equal(ensurePainted(world, { ...size, width: 1400, height: 800 }), true, 'a big resize repaints');
  assert.equal(ensurePainted(world, { ...size, width: 0, height: 0 }), false, 'unmeasured window: skipped');
});

test('without canvas support the SVG layers and SVG frame are used', () => {
  const svgWorld = buildElysiumWorld(doc, 'medium', { canvas: false });
  assert.equal(svgWorld.getAttribute('data-paint'), null);
  assert.ok(allNodes(svgWorld).some((n) => n.localName === 'path' || n.tagName === 'path'));
  assert.equal(allNodes(svgWorld).some((n) => n.tagName === 'CANVAS'), false);
});

test('painter code stays safe: no HTML injection, no style writes, no network; CSS adds only transform/opacity motion', () => {
  for (const file of ['js/elysium_flora.js', 'js/art/elysium_painter.js', 'js/art/cockpit_painter.js', 'js/elysium_ui.js']) {
    assert.doesNotMatch(read(file), /innerHTML|outerHTML|insertAdjacentHTML|\.style\b|setAttribute\(\s*['"]style|https?:\/\/|\bfetch\(|toDataURL|toBlob|eval\(/, file);
  }
  const css = read('css/elysium.css');
  assert.match(css, /@keyframes elys-frond \{ from \{ transform/);
  assert.match(css, /@keyframes elys-breathe \{ from \{ transform/);
  assert.match(read('css/panorama.css'), /\.bridge-cockpit \{[^}]*pointer-events: none/);
});
