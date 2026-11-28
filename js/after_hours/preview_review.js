// AIRLOCK preview review helpers (development only). Pure builders for the review ratings and the pilot/ratings exports,
// plus a small storage adapter. The ONLY thing ever stored is the reviewer's own ratings and notes about questions, under a
// preview-only key. Answers are never stored and nothing here talks to a network.
export const REVIEW_STORAGE_KEY = 'airlock_preview_review_ratings_v1';
export const RATINGS = [
  ['love', 'Love it'], ['acceptable', 'Acceptable'], ['boring', 'Too boring'], ['abstract', 'Too abstract'], ['repetitive', 'Too repetitive'],
  ['not_funny', 'Not funny enough'], ['mild', 'Too mild'], ['awkward', 'Awkward wording'], ['reject', 'Reject'],
];
export const RATING_LABEL = Object.fromEntries(RATINGS);
export const FEEDBACK_MAX = 500;
const CATEGORY_TITLE = { romantic: 'Romantic', deep: 'Deep', funny: 'Funny', spicy_18: 'Spicy 18+' };
/** Pure reducers. A review is { rating, feedback }; an empty review is removed. */
export function setRating(reviews, id, rating) {
  if (!RATING_LABEL[rating]) return reviews;
  const current = reviews[id] || { rating: null, feedback: '' };
  return { ...reviews, [id]: { ...current, rating: current.rating === rating ? null : rating } };
}
export function setFeedback(reviews, id, text) {
  const current = reviews[id] || { rating: null, feedback: '' };
  return { ...reviews, [id]: { ...current, feedback: String(text).slice(0, FEEDBACK_MAX) } };
}
const clean = (reviews) => Object.fromEntries(Object.entries(reviews).filter(([, value]) => value && (value.rating || value.feedback)));
/** The browser's local storage when present, else null (memory only). Reading it can throw in locked-down browsers. */
export function defaultStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}
/** Storage adapter. `storage` is a Storage-like object or null (no storage = memory only). Never throws. */
export function loadReviews(storage) {
  try {
    const parsed = JSON.parse(storage?.getItem?.(REVIEW_STORAGE_KEY) || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (!/^[a-z]{3}-\d{3,4}$/.test(id) || !value || typeof value !== 'object') continue;
      out[id] = { rating: RATING_LABEL[value.rating] ? value.rating : null, feedback: typeof value.feedback === 'string' ? value.feedback.slice(0, FEEDBACK_MAX) : '' };
    }
    return out;
  } catch { return {}; }
}
export function saveReviews(storage, reviews) {
  try { storage?.setItem?.(REVIEW_STORAGE_KEY, JSON.stringify(clean(reviews))); return true; } catch { return false; }
}
const optionLines = (options) => (options || []).map((option, index) => `- ${String.fromCharCode(65 + index)}) ${option}`);
/** Readable Markdown of authored entries, grouped per category. `bank` maps category -> entries. */
export function pilotMarkdown(bank, categories = Object.keys(CATEGORY_TITLE)) {
  const lines = ['# AIRLOCK pilot questions', '', 'Generated from the authored bank (`js/after_hours/bank/`). Entries marked PLACEHOLDER are plumbing only.', ''];
  for (const category of categories) {
    const entries = bank[category] || [];
    lines.push(`## ${CATEGORY_TITLE[category] || category} (${entries.length} questions)`, '');
    for (const entry of entries) {
      lines.push(`### ${entry.id}${entry.placeholder ? ' (PLACEHOLDER)' : ''}`, `Topic: \`${entry.topic}\` · Family: \`${entry.family}\` · Format: \`${entry.format}\`${entry.timerSeconds ? ` · Timer: ${entry.timerSeconds}s` : ''}${entry.shuffle ? '' : ' · fixed order'}`, '');
      if (entry.title) lines.push(`**${entry.title}**`, '');
      if (entry.description) lines.push(entry.description, '');
      lines.push(`**Question:** ${entry.question}`, '', ...optionLines(entry.options));
      if (entry.starter) lines.push('', `*Conversation starter:* ${entry.starter}`);
      lines.push('');
    }
  }
  return `${lines.join('\n').trimEnd()}\n`;
}
/** Rows for the ratings export: one per reviewed question that exists in the bank. */
export function ratingsRows(reviews, entryById) {
  return Object.entries(clean(reviews)).filter(([id]) => entryById.has(id)).sort(([a], [b]) => a.localeCompare(b)).map(([id, review]) => {
    const entry = entryById.get(id);
    return {
      id, category: entry.category, topic: entry.topic, family: entry.family, format: entry.format,
      question: entry.question, options: entry.options.slice(), title: entry.title || null, description: entry.description || null,
      rating: review.rating, ratingLabel: review.rating ? RATING_LABEL[review.rating] : null, feedback: review.feedback || '',
    };
  });
}
export function ratingsMarkdown(rows) {
  const lines = ['# AIRLOCK pilot ratings', ''];
  if (rows.length === 0) lines.push('No ratings recorded yet.');
  for (const row of rows) {
    lines.push(`### ${row.id} · ${CATEGORY_TITLE[row.category]} · ${row.family}`, `Rating: **${row.ratingLabel || 'none'}**`, '');
    if (row.title) lines.push(`**${row.title}**`, '');
    if (row.description) lines.push(row.description, '');
    lines.push(`**Question:** ${row.question}`, '', ...optionLines(row.options));
    if (row.feedback) lines.push('', `Feedback: ${row.feedback}`);
    lines.push('');
  }
  return `${lines.join('\n').trimEnd()}\n`;
}
