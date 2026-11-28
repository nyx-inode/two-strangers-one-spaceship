// Captain's Quarters presentation helpers (SD-12, task 12.4). Pure: no DOM, no network, no storage, no game logic.
// Everything here only maps data the AIRLOCK view-model already exposes to copy, class names and tick counts.

export const QUARTERS_TITLE = "Captain's Quarters \u2014 After Hours";
export const QUARTERS_LINE = 'The crew is offline. The lights are low. One channel is still open.';
export const ADULT_NOTICE = 'This area is for adults only (18 or older). The questions are suggestive and playful, never graphic. Both of you must opt in, and either of you can lower the heat or end it at any time.';
export const AIRLOCK_BLURB = 'Seal an answer, guess your partner\u2019s, then depressurise together. Every match raises the pressure.';

/** One line per level, shown next to the level name. Index 0 is level 1. */
export const LEVEL_BLURBS = [
  'Warm-up questions you can answer with a straight face.',
  'Curious and a little flirtatious.',
  'Bolder and more personal. Blushing is allowed.',
  'Suggestive and daring, never graphic. Only if you both want it.',
];

export const PRESSURE_MAX = 10;
export const RING_TICKS = 24;
export const BREATH_TICKS = 20;

const KNOWN_PHASES = new Set([
  'loading', 'denied', 'locked', 'start', 'consent', 'consent_waiting', 'transmission', 'sealing', 'waiting',
  'depressurise', 'reveal', 'closing',
]);

/** The Quarters entry exists for completed rooms only (the server enforces the same rule). */
export function quartersEntryVisible(room) {
  return Boolean(room) && room.status === 'completed';
}

export const phaseClass = (phase) => `airlock-phase-${KNOWN_PHASES.has(phase) ? phase : 'loading'}`;

/** 'reduced' when the view reports reduced motion, otherwise 'full'. CSS also honours the media query on its own. */
export const motionState = (view) => (view?.reducedMotion ? 'reduced' : 'full');

export const levelBlurb = (level) => (Number.isInteger(level) && level >= 1 && level <= LEVEL_BLURBS.length ? LEVEL_BLURBS[level - 1] : '');

/** Number of lit gauge ticks for a pressure value, clamped to the gauge. */
export function pressureTicks(pressure) {
  const value = Number.isFinite(pressure) ? Math.round(pressure) : 0;
  return Math.min(PRESSURE_MAX, Math.max(0, value));
}

/** Number of lit countdown ticks for Hold Breath, clamped to 0..total. */
export function breathTicks(holdBreath) {
  if (!holdBreath || !Number.isFinite(holdBreath.remaining)) return 0;
  const total = Number.isFinite(holdBreath.total) && holdBreath.total > 0 ? holdBreath.total : BREATH_TICKS;
  const share = Math.min(1, Math.max(0, holdBreath.remaining / total));
  return Math.round(share * BREATH_TICKS);
}

const PHASE_LABEL = {
  start: 'The airlock', consent: 'Consent', consent_waiting: 'Standing by', transmission: 'Transmission', sealing: 'Seal',
  waiting: 'Sealed', depressurise: 'Depressurise', reveal: 'Reveal', closing: 'Hatch sealed', locked: 'Locked',
};
const ROUND_PHASES = new Set(['sealing', 'waiting', 'depressurise', 'reveal']);

/** Visible heading for a phase, e.g. "Round 3 \u00b7 Seal". Empty while loading or denied. */
export function phaseHeading(view) {
  const label = PHASE_LABEL[view?.phase] || '';
  if (label && ROUND_PHASES.has(view.phase) && Number.isInteger(view.round?.number)) return `Round ${view.round.number} \u00b7 ${label}`;
  return label;
}

const REVEAL_LINE = {
  match: 'A match. The pressure rises.',
  miss: 'A miss.',
  open: 'The black box opens.',
  sealed: 'The black box stays sealed.',
  pending: 'Opening the black box.',
  skipped: 'The hatch was sealed. Nothing was kept.',
};

/**
 * One sentence per phase for the polite live region. It depends only on the phase, the round number and the reveal outcome,
 * so it changes once per phase and never because of an animation or a keystroke.
 */
export function phaseAnnouncement(view) {
  if (!view) return '';
  const partner = view.partnerName || 'partner';
  const n = view.round?.number;
  switch (view.phase) {
    case 'loading': return 'Contacting the Quarters.';
    case 'denied': return 'This room is not available to you.';
    case 'locked': return 'The Quarters are still locked.';
    case 'start': return 'The airlock is closed. Open it when you are both ready.';
    case 'consent': return 'Consent. Confirm that you are 18 or older and choose a heat level.';
    case 'consent_waiting': return `You are in. Waiting for your ${partner} to opt in.`;
    case 'transmission': return 'The airlock is ready. Open a transmission.';
    case 'sealing': return view.holdBreath ? `Round ${n}. Hold your breath. This round is timed.` : `Round ${n}. A transmission has arrived. Seal your answer.`;
    case 'waiting': return `Round ${n}. Your answer is sealed. Waiting for your ${view.waitingFor || partner}.`;
    case 'depressurise': return 'Depressurising. The ship goes quiet.';
    case 'reveal': return `Round ${n}. ${REVEAL_LINE[view.reveal?.outcome] || 'Noted.'}`;
    case 'closing': return 'The session has ended and every answer is deleted.';
    default: return '';
  }
}
