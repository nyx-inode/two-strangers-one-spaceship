// Discreet background-music control for the lobby and mission screens. The button has a stable id, so a re-render replaces it
// without stacking listeners. Its text and aria-pressed come from the controller view (ambient_music.js). Text only, no markup strings.
import { el, on } from './render.js';

const ARIA_NAME = 'Background music';

function applyView(button, view) {
  button.textContent = view.label;
  button.setAttribute('aria-pressed', String(view.pressed));
  button.setAttribute('aria-label', ARIA_NAME);
  button.setAttribute('title', `${ARIA_NAME}: ${view.label}`);
  button.disabled = Boolean(view.disabled);
  button.className = `ambient-toggle is-${view.state}`;
}

/** Builds the toggle for one render. The click handler calls the singleton controller, which is never re-created. */
export function ambientToggle(music) {
  const button = el('button', '', { type: 'button', id: 'ambient-toggle' });
  applyView(button, music.view());
  on(button, 'click', () => music.toggle());
  return button;
}

/** Called by the controller on every state change. Updates whichever toggle is on screen; does nothing when none is. */
export function refreshAmbientToggle(view) {
  const button = document.getElementById('ambient-toggle');
  if (button) applyView(button, view);
}
