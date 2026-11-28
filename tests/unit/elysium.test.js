import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import {
  BRIDGE_ENVIRONMENTS, environmentForMission, resolveBridge, bridgeConfig,
} from '../../js/bridge_view.js';
import {
  elysiumLayers, forestShapes, seededRandom, countsForTier, TIER_COUNTS, ELYSIUM_PALETTE, ELYSIUM_LAYER_IDS, VIEW_W,
} from '../../js/elysium_view.js';
import { buildMissionView } from '../../js/mission_view.js';
import { makeDocument, allNodes } from './fake-dom.js';

const doc = makeDocument();
globalThis.document = doc;
// These tests cover the procedural ELYSIUM world (the permanent fallback); the raster art has tests/unit/elysium-art.test.js.
const { setArtEnabled } = await import('../../js/elysium_assets.js');
setArtEnabled(false);
const { mount, el } = await import('../../js/render.js');
const { buildStage } = await import('../../js/stage_ui.js');
const { buildElysiumWorld } = await import('../../js/art/elysium_art.js');

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const WEIRD = [undefined, null, NaN, Infinity, -1, 0, 6, 2.5, '1', {}, [], true];

test('environment mapping: ELYSIUM for missions 1-5 (user-directed); total for invalid input', () => {
  assert.deepEqual(BRIDGE_ENVIRONMENTS.map((e) => e.id), ['space', 'elysium']);
  assert.equal(resolveBridge(1).view, 'elysium');
  for (const n of [1, 2, 3, 4, 5]) assert.equal(resolveBridge(n).view, 'elysium');
  for (const bad of WEIRD) assert.equal(resolveBridge(bad).view, 'space');
  assert.equal(environmentForMission(1).id, 'elysium');
  assert.deepEqual(resolveBridge(1), resolveBridge(1));
  assert.equal(resolveBridge(1).mission, bridgeConfig(1).mission);
  assert.deepEqual(environmentForMission(1).layers, ELYSIUM_LAYER_IDS);
});

test('layers: unique ids and distinct increasing depths in 0..1; same seed gives equal output', () => {
  for (const tier of ['low', 'medium', 'high']) {
    const layers = elysiumLayers(tier);
    assert.deepEqual(layers.map((l) => l.id), ELYSIUM_LAYER_IDS);
    const depths = layers.map((l) => l.depth);
    assert.equal(new Set(depths).size, depths.length);
    assert.deepEqual([...depths].sort((a, b) => a - b), depths);
    assert.ok(depths.every((d) => d >= 0 && d <= 1));
    assert.deepEqual(elysiumLayers(tier), layers);
  }
  assert.notDeepEqual(elysiumLayers('medium', 1), elysiumLayers('medium', 2));
  assert.deepEqual(elysiumLayers('nope'), elysiumLayers('medium'));
});

test('tier counts are bounded and low is lighter than medium and high', () => {
  const total = (t) => {
    const c = TIER_COUNTS[t];
    return c.stars + c.rocks + c.spores + c.mist * 2 + c.shafts + c.vines
      + Object.values(c.trees).reduce((a, b) => a + b, 0) + Object.values(c.glows).reduce((a, b) => a + b, 0);
  };
  assert.ok(total('low') < total('medium') && total('medium') < total('high'));
  assert.ok(TIER_COUNTS.high.spores <= 30 && TIER_COUNTS.high.mist <= 3 && TIER_COUNTS.high.stars <= 40);
  assert.equal(countsForTier('weird'), TIER_COUNTS.medium);
  const spores = (t) => elysiumLayers(t).find((l) => l.id === 'spores').groups.flat().length;
  assert.equal(spores('low'), TIER_COUNTS.low.spores);
  assert.equal(spores('high'), TIER_COUNTS.high.spores);
});

test('generators are deterministic, finite and stay near the viewBox for any seed', () => {
  fc.assert(fc.property(fc.integer({ min: 0, max: 2 ** 31 }), fc.integer({ min: 1, max: 14 }), (seed, count) => {
    const a = forestShapes(seed, { count, baseY: 108, minH: 40, maxH: 80, glows: 6, vines: 4 });
    assert.deepEqual(forestShapes(seed, { count, baseY: 108, minH: 40, maxH: 80, glows: 6, vines: 4 }), a);
    assert.doesNotMatch(a.d + a.vines, /NaN|Infinity|undefined/);
    assert.ok(a.glows.length <= 6);
    for (const g of a.glows) {
      assert.ok(g.cx > -60 && g.cx < VIEW_W + 60 && g.r > 0);
      assert.ok(['cyan', 'teal', 'magenta', 'violet'].includes(g.hue));
    }
  }), { numRuns: 60 });
  const r = seededRandom('bad');
  assert.ok(r() >= 0 && r() < 1);
});

test('ELYSIUM world builds through svg(): layers carry data-depth, no style attrs, aria-hidden, no hotspots', () => {
  const world = buildElysiumWorld(doc, 'medium');
  assert.equal(world.getAttribute('class'), 'viewport-world');
  assert.equal(world.getAttribute('aria-hidden'), 'true');
  const layers = world.childNodes;
  assert.equal(layers.length, ELYSIUM_LAYER_IDS.length);
  const depths = layers.map((l) => Number(l.getAttribute('data-depth')));
  assert.equal(new Set(depths).size, layers.length);
  assert.ok(depths.every(Number.isFinite));
  const nodes = allNodes(world);
  assert.equal(nodes.some((n) => n.getAttribute('style') !== null), false);
  assert.equal(nodes.some((n) => ['button', 'a', 'input'].includes(n.localName) || n.getAttribute('tabindex') !== null || n.getAttribute('role') === 'button'), false);
  assert.ok(nodes.length < 260, `node count ${nodes.length}`);
  assert.ok(allNodes(buildElysiumWorld(doc, 'low')).length < nodes.length);
});

test('ELYSIUM code and CSS keep to the safe rules; palette matches; only transform and opacity animate', () => {
  for (const file of ['js/elysium_view.js', 'js/art/elysium_art.js', 'css/elysium.css']) {
    assert.doesNotMatch(read(file), /innerHTML|outerHTML|insertAdjacentHTML|<style|setAttribute\(\s*['"]style|https?:\/\/|@import|\burl\(\s*['"]?(?!#)/, file);
  }
  const css = read('css/elysium.css');
  for (const hex of Object.values(ELYSIUM_PALETTE)) assert.ok(css.includes(hex), hex);
  const keyframes = [...css.matchAll(/@keyframes [\w-]+ \{(.*)\}/g)].map((m) => m[1]);
  assert.equal(keyframes.length, 8);
  for (const body of keyframes) assert.doesNotMatch(body.replace(/transform|opacity/g, ''), /\b(top|left|width|height|margin|background|color|filter)\s*:/);
  assert.doesNotMatch(css, /filter\s*:\s*blur|backdrop-filter/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(read('index.html'), /css\/elysium\.css/);
});

function makeState(n, mission = {}, decisions = []) {
  const now = new Date().toISOString();
  return {
    roomId: 'r', userId: 'uc', connection: 'connected',
    room: { id: 'r', status: 'active', current_mission: n, ending_code: null },
    players: [{ user_id: 'uc', role: 'captain', last_seen: now }, { user_id: 'up', role: 'copilot', last_seen: now }],
    missions: [{ id: `m${n}`, mission_number: n, captain_submitted: false, copilot_submitted: false, revealed: false, ...mission }],
    decisions, logEntries: [], collectibles: [],
  };
}
const panel = (state) => {
  const view = buildMissionView(state);
  const section = el('section', undefined, { class: 'mission-play' });
  section.append(buildStage(state, view, { status: [el('p', view.phase, { role: 'status' })] }));
  return section;
};

test('ELYSIUM layers keep node identity across choosing, waiting, revealed and across missions', () => {
  const root = doc.createElement('main');
  doc.roots = [root];
  mount(root, panel(makeState(1)));
  const shell = root.childNodes[0].childNodes[0];
  const viewport = shell.childNodes[0].childNodes[0];
  assert.equal(viewport.getAttribute('data-view'), 'elysium');
  const world = viewport.childNodes[0];
  assert.equal(world.getAttribute('class'), 'viewport-world');
  const before = allNodes(world);
  assert.ok(before.length > 40);

  mount(root, panel(makeState(1, { captain_submitted: true }, [{ mission_id: 'm1', user_id: 'uc', choice: 1 }])));
  assert.equal(shell.getAttribute('data-phase'), 'waiting');
  mount(root, panel(makeState(1, { captain_submitted: true, copilot_submitted: true, revealed: true })));
  assert.equal(shell.getAttribute('data-phase'), 'revealed');
  assert.equal(viewport.childNodes[0], world);
  assert.deepEqual(allNodes(world), before);

  // Missions 2-5 now share the same ELYSIUM exterior: the world nodes are kept, not swapped.
  mount(root, panel(makeState(2)));
  assert.equal(viewport.getAttribute('data-view'), 'elysium');
  assert.equal(shell.childNodes[0].getAttribute('data-view'), 'elysium');
  assert.equal(viewport.childNodes.length, 1);
  assert.equal(viewport.childNodes[0], world);
  assert.deepEqual(allNodes(world), before);
});
