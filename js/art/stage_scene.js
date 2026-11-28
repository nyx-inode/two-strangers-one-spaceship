// Cheap themed scene art for the mission stage: a window frame plus a horizon silhouette per mission.
// Built only through svg(). Colours come from CSS classes (css/stage.css) so the theme variables drive them.
import { svg } from '../svg.js';

const W = 320;
const H = 120;

// Horizon silhouettes, one per mission theme. Mission 0/invalid gets the neutral planet arc.
function horizon(number, s) {
  switch (number) {
    case 1: // contact: a ringed planet rising over a ridge
      return [
        s('circle', { class: 'scene-body', cx: 220, cy: 62, r: 30 }),
        s('ellipse', { class: 'scene-ring', cx: 220, cy: 62, rx: 50, ry: 8, fill: 'none', 'stroke-width': 3 }),
        s('path', { class: 'scene-ground', d: `M0 ${H} L0 98 Q70 84 140 100 T${W} 96 L${W} ${H} Z` }),
      ];
    case 2: // translation: signal waves over a calm horizon
      return [
        s('path', { class: 'scene-wave', d: 'M30 56 Q55 36 80 56 T130 56 T180 56 T230 56 T280 56', fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round' }),
        s('path', { class: 'scene-wave', d: 'M50 74 Q75 58 100 74 T150 74 T200 74 T250 74', fill: 'none', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.6 }),
        s('path', { class: 'scene-ground', d: `M0 ${H} L0 104 Q160 92 ${W} 104 L${W} ${H} Z` }),
      ];
    case 3: // heist: angular vault skyline
      return [
        s('polygon', { class: 'scene-ground', points: `0,${H} 0,92 30,92 30,70 62,70 62,86 96,86 96,58 132,58 132,90 170,90 170,74 210,74 210,94 250,94 250,66 290,66 290,88 ${W},88 ${W},${H}` }),
        s('circle', { class: 'scene-body', cx: 250, cy: 36, r: 12 }),
      ];
    case 4: // memory: crescent moon with scattered dots
      return [
        s('path', { class: 'scene-body', d: 'M200 28 A28 28 0 1 0 226 78 A22 22 0 1 1 200 28 Z' }),
        s('circle', { class: 'scene-dot', cx: 70, cy: 36, r: 2.5 }),
        s('circle', { class: 'scene-dot', cx: 110, cy: 54, r: 1.8 }),
        s('circle', { class: 'scene-dot', cx: 150, cy: 30, r: 2.2 }),
        s('path', { class: 'scene-ground', d: `M0 ${H} L0 100 Q80 90 160 102 T${W} 98 L${W} ${H} Z` }),
      ];
    case 5: // destination: a large glowing world and a distant sun
      return [
        s('circle', { class: 'scene-body', cx: 160, cy: 150, r: 92 }),
        s('circle', { class: 'scene-dot', cx: 262, cy: 34, r: 10 }),
        s('circle', { class: 'scene-halo', cx: 262, cy: 34, r: 18, fill: 'none', 'stroke-width': 2 }),
      ];
    default:
      return [s('circle', { class: 'scene-body', cx: 160, cy: 160, r: 80 })];
  }
}

/** Window-framed scene for a mission number (1-5). Any other value gives the neutral scene. */
export function buildStageScene(missionNumber, doc = globalThis.document) {
  const s = (tag, attrs, children = []) => svg(tag, attrs, children, doc);
  const number = Number.isInteger(missionNumber) && missionNumber >= 1 && missionNumber <= 5 ? missionNumber : 0;
  return s('svg', {
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: 'xMidYMid slice',
    'aria-hidden': 'true',
    focusable: 'false',
    class: 'stage-scene-art',
  }, [
    ...horizon(number, s),
    // Window frame and mullions on top of the view.
    s('rect', { class: 'scene-frame', x: 3, y: 3, width: W - 6, height: H - 6, rx: 14, fill: 'none', 'stroke-width': 6 }),
    s('line', { class: 'scene-frame', x1: W / 2, y1: 4, x2: W / 2, y2: H - 4, 'stroke-width': 3, opacity: 0.55 }),
  ]);
}
