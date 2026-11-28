import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { ART_FILES, ART_BYTES, ART_OVERLAYS, artBytesFor, artUrl } from '../../js/elysium_assets.js';
import { makeDocument, allNodes } from './fake-dom.js';
const doc = makeDocument();
globalThis.document = doc;
const { buildElysiumWorld, artHasFailed, resetArtFailure } = await import('../../js/art/elysium_art.js');
const root = new URL('../../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
test('every manifest file exists and the recorded byte sizes match', () => {
  for (const [key, file] of Object.entries(ART_FILES)) {
    const url = new URL(`assets/elysium/${file}`, root);
    assert.ok(existsSync(url), file);
    assert.equal(statSync(url).size, ART_BYTES[key], file);
  }
  assert.ok(existsSync(new URL('assets/elysium/CREDITS.md', root)));
});
test('payload stays inside the PROP-02 targets', () => {
  assert.ok(artBytesFor(390) <= 400 * 1024);
  assert.ok(artBytesFor(1440) <= 900 * 1024);
});
test('art world: base picture plus overlays, aria-hidden, no inline style, only local paths', () => {
  resetArtFailure();
  const world = buildElysiumWorld(doc, 'medium', { art: true });
  assert.equal(world.getAttribute('data-paint'), 'art');
  assert.equal(world.getAttribute('aria-hidden'), 'true');
  const imgs = allNodes(world).filter((n) => n.tagName === 'IMG');
  assert.equal(imgs.length, 1 + ART_OVERLAYS.length);
  for (const n of allNodes(world)) {
    assert.equal(n.getAttribute?.('style') ?? null, null);
    const src = n.getAttribute?.('src') ?? n.getAttribute?.('srcset');
    if (src) assert.match(src, /^assets\/elysium\/[a-z_]+\.webp$/);
  }
  // Only the small spore canvas is allowed; the procedural painter canvases are not part of the art world.
  assert.deepEqual(allNodes(world).filter((n) => n.tagName === 'CANVAS').map((n) => n.getAttribute('id')), ['elys-spore-canvas']);
});
test('without art the procedural world is unchanged', () => {
  assert.equal(buildElysiumWorld(doc, 'medium', { canvas: true }).getAttribute('data-paint'), 'canvas');
});
test('a base-image error swaps in the procedural world and later builds stay procedural', () => {
  resetArtFailure();
  const world = buildElysiumWorld(doc, 'medium', { art: true });
  const base = allNodes(world).find((n) => n.getAttribute('id') === 'elys-art-base');
  base.fire('error');
  assert.equal(artHasFailed(), true);
  assert.notEqual(world.getAttribute('data-paint'), 'art');
  assert.equal(allNodes(world).some((n) => n.tagName === 'IMG'), false);
  assert.notEqual(buildElysiumWorld(doc, 'medium', { art: true }).getAttribute('data-paint'), 'art');
  resetArtFailure();
});
test('CSS: art motion is transform/opacity only and reduced motion disables it', () => {
  const css = read('css/elysium_art.css');
  assert.match(css, /@keyframes elys-art-sway \{ from \{ transform/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.viewport-world\[data-paint="art"\]/);
  assert.doesNotMatch(read('js/art/elysium_art.js') + read('js/elysium_assets.js'), /innerHTML|\.style\b|https?:\/\//);
});
