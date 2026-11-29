// SD-14 13.3 step 2: thin DOM builders for "Revisit Explored Worlds". Local view only: nothing here replays a mission, question,
// answer, ending or cinematic, and nothing writes room state.
import { el, on } from '../render.js';

/** The entry button shown on the completed-room screens. */
export function buildRevisitEntry(onEnter) {
  const button = el('button', 'Revisit Explored Worlds', { type: 'button', id: 'revisit-worlds', class: 'revisit-entry' });
  on(button, 'click', () => onEnter());
  return button;
}

/**
 * The list screen. rows come from revisitRows(); handlers: { onOpen(mission), onBack() }. `inert` is set while a pane is open over it.
 */
export function buildRevisitScreen(rows, handlers, { inert = false, partnerNotice = null, summary = null } = {}) {
  const screen = el('section', undefined, { id: 'revisit-screen', class: 'screen glass-panel opening-screen revisit-screen', 'aria-labelledby': 'revisit-title' });
  if (inert) screen.setAttribute('inert', '');
  screen.append(
    el('p', 'DEEP SPACE // QUESTIONABLE DECISIONS', { class: 'eyebrow' }),
    el('h1', 'Revisit Explored Worlds', { id: 'revisit-title', tabindex: '-1' }),
    el('p', 'Wander back through the five worlds at your own pace. Nothing here replays a mission, changes an answer or touches your ending.'),
  );
  if (summary) screen.append(el('p', summary, { id: 'revisit-summary', role: 'status' }));
  if (partnerNotice) screen.append(partnerNotice);
  const list = el('ul', undefined, { class: 'revisit-list' });
  for (const row of rows) {
    const item = el('li', undefined, { class: 'revisit-item', id: `revisit-item-${row.mission}` });
    const text = el('div', undefined, { class: 'revisit-text' });
    text.append(
      el('h3', `Mission ${row.mission}: ${row.title}`),
      el('p', row.status ?? row.label, { id: `revisit-count-${row.mission}` }),
    );
    const open = el('button', 'Explore', { type: 'button', id: `revisit-open-${row.mission}`, class: 'revisit-open', 'aria-label': `Explore ${row.title}. ${row.status ?? row.label}` });
    open.disabled = !row.open;
    on(open, 'click', () => handlers.onOpen(row.mission));
    item.append(text, open);
    list.append(item);
  }
  const back = el('button', 'Back to the ship', { type: 'button', id: 'revisit-back' });
  on(back, 'click', () => handlers.onBack());
  screen.append(list, back);
  return screen;
}
