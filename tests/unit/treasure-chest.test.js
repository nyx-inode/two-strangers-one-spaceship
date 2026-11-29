import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeDocument, allNodes } from './fake-dom.js';
const doc = makeDocument();
globalThis.document = doc;
const V = await import('../../js/treasure_chest_view.js');
const T = await import('../../js/content/treasures.js');
const demo = await import('../../js/treasure_demo.js');
const { buildChest, createChest } = await import('../../js/treasure_chest_ui.js');
const { buildTreasureArt, buildTreasureSprite } = await import('../../js/art/treasure_art.js');
const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const byId = (root, id) => allNodes(root).find((n) => n.getAttribute?.('id') === id);
const text = (root) => allNodes(root).map((n) => n.textContent ?? '').join(' | ');
const noop = () => {};
const handlers = (over = {}) => ({ onOpen: noop, onClose: noop, onSelect: noop, onBack: noop, onEscape: noop, ...over });

test('nine treasures derived from the one catalogue, in mission order (13.3 step 1: was five)', () => {
  assert.equal(T.TREASURES.length, 9);
  assert.deepEqual(T.TREASURES.map((t) => t.mission), [1, 1, 2, 2, 3, 3, 4, 4, 5]);
  assert.deepEqual(T.TREASURES.map((t) => t.code), T.TREASURE_CATALOGUE.map((t) => t.id));
  assert.equal(new Set(T.TREASURES.map((t) => t.code)).size, 9);
  // Legacy copy exists only for the five original catalogue treasures.
  T.TREASURES.filter((t) => t.source === 'catalogue').forEach((t) => { assert.ok(t.description.length > 20 && t.aiLine.length > 20); });
  assert.equal(T.TREASURES.filter((t) => t.source === 'catalogue').length, 5);
});
test('state machine: closed by default; open, inspect, escape in two steps, close; reduced paths are legal', () => {
  let s = V.initialChest();
  assert.equal(s.phase, 'closed');
  assert.equal(V.isStageShown(s), false);
  assert.equal(V.selectTreasure(s, 'babel_pearl', ['babel_pearl']), s, 'cannot inspect while closed');
  s = V.openChest(s); assert.equal(s.phase, 'opening');
  assert.equal(V.selectTreasure(s, 'babel_pearl', ['babel_pearl']).selected, null, 'not while the lid is moving');
  s = V.finishOpen(s); assert.equal(s.phase, 'open');
  assert.equal(V.selectTreasure(s, 'babel_pearl', []).selected, null, 'an undiscovered treasure cannot be inspected');
  s = V.selectTreasure(s, 'babel_pearl', ['babel_pearl']); assert.equal(s.selected, 'babel_pearl');
  s = V.escapeChest(s); assert.equal(s.phase, 'open'); assert.equal(s.selected, null);
  s = V.escapeChest(s); assert.equal(s.phase, 'closing');
  s = V.finishClose(s); assert.deepEqual(s, { phase: 'closed', selected: null });
  assert.equal(V.finishOpen(s), s);
  assert.equal(V.closeChest(s), s);
  assert.ok(V.OPEN_MS >= 800 && V.OPEN_MS <= 1200, 'lid lift is about a second');
  assert.ok(V.CLOSE_MS > 0 && V.CLOSE_MS <= 1200);
});
test('summary and compartments: progress text, and an empty compartment reveals nothing about its treasure', () => {
  assert.equal(V.summary([]).label, '0/9 Treasures Discovered');
  assert.equal(V.summary(['whispering_seed']).label, '1/9 Treasures Discovered');
  assert.equal(V.summary(T.TREASURES.map((t) => t.code)).label, '9/9 Treasures Discovered');
  const slots = V.compartments(['whispering_seed']);
  assert.equal(slots.length, 9);
  assert.equal(slots.filter((c) => c.found).map((c) => c.code).join(), 'whispering_seed');
  slots.filter((c) => !c.found).forEach((c) => {
    assert.equal(c.found, false);
    assert.equal(c.name, '');
    assert.doesNotMatch(c.label, /Pearl|Compass|Shard|Heart|Seed|Babel|Starlight|Frozen|Cosmos/);
  });
  assert.equal(V.inspection('babel_pearl', ['whispering_seed']), null);
  assert.equal(V.inspection('whispering_seed', ['whispering_seed']).mission, 'Mission 5: Destination Unknown');
});
test('DOM closed: one compact Open button with the count, no compartments or treasure names', () => {
  const box = buildChest(doc, { phase: 'closed', selected: null, found: ['whispering_seed'] }, handlers());
  assert.equal(box.getAttribute('data-phase'), 'closed');
  const open = byId(box, 'chest-open');
  assert.ok(open && open.tagName === 'BUTTON');
  assert.match(open.getAttribute('aria-label'), /Open the Treasure Chest\. 1\/9 Treasures Discovered/);
  assert.ok(!byId(box, 'chest-close'));
  assert.doesNotMatch(text(box), /Whispering Seed|Babel Pearl/);
  assert.match(text(box), /Demonstration data/);
  let opened = 0;
  const live = buildChest(doc, { phase: 'closed', selected: null, found: [] }, handlers({ onOpen: () => { opened += 1; } }));
  byId(live, 'chest-open').fire('click');
  assert.equal(opened, 1);
});
test('DOM open: nine compartments, found ones are buttons with names, empty ones are labelled images; inspection shows details', () => {
  const found = ['whispering_seed', 'frozen_memory_shard'];
  const picks = [];
  const box = buildChest(doc, { phase: 'open', selected: null, found }, handlers({ onSelect: (c) => picks.push(c) }));
  const slots = allNodes(box).filter((n) => String(n.getAttribute?.('class') ?? '').includes('chest-slot ') || String(n.getAttribute?.('class') ?? '').endsWith('chest-slot'));
  assert.equal(slots.length, 9);
  assert.equal(slots.filter((n) => n.tagName === 'BUTTON').length, 2);
  assert.equal(slots.filter((n) => n.getAttribute('role') === 'img').length, 7);
  byId(box, 'chest-slot-frozen_memory_shard').fire('click');
  assert.deepEqual(picks, ['frozen_memory_shard']);
  assert.doesNotMatch(text(box), /Babel Pearl|Starlight Compass|Heart of the Cosmos/);
  const inspected = buildChest(doc, { phase: 'open', selected: 'whispering_seed', found }, handlers());
  assert.match(text(inspected), /Whispering Seed/);
  assert.match(text(inspected), /Mission 5: Destination Unknown/);
  assert.match(text(inspected), /Ship's AI:/);
  assert.ok(byId(inspected, 'chest-back') && byId(inspected, 'chest-close'));
  const escapes = [];
  const stage = allNodes(buildChest(doc, { phase: 'open', selected: null, found }, handlers({ onEscape: () => escapes.push(1) }))).find((n) => n.getAttribute?.('class') === 'chest-stage');
  stage.fire('keydown', { key: 'Escape', preventDefault: noop });
  assert.equal(escapes.length, 1);
});
test('DOM safety: text only, no inline style, no event attributes, art goes through the SVG allow-list', () => {
  const box = buildChest(doc, { phase: 'open', selected: 'whispering_seed', found: T.TREASURES.map((t) => t.code) }, handlers());
  for (const n of allNodes(box)) {
    assert.equal(n.getAttribute('style'), null);
    for (const a of n.getAttributeNames()) { assert.doesNotMatch(a, /^on/i); assert.doesNotMatch(String(n.getAttribute(a)), /https?:|javascript:/i); }
  }
  T.TREASURES.forEach((t) => assert.doesNotThrow(() => buildTreasureArt(t.code, 'x', doc)));
  ['whispering_seed', 'cap_mushroom', 'vine_bulb', 'glow_pebble'].forEach((code) => {
    assert.doesNotThrow(() => buildTreasureSprite(code, 'x', doc));
    assert.ok(String(buildTreasureSprite(code, 'x', doc).getAttribute('class')).includes('treasure-sprite'));
  });
  assert.equal(allNodes(buildTreasureArt('whispering_seed', 'x', doc)).every((n) => n.getAttribute('onclick') === null), true);
});
test('controller: timed open and close, instant under reduced motion, reset leaves it closed, nothing leaves the page', async () => {
  let renders = 0;
  const frames = [];
  const win = { requestAnimationFrame: (fn) => frames.push(fn), matchMedia: () => ({ matches: false }) };
  const c = createChest({ onChange: () => { renders += 1; }, doc, win, reducedMotion: () => false });
  assert.equal(c.state().phase, 'closed');
  c.open();
  assert.equal(c.state().phase, 'opening');
  await new Promise((r) => setTimeout(r, V.OPEN_MS + 60));
  assert.equal(c.state().phase, 'open');
  c.close();
  assert.equal(c.state().phase, 'closing');
  await new Promise((r) => setTimeout(r, V.CLOSE_MS + 60));
  assert.equal(c.state().phase, 'closed');
  const quick = createChest({ onChange: noop, doc, win, reducedMotion: () => true });
  quick.open(); assert.equal(quick.state().phase, 'open');
  quick.close(); assert.equal(quick.state().phase, 'closed');
  c.open(); c.reset(); assert.equal(c.state().phase, 'closed');
  assert.ok(renders >= 4);
  const src = read('js/treasure_chest_ui.js') + read('js/treasure_chest_view.js') + read('js/treasure_demo.js');
  assert.doesNotMatch(src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''), /fetch\(|supabase|localStorage|sessionStorage|XMLHttpRequest|rpc\(/i);
});
test('demo store: nine known codes only, no duplicates, fill and reset for review', () => {
  demo.resetDemo();
  assert.deepEqual(demo.demoFound(), []);
  assert.equal(demo.markFound('nope'), false);
  assert.equal(demo.markFound('babel_pearl'), true);
  assert.equal(demo.markFound('babel_pearl'), false);
  assert.deepEqual(demo.demoFound(), ['babel_pearl']);
  let n = 0;
  const off = demo.subscribeDemo(() => { n += 1; });
  demo.fillDemo();
  assert.equal(demo.demoFound().length, 9);
  assert.equal(n, 1);
  off();
  demo.resetDemo();
  assert.deepEqual(demo.demoFound(), []);
});
test('CSS: lid hinge, 0.8 to 1.2 s open, reduced motion, only transform and opacity animate; the chest holds the Keepsakes and there is no Keepsakes tab', () => {
  const css = read('css/treasure_chest.css');
  assert.match(css, /@keyframes chest-lid-open \{ from \{ transform: rotateX\(0deg\); \} to \{ transform: rotateX\(-108deg\); \} \}/);
  assert.match(css, /\.chest-stage\[data-phase="opening"\] \.chest-lid \{ animation: chest-lid-open 1s /);
  assert.match(css, /transform-origin: 50% 0/);
  assert.match(css, /prefers-reduced-motion: reduce\)[\s\S]*animation: none !important/);
  for (const frames of css.match(/@keyframes [\w-]+ \{[^@]*?\} \}/g) ?? []) assert.doesNotMatch(frames, /(width|height|top|left|margin|filter)\s*:/);
  assert.ok(read('index.html').includes('css/treasure_chest.css'));
  const main = read('js/main.js');
  // 13.3 step 3: the chest tab is the server-backed collection; the keepsakes (inventory) still go into it.
  assert.match(main, /const keepsakes = inventoryView\(state\);[\s\S]*buildKeepsakes\(document, keepsakes\)[\s\S]*buildCollection\(document, collection\.view\(\), collectionHandlers\(\), \{[^}]*after \}\)/, 'the chest receives the keepsakes (inventory)');
  assert.doesNotMatch(main, /inventoryPanel/, 'the separate Keepsakes panel is gone');
  assert.match(main, /\['missions', 'Mission Log'\], \['chest', 'Treasure Chest'\]\]/, 'two Ships Log tabs, no Keepsakes tab');
  assert.doesNotMatch(main, /'keepsakes', 'Keepsakes'/, 'no Keepsakes tab');
  assert.match(main, /collection\?\.reset\(\)/, 'leaving the log resets the collection view (was chest.reset)');
  const chestUi = read('js/treasure_chest_ui.js');
  assert.match(chestUi, /buildKeepsakes/, 'the chest renders a Keepsakes section');
  assert.match(chestUi, /chest-keepsakes/);
  assert.match(read('docs/TREASURE_SPRITE_MANIFEST.md'), /whispering_seed[\s\S]*heart_of_the_cosmos[\s\S]*cap_mushroom[\s\S]*fake_core/);
});
test('13.3 live regression: local finds do not follow a player into a different room', async () => {
  const demo = await import('../../js/treasure_demo.js');
  demo.resetDemo();
  assert.equal(demo.enterDemoRoom('room-a'), false);
  demo.markFound('dramatic_lightbulb');
  assert.deepEqual(demo.demoFound(), ['dramatic_lightbulb']);
  assert.equal(demo.enterDemoRoom('room-a'), false); // same room: kept
  assert.deepEqual(demo.demoFound(), ['dramatic_lightbulb']);
  assert.equal(demo.enterDemoRoom('room-b'), true); // new room: cleared, so nothing is queued as a legacy find
  assert.deepEqual(demo.demoFound(), []);
  demo.resetDemo();
});
