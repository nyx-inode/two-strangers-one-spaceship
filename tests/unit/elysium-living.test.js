import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import {
  WATERFALLS, waterfallBox, VIEWPOINTS, CAMERA_LAYERS, JOURNEY_MS, driftIsCovered, createSpores, stepSpores, sporeAlpha, sporeCounts,
  MASTER_W, MASTER_H,
} from '../../js/elysium_fx.js';
import { createJourney } from '../../js/journey.js';
import { buildMissionView } from '../../js/mission_view.js';
import { makeDocument, allNodes } from './fake-dom.js';
const doc = makeDocument();
globalThis.document = doc;
const { setArtEnabled } = await import('../../js/elysium_assets.js');
setArtEnabled(true);
const { buildStage } = await import('../../js/stage_ui.js');
const { buildWaterfallFrame } = await import('../../js/art/elysium_art.js');
const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const css = read('css/elysium_art.css');
const num = (n) => String(n);
test('waterfall boxes sit inside the master and each has matching CSS and DOM', () => {
  assert.equal(buildWaterfallFrame().childNodes.length, WATERFALLS.length);
  for (const w of WATERFALLS) {
    assert.ok(w.x >= 0 && w.y >= 0 && w.x + w.w <= MASTER_W && w.y + w.h <= MASTER_H, `wf ${w.id} inside master`);
    const b = waterfallBox(w);
    const rule = css.match(new RegExp(`\\.elys-wf-${w.id} \\{([^}]*)\\}`))?.[1] ?? '';
    for (const [k, v] of Object.entries(b)) assert.match(rule, new RegExp(`${k}: ${num(v)}%`), `wf ${w.id} ${k}`);
  }
});
test('frame maths reproduces object-fit: cover at 50% 35% (the master is exactly 2.25:1)', () => {
  assert.equal(MASTER_W / MASTER_H, 2.25);
  assert.match(css, /width: max\(100cqw, calc\(100cqh \* 2\.25\)\)/);
  assert.match(css, /top: calc\(\(100cqh - max\(100cqh, calc\(100cqw \* 0\.444444\)\)\) \* 0\.35\)/);
  assert.match(read('css/elysium_art.css'), /object-position: 50% 35%/);
});
test('camera: CSS viewpoints and layer multipliers match the data; scale never below 1; drift is covered by the scale', () => {
  for (const [k, v] of Object.entries(VIEWPOINTS)) {
    assert.match(css, new RegExp(`data-vp="${k}"\\] \\{ --vp-x: ${num(v.x)}%; --vp-s: ${num(v.s)}; \\}`));
    assert.match(css, new RegExp(`data-vp-from="${k}"\\] \\{ --from-x: ${num(v.x)}%; --from-s: ${num(v.s)}; \\}`));
    assert.ok(v.s >= 1);
  }
  assert.match(css, new RegExp(`elys-cam \\{ --kx: ${CAMERA_LAYERS.base.kx}; --ks: ${CAMERA_LAYERS.base.ks};`));
  assert.match(css, new RegExp(`elys-art-mist .elys-art-img \\{ --kx: ${CAMERA_LAYERS.mist.kx}; --ks: ${CAMERA_LAYERS.mist.ks};`));
  assert.match(css, new RegExp(`elys-art-glow .elys-art-img \\{ --kx: ${CAMERA_LAYERS.glow.kx}; --ks: ${CAMERA_LAYERS.glow.ks};`));
  assert.match(css, new RegExp(`elys-art-foreground .elys-art-img \\{ --kx: ${CAMERA_LAYERS.foreground.kx}; --ks: ${CAMERA_LAYERS.foreground.ks};`));
  assert.equal(driftIsCovered(CAMERA_LAYERS.base), true, 'base layer never shows an empty edge');
  assert.ok(CAMERA_LAYERS.foreground.kx > CAMERA_LAYERS.mist.kx && CAMERA_LAYERS.mist.kx > CAMERA_LAYERS.base.kx, 'nearer layers move more');
});
test('journey CSS duration equals JOURNEY_MS; motion is transform and opacity only; reduced motion removes it', () => {
  assert.equal(JOURNEY_MS, 6200);
  assert.match(css, /animation: elys-fly 6\.2s/);
  for (const name of ['elys-fly', 'elys-wf-fall', 'elys-spray']) {
    const body = css.match(new RegExp(`@keyframes ${name} \\{([\\s\\S]*?)\\n?\\}\\s*(?:\\n|$)`))?.[1] ?? css.match(new RegExp(`@keyframes ${name} \\{(.*)\\}`))?.[1];
    assert.ok(body, name);
    assert.doesNotMatch(body.replace(/transform|opacity|translateX|translateY|scale|calc|var\([^)]*\)/g, ''), /\b(top|left|width|height|margin|filter|background)\s*:/);
  }
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.elys-wf-frame, \.elys-spore-canvas, \.elys-planet-glow \{ display: none; \}/);
  assert.doesNotMatch(css, /filter\s*:\s*blur|backdrop-filter|@import|https?:\/\//);
});
test('planet (A3) is an ambient glow, not a disc spin; it has a region box and reduced motion removes it', () => {
  assert.match(css, /\.elys-planet-glow \{/);
  assert.match(css, /@keyframes elys-planet \{/);
  assert.doesNotMatch(css.match(/@keyframes elys-planet \{([^}]*\}[^}]*)\}/)?.[0] ?? '', /rotate/);
});
test('spores: deterministic, bounded, varied, tier-scaled, and they respawn near the vanishing point in flight', () => {
  const a = createSpores(7, 'medium');
  assert.deepEqual(a, createSpores(7, 'medium'));
  assert.equal(a.length, sporeCounts('medium').far + sporeCounts('medium').near);
  assert.ok(createSpores(7, 'low').length < createSpores(7, 'high').length);
  assert.ok(new Set(a.map((p) => p.hue)).size >= 2);
  assert.ok(new Set(a.map((p) => p.peak.toFixed(2))).size > a.length / 2, 'opacities vary');
  assert.ok(a.some((p) => p.near) && a.some((p) => !p.near));
  fc.assert(fc.property(fc.integer({ min: 1, max: 5000 }), fc.double({ min: 0, max: 1, noNaN: true }), (seed, flight) => {
    const list = createSpores(seed, 'high');
    let t = 0;
    for (let i = 0; i < 200; i += 1) { t += 0.033; stepSpores(list, 0.033, t, flight); }
    for (const p of list) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
      assert.ok(p.x >= -0.06 && p.x <= 1.06 && p.y >= -0.06 && p.y <= 1.06);
      const al = sporeAlpha(p, t);
      assert.ok(al >= 0 && al <= 1);
    }
  }));
  assert.equal(stepSpores([], NaN, 0).length, 0);
});
function harness(overrides = {}) {
  const timers = [];
  const calls = { change: 0 };
  const j = createJourney({
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimeout: (id) => { if (timers[id - 1]) timers[id - 1].fn = null; },
    onChange: () => { calls.change += 1; },
    ...overrides,
  });
  const fire = () => { const t = timers.filter((x) => x.fn).pop(); const fn = t?.fn; if (t) t.fn = null; fn?.(); };
  return { j, timers, calls, fire };
}
test('journey: the first snapshot is only a baseline (reload, reconnect, late join never replay)', () => {
  const { j } = harness();
  assert.equal(j.observe('r', 3), 'idle');
  assert.equal(j.observe('r', 3), 'idle');
});
test('journey: starts once when the committed mission increases, ignores duplicates, ends by timer and notifies', () => {
  const { j, timers, calls, fire } = harness();
  j.observe('r', 1);
  assert.equal(j.observe('r', 2), 'flying');
  assert.equal(j.from(), 1);
  assert.equal(j.to(), 2);
  assert.equal(timers.at(-1).ms, JOURNEY_MS);
  for (let i = 0; i < 5; i += 1) j.observe('r', 2); // repeated Realtime or polling snapshots
  assert.equal(timers.filter((t) => t.fn).length, 1, 'no second timer');
  fire();
  assert.equal(j.phase(), 'idle');
  assert.equal(calls.change, 1);
  assert.equal(j.observe('r', 2), 'idle', 'same mission after the journey: no replay');
});
test('journey: older or lower snapshots never start one; a stale snapshot after the flight is ignored', () => {
  const { j } = harness();
  j.observe('r', 3);
  assert.equal(j.observe('r', 2), 'idle');
  assert.equal(j.observe('r', 3), 'idle');
});
test('journey: skip ends it at once; reduced motion and hidden tabs skip it entirely', () => {
  const a = harness();
  a.j.observe('r', 1); a.j.observe('r', 2);
  a.j.skip();
  assert.equal(a.j.phase(), 'idle');
  const b = harness({ reducedMotion: () => true });
  b.j.observe('r', 1);
  assert.equal(b.j.observe('r', 2), 'idle');
  b.j.depart('r');
  assert.equal(b.j.phase(), 'idle');
  const c = harness({ hidden: () => true });
  c.j.observe('r', 1);
  assert.equal(c.j.observe('r', 2), 'idle');
});
test('journey: departing hides the HUD for the clicker, becomes flying on confirmation, cancels on failure, times out', () => {
  const a = harness();
  a.j.observe('r', 1);
  a.j.depart('r');
  assert.equal(a.j.phase(), 'departing');
  assert.equal(a.calls.change, 0, 'silent while rendering');
  assert.equal(a.j.observe('r', 2), 'flying');
  const b = harness();
  b.j.observe('r', 1); b.j.depart('r'); b.j.cancelDepart();
  assert.equal(b.j.phase(), 'idle');
  const c = harness();
  c.j.observe('r', 1); c.j.depart('r');
  c.fire();
  assert.equal(c.j.phase(), 'idle', 'the next question is never blocked');
  assert.equal(c.calls.change, 1);
});
test('journey: switching rooms or resetting starts from a fresh baseline; no mission beyond 5 is needed', () => {
  const { j } = harness();
  j.observe('a', 1);
  assert.equal(j.observe('b', 4), 'idle');
  j.reset();
  assert.equal(j.observe('b', 5), 'idle');
  assert.equal(j.observe('b', 'x'), 'idle');
});
function stageState(mission) {
  return {
    roomId: 'r', userId: 'uc', connection: 'connected',
    room: { id: 'r', status: 'active', current_mission: mission, ending_code: null },
    players: [{ user_id: 'uc', role: 'captain', last_seen: new Date().toISOString() }, { user_id: 'up', role: 'copilot', last_seen: new Date().toISOString() }],
    missions: [{ id: `m${mission}`, mission_number: mission, captain_submitted: false, copilot_submitted: false, revealed: false }],
    decisions: [], logEntries: [], collectibles: [],
  };
}
test('stage: resting viewpoint follows the mission; journey attributes and the Skip control appear only while flying', () => {
  const state = stageState(3);
  const view = buildMissionView(state);
  const idle = buildStage(state, view, {}, { journey: { phase: 'idle' } });
  assert.equal(idle.getAttribute('data-vp'), '3');
  assert.equal(idle.getAttribute('data-journey'), null);
  assert.equal(allNodes(idle).some((n) => n.getAttribute?.('id') === 'journey-skip'), false);
  let skipped = 0;
  const flying = buildStage(state, view, {}, { journey: { phase: 'flying', from: 2, onSkip: () => { skipped += 1; } } });
  assert.equal(flying.getAttribute('data-journey'), 'flying');
  assert.equal(flying.getAttribute('data-vp-from'), '2');
  const skip = allNodes(flying).find((n) => n.getAttribute?.('id') === 'journey-skip');
  assert.ok(skip && skip.tagName === 'BUTTON');
  skip.fire('click');
  assert.equal(skipped, 1);
  const departing = buildStage(state, view, {}, { journey: { phase: 'departing' } });
  assert.equal(departing.getAttribute('data-journey'), 'departing');
  assert.equal(allNodes(departing).some((n) => n.getAttribute?.('id') === 'journey-skip'), false);
  assert.equal(buildStage(state, view).getAttribute('data-journey'), null, 'old call signature still works');
});
test('new modules stay safe: no HTML injection, no style writes, no network, no storage, no API calls', () => {
  for (const f of ['js/elysium_fx.js', 'js/journey.js', 'js/spore_ui.js']) {
    assert.doesNotMatch(read(f), /innerHTML|outerHTML|insertAdjacentHTML|\.style\b|https?:\/\/|\bfetch\(|localStorage|sessionStorage|eval\(/, f);
  }
  assert.doesNotMatch(read('js/journey.js'), /api\.js|advanceMission|supabase/i);
});
test('main.js: the journey is observed from snapshots, departure follows resolved advance, failure cancels, no API from the animation', () => {
  const main = read('js/main.js');
  assert.match(main, /journey\.observe\(state\.room\.id, state\.room\.current_mission\)/);
  assert.match(main, /const resolvedMission = await advanceMission[\s\S]*?journey\.depart\(state\.room\.id\);/);
  assert.doesNotMatch(main, /if \(travel\) travel\.depart\(state\.room\.id\);\s*else journey\.depart\(state\.room\.id\);\s*setLocal\(beginAdvance/);
  assert.match(main, /journey\.cancelDepart\(\);\s*setLocal\(advanceFailed/);
  assert.match(main, /Continue Journey/);
  assert.doesNotMatch(read('js/journey.js'), /advanceMission\(/);
  assert.match(read('js/scene/scene.js'), /setActive/);
});
