// AIRLOCK full-bank expansion, final verification: bank-wide invariants plus a small seeded stress run.
// The long version (100 seeds per category) is scripts/bank_stress.mjs; this file runs the same code with a few seeds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BANK, BANK_TARGETS, BANK_ISSUES, CATEGORY_IDS, ENTRY_BY_ID, entriesOf } from '../../js/after_hours/bank/index.js';
import { FINGERPRINT_PATTERN, bankDuplicateIssues, fingerprintOf, idOfFingerprint } from '../../js/after_hours/dedupe.js';
import { generate } from '../../js/after_hours/generator.js';
import { INTEREST_SCALE, NHIE_OPTIONS, YES_NO_OPTIONS, isStandardScale } from '../../js/after_hours/scales.js';
import { ENTRY_PREFIX, validateEntry } from '../../js/after_hours/validate.js';
import { allNodes, makeDocument } from './fake-dom.js';
import { mountPreview, resetPreviewState } from '../../js/after_hours/preview_ui.js';
import { exhaustedProblems, formatProblems, isolationProblems, playSession, stressCategory } from '../../scripts/bank_stress.mjs';

const all = CATEGORY_IDS.flatMap((category) => BANK[category]);
const SEEDS = 5;

test('final bank: 1,050 cards with the exact category counts, no issues, unique ids and topics', () => {
  assert.deepEqual(Object.fromEntries(CATEGORY_IDS.map((category) => [category, BANK[category].length])), { romantic: 250, deep: 250, funny: 300, spicy_18: 250 });
  assert.equal(all.length, 1050);
  assert.deepEqual({ ...BANK_TARGETS }, { romantic: 250, deep: 250, funny: 300, spicy_18: 250 });
  assert.deepEqual([...BANK_ISSUES], []);
  assert.equal(new Set(all.map((entry) => entry.id)).size, 1050);
  assert.equal(new Set(all.map((entry) => entry.topic)).size, 1050);
  assert.equal(ENTRY_BY_ID.size, 1050);
});

test('category isolation: every id prefix matches its category and scenario cards exist only in spicy_18', () => {
  for (const category of CATEGORY_IDS) {
    for (const entry of BANK[category]) {
      assert.equal(entry.category, category, entry.id);
      assert.ok(entry.id.startsWith(`${ENTRY_PREFIX[category]}-`), `${entry.id} prefix`);
      assert.ok(entry.topic.length > 0 && entry.family.length > 0, entry.id);
      assert.equal(entry.format === 'scenario' || entry.title !== undefined || entry.description !== undefined, category === 'spicy_18' && entry.format === 'scenario', entry.id);
      assert.deepEqual(validateEntry(entry), { ok: true, reasons: [] }, entry.id);
    }
  }
  assert.ok(BANK.spicy_18.some((entry) => entry.format === 'scenario'));
});

test('fingerprints: every card id yields q:<id>, accepted by the SQL regex read from sql/05_after_hours.sql', () => {
  const sql = readFileSync(new URL('../../sql/05_after_hours.sql', import.meta.url), 'utf8');
  const sqlPatterns = [...sql.matchAll(/~\s*'(\^\[a-z0-9:_-\]\{8,128\}\$)'/g)].map((match) => match[1]);
  assert.ok(sqlPatterns.length >= 2, 'the SQL fingerprint check was found');
  const sqlRegex = new RegExp(sqlPatterns[0]);
  assert.equal(sqlRegex.source, FINGERPRINT_PATTERN.source, 'the JS pattern mirrors the SQL pattern');
  for (const entry of all) {
    const fingerprint = fingerprintOf(entry.id);
    assert.equal(fingerprint, `q:${entry.id}`);
    assert.ok(sqlRegex.test(fingerprint), `${entry.id}: ${fingerprint}`);
    assert.equal(idOfFingerprint(fingerprint), entry.id);
  }
});

test('standard scales are reusable across cards, while true duplicates are still rejected', () => {
  const shared = (scale) => all.filter((entry) => isStandardScale(entry.options) && entry.options.length === scale.length && scale.every((option) => entry.options.includes(option)));
  for (const scale of [INTEREST_SCALE, NHIE_OPTIONS, YES_NO_OPTIONS]) assert.ok(shared(scale).length > 1, 'each standard scale is shared by several cards');
  assert.deepEqual([...BANK_ISSUES], []);
  const base = BANK.funny.find((entry) => entry.format === 'nhie');
  const spicy = BANK.spicy_18.find((entry) => entry.options.length === INTEREST_SCALE.length && isStandardScale(entry.options));
  assert.ok(base && spicy);
  const clone = (entry, extra) => ({ ...entry, ...extra });
  // Reusing a standard scale on a different question is fine.
  const other = clone(spicy, { id: 'spi-901', topic: 'spi.stress-unique-topic', question: 'Which unmistakably invented zebra-striped tram timetable would you frame?', description: undefined });
  assert.deepEqual(bankDuplicateIssues([spicy, other]).filter((issue) => /answer set/.test(issue)), []);
  // True duplicates are rejected: same id, same topic, same question text, same bespoke option set.
  assert.ok(bankDuplicateIssues([base, clone(base)]).some((issue) => /duplicate id/.test(issue)));
  assert.ok(bankDuplicateIssues([base, clone(base, { id: 'fun-901' })]).some((issue) => /same topic/.test(issue)));
  assert.ok(bankDuplicateIssues([base, clone(base, { id: 'fun-901', topic: 'fun.stress-unique' })]).some((issue) => /same question text/.test(issue)));
  const bespoke = BANK.deep.find((entry) => !isStandardScale(entry.options));
  assert.ok(bespoke);
  const reworded = clone(bespoke, { id: 'dee-901', topic: 'dee.stress-unique', question: 'Which unmistakably invented zebra-striped tram timetable would you frame?' });
  assert.ok(bankDuplicateIssues([bespoke, reworded]).some((issue) => /same answer set/.test(issue)));
});

test('stress: sessions play to exhaustion with replay, no repeats, no early exhaustion and an honest exhausted object', () => {
  for (const category of CATEGORY_IDS) {
    const total = entriesOf(category).length;
    const result = stressCategory(category, SEEDS);
    assert.deepEqual(result.problems, [], category);
    assert.deepEqual(result.length, { min: total, mean: total, max: total }, `${category}: every session serves all ${total} cards`);
    assert.deepEqual(result.firstExhaustedRounds, [total + 1], `${category}: first exhausted round is N+1`);
    // Back-to-back cards from one family are rare: at most 1 in the first 50 rounds, at most 3 in a whole session.
    assert.ok(result.familyRun.maxFirst50 <= 1, `${category}: first 50 rounds family run ${result.familyRun.maxFirst50}`);
    assert.ok(result.familyRun.maxAll <= 3, `${category}: family run ${result.familyRun.maxAll}`);
    assert.equal(result.coverageFirst50.minDistinctTopics, 50);
    assert.ok(result.coverageFirst50.minDistinctFamilies >= 15, `${category}: families in the first 50 rounds`);
  }
  const session = playSession('romantic', 'spot-check');
  assert.equal(new Set(session.order).size, session.order.length);
  const history = session.order.map(fingerprintOf);
  for (const extra of [0, 1, 7]) assert.deepEqual(exhaustedProblems(generate('spot-check', 300 + extra, 'romantic', 0, history), 'romantic'), []);
  assert.equal(generate('spot-check', 300, 'romantic', 0, history.slice(1)).exhausted, undefined, 'one unused card is still served, never an exhausted result');
});

test('stress: selection is a pure function of seed, round, category and history', () => {
  const history = entriesOf('deep').slice(0, 40).map((entry) => fingerprintOf(entry.id));
  const first = generate('replay', 41, 'deep', 0, history);
  assert.deepEqual(generate('replay', 41, 'deep', 0, history.slice()), first);
  assert.deepEqual(generate('replay', 41, 'deep', 0, history.map((fingerprint) => ({ fingerprint }))), first);
  assert.ok(!history.includes(first.fingerprint));
});

test('stress: 1,000 random generate calls never cross categories or repeat a history card', () => {
  assert.deepEqual(isolationProblems(1000), []);
});

test('stress: Black Box detects the affirmative in both option orders on every card; Hold Breath never forces an answer', () => {
  assert.ok(all.some((entry) => entry.format === 'black_box') && all.some((entry) => entry.format === 'hold_breath'));
  assert.deepEqual(formatProblems(4), []);
});

// ---- preview reads the same expanded bank (no browser: fake DOM) ----------------------------------------------------------
globalThis.document = makeDocument();
test('preview: the pilot review lists the full expanded bank on all four tabs, and each tab keeps its own history', () => {
  resetPreviewState();
  const root = globalThis.document.createElement('div');
  globalThis.document.roots.push(root);
  mountPreview(root, { storage: { getItem: () => null, setItem: () => {} }, download: () => true });
  const byId = (id) => allNodes(root).find((n) => n.id === id);
  const items = () => allNodes(root).filter((n) => /^pilot-item-/.test(n.id || '')).length;
  const counts = {};
  byId('preview-mode').fire('click');
  for (const category of CATEGORY_IDS) {
    byId(`preview-cat-${category}`).fire('click');
    if (category === 'spicy_18') byId('preview-spicy-confirm')?.fire('click');
    counts[category] = items();
  }
  assert.deepEqual(counts, { romantic: 250, deep: 250, funny: 300, spicy_18: 250 });
  assert.ok(allNodes(root).some((n) => /^preview-toggle-p-/.test(n.id || '')), 'long scenario descriptions get Read more / Read less in the pilot list');
  // Generator mode: Generate 50 on Funny leaves Romantic untouched, Reset clears only the shown category.
  byId('preview-mode').fire('click');
  byId('preview-cat-funny').fire('click');
  byId('preview-batch-50').fire('click');
  assert.equal(allNodes(root).filter((n) => /^preview-item-\d+$/.test(n.id || '')).length, 50);
  byId('preview-cat-romantic').fire('click');
  assert.equal(allNodes(root).filter((n) => /^preview-item-\d+$/.test(n.id || '')).length, 0, 'Romantic has its own history');
  assert.match(byId('preview-meta').textContent, /format: .* topic family: /);
});
test('preview: modules read the same bank, the gate file is unchanged in shape, and nothing logs or stores answers', () => {
  const read = (file) => readFileSync(new URL(`../../js/after_hours/${file}`, import.meta.url), 'utf8');
  assert.match(read('preview_ui.js'), /from '\.\/bank\/index\.js'/);
  assert.match(read('preview.js'), /from '\.\/generator\.js'/);
  assert.match(read('preview_gate.js'), /LOCAL_HOSTS = \['localhost', '127\.0\.0\.1', '\[::1\]', '::1'\]/);
  for (const file of ['preview.js', 'preview_gate.js', 'preview_ui.js', 'preview_review.js']) {
    const src = read(file).replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(src, /console\.|sendBeacon|document\.cookie|sessionStorage|indexedDB|fetch\(|XMLHttpRequest/, file);
    if (file !== 'preview_review.js') assert.doesNotMatch(src, /localStorage/, file);
  }
  assert.match(read('preview_review.js'), /REVIEW_STORAGE_KEY = 'airlock_preview_review_ratings_v1'/);
});
