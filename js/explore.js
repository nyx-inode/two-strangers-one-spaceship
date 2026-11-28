// PROP-03 Mission 1 Explore Mode prototype: pure logic. No DOM, no API, no persistence. Default off.
import { spotsFor, spotById } from './content/treasures.js';
// PROP-03: the treasure hunt and chest are a shipped feature (on by default) so they are visible in a real room without a flag.
// `?explore=0` can turn them off for comparison. PROP-02 exterior scenes are a separate experimental flag (see elysium_assets.js).
let proto = true;
export const isExploreProto = () => proto;
export function setExploreProto(on) { proto = Boolean(on); }
/** True when Explore Mode may be offered: flag on, Mission 1, stationary (no journey), and the real panorama is showing. */
export function exploreAvailable({ missionNumber, journeyPhase, artOk }) {
  return proto && artOk === true && missionNumber === 1 && (journeyPhase === 'idle' || journeyPhase === undefined) && spotsFor(missionNumber).length > 0;
}
export const initialExplore = () => ({ open: false, openPhase: null, line: null, seen: [], found: [], last: {}, centred: false });
export const openExplore = (s, phase) => (s.open ? s : { ...s, open: true, openPhase: phase ?? null, line: null, centred: false });
export const closeExplore = (s) => (s.open || s.line ? { ...s, open: false, openPhase: null, line: null, centred: false } : s);
export const markCentred = (s) => (s.centred ? s : { ...s, centred: true });
export const clearLine = (s) => (s.line ? { ...s, line: null } : s);
/** The mission moved on (answered, revealed...) since Explore Mode opened: show a gentle nudge, never force a close. */
export const needsNudge = (s, phase) => s.open && s.openPhase !== null && phase !== s.openPhase;
/**
 * Discovering a hotspot. Herrings give the next of their lines (never the same line twice in a row). The genuine spot gives the
 * found line once, then an acknowledgement. Neither awards anything. Unknown ids and closed mode change nothing.
 */
export function pickSpot(s, mission, id) {
  const spot = spotById(mission, id);
  if (!s.open || !spot) return s;
  const seen = s.seen.includes(id) ? s.seen : [...s.seen, id];
  if (spot.kind === 'genuine') {
    const again = s.found.includes(id);
    return {
      ...s, seen, found: again ? s.found : [...s.found, id],
      line: { spotId: id, genuine: true, fresh: !again, treasure: spot.treasure ?? null, name: spot.name ?? '', text: again ? spot.againLine : spot.foundLine },
    };
  }
  const n = spot.lines.length;
  const prev = Object.hasOwn(s.last, id) ? s.last[id] : -1;
  const index = (prev + 1) % n;
  return { ...s, seen, last: { ...s.last, [id]: index }, line: { spotId: id, genuine: false, text: spot.lines[index] } };
}
/** Scroll position that shows the same view as the cockpit window (centred crop). */
export const centredScroll = (scrollWidth, clientWidth) => Math.max(0, Math.round((scrollWidth - clientWidth) / 2));
/** Mouse drag pans the other way to the pointer, clamped to the scrollable range. */
export function dragScroll(startLeft, startX, x, maxLeft) {
  return Math.min(Math.max(0, startLeft - (x - startX)), Math.max(0, maxLeft));
}
export const DRAG_THRESHOLD_PX = 5;
export const LINE_MS = 4500;
export const GENUINE_LINE_MS = 7000;
/** Width of the panorama frame for a pane: the cover width at the master's 2.25:1 ratio (never narrower than the pane). */
export const worldWidth = (paneW, paneH) => Math.max(paneW, paneH * 2.25);
/** Pan range in pixels. Zero when the pane is wider than the master's ratio. */
export const panRange = (paneW, paneH) => Math.max(0, Math.round(worldWidth(paneW, paneH) - paneW));

// ---- Camera (PROP-03 Stage 1) -------------------------------------------------------------------------------------------------
// A simulated 2.5D camera over one flat image: p is the pan fraction 0..1 across the pan range, z a gentle zoom. The world is
// translated and scaled so that its edges always stay outside the pane (see css/explore.css for the matching transform).
export const ZOOM_MIN = 1;
export const ZOOM_MAX = 1.15;
export const MASTER_W = 1881;
const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), hi);
export const initialCamera = () => ({ p: 0.5, z: 1 });
export const sameCamera = (a, b) => Math.abs(a.p - b.p) < 0.0004 && Math.abs(a.z - b.z) < 0.0004;
/** Camera that centres master pixel `focusX` (clamped to the pan range) at zoom `zoom`. */
export function cameraFor(focusX, zoom, paneW, paneH) {
  const R = panRange(paneW, paneH);
  const focusPx = (focusX / MASTER_W) * worldWidth(paneW, paneH);
  return { p: R > 0 ? clamp((focusPx - paneW / 2) / R, 0, 1) : 0.5, z: clamp(zoom, ZOOM_MIN, ZOOM_MAX) };
}
/** Exponential easing toward the target; snaps when close so the render loop can stop. rate is per second. */
export function stepCamera(cam, target, dtSec, rate = 6) {
  const k = 1 - Math.exp(-rate * Math.min(Math.max(dtSec, 0), 0.1));
  const next = { p: cam.p + (target.p - cam.p) * k, z: cam.z + (target.z - cam.z) * k };
  return sameCamera(next, target) ? { ...target } : next;
}
/** Mouse or touch drag: the world follows the pointer, so dragging right shows what is to the left. */
export function dragTarget(startP, dxPx, paneW, paneH, zoom) {
  const R = panRange(paneW, paneH);
  return R > 0 ? clamp(startP - dxPx / (R * zoom), 0, 1) : startP;
}
/** Keyboard intents: A/D and the arrow keys look around, PageUp/PageDown or [ and ] step between viewpoints. */
export function keyIntent(key) {
  switch (key) {
    case 'ArrowLeft': case 'a': case 'A': return { look: -1 };
    case 'ArrowRight': case 'd': case 'D': return { look: 1 };
    case 'PageUp': case '[': return { view: -1 };
    case 'PageDown': case ']': return { view: 1 };
    default: return null;
  }
}
/** A keyboard look step is a tenth of the pane width, expressed as a change in p. */
export function lookStep(dir, paneW, paneH, zoom) {
  const R = panRange(paneW, paneH);
  return R > 0 ? (dir * 0.1 * paneW) / (R * zoom) : 0;
}
export const nextPan = (p, delta) => clamp(p + delta, 0, 1);
/** Index of the viewpoint whose camera is closest to `cam` (pan and, weighted, zoom, so viewpoints that share a pan still differ). */
export function nearestViewpoint(views, cam, paneW, paneH) {
  let best = 0;
  let bestD = Infinity;
  views.forEach((v, i) => {
    const c = cameraFor(v.x, v.z, paneW, paneH);
    const d = Math.abs(c.p - cam.p) + 2 * Math.abs(c.z - cam.z);
    if (d < bestD - 1e-9) { best = i; bestD = d; }
  });
  return best;
}
export const stepViewpoint = (count, index, dir) => clamp(index + dir, 0, Math.max(0, count - 1));
/** Is a master pixel comfortably on screen (inner 80%) for this camera? Used to bring focused hotspots into view. */
export function spotVisible(cam, spotX, paneW, paneH) {
  const Wd = worldWidth(paneW, paneH);
  const R = panRange(paneW, paneH);
  const t = -cam.p * R * cam.z + (paneW / 2) * (1 - cam.z);
  const sx = t + cam.z * (spotX / MASTER_W) * Wd;
  return sx >= paneW * 0.1 && sx <= paneW * 0.9;
}
