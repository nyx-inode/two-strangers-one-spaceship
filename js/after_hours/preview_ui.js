// AIRLOCK development preview (task 12.3, extended in 12.2 stage 1). Mounted by main.js only on a local development host with
// `?preview=airlock` (see preview_gate.js) and the hash `#/preview/airlock`. It never talks to the server, never reads a room,
// creates no session. It renders the single question through the real buildAirlockScreen (production markup).
// Review ratings and notes about questions are the ONLY thing kept, in memory and under one preview-only storage key
// (see preview_review.js); answers are never stored. Pilot review lists every authored bank entry of a category.
//
// History choice: each category keeps its OWN fingerprint history and round counter, so switching tabs never leaks one
// category's history into another and returning to a category continues where it stopped. "Reset question history" clears all.
// State lives in one module-level object so ordinary re-renders (and mount() reconciliation) never reset the selection.
import { el, mount, on } from '../render.js';
import { buildAirlockScreen } from './airlock_ui.js';
import {
  ANSWER_MAX, CATEGORY_IDS, CATEGORY_NAMES, ROLE_NAME, decoratePrompt, emptyDraft,
} from './airlock_view.js';
import { BANK, ENTRY_BY_ID } from './bank/index.js';
import { RATINGS, ratingsMarkdown, ratingsRows, loadReviews, pilotMarkdown, saveReviews, setFeedback, setRating, FEEDBACK_MAX, defaultStorage } from './preview_review.js';
import { previewCategory } from './preview.js';
import { isPreviewAllowed } from './preview_gate.js';

export { isPreviewAllowed };
export const PREVIEW_PARAM = 'preview=airlock';
export const PREVIEW_HASH = '#/preview/airlock';
export const LONG_DESCRIPTION = 160;

/** Kept for callers of the old startup check. Production gating is isPreviewAllowed (host AND parameter). */
export const previewEnabled = (search) => typeof search === 'string' && search.includes(PREVIEW_PARAM);

const freshBuckets = () => Object.fromEntries(CATEGORY_IDS.map((id) => [id, { history: [], round: 1 }]));

export const initialPreview = () => ({
  seed: 'preview-seed', category: 'romantic', spicyConfirmed: false, byCategory: freshBuckets(),
  item: null, batch: [], batchCount: 0, draft: emptyDraft('preview'), expanded: false, expandedItems: {},
  mode: 'generate', reviews: {},
});

const gated = (state) => state.category === 'spicy_18' && !state.spicyConfirmed;

/** Pure reducers: each returns a new state. */
export function generateOne(state) {
  if (gated(state)) return { ...state, item: null };
  const bucket = state.byCategory[state.category];
  const [item] = previewCategory(state.seed, state.category, 1, { startRound: bucket.round, history: bucket.history });
  const next = item.exhausted ? bucket : { history: [...bucket.history, item.fingerprint], round: bucket.round + 1 };
  return { ...state, item, byCategory: { ...state.byCategory, [state.category]: next }, draft: emptyDraft('preview'), expanded: false };
}
export function generateBatch(state, count = 10) {
  if (gated(state)) return { ...state, batch: [], batchCount: 0 };
  const bucket = state.byCategory[state.category];
  const batch = previewCategory(state.seed, state.category, count, { startRound: bucket.round, history: bucket.history });
  return { ...state, batch, batchCount: count, expandedItems: {} };
}
/** Selecting a tab switches the category and immediately generates a question for it (or shows the 18+ step). */
export function pickCategory(state, category) {
  if (!CATEGORY_IDS.includes(category)) return state;
  const switched = { ...state, category, item: null, batch: [], batchCount: 0, expandedItems: {}, draft: emptyDraft('preview'), expanded: false };
  return generateOne(switched);
}
export const confirmSpicy = (state) => generateOne({ ...state, spicyConfirmed: true });
export const resetHistory = (state) => ({
  ...state, byCategory: freshBuckets(), item: null, batch: [], batchCount: 0, expandedItems: {}, draft: emptyDraft('preview'), expanded: false,
});

export const familyOf = (item) => item?.family || 'n/a';
export const toggleMode = (state) => ({ ...state, mode: state.mode === 'pilot' ? 'generate' : 'pilot' });
export const rateQuestion = (state, id, rating) => ({ ...state, reviews: setRating(state.reviews, id, rating) });
export const noteQuestion = (state, id, text) => ({ ...state, reviews: setFeedback(state.reviews, id, text) });
/** Pilot Markdown for the categories the reviewer may see (Spicy 18+ only after the local adult confirmation). */
export const pilotExportText = (state) => pilotMarkdown(BANK, Object.keys(BANK).filter((id) => id !== 'spicy_18' || state.spicyConfirmed));
export const ratingsExport = (state) => {
  const rows = ratingsRows(state.reviews, ENTRY_BY_ID);
  return { rows, json: `${JSON.stringify(rows, null, 2)}\n`, markdown: ratingsMarkdown(rows) };
};
/** Default download: a Blob URL on a temporary link. Returns false when the page cannot do it (the caller then copies). */
export function downloadText(name, text, type = 'text/plain') {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
    const link = document.createElement('a');
    link.href = url; link.download = name;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch { return false; }
}
export const itemText = (item) => [
  `[${item.categoryName}] ${item.format} / ${familyOf(item)}`,
  item.title ? `Title: ${item.title}` : null,
  item.format === 'scenario' ? `Scenario: ${item.description}` : null,
  `Question: ${item.question || item.description}`,
  item.options ? `Choices: ${item.options.join(' | ')}` : null,
].filter(Boolean).join('\n');

export function previewView(state) {
  const prompt = decoratePrompt(state.item);
  const index = CATEGORY_IDS.indexOf(state.category) + 1;
  const round = state.byCategory[state.category].round;
  return {
    phase: 'sealing', role: 'captain', roleName: ROLE_NAME.captain, partnerName: ROLE_NAME.copilot, error: null, busy: null,
    followUps: false, confirmEnd: false, connection: 'connected', reducedMotion: false,
    session: { id: 'preview', status: 'active', pressure: 0, roundNumber: round - 1 },
    levels: {
      my: index, partner: index, shared: index, sharedName: CATEGORY_NAMES[index - 1], canLower: false, canRaise: false,
      mismatch: false, spicy: { pending: false, confirmed: true, ready: true },
    },
    consent: { adult: true, level: index, myConfirmed: true, partnerConfirmed: true, canSubmit: false },
    round: { id: 'preview', number: round - 1, kind: prompt?.kind || 'standard', skipped: false, sealed: false, revealed: false, author: null },
    prompt, promptBlocked: false, promptMissing: !prompt, draft: state.draft, descriptionExpanded: state.expanded,
    canSeal: false, canSwap: Boolean(prompt), holdBreath: null, answerMax: ANSWER_MAX,
    override: { mode: 'idle', text: '', length: 0, messages: [] }, canOpenNext: false, canOverride: false,
  };
}

// The one shared state object. Not recreated per render or per mount.
let shared = initialPreview();
export const getPreviewState = () => shared;
export const resetPreviewState = () => { shared = initialPreview(); return shared; };

/** Mounts the preview panel into `root`. Returns a dispose function (state is kept so a re-mount never resets the tab). */
export function mountPreview(root, { clipboard = globalThis.navigator?.clipboard, storage = defaultStorage(), download = downloadText } = {}) {
  const noop = () => {};
  let focusId = null;
  const update = (next, focus = null) => {
    if (next.reviews !== shared.reviews) saveReviews(storage, next.reviews);
    shared = next; focusId = focus; render();
  };
  const save = (name, text, type) => { if (!download(name, text, type)) clipboard?.writeText?.(text); };
  const actions = new Proxy({
    selectAnswer: (choice) => update({ ...shared, draft: { ...shared.draft, choice } }),
    setAnswerText: (text) => update({ ...shared, draft: { ...shared.draft, text: String(text) } }),
    toggleDescription: () => update({ ...shared, expanded: !shared.expanded }),
    swapQuestion: () => update(generateOne(shared)),
    skip: () => update(generateOne(shared)),
  }, { get: (target, key) => target[key] ?? noop });

  function tabs() {
    const list = el('div', undefined, { role: 'tablist', 'aria-label': 'Category', id: 'preview-tabs', class: 'preview-tabs' });
    CATEGORY_NAMES.forEach((name, index) => {
      const id = CATEGORY_IDS[index];
      const selected = shared.category === id;
      const node = el('button', name, {
        type: 'button', role: 'tab', id: `preview-cat-${id}`, class: 'preview-tab', 'aria-selected': selected ? 'true' : 'false',
        'aria-pressed': selected ? 'true' : 'false', tabindex: selected ? '0' : '-1',
      });
      on(node, 'click', () => update(pickCategory(shared, id), `preview-cat-${id}`));
      on(node, 'keydown', (event) => {
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        const target = CATEGORY_IDS[(index + step + CATEGORY_IDS.length) % CATEGORY_IDS.length];
        update(pickCategory(shared, target), `preview-cat-${target}`);
      });
      list.append(node);
    });
    return list;
  }

  /** Rating buttons and a notes field for one authored question. `ctx` keeps element ids unique per place on the page. */
  function reviewControls(ctx, id) {
    const review = shared.reviews[id] || { rating: null, feedback: '' };
    const box = el('div', undefined, { class: 'preview-review', id: `review-${ctx}-${id}`, role: 'group', 'aria-label': `Review ${id}` });
    const row = el('div', undefined, { class: 'q-actions' });
    for (const [key, label] of RATINGS) {
      const node = el('button', label, {
        type: 'button', id: `review-${ctx}-${id}-${key}`, class: 'q-button q-button-quiet', 'aria-pressed': review.rating === key ? 'true' : 'false',
      });
      on(node, 'click', () => update(rateQuestion(shared, id, key), `review-${ctx}-${id}-${key}`));
      row.append(node);
    }
    const note = el('textarea', undefined, {
      id: `review-${ctx}-${id}-note`, rows: '2', maxlength: String(FEEDBACK_MAX), class: 'q-field', autocomplete: 'off', 'aria-label': `Feedback on ${id} (optional)`,
    });
    note.value = review.feedback;
    // Typing updates memory and storage but does not re-render, so the field keeps focus.
    on(note, 'input', (event) => { shared = noteQuestion(shared, id, event.currentTarget.value); saveReviews(storage, shared.reviews); });
    box.append(row, note);
    return box;
  }
  function descriptionBlock(row, text, key, domId) {
    const long = text.length > LONG_DESCRIPTION;
    const open = !long || Boolean(shared.expandedItems[key]);
    row.append(el('p', open ? text : `${text.slice(0, LONG_DESCRIPTION)}…`, { id: `preview-desc-${domId}` }));
    if (long) {
      const toggle = el('button', open ? 'Read less' : 'Read more', {
        type: 'button', id: `preview-toggle-${domId}`, class: 'q-button q-button-quiet', 'aria-pressed': open ? 'true' : 'false',
      });
      on(toggle, 'click', () => update({ ...shared, expandedItems: { ...shared.expandedItems, [key]: !open } }, `preview-toggle-${domId}`));
      row.append(toggle);
    }
  }
  function pilotList() {
    const entries = BANK[shared.category] || [];
    const list = el('ol', undefined, { id: 'preview-pilot-list', class: 'preview-list', 'aria-label': `${entries.length} authored questions` });
    entries.forEach((entry) => {
      const row = el('li', undefined, { id: `pilot-item-${entry.id}` });
      row.append(el('p', `${entry.id}${entry.placeholder ? ' (placeholder)' : ''} · ${entry.topic} · ${entry.family} · ${entry.format}`, { class: 'preview-tag' }));
      if (entry.title) row.append(el('p', entry.title, { class: 'preview-title' }));
      if (entry.description) descriptionBlock(row, entry.description, `p:${entry.id}`, `p-${entry.id}`);
      row.append(el('p', entry.question, { id: `pilot-question-${entry.id}` }));
      const choices = el('ul', undefined, { class: 'preview-choices' });
      entry.options.forEach((option) => choices.append(el('li', option)));
      row.append(choices, reviewControls('pilot', entry.id));
      list.append(row);
    });
    return list;
  }
  function batchList() {
    const list = el('ol', undefined, { id: 'preview-list', class: 'preview-list', 'aria-label': `${shared.batch.length} generated questions` });
    shared.batch.forEach((item, index) => {
      const row = el('li', undefined, { id: `preview-item-${index}` });
      row.append(el('p', `${item.categoryName} · ${item.format} · ${familyOf(item)}`, { class: 'preview-tag' }));
      if (item.title) row.append(el('p', item.title, { class: 'preview-title' }));
      if (item.format === 'scenario') descriptionBlock(row, item.description, index, String(index));
      row.append(el('p', item.question || item.description, { id: `preview-question-${index}` }));
      if (item.options) {
        const choices = el('ul', undefined, { class: 'preview-choices' });
        item.options.forEach((option) => choices.append(el('li', option)));
        row.append(choices);
      }
      if (item.id) row.append(reviewControls('batch', item.id));
      list.append(row);
    });
    return list;
  }

  let barNode = null;
  function panel() {
    const box = el('section', undefined, { id: 'airlock-preview', class: 'q-panel', 'aria-label': 'AIRLOCK preview (development only)' });
    const bar = el('div', undefined, { class: 'preview-bar' });
    bar.append(el('h2', 'AIRLOCK preview (development only)', { class: 'q-panel-title' }), tabs());
    barNode = bar;
    const row = el('div', undefined, { class: 'q-actions' });
    const make = (label, id, handler, cls = 'q-button-quiet') => {
      const node = el('button', label, { type: 'button', id, class: `q-button ${cls}` });
      on(node, 'click', handler);
      return node;
    };
    row.append(
      make('Generate next question', 'preview-one', () => update(generateOne(shared)), 'q-button-primary'),
      make('Generate 10', 'preview-batch', () => update(generateBatch(shared, 10))),
      make('Generate 50', 'preview-batch-50', () => update(generateBatch(shared, 50))),
      make('Reset question history', 'preview-reset', () => update(resetHistory(shared))),
      make(shared.mode === 'pilot' ? 'Back to generator' : 'Pilot review', 'preview-mode', () => update(toggleMode(shared), 'preview-mode')),
    );
    box.append(row);
    const exports = el('div', undefined, { class: 'q-actions' });
    exports.append(
      make('Export pilot (Markdown)', 'preview-export-pilot', () => save('airlock-pilot-questions.md', pilotExportText(shared), 'text/markdown')),
      make('Export my ratings (JSON + Markdown)', 'preview-export-ratings', () => {
        const out = ratingsExport(shared);
        save('airlock-pilot-ratings.json', out.json, 'application/json');
        save('airlock-pilot-ratings.md', out.markdown, 'text/markdown');
      }),
    );
    box.append(exports);
    if (gated(shared)) {
      const gate = el('div', undefined, { id: 'preview-spicy-gate', role: 'alert', class: 'q-spicy-gate' });
      gate.append(
        el('p', 'Spicy 18+ contains adult content. Confirm you are 18 or older to preview it. This stays in memory only.', { class: 'q-note' }),
        make('I am 18 or older', 'preview-spicy-confirm', () => update(confirmSpicy(shared)), 'q-button-primary'),
      );
      box.append(gate);
    } else if (shared.mode === 'pilot') {
      box.append(el('p', `Pilot review: every authored ${CATEGORY_NAMES[CATEGORY_IDS.indexOf(shared.category)]} question (${(BANK[shared.category] || []).length}).`, { id: 'preview-meta', class: 'preview-meta' }), pilotList());
    } else if (shared.item) {
      box.append(el('p', `${shared.item.categoryName} · ${shared.item.subtitle} · format: ${shared.item.format} · topic family: ${familyOf(shared.item)}`, {
        id: 'preview-meta', class: 'preview-meta',
      }));
      if (shared.item.id) box.append(reviewControls('item', shared.item.id));
    }
    if (shared.mode !== 'pilot' && !gated(shared) && shared.batch.length) {
      box.append(el('p', `${shared.batch.length} questions, ${CATEGORY_NAMES[CATEGORY_IDS.indexOf(shared.category)]}`, { id: 'preview-batch-title', class: 'preview-meta' }));
      box.append(batchList());
      box.append(make('Copy list', 'preview-copy', () => clipboard?.writeText?.(shared.batch.map((item, i) => `${i + 1}. ${itemText(item)}`).join('\n\n'))));
    }
    return box;
  }

  function render() {
    const wrap = el('div', undefined, { id: 'airlock-preview-root' });
    const box = panel();
    wrap.append(barNode, box);
    if (shared.mode !== 'pilot' && shared.item && !gated(shared)) wrap.append(buildAirlockScreen(previewView(shared), actions, { onBack: noop }));
    mount(root, wrap);
    if (focusId) document.getElementById?.(focusId)?.focus?.();
  }
  shared = { ...shared, reviews: Object.keys(shared.reviews).length ? shared.reviews : loadReviews(storage) };
  if (!shared.item && !gated(shared)) shared = generateOne(shared);
  render();
  return noop;
}
