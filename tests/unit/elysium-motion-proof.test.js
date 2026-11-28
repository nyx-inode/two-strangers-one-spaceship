import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeDocument, allNodes } from './fake-dom.js';
const doc = makeDocument();
globalThis.document = doc;
const assets = await import('../../js/elysium_assets.js');
const { buildArtWorld } = await import('../../js/art/elysium_art.js');
const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const classes = (root) => allNodes(root).map((n) => String(n.getAttribute?.('class') ?? ''));
const has = (root, c) => classes(root).some((x) => x.split(' ').includes(c));
assets.setArtEnabled(true);

test('motion proof is off by default and keeps the glow', () => {
  assert.equal(assets.isMotionProof(), false);
  const w = buildArtWorld(doc, 'high');
  assert.ok(!has(w, 'elys-proof'));
  assert.ok(has(w, 'elys-planet-glow'));
});
test('proof mode adds sprites, drops the glow, uses no inline style or remote URL', () => {
  assets.setMotionProof(true);
  const w = buildArtWorld(doc, 'high');
  assets.setMotionProof(false);
  assert.ok(has(w, 'elys-proof-planet') && has(w, 'elys-proof-wf'));
  assert.ok(!has(w, 'elys-planet-glow'));
  for (const n of allNodes(w)) {
    assert.equal(n.getAttribute('style'), null);
    for (const a of n.getAttributeNames()) assert.doesNotMatch(String(n.getAttribute(a)), /https?:/);
  }
});
test('hologram.css: mobile has no blur, blur has a solid fallback, links present', () => {
  const css = read('css/hologram.css');
  assert.match(css, /@supports not/);
  const mobile = css.slice(css.indexOf('max-width: 600px'));
  assert.match(mobile, /backdrop-filter:\s*none/);
  const idx = read('index.html');
  assert.ok(idx.indexOf('css/panorama.css') < idx.indexOf('css/hologram.css'));
  assert.ok(idx.includes('css/motion_proof.css'));
});
test('motion_proof.css stops animation under reduced motion', () => {
  const css = read('css/motion_proof.css');
  assert.match(css, /prefers-reduced-motion: reduce\)[\s\S]*animation:\s*none/);
});
