// DOM builders for illustrated decision cards. Text via el() (textContent only); icons via the strict svg() helper.
// Handlers go through on() and use event.currentTarget, as required by mount().
import { el, on } from './render.js';
import { buildIcon } from './art/card_icons.js';

function artSpan(card, slot) {
  const art = el('span', undefined, { class: 'card-art', 'aria-hidden': 'true' });
  const icon = buildIcon(card.icon, slot);
  if (icon) art.append(icon);
  return art;
}

/** Selectable card: <button role=radio>. Accessible name is the full option text. */
export function choiceCardButton(card, { onSelect, onKey }) {
  const cls = `option decision-card accent-${card.accent}${card.selected ? ' selected' : ''}`;
  const button = el('button', undefined, { type: 'button', role: 'radio', 'aria-checked': card.selected, 'aria-label': card.ariaLabel, class: cls });
  button.disabled = card.disabled;
  button.append(
    el('span', String(card.index + 1), { class: 'card-number', 'aria-hidden': 'true' }),
    artSpan(card, `opt${card.index}`),
    el('span', card.label, { class: 'card-label', 'aria-hidden': 'true' }),
  );
  if (card.selected) button.append(el('span', '\u2713', { class: 'card-badge card-check', 'aria-hidden': 'true' }));
  on(button, 'click', onSelect);
  on(button, 'keydown', onKey);
  return button;
}

/** Face-up card. kind: 'locked' (lock badge) or 'revealed'. */
export function faceUpCard(card, { kind, caption, slot }) {
  const box = el('div', undefined, { class: `decision-card face-up accent-${card.accent} ${kind}`, role: 'group', 'aria-label': card.ariaLabel });
  if (caption) box.append(el('span', caption, { class: 'card-caption', 'aria-hidden': 'true' }));
  box.append(artSpan(card, slot), el('span', card.label, { class: 'card-label', 'aria-hidden': 'true' }));
  if (kind === 'locked') box.append(el('span', 'Locked', { class: 'card-badge card-lock', 'aria-hidden': 'true' }));
  return box;
}

/** Face-down placeholder for the partner. Contains no information about their choice. */
export function thinkingCard(roleName) {
  const box = el('div', undefined, { class: 'decision-card face-down', role: 'group', 'aria-label': `${roleName} is still deciding` });
  box.append(
    el('span', roleName, { class: 'card-caption', 'aria-hidden': 'true' }),
    el('span', '?', { class: 'card-back', 'aria-hidden': 'true' }),
    el('span', 'Thinking\u2026', { class: 'card-label', 'aria-hidden': 'true' }),
  );
  return box;
}
