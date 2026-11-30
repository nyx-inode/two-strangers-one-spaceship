import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { allNodes, makeDocument } from './fake-dom.js';
import { ENDING_PREVIEW_HASH, isEndingPreviewAllowed } from '../../js/ending_preview_gate.js';
import { mountEndingPreview, resetEndingPreview } from '../../js/ending_preview_ui.js';
import { ENDING_EXAMPLES } from '../../js/content/ending_examples.js';
import { ENDINGS } from '../../js/content/endings.js';
import { endingCinematic, safeAssetUrl } from '../../js/cinematic/manifest.js';

function text(root) { return allNodes(root).map((node) => node.textContent).join(' '); }

test('ending preview gate requires localhost and ?preview=endings', () => {
  for (const hostname of ['localhost', '127.0.0.1', '[::1]']) {
    assert.equal(isEndingPreviewAllowed({ hostname, search: '?preview=endings' }), true, hostname);
  }
  assert.equal(isEndingPreviewAllowed({ hostname: 'example.github.io', search: '?preview=endings' }), false);
  assert.equal(isEndingPreviewAllowed({ hostname: 'localhost.evil.com', search: '?preview=endings' }), false);
  assert.equal(isEndingPreviewAllowed({ hostname: 'localhost', search: '' }), false);
  assert.equal(isEndingPreviewAllowed({ hostname: 'localhost', search: '?preview=treasure' }), false);
  assert.equal(ENDING_PREVIEW_HASH, '#/preview/endings');
  const main = readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /ENDING_PREVIEW && window\.location\.hash === ENDING_PREVIEW_HASH/);
});

test('preview renders all production endings, verified examples, and mapped animations', () => {
  const doc = makeDocument();
  globalThis.document = doc;
  const root = doc.createElement('main');
  doc.roots.push(root);
  resetEndingPreview();
  mountEndingPreview(root);
  assert.equal(allNodes(root).filter((node) => node.id.startsWith('ending-preview-play-')).length, 4);
  assert.match(text(root), /STARLIGHT SYNCHRONY/);
  assert.match(text(root), /GLORIOUS DETOUR/);
  assert.match(text(root), /BEAUTIFULLY UNQUALIFIED/);
  assert.match(text(root), /QUESTIONABLE SUCCESS/);
  assert.equal(allNodes(root).filter((node) => node.id.startsWith('ending-example-mission-')).length, 20);
  const video = doc.getElementById('ending-preview-video');
  assert.equal(video.getAttribute('src'), safeAssetUrl(endingCinematic(ENDINGS[0].code).src));
  doc.getElementById('ending-preview-play-glorious_detour').fire('click');
  assert.equal(video.getAttribute('src'), safeAssetUrl(endingCinematic('glorious_detour').src));
  for (const example of ENDING_EXAMPLES) {
    assert.match(text(root), new RegExp(example.pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(text(root), new RegExp(endingCinematic(example.code).src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('preview source stays presentation-only and does not use room or Supabase APIs', () => {
  const source = readFileSync(new URL('../../js/ending_preview_ui.js', import.meta.url), 'utf8').replace(/^\/\/.*$/gm, '');
  assert.doesNotMatch(source, /api\.js|supabase|session\.js|sync\.js|localStorage|sessionStorage|fetch\(|indexedDB/);
  assert.doesNotMatch(source, /innerHTML|insertAdjacentHTML|\.style\.|service_role/);
});
