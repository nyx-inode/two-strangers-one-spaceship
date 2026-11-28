// Captain's Quarters shell (SD-12, task 12.4): the room entry, the 18+ notice, the After Hours hub and the shared ambience.
// Presentation only. Text goes in through el() (textContent); art comes from airlock_art.js (svg()); styles are in
// css/after_hours.css. No game logic lives here.
import { el, on } from '../render.js';
import { hatchSigil } from './airlock_art.js';
import {
  ADULT_NOTICE, AIRLOCK_BLURB, QUARTERS_LINE, QUARTERS_TITLE, quartersEntryVisible,
} from './quarters_view.js';

/**
 * Warm light pools, dust motes and a faint breathing glow: three decorative layers, three CSS loops in total.
 * The stable id lets mount() keep the node (and its running animations) across re-renders.
 */
export function quartersAmbience() {
  const box = el('div', undefined, { id: 'quarters-ambience', class: 'quarters-ambience', 'aria-hidden': 'true' });
  box.append(
    el('div', undefined, { class: 'q-pools' }),
    el('div', undefined, { class: 'q-motes' }),
    el('div', undefined, { class: 'q-breathe' }),
  );
  return box;
}

/**
 * Pauses the ambience while the tab is hidden by setting data-quarters-paused on <body> (CSS pauses the loops).
 * Safe to call more than once. Returns an unbind function.
 */
export function bindQuartersPause(doc = globalThis.document) {
  if (!doc?.addEventListener) return () => {};
  const sync = () => { doc.body?.setAttribute('data-quarters-paused', doc.hidden ? 'true' : 'false'); };
  doc.addEventListener('visibilitychange', sync);
  sync();
  return () => doc.removeEventListener?.('visibilitychange', sync);
}

/**
 * The entry point inside a completed room, or null for any other room. It states the 18+ nature up front and links to the hub;
 * the notice screen itself comes first when the hub opens.
 */
export function buildQuartersEntry(state, { onEnter } = {}) {
  if (!quartersEntryVisible(state?.room)) return null;
  const box = el('section', undefined, { id: 'quarters-entry', class: 'quarters-entry', 'aria-labelledby': 'quarters-entry-title' });
  const text = el('div', undefined, { class: 'quarters-entry-text' });
  text.append(
    el('p', 'AFTER HOURS \u00b7 18+', { class: 'q-label' }),
    el('h2', QUARTERS_TITLE, { id: 'quarters-entry-title', class: 'quarters-entry-title' }),
    el('p', QUARTERS_LINE, { class: 'quarters-entry-line' }),
  );
  const button = el('button', 'Enter the Quarters', { type: 'button', id: 'open-after-hours', class: 'q-button q-button-primary', 'aria-label': `Enter the Captain's Quarters, After Hours, adults only. ${QUARTERS_LINE}` });
  on(button, 'click', () => onEnter?.());
  box.append(hatchSigil(), text, button);
  return box;
}

function shell(id, titleId, className) {
  return el('section', undefined, { id, class: `quarters ${className}`, 'aria-labelledby': titleId });
}

/** First screen of the Quarters: the 18+ notice, before anything else. Nothing about the games is shown yet. */
export function buildQuartersGate({ onConfirm, onBack } = {}) {
  const screen = shell('quarters-gate', 'quarters-title', 'quarters-gate');
  const confirm = el('button', 'I am 18 or older. Continue', { type: 'button', id: 'quarters-adult-confirm', class: 'q-button q-button-primary' });
  on(confirm, 'click', () => onConfirm?.());
  const leave = el('button', 'Not now. Back to the ship', { type: 'button', id: 'quarters-leave', class: 'q-button q-button-quiet' });
  on(leave, 'click', () => onBack?.());
  const actions = el('div', undefined, { class: 'q-actions' });
  actions.append(confirm, leave);
  const body = el('div', undefined, { class: 'q-page' });
  body.append(
    el('p', 'ADULTS ONLY \u00b7 18+', { class: 'q-label' }),
    el('h1', "The Captain's Quarters", { id: 'quarters-title', class: 'q-title', tabindex: '-1' }),
    el('p', ADULT_NOTICE, { id: 'quarters-notice', class: 'q-lede' }),
    actions,
  );
  screen.append(quartersAmbience(), body);
  return screen;
}

/** The After Hours hub. AIRLOCK is the only game; no placeholders for anything else. */
export function buildQuartersHub({ onPlay, onBack } = {}) {
  const screen = shell('quarters-hub', 'quarters-title', 'quarters-hub');
  const play = el('button', 'Play AIRLOCK', { type: 'button', id: 'quarters-play-airlock', class: 'q-button q-button-primary' });
  on(play, 'click', () => onPlay?.());
  const back = el('button', 'Back to the Adventure Journal', { type: 'button', id: 'quarters-back', class: 'q-button q-button-quiet', 'aria-label': 'Back to the ship and the Adventure Journal' });
  on(back, 'click', () => onBack?.());
  const card = el('article', undefined, { id: 'quarters-game-airlock', class: 'quarters-game', 'aria-labelledby': 'quarters-game-title' });
  const copy = el('div', undefined, { class: 'quarters-game-copy' });
  copy.append(
    el('h2', 'AIRLOCK', { id: 'quarters-game-title', class: 'quarters-game-title' }),
    el('p', AIRLOCK_BLURB, { class: 'quarters-game-blurb' }),
    el('p', 'Two players \u00b7 asynchronous \u00b7 you choose the heat together', { class: 'q-label' }),
  );
  card.append(hatchSigil(), copy, play);
  const body = el('div', undefined, { class: 'q-page' });
  body.append(
    el('p', 'AFTER HOURS \u00b7 18+', { class: 'q-label' }),
    el('h1', "The Captain's Quarters", { id: 'quarters-title', class: 'q-title', tabindex: '-1' }),
    el('p', QUARTERS_LINE, { class: 'q-lede' }),
    card,
  );
  const row = el('div', undefined, { class: 'q-actions' });
  row.append(back);
  body.append(row);
  screen.append(quartersAmbience(), body);
  return screen;
}
