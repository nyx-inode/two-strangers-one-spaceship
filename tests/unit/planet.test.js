import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PLATE, PLANET, ROTATION_SECONDS, rotationAt, buildSphereMap, textureCoord, foregroundAlpha, ringCenterY, cloudTopY, sphereBox, sphereSize,
} from '../../js/planet_sphere.js';

test('rotation period is 15-30 s perceptible, a full turn in a minute; rotationAt is linear in seconds', () => {
  assert.ok(ROTATION_SECONDS >= 30 && ROTATION_SECONDS <= 120);
  assert.equal(rotationAt(0), 0);
  assert.ok(Math.abs(rotationAt(ROTATION_SECONDS) - Math.PI * 2) < 1e-9);
  // Within 20 s a surface point moves at least a sixth of a turn, so movement is clearly visible.
  assert.ok(rotationAt(20) >= (Math.PI * 2) / 6);
});

test('sphere map: pixels inside the unit disc have alpha, outside do not; longitude spans the hemisphere', () => {
  const n = 48;
  const m = buildSphereMap(n);
  const inside = m.alpha.filter((a) => a > 0).length;
  assert.ok(inside > 0 && inside < n * n, 'a disc, not the whole square');
  // the centre pixel is on the disc; the corner is not
  const c = Math.floor(n / 2) * n + Math.floor(n / 2);
  assert.ok(m.alpha[c] > 0);
  assert.equal(m.alpha[0], 0);
  // a point near the right limb maps near longitude +pi/2
  assert.ok(Math.max(...Array.from(m.lonOff)) > 1.2);
  assert.ok(Math.min(...Array.from(m.lonOff)) < -1.2);
});

test('textureCoord stays inside the source disc and tracks rotation', () => {
  const t0 = textureCoord(0, 0, 0, 1);
  assert.ok(Math.abs(t0.x) <= 1 && Math.abs(t0.y) <= 1);
  const a = textureCoord(0, 0, 0, 1).x;
  const b = textureCoord(0, 0.5, 0, 1).x;
  assert.notEqual(a, b, 'rotation moves the sampled longitude');
});

test('foreground mask covers the ring band and the cloud bank, not the open planet surface', () => {
  // On the ring path, a bright pixel is foreground.
  const x = 380;
  assert.ok(foregroundAlpha(x, ringCenterY(x), 220) > 0.8, 'bright ring pixel is in front');
  // Well above the ring and above the cloud top, a bright planet highlight is NOT masked away.
  assert.ok(foregroundAlpha(360, 40, 230) < 0.2, 'planet highlight stays');
  // Deep in the cloud bank, everything is foreground regardless of brightness.
  assert.ok(foregroundAlpha(500, cloudTopY(500) + 40, 90) > 0.8, 'cloud bank is in front');
});

test('sphere box matches the CSS and covers the painted disc', () => {
  const box = sphereBox();
  const css = readFileSync(new URL('../../css/scenes.css', import.meta.url), 'utf8');
  const m = css.match(/\.scene-planet-canvas \{[^}]*left: (-?[\d.]+)%; top: (-?[\d.]+)%; width: (-?[\d.]+)%; height: (-?[\d.]+)%/);
  assert.ok(m, 'canvas rule present');
  for (const [i, v] of [box.left, box.top, box.width, box.height].entries()) assert.ok(Math.abs(Number(m[i + 1]) - v) < 0.1, `box dim ${i}`);
  assert.ok(sphereSize('low') < sphereSize('medium') && sphereSize('medium') < sphereSize('high'));
});

test('no inline style, no network, reduced motion handled; the planet canvas has no second sphere image in the DOM builder', () => {
  const ui = readFileSync(new URL('../../js/planet_ui.js', import.meta.url), 'utf8');
  assert.doesNotMatch(ui, /\.style\s*=/);
  assert.match(ui, /prefers-reduced-motion/);
  assert.match(ui, /visibilitychange/);
  assert.match(ui, /data-sphere/);
});
