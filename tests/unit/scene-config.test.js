import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { getSceneCapabilities } from '../../js/scene/capability.js';
import {
  TIERS, starLayerConfig, generateStarData, mulberry32, twinkleOpacity, nebulaConfig, nebulaDrift, cameraDrift,
} from '../../js/scene/scene_config.js';
const tierArb = fc.constantFrom(...TIERS);
// **Validates: Requirements 2.5, 2.6** (scene capability tiers, SD-09 Phase 5A)
test('star layer counts always sum to the particle budget', () => {
  fc.assert(fc.property(tierArb, fc.integer({ min: 0, max: 600 }), (tier, particleCount) => {
    const layers = starLayerConfig({ tier, particleCount });
    assert.equal(layers.reduce((sum, layer) => sum + layer.count, 0), particleCount);
    assert.ok(layers.every((layer) => layer.count >= 0 && layer.opacity <= 1 && layer.size > 0));
  }));
});
test('low tier is cheaper than high: fewer star layers, nebula layers and smaller or equal textures', () => {
  const low = getSceneCapabilities({ windowRef: { innerWidth: 400, matchMedia: () => ({ matches: false }) }, navigatorRef: {}, documentRef: undefined });
  assert.equal(low.tier, 'low');
  assert.ok(starLayerConfig({ tier: 'low', particleCount: low.particleCount }).length < starLayerConfig({ tier: 'high', particleCount: 260 }).length);
  assert.equal(nebulaConfig({ tier: 'low' }).layers.length, 2);
  assert.equal(nebulaConfig({ tier: 'high' }).layers.length, 4);
  assert.ok(nebulaConfig({ tier: 'low' }).textureSize <= nebulaConfig({ tier: 'high' }).textureSize);
  assert.ok(low.particleCount <= 90);
});
test('unknown tier behaves as medium', () => {
  assert.deepEqual(nebulaConfig({ tier: 'bogus' }), nebulaConfig({ tier: 'medium' }));
});
test('star data is deterministic, in range and varies in brightness', () => {
  const layer = starLayerConfig({ tier: 'high', particleCount: 200 })[1];
  const a = generateStarData(layer, mulberry32(7));
  const b = generateStarData(layer, mulberry32(7));
  assert.deepEqual(Array.from(a.positions), Array.from(b.positions));
  assert.equal(a.positions.length, layer.count * 3);
  for (let i = 2; i < a.positions.length; i += 3) assert.ok(a.positions[i] >= layer.zMin && a.positions[i] <= layer.zMax);
  assert.ok(Array.from(a.colors).every((value) => value >= 0 && value <= 1));
  assert.ok(new Set(Array.from(a.colors).filter((_, i) => i % 3 === 0)).size > 1);
});
test('twinkle stays within bounds and is static under reduced motion', () => {
  const layers = starLayerConfig({ tier: 'high', particleCount: 260 });
  fc.assert(fc.property(fc.double({ min: 0, max: 100000, noNaN: true }), (seconds) => {
    for (const layer of layers) {
      const value = twinkleOpacity(layer, seconds);
      assert.ok(value <= layer.opacity + 1e-9 && value >= layer.opacity * (1 - layer.twinkleDepth) - 1e-9);
      assert.equal(twinkleOpacity(layer, seconds, true), layer.opacity);
    }
  }));
});
test('nebula drift is bounded by amplitude and zero under reduced motion', () => {
  const { layers } = nebulaConfig({ tier: 'high' });
  fc.assert(fc.property(fc.double({ min: 0, max: 100000, noNaN: true }), (seconds) => {
    for (const layer of layers) {
      const drift = nebulaDrift(layer, seconds);
      assert.ok(Math.abs(drift.x) <= layer.driftAmp + 1e-9 && Math.abs(drift.y) <= layer.driftAmp * 0.4 + 1e-9);
      assert.deepEqual(nebulaDrift(layer, seconds, true), { x: 0, y: 0, rotation: 0 });
    }
  }));
});
test('camera drift is zero on low tier and under reduced motion, small otherwise', () => {
  assert.deepEqual(cameraDrift({ tier: 'low', seconds: 123 }), { x: 0, y: 0 });
  assert.deepEqual(cameraDrift({ tier: 'high', seconds: 123, reducedMotion: true }), { x: 0, y: 0 });
  fc.assert(fc.property(tierArb, fc.double({ min: 0, max: 100000, noNaN: true }), (tier, seconds) => {
    const drift = cameraDrift({ tier, seconds });
    assert.ok(Math.abs(drift.x) <= 0.3 && Math.abs(drift.y) <= 0.3);
  }));
});
