import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import {
  DEFAULT_SPILL, cockpitGeometry, edgeColours, openingPolygon, paintDashboard, paintFrame, spillTone,
} from '../../js/cinematic/cockpit.js';

// Recording 2D context: accepts any call and remembers composite modes, so paint code can run without a canvas.
function recorder() {
  const log = { ops: 0, composite: new Set() };
  const gradient = { addColorStop() {} };
  const target = {
    set globalCompositeOperation(v) { log.composite.add(v); },
    get globalCompositeOperation() { return 'source-over'; },
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
  const ctx = new Proxy(target, {
    get(t, k) { if (k in t) return t[k]; return () => { log.ops += 1; }; },
    set(t, k, v) { if (k === 'globalCompositeOperation') log.composite.add(v); return true; },
  });
  return { ctx, log };
}

const SIZES = [[1440, 900], [768, 1024], [390, 844], [1920, 1080]];

test('keep-clear zone: the central 70% width and upper 65% height inside the opening is free of frame and dashboard', () => {
  for (const [w, h] of SIZES) {
    const g = cockpitGeometry(w, h);
    for (let x = 0.15 * w; x <= 0.85 * w; x += w / 100) {
      assert.ok(g.dashY(x) >= 0.65 * h, `${w}x${h} dashboard intrudes at x=${x}`);
    }
    for (let y = 0; y <= 0.65 * h; y += h / 100) {
      assert.ok(g.xL(y) <= 0.15 * w, `${w}x${h} left pillar too wide at y=${y}`);
      assert.ok(g.xR(y) >= 0.85 * w, `${w}x${h} right pillar too wide at y=${y}`);
    }
    // the canopy edge stays slim: under 12% of the height at the centre and 20% in the corners
    assert.ok(g.topY(w / 2) < 0.12 * h && g.topY(g.xL(0)) < 0.2 * h, `${w}x${h} canopy too thick`);
  }
});

test('opening polygon is closed, finite and spans the central region', () => {
  for (const [w, h] of SIZES) {
    const pts = openingPolygon(w, h);
    assert.ok(pts.length > 100);
    for (const [x, y] of pts) assert.ok(Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= w && y >= 0 && y <= h);
    const xs = pts.map((p) => p[0]);
    assert.ok(Math.min(...xs) < 0.1 * w && Math.max(...xs) > 0.9 * w);
  }
});

test('paintFrame and paintDashboard run, cut the opening out of the frame, and draw instruments additively', () => {
  const a = recorder();
  paintFrame(a.ctx, 800, 500, { spill: { left: [10, 20, 30] } });
  assert.ok(a.log.ops > 50);
  assert.ok(a.log.composite.has('destination-out'), 'opening is cut out');
  assert.ok(a.log.composite.has('source-atop'), 'detail paints on frame pixels only');
  const b = recorder();
  paintDashboard(b.ctx, 800, 500);
  assert.ok(b.log.ops > 20);
  assert.ok(b.log.composite.has('lighter'));
});

test('edgeColours averages the four edge regions of an RGBA image', () => {
  const w = 10; const h = 10;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      const left = x < 2; const right = x >= 8;
      data[i] = left ? 200 : 20; data[i + 1] = right ? 180 : 20; data[i + 2] = 40; data[i + 3] = 255;
    }
  }
  const c = edgeColours(data, w, h);
  assert.ok(c.left[0] > c.right[0], 'left is redder');
  assert.ok(c.right[1] > c.left[1], 'right is greener');
  assert.deepEqual(Object.keys(c).sort(), ['bottom', 'left', 'right', 'top']);
});

test('edgeColours is total: bad input or transparent pixels give the default palette', () => {
  const d = { left: [...DEFAULT_SPILL.left], right: [...DEFAULT_SPILL.right], top: [...DEFAULT_SPILL.top], bottom: [...DEFAULT_SPILL.bottom] };
  assert.deepEqual(edgeColours(null, 4, 4), d);
  assert.deepEqual(edgeColours(new Uint8ClampedArray(8), 4, 4), d);
  assert.deepEqual(edgeColours(new Uint8ClampedArray(4 * 4 * 4), 4, 4), d, 'fully transparent');
  fc.assert(fc.property(fc.anything(), fc.anything(), fc.anything(), (data, w, h) => {
    const out = edgeColours(data, w, h);
    return ['left', 'right', 'top', 'bottom'].every((k) => out[k].length === 3 && out[k].every((v) => v >= 0 && v <= 255));
  }), { numRuns: 100 });
});

test('edgeColours output channels stay in 0..255 for any pixel data; spillTone lifts dark colours only', () => {
  fc.assert(fc.property(fc.integer({ min: 1, max: 12 }), fc.integer({ min: 1, max: 12 }), fc.integer(), (w, h, seed) => {
    const data = new Uint8ClampedArray(w * h * 4).map((_, i) => ((seed + i * 37) >>> 0) % 256);
    const c = edgeColours(data, w, h);
    return Object.values(c).every((rgb) => rgb.every((v) => Number.isInteger(v) && v >= 0 && v <= 255));
  }), { numRuns: 100 });
  assert.deepEqual(spillTone([200, 100, 50]), [200, 100, 50]);
  assert.ok(Math.max(...spillTone([10, 20, 5])) >= 120);
  assert.equal(spillTone('x').length, 3);
});
