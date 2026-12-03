// SD-11 Phase 5: DOM glue for the ending cinematic. Thin adapters (reusing the 11.3 video/scene/audio adapters), the persistent ending
// overlay (dark tint veil + presentation + 'Skip cinematic'), and data-ending attributes on <body> and #scene-shell for css/ending.css.
// All lifecycle decisions live in ending_controller.js. The overlay is created once and sits outside every mount() tree, so
// re-renders cannot restart it. Text is set with textContent only, once, from the existing getEnding() strings.
import { createEndingController } from './ending_controller.js';
import { createVideoAdapter, createSceneAdapter, decodeImage, audioPrefs } from './travel_ui.js';
import { getEnding } from '../content/endings.js';

const EXTERNAL_PHASES = new Set(['loading', 'playing', 'settling', 'resting']);
const SKIP_PHASES = new Set(['hud-out', 'cockpit-out', 'loading', 'playing']);
const SUSPEND_PHASES = new Set(['loading', 'playing', 'settling']);

function make(doc, tag, attrs = {}, text) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * options: shell, audio (terminal audio or null), ambient, doc, win, storage, onJournal(), anchor (node the overlay is inserted before).
 */
export function createEndingUi(options) {
  const { shell } = options;
  const doc = options.doc ?? globalThis.document;
  const win = options.win ?? globalThis.window;
  const body = doc.body;

  const overlay = make(doc, 'div', { id: 'ending-overlay', class: 'ending-overlay', 'data-phase': 'idle', 'data-step': '0', 'data-instant': 'false', hidden: '' });
  const veil = make(doc, 'div', { id: 'ending-veil', class: 'ending-veil', 'aria-hidden': 'true' });
  const card = make(doc, 'section', { id: 'ending-card', class: 'ending-card', 'aria-labelledby': 'ending-heading' });
  const copy = make(doc, 'div', { id: 'ending-copy', class: 'ending-copy', 'aria-live': 'polite', 'aria-atomic': 'false' });
  const heading = make(doc, 'h2', { id: 'ending-heading', class: 'ending-title', tabindex: '-1' });
  const destination = make(doc, 'p', { id: 'ending-destination', class: 'ending-destination' });
  const text = make(doc, 'p', { id: 'ending-text', class: 'ending-text' });
  copy.append(heading, destination, text);
  const actions = make(doc, 'div', { id: 'ending-actions', class: 'ending-actions' });
  const journal = make(doc, 'button', { id: 'ending-journal-offer', type: 'button', class: 'ending-journal' }, 'Open the Adventure Journal');
  actions.appendChild(journal);
  // 13.3 step 2: an optional second action. It only navigates (Revisit Explored Worlds); it never touches the cinematic.
  const revisit = options.onRevisit
    ? make(doc, 'button', { id: 'ending-revisit', type: 'button', class: 'ending-journal ending-revisit' }, 'Revisit Explored Worlds')
    : null;
  if (revisit) actions.appendChild(revisit);
  card.append(copy, actions);
  overlay.append(veil, card);
  if (options.anchor?.parentNode) options.anchor.parentNode.insertBefore(overlay, options.anchor);
  else body.appendChild(overlay);

  const skipButton = make(doc, 'button', { type: 'button', id: 'skip-ending', class: 'skip-travel skip-ending', 'aria-label': 'Skip cinematic', hidden: '' }, 'Skip cinematic');
  body.appendChild(skipButton);

  let staged = false;
  let copyFor = null;
  const fillCopy = (code) => {
    if (copyFor === code) return;
    const ending = getEnding(code);
    if (!ending) return;
    copyFor = code;
    heading.textContent = ending.title;
    destination.textContent = `Destination: ${ending.destination}`;
    text.textContent = ending.text;
  };
  const refreshVisibility = () => {
    const show = staged && controller.phase() !== 'idle';
    if (show) overlay.removeAttribute('hidden'); else overlay.setAttribute('hidden', '');
    return show;
  };
  const focusHeading = () => { try { heading.focus({ preventScroll: true }); } catch { /* ignore */ } };

  const controller = createEndingController({
    video: createVideoAdapter(shell.getVideoSlot(), win, { beforeSound: options.beforeSound }),
    scene: createSceneAdapter(shell, win),
    loadImage: (url) => decodeImage(url, win),
    audio: audioPrefs(options.audio ?? null, win),
    setTimeout: (fn, ms) => win.setTimeout(fn, ms),
    clearTimeout: (id) => win.clearTimeout(id),
    now: () => (win.performance?.now ? win.performance.now() : Date.now()),
    storage: options.storage ?? (() => { try { return win.localStorage; } catch { return null; } })(),
    reducedMotion: () => Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    hidden: () => Boolean(doc.hidden),
    canStart: () => staged,
    onPhase: (phase, info) => {
      if (phase === 'idle') {
        body.removeAttribute('data-ending'); shell.root.removeAttribute('data-ending');
        copyFor = null; heading.textContent = ''; destination.textContent = ''; text.textContent = '';
      } else {
        body.setAttribute('data-ending', phase); shell.root.setAttribute('data-ending', phase);
      }
      // One #journal-offer at a time: the mission HUD renders its own while no ending owns the view.
      journal.setAttribute('id', phase === 'idle' ? 'ending-journal-offer' : 'journal-offer');
      overlay.setAttribute('data-phase', phase);
      overlay.setAttribute('data-instant', info?.instant ? 'true' : 'false');
      shell.setMode(EXTERNAL_PHASES.has(phase) ? 'external' : 'cockpit');
      try { options.ambient?.setSuspended(SUSPEND_PHASES.has(phase)); } catch { /* decorative */ }
      if (SKIP_PHASES.has(phase)) skipButton.removeAttribute('hidden'); else skipButton.setAttribute('hidden', '');
      if (phase === 'resting' && info?.code) fillCopy(info.code); // content is in the DOM at once; the steps only change opacity
      if (refreshVisibility() && phase === 'resting') focusHeading();
      try { options.onChange?.(phase, info); } catch { /* presentation only */ }
    },
    onStep: (n) => { overlay.setAttribute('data-step', String(n)); },
  });

  const onSkip = () => controller.skip();
  const onVis = () => controller.visibilityChanged(Boolean(doc.hidden));
  const onJournal = () => { try { options.onJournal?.(); } catch { /* ignore */ } };
  skipButton.addEventListener('click', onSkip);
  journal.addEventListener('click', onJournal);
  const onRevisit = () => { try { options.onRevisit?.(); } catch { /* ignore */ } };
  if (revisit) revisit.addEventListener('click', onRevisit);
  doc.addEventListener('visibilitychange', onVis);

  return {
    controller,
    overlay,
    skipButton,
    journalButton: journal,
    /** Called after every room mount: is a mission stage on screen? The overlay is shown only then (journal and log screens hide it). */
    setStaged(on) {
      const next = Boolean(on);
      const was = staged;
      staged = next;
      if (!next && controller.isBusy()) controller.interrupt();
      const shown = refreshVisibility();
      if (shown && !was && controller.phase() === 'resting') focusHeading();
    },
    setJournalEnabled(enabled) { journal.disabled = !enabled; if (revisit) revisit.disabled = !enabled; },
    destroy() {
      skipButton.removeEventListener('click', onSkip);
      journal.removeEventListener('click', onJournal);
      if (revisit) revisit.removeEventListener('click', onRevisit);
      doc.removeEventListener('visibilitychange', onVis);
      controller.reset();
      skipButton.remove?.();
      overlay.remove?.();
    },
  };
}
