// PROP-03 Ship's Log treasure chest (local demonstration). Closed by default; the player opens it from the log. Per-player and
// presentational only: no API call, no Realtime, no persistence. The lid is CSS 3D (transform and opacity only).
import { el, on } from './render.js';
import { buildTreasureArt, buildTreasureSprite, buildChestEmblem } from './art/treasure_art.js';
import { demoFound } from './treasure_demo.js';
import { physicalTreasureById } from './content/treasures.js';
import {
  initialChest, openChest, finishOpen, closeChest, finishClose, resetChest, selectTreasure, deselectTreasure, escapeChest,
  summary, compartments, inspection, isStageShown, OPEN_MS, CLOSE_MS,
} from './treasure_chest_view.js';

/** Keepsakes section: the six outcome-earned collectibles, shown inside the chest below the treasure hunt. Plain text only. */
export function buildKeepsakes(doc, keepsakes) {
  const got = keepsakes.filter((item) => item.collected).length;
  const section = el('section', undefined, { class: 'chest-keepsakes', 'aria-label': 'Keepsakes' });
  section.append(el('h4', `Keepsakes (${got} of ${keepsakes.length})`, { class: 'chest-keepsakes-title' }));
  section.append(el('p', 'Earned from mission outcomes, kept alongside the treasure hunt.', { class: 'chest-keepsakes-note' }));
  const list = el('ul', undefined, { class: 'chest-keepsakes-list' });
  keepsakes.forEach((item) => {
    const row = el('li', undefined, { class: item.collected ? 'collected' : 'missing' });
    row.append(
      el('strong', item.name),
      el('span', item.collected ? ' (collected)' : ' (not found yet)'),
      el('p', item.description),
    );
    list.append(row);
  });
  section.append(list);
  return section;
}

/** Chest picture for a catalogue treasure: the treasure art itself, or (promoted treasures) the existing sprite with the chest sizing class. */
export function artFor(code, scope, doc) {
  const a = physicalTreasureById(code)?.art;
  if (a?.kind !== 'sprite') return buildTreasureArt(code, scope, doc);
  const sprite = buildTreasureSprite(a.code, `chest-${scope}-${code}`, doc);
  sprite.setAttribute('class', `treasure-art treasure-art-${code}`);
  return sprite;
}
/** Pure DOM builder. view: { phase, selected, found[], keepsakes[] }, handlers: { onOpen, onClose, onSelect, onBack, onEscape }. */
export function buildChest(doc, view, handlers) {
  const sum = summary(view.found);
  const keepsakes = Array.isArray(view.keepsakes) ? view.keepsakes : [];
  const box = el('section', undefined, { id: 'treasure-chest', class: 'treasure-chest', 'data-phase': view.phase, 'aria-label': 'Treasure Chest' });
  box.append(el('h3', 'Treasure Chest', { class: 'chest-title' }));
  box.append(el('p', sum.label, { class: 'chest-count', id: 'chest-count' }));
  box.append(el('p', 'Demonstration data for the treasure hunt in this prototype: not saved, not shared with your partner. Keepsakes below come from your real mission outcomes.', { class: 'chest-demo' }));
  if (!isStageShown(view)) {
    // Closed: a compact chest you can pick up and open. Lid and body are decorative; the button carries the name.
    const preview = el('button', undefined, {
      type: 'button', id: 'chest-open', class: 'chest-preview', 'aria-label': `Open the Treasure Chest. ${sum.label}.`,
    });
    const lid = el('span', undefined, { class: 'chest-preview-lid', 'aria-hidden': 'true' });
    lid.append(buildChestEmblem(doc));
    preview.append(lid, el('span', undefined, { class: 'chest-preview-body', 'aria-hidden': 'true' }), el('span', 'Open', { class: 'chest-preview-cta' }));
    on(preview, 'click', () => handlers.onOpen());
    box.append(preview);
    if (keepsakes.length) box.append(buildKeepsakes(doc, keepsakes));
    return box;
  }
  const stage = el('div', undefined, { class: 'chest-stage', 'data-phase': view.phase });
  on(stage, 'keydown', (event) => { if (event.key === 'Escape') { event.preventDefault(); handlers.onEscape(); } });
  const chest = el('div', undefined, { class: 'chest' });
  chest.append(el('div', undefined, { class: 'chest-glow', 'aria-hidden': 'true' }));
  const tray = el('div', undefined, { class: 'chest-tray', role: 'group', 'aria-label': 'Treasure compartments' });
  for (const c of compartments(view.found)) {
    if (c.found) {
      const slot = el('button', undefined, { type: 'button', id: `chest-slot-${c.code}`, class: 'chest-slot is-found', 'aria-label': c.label, 'aria-pressed': view.selected === c.code ? 'true' : 'false' });
      slot.append(artFor(c.code, 'slot', doc), el('span', c.name, { class: 'chest-slot-name' }));
      on(slot, 'click', () => handlers.onSelect(c.code));
      tray.append(slot);
    } else {
      const slot = el('div', undefined, { id: `chest-slot-${c.code}`, class: 'chest-slot is-empty', role: 'img', 'aria-label': c.label });
      slot.append(el('span', String(c.index), { class: 'chest-slot-number', 'aria-hidden': 'true' }));
      tray.append(slot);
    }
  }
  chest.append(tray);
  const lid = el('div', undefined, { class: 'chest-lid', 'aria-hidden': 'true' });
  const front = el('div', undefined, { class: 'chest-lid-face chest-lid-front' });
  front.append(buildChestEmblem(doc));
  lid.append(front, el('div', undefined, { class: 'chest-lid-face chest-lid-back' }));
  chest.append(lid, el('div', undefined, { class: 'chest-body', 'aria-hidden': 'true' }));
  stage.append(chest);
  const info = inspection(view.selected, view.found);
  if (info) {
    const panel = el('div', undefined, { id: 'chest-inspect', class: 'chest-inspect', role: 'region', 'aria-label': `${info.name}, inspection` });
    const art = el('div', undefined, { class: 'chest-inspect-art' });
    art.append(artFor(info.code, 'inspect', doc));
    const text = el('div', undefined, { class: 'chest-inspect-text' });
    text.append(
      el('h4', info.name, { class: 'chest-inspect-name' }),
      el('p', info.mission, { class: 'chest-inspect-mission' }),
    );
    if (info.description) text.append(el('p', info.description, { class: 'chest-inspect-desc' }));
    if (info.aiLine) text.append(el('p', `Ship's AI: ${info.aiLine}`, { class: 'chest-inspect-ai' }));
    const back = el('button', 'Back to the compartments', { type: 'button', id: 'chest-back', class: 'chest-button' });
    on(back, 'click', () => handlers.onBack());
    text.append(back);
    panel.append(art, text);
    stage.append(panel);
  }
  const close = el('button', 'Close the chest', { type: 'button', id: 'chest-close', class: 'chest-button' });
  on(close, 'click', () => handlers.onClose());
  stage.append(close);
  box.append(stage);
  if (keepsakes.length) box.append(buildKeepsakes(doc, keepsakes));
  return box;
}

/** Local controller. onChange re-renders the log. reducedMotion() makes opening and closing instant. */
export function createChest({ onChange, doc = globalThis.document, win = globalThis.window, reducedMotion = () => Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) }) {
  let state = initialChest();
  let timer = null;
  const stop = () => { if (timer) { clearTimeout(timer); timer = null; } };
  const set = (next) => { if (next !== state) { state = next; onChange?.(); } };
  const focusSoon = (id) => win?.requestAnimationFrame?.(() => doc.getElementById(id)?.focus?.());
  const api = {
    state: () => state,
    isOpen: () => isStageShown(state),
    open() {
      stop();
      if (state.phase !== 'closed') return;
      if (reducedMotion()) { set(finishOpen(openChest(state))); focusSoon('chest-close'); return; }
      set(openChest(state));
      focusSoon('chest-close');
      timer = setTimeout(() => { timer = null; set(finishOpen(state)); }, OPEN_MS);
    },
    close() {
      stop();
      if (state.phase !== 'open' && state.phase !== 'opening') return;
      if (reducedMotion()) { set(finishClose(closeChest(state))); focusSoon('chest-open'); return; }
      set(closeChest(state));
      timer = setTimeout(() => { timer = null; set(finishClose(state)); focusSoon('chest-open'); }, CLOSE_MS);
    },
    select(code) { set(selectTreasure(state, code, demoFound())); focusSoon('chest-back'); },
    back(code) { const was = state.selected; set(deselectTreasure(state)); if (was) focusSoon(`chest-slot-${was}`); },
    escape() { if (state.selected) api.back(); else api.close(); },
    /** Leave the log: drop everything without a render (the next visit starts closed). */
    reset() { stop(); state = resetChest(); },
    build(keepsakes = []) {
      return buildChest(doc, { ...state, found: demoFound(), keepsakes }, {
        onOpen: () => api.open(), onClose: () => api.close(), onSelect: (code) => api.select(code), onBack: () => api.back(), onEscape: () => api.escape(),
      });
    },
  };
  return api;
}
