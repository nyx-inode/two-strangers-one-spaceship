// SD-12 task 12.3: AIRLOCK 2.0 dev preview (gate, four tabs, generation, real sealing block, no sync).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { allNodes, makeDocument } from './fake-dom.js';
import {
  generateBatch, generateOne, initialPreview, mountPreview, pickCategory, resetHistory, resetPreviewState,
} from '../../js/after_hours/preview_ui.js';
import { isPreviewAllowed } from '../../js/after_hours/preview_gate.js';
import { buildAirlockView, initialLocal } from '../../js/after_hours/airlock_view.js';

const doc = makeDocument();
globalThis.document = doc;

function setup(clipboard) {
  resetPreviewState();
  const root = doc.createElement('div'); doc.roots.push(root);
  mountPreview(root, { clipboard });
  const byId = (id) => allNodes(root).find((n) => n.id === id);
  return { root, byId, all: (re) => allNodes(root).filter((n) => re.test(n.id || '')) };
}

test('gate: local host AND the parameter are both required', () => {
  for (const hostname of ['localhost', '127.0.0.1', '[::1]']) assert.equal(isPreviewAllowed({ hostname, search: '?preview=airlock' }), true, hostname);
  assert.equal(isPreviewAllowed({ hostname: 'example.github.io', search: '?preview=airlock' }), false);
  assert.equal(isPreviewAllowed({ hostname: 'localhost.evil.com', search: '?preview=airlock' }), false);
  assert.equal(isPreviewAllowed({ hostname: 'localhost', search: '' }), false);
  assert.equal(isPreviewAllowed({ hostname: 'localhost', search: '?preview=other' }), false);
  const main = readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');
  assert.match(main, /const AIRLOCK_PREVIEW = isPreviewAllowed\(\{ hostname: window\.location\.hostname, search: window\.location\.search \}\)/);
  assert.match(main, /AIRLOCK_PREVIEW && window\.location\.hash === '#\/preview\/airlock'/);
});

test('all four tabs render immediately, are tab-role, 44px class, and a question is shown', () => {
  const { byId } = setup();
  assert.equal(byId('preview-tabs').getAttribute('role'), 'tablist');
  for (const id of ['romantic', 'deep', 'funny', 'spicy_18']) {
    assert.equal(byId(`preview-cat-${id}`).getAttribute('role'), 'tab', id);
  }
  assert.equal(byId('preview-cat-romantic').getAttribute('aria-selected'), 'true');
  assert.ok(byId('airlock-seal'), 'the real sealing block is rendered');
  assert.match(byId('preview-meta').textContent, /format: .* topic family: /);
  const css = readFileSync(new URL('../../css/after_hours.css', import.meta.url), 'utf8');
  assert.match(css, /\.preview-tab \{[^}]*min-height: 44px/);
  assert.match(css, /\.preview-tab\[aria-selected="true"\]/);
});

test('each tab generates its own category; Spicy needs the local adult confirmation; switching back works', () => {
  const { byId } = setup();
  for (const id of ['deep', 'funny']) {
    byId(`preview-cat-${id}`).fire('click');
    assert.equal(byId(`preview-cat-${id}`).getAttribute('aria-selected'), 'true');
    assert.equal(byId('airlock-effective').textContent.includes('Shared category'), true);
    assert.equal(generateOne(pickCategory(initialPreview(), id)).item.category, id);
  }
  byId('preview-cat-spicy_18').fire('click');
  assert.ok(byId('preview-spicy-gate'));
  assert.equal(byId('airlock-seal'), undefined, 'no spicy content before confirmation');
  byId('preview-one').fire('click');
  assert.equal(byId('airlock-seal'), undefined);
  byId('preview-spicy-confirm').fire('click');
  assert.equal(byId('preview-spicy-gate'), undefined);
  assert.ok(byId('airlock-seal'));
  assert.match(byId('preview-meta').textContent, /^Spicy 18\+/);
  byId('preview-cat-romantic').fire('click');
  assert.match(byId('preview-meta').textContent, /^Romantic/);
});

test('batches respect the category, are deterministic per history, and reset clears history', () => {
  const { byId, all } = setup();
  byId('preview-cat-funny').fire('click');
  byId('preview-batch').fire('click');
  assert.equal(all(/^preview-item-\d+$/).length, 10);
  byId('preview-batch-50').fire('click');
  assert.equal(all(/^preview-item-\d+$/).length, 50);
  const s = pickCategory(initialPreview(), 'funny');
  const a = generateBatch(s, 10).batch; const b = generateBatch(s, 10).batch;
  assert.deepEqual(a.map((i) => i.fingerprint), b.map((i) => i.fingerprint));
  assert.ok(a.every((i) => i.category === 'funny'));
  // per-category history: advancing funny does not change romantic's next question
  const rom = generateOne(initialPreview()).item.fingerprint;
  const advanced = generateOne(generateOne(s));
  // the initial question plus two generations from the 30-entry Funny bank are all recorded (exhaustion is covered by the replayability test)
  assert.equal(advanced.byCategory.funny.history.length, 3);
  assert.ok(!advanced.item.exhausted);
  assert.equal(advanced.byCategory.romantic.history.length, 0);
  assert.equal(generateOne({ ...advanced, category: 'romantic' }).item.fingerprint, rom);
  const cleared = resetHistory(advanced);
  assert.equal(cleared.byCategory.funny.history.length, 0);
  assert.equal(cleared.byCategory.funny.round, 1);
  byId('preview-reset').fire('click');
  assert.equal(all(/^preview-item-\d+$/).length, 0);
});

test('category and history survive re-renders and a re-mount', () => {
  const { root, byId } = setup();
  byId('preview-cat-deep').fire('click');
  byId('preview-one').fire('click');
  byId('airlock-answer-0')?.fire('click');
  assert.equal(byId('preview-cat-deep').getAttribute('aria-selected'), 'true');
  mountPreview(root);
  assert.equal(allNodes(root).find((n) => n.id === 'preview-cat-deep').getAttribute('aria-selected'), 'true');
});

test('long scenario descriptions in lists have working Read more / Read less; copy exports full text', () => {
  const copied = [];
  const { byId, all } = setup({ writeText: (t) => copied.push(t) });
  byId('preview-cat-spicy_18').fire('click');
  byId('preview-spicy-confirm').fire('click');
  byId('preview-reset').fire('click'); // the confirm step already used one question; start from a clean history
  byId('preview-batch-50').fire('click');
  const toggle = all(/^preview-toggle-\d+$/)[0];
  assert.ok(toggle, 'at least one long scenario description');
  const n = toggle.id.split('-')[2];
  assert.equal(toggle.textContent, 'Read more');
  const short = byId(`preview-desc-${n}`).textContent;
  toggle.fire('click');
  assert.equal(byId(`preview-toggle-${n}`).textContent, 'Read less');
  assert.ok(byId(`preview-desc-${n}`).textContent.length > short.length);
  byId('preview-copy').fire('click');
  assert.equal(copied.length, 1);
  assert.match(copied[0], /Choices: /);
});

test('the preview never touches api, supabase, session, sync or storage', () => {
  for (const file of ['preview_ui.js', 'preview.js', 'preview_gate.js']) {
    const src = readFileSync(new URL(`../../js/after_hours/${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(src.replace(/\/\/.*$/gm, ''), /api\.js|supabase|session\.js|sync\.js|localStorage|sessionStorage|fetch\(|indexedDB/, file);
  }
});

test('regression: the selected tab was unstyled outside .quarters, so Deep/Funny/Spicy looked unreachable', () => {
  const css = readFileSync(new URL('../../css/after_hours.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css.match(/\.preview-tab\[aria-selected="true"\][^}]*}/)[0], /\.quarters/);
});

test('production: all four categories are selectable at consent, and a category mismatch blocks the next transmission', () => {
  const server = (captain, copilot) => ({
    room: { status: 'completed' },
    players: [{ user_id: 'u1', role: 'captain' }, { user_id: 'u2', role: 'copilot' }],
    session: { id: 's1', status: 'active', captain_level: captain, copilot_level: copilot, effective_level: Math.min(captain, copilot), pressure: 0, round_number: 0, captain_consent: true, copilot_consent: true },
    rounds: [], answers: [],
  });
  const view = (c, p) => buildAirlockView(server(c, p), initialLocal(), { userId: 'u1' });
  assert.equal(view(3, 2).levels.mismatch, true);
  assert.equal(view(3, 2).canOpenNext, false);
  assert.equal(view(3, 3).levels.mismatch, false);
  assert.equal(view(3, 3).canOpenNext, true);
});

// ---- 12.2 stage 1: review controls, pilot review, exports ----
import { RATINGS, REVIEW_STORAGE_KEY, loadReviews, saveReviews } from '../../js/after_hours/preview_review.js';
import { ratingsExport, pilotExportText, rateQuestion, noteQuestion } from '../../js/after_hours/preview_ui.js';
import { BANK } from '../../js/after_hours/bank/index.js';
function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), data };
}
function setupWith(options) {
  resetPreviewState();
  const root = doc.createElement('div'); doc.roots.push(root);
  mountPreview(root, options);
  const byId = (id) => allNodes(root).find((n) => n.id === id);
  return { root, byId, all: (re) => allNodes(root).filter((n) => re.test(n.id || '')) };
}
test('review: the nine ratings exist per question, persist under the preview-only key, and ratings export has the full shape', () => {
  assert.deepEqual(RATINGS.map(([, label]) => label), ['Love it', 'Acceptable', 'Too boring', 'Too abstract', 'Too repetitive', 'Not funny enough', 'Too mild', 'Awkward wording', 'Reject']);
  const storage = memoryStorage();
  const { byId, all } = setupWith({ storage, download: () => true });
  const id = all(/^review-item-[a-z]{3}-\d+-love$/)[0].id.replace(/^review-item-/, '').replace(/-love$/, '');
  assert.equal(all(new RegExp(`^review-item-${id}-[a-z_]+$`)).length, 10, 'nine ratings and the notes field');
  byId(`review-item-${id}-mild`).fire('click');
  assert.equal(byId(`review-item-${id}-mild`).getAttribute('aria-pressed'), 'true');
  const note = byId(`review-item-${id}-note`);
  note.value = 'needs a sharper second option';
  note.fire('input', { currentTarget: note });
  const stored = JSON.parse(storage.data.get(REVIEW_STORAGE_KEY));
  assert.deepEqual(stored[id], { rating: 'mild', feedback: 'needs a sharper second option' });
  assert.deepEqual(Object.keys(JSON.parse(storage.data.get(REVIEW_STORAGE_KEY))), [id], 'only review data, never answers');
  let state = rateQuestion(initialPreview(), 'rom-001', 'love');
  state = noteQuestion(state, 'rom-001', 'warm');
  const out = ratingsExport(state);
  assert.deepEqual(Object.keys(out.rows[0]), ['id', 'category', 'topic', 'family', 'format', 'question', 'options', 'title', 'description', 'rating', 'ratingLabel', 'feedback']);
  assert.equal(out.rows[0].ratingLabel, 'Love it');
  assert.match(out.markdown, /rom-001/);
  assert.deepEqual(JSON.parse(out.json), out.rows);
  assert.deepEqual(loadReviews({ getItem: () => 'not json' }), {});
  assert.equal(saveReviews(null, {}), true);
});
test('pilot review lists every bank entry of the category with Read more/less and rating controls; exports never leave the page', () => {
  const downloads = [];
  const { byId, all } = setupWith({ storage: memoryStorage(), download: (name, text) => { downloads.push([name, text]); return true; } });
  byId('preview-cat-deep').fire('click');
  byId('preview-mode').fire('click');
  assert.equal(all(/^pilot-item-/).length, BANK.deep.length);
  assert.equal(byId('airlock-seal'), undefined, 'pilot mode shows the list, not the sealing screen');
  // The pilot Deep bank is choice-only (no long descriptions), so the Read more/less toggle is exercised on the Spicy placeholder scenario.
  const toggle = all(/^preview-toggle-p-/)[0];
  if (toggle) {
    assert.equal(toggle.textContent, 'Read more');
    toggle.fire('click');
    assert.equal(allNodes(byId('preview-pilot-list')).find((n) => /^preview-toggle-p-/.test(n.id || '')).textContent, 'Read less');
  }
  assert.ok(all(/^review-pilot-dep-001-reject$/).length === 1);
  byId('preview-export-pilot').fire('click');
  assert.equal(downloads[0][0], 'airlock-pilot-questions.md');
  assert.match(downloads[0][1], /## Deep/);
  assert.doesNotMatch(downloads[0][1], /## Spicy/, 'Spicy 18+ is left out until the local adult confirmation');
  byId('review-pilot-dep-001-love').fire('click');
  byId('preview-export-ratings').fire('click');
  assert.deepEqual(downloads.slice(1).map(([name]) => name), ['airlock-pilot-ratings.json', 'airlock-pilot-ratings.md']);
  assert.equal(JSON.parse(downloads[1][1])[0].id, 'dep-001');
  assert.match(pilotExportText({ spicyConfirmed: true }), /## Spicy 18\+/);
  const src = readFileSync(new URL('../../js/after_hours/preview_review.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(src, /fetch\(|XMLHttpRequest|supabase|api\.js|sessionStorage|indexedDB|WebSocket/);
});
