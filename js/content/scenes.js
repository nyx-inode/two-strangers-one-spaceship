// PROP-02 exterior scene manifest. Five concept plates, one per mission, used as the mission backdrop behind the stationary
// cockpit. These are concept plates (exterior only, no cockpit frame), not final panoramas, and smaller than the master.
// Mission 1 keeps the approved original ELYSIUM panorama; scenes 2 to 5 use the new plates. Motion layers are applied ONLY as a
// highlight/cloud drift masked to the object already painted in the plate, never as a second object (the plates keep their baked
// waterfalls and planet; overlaying the isolated sprites would double them, see MOTION_INTEGRATION.md).
export const SCENE_DIR = 'assets/elysium/scenes/';
export const SCENES = Object.freeze({
  1: Object.freeze({ id: 'arrival', title: 'ELYSIUM Arrival', original: true }),
  2: Object.freeze({
    id: 'waterfall', title: 'Waterfall Approach', file: '02_waterfall_approach.webp', w: 841, h: 456, pos: '50% 42%',
    // A subtle falling-water highlight masked to the main cascade region of this plate (fraction of the plate box).
    water: Object.freeze([Object.freeze({ left: 34, top: 8, width: 30, height: 48, motion: 'water_motion_01.png', dur: 3.2 }),
      Object.freeze({ left: 58, top: 10, width: 18, height: 44, motion: 'water_motion_02.png', dur: 3.8 })]),
  }),
  3: Object.freeze({ id: 'treeline', title: 'Ancient Treeline', file: '03_ancient_treeline.webp', w: 545, h: 471, pos: '50% 45%' }),
  4: Object.freeze({
    id: 'planet', title: 'Planet Vista', file: '04_planet_vista.webp', w: 545, h: 471, pos: '50% 40%',
    // A real rotating sphere drawn over the painted disc (js/planet_sphere.js, js/planet_ui.js). The plate's own ring crossing and
    // clouds are copied back in front of it, so nothing is doubled.
    planet: Object.freeze({ sphere: 'planet_sphere.webp', rotationSeconds: 60 }),
  }),
  5: Object.freeze({ id: 'sanctuary', title: 'Deep Forest Sanctuary', file: '05_deep_forest_sanctuary.webp', w: 566, h: 471, pos: '50% 50%' }),
});
export const sceneFor = (mission) => SCENES[Number.isInteger(mission) && mission >= 1 && mission <= 5 ? mission : 1] ?? SCENES[1];
export const sceneUrl = (file) => `${SCENE_DIR}${file}`;
export const sceneLayerUrl = (file) => `${SCENE_DIR}layers/${file}`;
/** Scenes with no composited motion are shown as static plates; the manifest marks which are animated. */
export const sceneHasMotion = (mission) => { const s = sceneFor(mission); return Boolean(s.water || s.planet); };
