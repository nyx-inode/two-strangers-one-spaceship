import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeDocument, allNodes } from './fake-dom.js';
const doc = makeDocument();
globalThis.document = doc;
const S = await import('../../js/content/scenes.js');
const { buildSceneBackdrop } = await import('../../js/art/scene_backdrop.js');
const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const has = (root, cls) => allNodes(root).some((n) => String(n.getAttribute?.('class') ?? '').split(' ').includes(cls));

test('five scenes, one per mission; mission 1 keeps the original panorama', () => {
  for (let m = 1; m <= 5; m += 1) assert.ok(S.sceneFor(m), `scene ${m}`);
  assert.equal(S.sceneFor(1).original, true);
  assert.equal(S.sceneFor(99).id, S.sceneFor(1).id, 'out of range falls back to mission 1');
  [2, 3, 5].forEach((m) => assert.ok(S.sceneFor(m).file && !S.sceneFor(m).original));
  assert.equal(S.sceneHasMotion(4), true);
  assert.equal(S.sceneHasMotion(2), true);
  assert.equal(S.sceneHasMotion(3), false);
  assert.equal(S.sceneHasMotion(1), false);
});
test('backdrop: null for mission 1; a static plate plus masked motion for 2-5, no second planet or waterfall sprite', () => {
  assert.equal(buildSceneBackdrop(1, doc), null);
  const m2 = buildSceneBackdrop(2, doc);
  assert.ok(has(m2, 'scene-plate'));
  const waterWrappers = allNodes(m2).filter((n) => /\bscene-water-waterfall-\d\b/.test(String(n.getAttribute?.('class') ?? '')));
  assert.equal(waterWrappers.length, 2);
  const m4 = buildSceneBackdrop(4, doc);
  assert.ok(has(m4, 'scene-planet-canvas'), 'a canvas draws the rotating sphere over the painted disc');
  // the only images are the plate; the sphere is painted on the canvas from data-sphere, never added as a second <img>
  const srcs = allNodes(m4).filter((n) => n.tagName === 'IMG').map((n) => n.getAttribute('src'));
  assert.ok(srcs.some((s) => s.includes('04_planet_vista')));
  assert.ok(!srcs.some((s) => s.includes('planet_sphere') || s.includes('planet_rings') || s.includes('planet_cloud')), 'no second planet image');
  const m3 = buildSceneBackdrop(3, doc);
  assert.ok(has(m3, 'scene-plate') && !has(m3, 'scene-water') && !has(m3, 'scene-planet-canvas'), 'static plate only');
  for (const n of allNodes(m4)) { assert.equal(n.getAttribute('style'), null); for (const a of n.getAttributeNames()) assert.doesNotMatch(a, /^on/i); }
});
test('scene CSS: masked motion, reduced-motion stills it, only transform and opacity animate; index links it; main.js gates it', () => {
  const css = read('css/scenes.css');
  assert.match(css, /@keyframes scene-water-fall \{ from \{ transform: translateY\(-50%\); \} to \{ transform: translateY\(0\); \} \}/);
  assert.match(css, /prefers-reduced-motion: reduce\)[\s\S]*animation: none !important/);
  for (const frames of css.match(/@keyframes [\w-]+ \{[^@]*?\} \}/g) ?? []) assert.doesNotMatch(frames, /(width|height|top|left|margin|filter)\s*:/);
  assert.ok(read('index.html').includes('css/scenes.css'));
  assert.match(read('js/main.js'), /scenesOn \? buildSceneBackdrop : null/);
  assert.match(read('js/main.js'), /get\('scenes'\) !== '0'/, 'scenes are on by default');
});

test('scene travel: departure plate only while flying, spore canvas is dense, 6.2 s CSS matches JOURNEY_MS, transform/opacity only', async () => {
  const { readFileSync } = await import('node:fs');
  const { JOURNEY_MS } = await import('../../js/elysium_fx.js');
  assert.equal(JOURNEY_MS, 6200);
  const css = readFileSync(new URL('../../css/scenes.css', import.meta.url), 'utf8');
  for (const name of ['scene-leave', 'scene-arrive', 'scene-mist-rush', 'scene-bank']) {
    const body = css.match(new RegExp(`@keyframes ${name} \\{([\\s\\S]*?)\\n\\}`))?.[1];
    assert.ok(body, name);
    assert.doesNotMatch(body, /\b(top|left|width|height|margin|filter)\s*:/);
  }
  assert.match(css, /scene-leave 6\.2s/);
  assert.match(css, /scene-arrive 6\.2s/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.scene-mist/);
  const ui = readFileSync(new URL('../../js/art/scene_backdrop.js', import.meta.url), 'utf8');
  assert.match(ui, /data-rich/);
  assert.match(ui, /fromMission/);
});

test('buildSceneBackdrop adds a departure plate only when a flight origin is given', () => {
  const idle = buildSceneBackdrop(2, doc);
  assert.ok(!has(idle, 'scene-from'));
  assert.ok(has(idle, 'scene-mist') && has(idle, 'scene-spores'));
  assert.ok(has(buildSceneBackdrop(2, doc, 1), 'scene-from'), 'from mission 1 uses the arrival plate');
  assert.ok(has(buildSceneBackdrop(4, doc, 3), 'scene-from'));
});
