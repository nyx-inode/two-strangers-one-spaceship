import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ENDINGS as ENDING_COPY } from '../../js/content/endings.js';
import {
  SEASONS, ENDINGS, environmentFor, transitionInto, endingCinematic, safeAssetUrl,
} from '../../js/cinematic/manifest.js';

const exists = (p) => existsSync(new URL(`../../${p}`, import.meta.url));

test('missions 1-5 resolve to an environment frame', () => {
  for (let m = 1; m <= 5; m += 1) {
    const env = environmentFor('elysium', m);
    assert.ok(env, `mission ${m}`);
    assert.ok(env.size.width >= 1280 && env.size.height >= 720);
    assert.equal(env.fallback.painterId, 'elysium');
  }
});

test('Mission 1 starts on the original ELYSIUM night panorama shared with Explore Mode', () => {
  const env = environmentFor('elysium', 1);
  assert.equal(env.image, 'assets/elysium/elysium_desktop.webp');
  assert.equal(env.fallback.image, env.image);
  assert.equal(env.size.width, 1881);
  assert.equal(env.size.height, 836);
});


test('mission 1 has no incoming transition; 2-5 map to travel_01_02..04_05', () => {
  assert.equal(transitionInto('elysium', 1), null);
  const names = { 2: 'travel_01_02.mp4', 3: 'travel_02_03.mp4', 4: 'travel_03_04.mp4', 5: 'travel_04_05.mp4' };
  for (const [m, file] of Object.entries(names)) {
    assert.equal(transitionInto('elysium', Number(m)).src, `assets/Transitions /${file}`);
  }
});

test('every referenced file exists on disk', () => {
  const paths = [];
  for (const m of Object.values(SEASONS.elysium.missions)) {
    paths.push(m.environmentImage, m.fallback.image);
    if (m.incomingTransition) paths.push(m.incomingTransition.src);
  }
  for (const e of Object.values(ENDINGS)) paths.push(e.src, e.restingImage);
  for (const p of paths) assert.ok(exists(p), p);
});

test('endings map exactly the four server ending IDs', () => {
  assert.deepEqual(new Set(Object.keys(ENDINGS)), new Set(ENDING_COPY.map((e) => e.code)));
  for (const { code } of ENDING_COPY) assert.ok(endingCinematic(code), code);
});

test('unknown or invalid inputs return null and never throw', () => {
  for (const bad of [null, undefined, '', 'nope', 'Starlight Synchrony', '__proto__', 'constructor', 'toString', 5, {}]) {
    assert.equal(endingCinematic(bad), null);
  }
  for (const [s, m] of [['nope', 1], [null, 1], ['elysium', 0], ['elysium', 6], ['elysium', '2'], ['elysium', 1.5], ['elysium', null], ['__proto__', 2], ['constructor', 1]]) {
    assert.equal(environmentFor(s, m), null);
    assert.equal(transitionInto(s, m), null);
  }
});

test('timing: 0 < endTimeMs <= durationMs for every clip', () => {
  const clips = [...Object.values(ENDINGS), ...[2, 3, 4, 5].map((m) => transitionInto('elysium', m))];
  assert.equal(clips.length, 8);
  for (const c of clips) assert.ok(c.endTimeMs > 0 && c.endTimeMs <= c.durationMs);
});

test('safeAssetUrl encodes spaces and the trailing-space directory per segment', () => {
  assert.equal(safeAssetUrl('assets/Transitions /travel_01_02.mp4'), 'assets/Transitions%20/travel_01_02.mp4');
  assert.equal(safeAssetUrl('assets/Ending Animations/Glorious Detour.mp4'), 'assets/Ending%20Animations/Glorious%20Detour.mp4');
  assert.equal(decodeURIComponent(safeAssetUrl(transitionInto('elysium', 3).src)), transitionInto('elysium', 3).src);
});

test('safeAssetUrl rejects unsafe or non-string input', () => {
  for (const bad of [null, undefined, 5, '', '/etc/passwd', '../x.mp4', 'a/../b.mp4', 'a\\b', 'https://x/y.mp4', 'a?b', 'a#b']) {
    assert.equal(safeAssetUrl(bad), null, String(bad));
  }
});
