// PROP-02 prototype: manifest for the raster ELYSIUM artwork in assets/elysium/. Pure data and selection, no DOM.
// The overlays are derived from the 1881x836 master (not independent depth layers). The mobile base is an art-directed
// crop that is not centred on the master, so only the alignment-agnostic mist overlay is used on small screens.
export const ART_DIR = 'assets/elysium/';
export const ART_FILES = Object.freeze({
  desktop: 'elysium_desktop.webp', tablet: 'elysium_tablet.webp', mobile: 'elysium_mobile.webp',
  mist: 'mist_overlay.webp', glow: 'bioluminescent_points.webp', foreground: 'foreground_edges.webp',
});
export const ART_BYTES = Object.freeze({
  desktop: 327430, tablet: 160366, mobile: 68274, mist: 22898, glow: 17352, foreground: 142342,
});
/** Breakpoints (CSS px) used by the <picture> sources. */
export const ART_MEDIA = Object.freeze({ mobile: '(max-width: 600px)', tablet: '(max-width: 1100px)' });
/** Overlays in paint order. `wide` overlays share the master's framing and are hidden on mobile. */
export const ART_OVERLAYS = Object.freeze([
  Object.freeze({ id: 'mist', file: ART_FILES.mist, depth: 0.5, wide: false }),
  Object.freeze({ id: 'glow', file: ART_FILES.glow, depth: 0.7, wide: true }),
  Object.freeze({ id: 'foreground', file: ART_FILES.foreground, depth: 0.95, wide: true }),
]);
export const artUrl = (key) => `${ART_DIR}${ART_FILES[key]}`;
/** Bytes a viewport of this width downloads for the artwork (base plus overlays that are shown). */
export function artBytesFor(width) {
  const base = width <= 600 ? 'mobile' : width <= 1100 ? 'tablet' : 'desktop';
  const overlays = width <= 600 ? ['mist'] : ['mist', 'glow', 'foreground'];
  return [base, ...overlays].reduce((sum, key) => sum + ART_BYTES[key], 0);
}
/** Prototype switch: the stage asks for the raster art only while this is on. The procedural world is the fallback and stays intact. */
let artEnabled = true;
export const isArtEnabled = () => artEnabled;
export function setArtEnabled(on) { artEnabled = Boolean(on); }
/** PROP-02 Stage-1: the one-waterfall + planet compositing proof overlay (opt-in; off by default, approval pending). */
let motionProof = false;
export const isMotionProof = () => motionProof;
export function setMotionProof(on) { motionProof = Boolean(on); }
