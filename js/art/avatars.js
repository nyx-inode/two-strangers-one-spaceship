// Captain and Co-Pilot astronaut avatars, built only through the strict svg() helper. The art depends on the role alone,
// never on the viewer. All mood faces are present in the tree; CSS (css/avatars.css) shows one per data-mood, so a mood
// change is an attribute change and the idle animations keep running.
import { svg } from '../svg.js';

const PALETTE = {
  captain: { suit: '#ff6a3d', dark: '#b8381a', trim: '#ffd34d', hat: '#1b2a6b' },
  copilot: { suit: '#2de2d0', dark: '#139e92', trim: '#08102c', hat: '#08102c' },
};
const SHELL = '#eef2ff';
const VISOR = '#14204f';
const INK = '#ffffff';

function face(s) {
  const eyeOpen = s('g', { class: 'av-eyes av-eyes-open' }, [
    s('ellipse', { cx: 26.5, cy: 27, rx: 2.8, ry: 3.2, fill: INK }),
    s('ellipse', { cx: 37.5, cy: 27, rx: 2.8, ry: 3.2, fill: INK }),
    s('circle', { cx: 27, cy: 27.6, r: 1.3, fill: VISOR }),
    s('circle', { cx: 38, cy: 27.6, r: 1.3, fill: VISOR }),
  ]);
  const eyeSleep = s('g', { class: 'av-eyes av-eyes-sleep' }, [
    s('path', { d: 'M23.5 28 Q26.5 30.5 29.5 28', fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
    s('path', { d: 'M34.5 28 Q37.5 30.5 40.5 28', fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
  ]);
  const mouth = (cls, d, extra = {}) => s('path', { class: `av-mouth ${cls}`, d, fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round', ...extra });
  return [
    eyeOpen,
    eyeSleep,
    mouth('av-mouth-smile', 'M28 33.5 Q32 36.5 36 33.5'),
    mouth('av-mouth-flat', 'M29 34.5 L35 34.5'),
    s('path', { class: 'av-mouth av-mouth-open', d: 'M27.5 33 Q32 40 36.5 33 Z', fill: INK }),
    mouth('av-mouth-zz', 'M30 34.5 Q32 35.5 34 34.5'),
  ];
}

function captainExtras(s, p) {
  return [
    // Raised brow for a confident look, then the peaked cap with a gold band and badge.
    s('path', { class: 'av-brow', d: 'M34 22.5 Q37.5 20.5 41 22.5', fill: 'none', stroke: INK, 'stroke-width': 1.5, 'stroke-linecap': 'round' }),
    s('path', { d: 'M17.5 16 Q32 2.5 46.5 16 L46.5 19.5 L17.5 19.5 Z', fill: p.hat }),
    s('rect', { x: 17.5, y: 16.5, width: 29, height: 3, fill: p.trim }),
    s('path', { d: 'M32 6.5 L33.4 9.2 L36.4 9.6 L34.2 11.6 L34.8 14.5 L32 13 L29.2 14.5 L29.8 11.6 L27.6 9.6 L30.6 9.2 Z', fill: p.trim }),
    // Epaulettes.
    s('rect', { x: 14, y: 45, width: 9, height: 4, rx: 1.5, fill: p.trim }),
    s('rect', { x: 41, y: 45, width: 9, height: 4, rx: 1.5, fill: p.trim }),
  ];
}

function copilotExtras(s, p, suit) {
  return [
    // Antenna with a wobbling tip, headset band, ear cups and a mic boom.
    s('g', { class: 'av-antenna' }, [
      s('line', { x1: 32, y1: 10, x2: 32, y2: 3.5, stroke: p.dark, 'stroke-width': 1.6, 'stroke-linecap': 'round' }),
      s('circle', { cx: 32, cy: 3, r: 2.2, fill: suit }),
    ]),
    s('path', { d: 'M15.5 27 Q15.5 8.5 32 8.5 Q48.5 8.5 48.5 27', fill: 'none', stroke: p.hat, 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    s('rect', { x: 12.5, y: 23.5, width: 5, height: 9, rx: 2.5, fill: p.hat }),
    s('rect', { x: 46.5, y: 23.5, width: 5, height: 9, rx: 2.5, fill: p.hat }),
    s('path', { d: 'M49 31 Q49 38 41.5 38.5', fill: 'none', stroke: p.hat, 'stroke-width': 1.5, 'stroke-linecap': 'round' }),
    s('circle', { cx: 40.5, cy: 38.5, r: 1.6, fill: p.hat }),
    // Nervous sweat drop, shown only while thinking.
    s('path', { class: 'av-sweat', d: 'M45 17 Q47.4 21 45 22.5 Q42.6 21 45 17 Z', fill: '#7fd4ff' }),
  ];
}

export function buildAvatar(role, doc = globalThis.document) {
  const p = PALETTE[role];
  if (!p) throw new TypeError(`avatar: unknown role ${String(role)}`);
  const s = (tag, attrs, kids = []) => svg(tag, attrs, kids, doc);
  const figure = s('g', { class: 'av-figure' }, [
    s('path', { d: 'M13 63 C13 49 21 42.5 32 42.5 C43 42.5 51 49 51 63 Z', fill: p.suit }),
    s('path', { d: 'M27 44 L32 49 L37 44', fill: 'none', stroke: p.dark, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
    s('rect', { x: 27.5, y: 52, width: 9, height: 5, rx: 1.5, fill: p.dark }),
    s('circle', { cx: 32, cy: 26, r: 17, fill: SHELL, stroke: p.dark, 'stroke-width': 1.5 }),
    s('ellipse', { cx: 32, cy: 27.5, rx: 13.5, ry: 11.5, fill: VISOR }),
    s('path', { d: 'M22.5 22 Q25 19 29 18.5', fill: 'none', stroke: '#8aa0ff', 'stroke-width': 1.4, 'stroke-linecap': 'round', opacity: 0.7 }),
    ...face(s),
    ...(role === 'captain' ? captainExtras(s, p) : copilotExtras(s, p, p.suit)),
    s('text', { class: 'av-zzz', x: 47, y: 14, 'font-size': 9, fill: INK }, ['z']),
  ]);
  return s('svg', {
    viewBox: '0 0 64 64', width: 64, height: 64, id: `avatar-${role}`,
    class: `avatar-art avatar-${role}`, 'aria-hidden': 'true', focusable: 'false',
  }, [figure]);
}

/**
 * One seat: container (accessible name), aria-hidden art, visible name and badge. Structure is identical on every render.
 * `seat` comes from seatViews(). Non-interactive: no tabindex, no handlers.
 */
export function buildSeat(seat, doc = globalThis.document) {
  const make = (tag, text, attrs) => {
    const node = doc.createElement(tag);
    if (text !== undefined) node.textContent = text;
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  };
  const root = make('span', undefined, {
    id: seat.id,
    class: `stage-seat seat-${seat.role} avatar-seat mood-${seat.mood}${seat.isYou ? ' seat-you' : ''}`,
    role: 'group',
    'aria-label': seat.status,
    'data-mood': seat.mood,
  });
  root.append(
    make('span', undefined, { class: 'avatar-frame', 'aria-hidden': 'true' }),
    make('span', seat.isYou ? `${seat.name} (you)` : seat.name, { class: 'seat-name', 'aria-hidden': 'true' }),
    make('span', seat.badge, { class: 'seat-badge', 'aria-hidden': 'true' }),
  );
  root.childNodes[0].append(buildAvatar(seat.role, doc));
  return root;
}
