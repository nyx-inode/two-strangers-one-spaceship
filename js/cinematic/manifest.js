// SD-11 Phase 1: season-aware manifest for the cinematic travel and ending videos and their destination frames.
// Pure data and lookups, no DOM, no network. Nothing here computes an ending; the server's rooms.ending_code is the only source.
// Frame provenance (source video, frame index, timestamp, encoding, size) is in assets/elysium/destinations/frames.json.
export const ASSET_ROOT = 'assets/';
export const DESTINATION_DIR = `${ASSET_ROOT}elysium/destinations/`;
/** Directory names on disk. The transition directory really ends in a space ('assets/Transitions /'). */
export const TRANSITION_DIR = `${ASSET_ROOT}Transitions /`;
export const ENDING_DIR = `${ASSET_ROOT}Ending Animations/`;

// All eight clips share this timing (probed with AVFoundation): 24 fps, 190 video frames, container 7.929 s.
// endTimeMs is the presentation time of the last video frame (index 189). The destination image is that exact frame.
const CLIP_DURATION_MS = 7929;
const CLIP_END_MS = 7875;

const dest = (file) => `${DESTINATION_DIR}${file}`;
const frozen = (o) => Object.freeze(o);
const size = (width, height) => frozen({ width, height });
const transition = (file, width, height) => frozen({
  src: `${TRANSITION_DIR}${file}`, durationMs: CLIP_DURATION_MS, endTimeMs: CLIP_END_MS, size: size(width, height),
});
const mission = (environmentImage, environmentSize, incomingTransition, fallbackImage, ambientPreset = null) => frozen({
  environmentImage, environmentSize, incomingTransition,
  ambientPreset, // 11.4: id in js/cinematic/ambient_presets.js
  fallback: frozen({ image: fallbackImage, painterId: 'elysium' }), // painterId = existing ELYSIUM canvas/SVG fallback (js/elysium_ui.js)
});

/** Season registry. Add seasons 2-5 here with their own real assets; do not add placeholder entries. */
export const SEASONS = frozen({
  elysium: frozen({
    id: 'elysium',
    missions: frozen({
      // Mission 1 is the original bioluminescent night panorama used by Explore Mode. The extracted arrival frame is
      // retained in assets for provenance, but must not replace the established opening view.
      1: mission(`${ASSET_ROOT}elysium/elysium_desktop.webp`, size(1881, 836), null, `${ASSET_ROOT}elysium/elysium_desktop.webp`, 'elysium-1'),
      2: mission(dest('02_waterfall_approach.webp'), size(1280, 720), transition('travel_01_02.mp4', 1280, 720), `${ASSET_ROOT}elysium/scenes/02_waterfall_approach.webp`, 'elysium-2'),
      3: mission(dest('03_ancient_treeline.webp'), size(1920, 1080), transition('travel_02_03.mp4', 1920, 1080), `${ASSET_ROOT}elysium/scenes/03_ancient_treeline.webp`, 'elysium-3'),
      4: mission(dest('04_planet_vista.webp'), size(1920, 1080), transition('travel_03_04.mp4', 1920, 1080), `${ASSET_ROOT}elysium/scenes/04_planet_vista.webp`, 'elysium-4'),
      5: mission(dest('05_deep_forest_sanctuary.webp'), size(1920, 1080), transition('travel_04_05.mp4', 1920, 1080), `${ASSET_ROOT}elysium/scenes/05_deep_forest_sanctuary.webp`, 'elysium-5'),
    }),
  }),
});

const ending = (file, restingFile, ambientPreset) => frozen({
  src: `${ENDING_DIR}${file}`, durationMs: CLIP_DURATION_MS, endTimeMs: CLIP_END_MS,
  restingImage: dest(restingFile), size: size(1280, 720), ambientPreset, // 11.5: ending-* ids in ambient_presets.js
});
/** Ending cinematics, independent of seasons. Keys are the server ending IDs (rooms.ending_code), mapped explicitly. */
export const ENDINGS = frozen({
  starlight_synchrony: ending('Starlight Synchrony.mp4', 'ending_starlight_synchrony.webp', 'ending-starlight_synchrony'),
  glorious_detour: ending('Glorious Detour.mp4', 'ending_glorious_detour.webp', 'ending-glorious_detour'),
  beautifully_unqualified: ending('Beautifully Unqualified.mp4', 'ending_beautifully_unqualified.webp', 'ending-beautifully_unqualified'),
  questionable_success: ending('Questionable Success.mp4', 'ending_questionable_success.webp', 'ending-questionable_success'),
});

const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const missionEntry = (season, missionNumber) => {
  if (typeof season !== 'string' || !own(SEASONS, season)) return null;
  if (!Number.isInteger(missionNumber) || !own(SEASONS[season].missions, missionNumber)) return null;
  return SEASONS[season].missions[missionNumber];
};

/** Environment (destination frame) data for a mission, or null for an unknown season or mission. */
export function environmentFor(season, missionNumber) {
  const m = missionEntry(season, missionNumber);
  return m ? frozen({ image: m.environmentImage, size: m.environmentSize, ambientPreset: m.ambientPreset, fallback: m.fallback }) : null;
}
/** The video that leads INTO a mission, or null (mission 1, unknown inputs). */
export function transitionInto(season, missionNumber) {
  return missionEntry(season, missionNumber)?.incomingTransition ?? null;
}
/** Ending cinematic for a server ending code, or null for anything unknown. Never derives an ending. */
export function endingCinematic(endingCode) {
  return typeof endingCode === 'string' && own(ENDINGS, endingCode) ? ENDINGS[endingCode] : null;
}

/** Encode each path segment for use as a <video src> / image URL (spaces, trailing-space directory). Slashes stay separators. */
export function safeAssetUrl(path) {
  if (typeof path !== 'string' || path === '' || path.startsWith('/') || /(^|\/)\.\.?(\/|$)/.test(path) || /[\\:?#]/.test(path)) return null;
  return path.split('/').map((segment) => encodeURIComponent(segment)).join('/');
}
