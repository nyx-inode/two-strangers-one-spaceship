// PROP-02 exterior scene backdrop (experimental, ?scenes=1). Builds a static plate for missions 2-5 (mission 1 keeps the approved
// original art) with, where the manifest allows, a motion highlight masked to the water or planet already painted in the plate.
// No second waterfall or planet sprite is drawn. Only transform and opacity animate. Thin DOM; positions come from CSS + data.
import { el } from '../render.js';
import { sceneFor, sceneUrl, sceneLayerUrl } from '../content/scenes.js';
import { requestSpores } from '../spore_ui.js';
import { requestPlanet } from '../planet_ui.js';

function motionImg(file, cls) {
  return el('img', undefined, { class: cls, src: sceneLayerUrl(file), alt: '', 'aria-hidden': 'true', draggable: 'false' });
}
/** The backdrop world for a mission's exterior scene. Returns null for the original-panorama mission so the caller keeps the master. */
export function buildSceneBackdrop(mission, doc = globalThis.document, fromMission = null) {
  const scene = sceneFor(mission);
  if (scene.original) return null;
  const world = el('div', undefined, { class: `viewport-world scene-world scene-${scene.id}`, id: 'scene-world', 'data-paint': 'scene', 'aria-hidden': 'true' });
  // Everything that belongs to the destination sits in one camera group so the arrival dolly moves it as a unit.
  const cam = el('div', undefined, { class: 'scene-cam', id: 'scene-cam' });
  const plate = el('img', undefined, { class: 'scene-plate', id: 'scene-plate', src: sceneUrl(scene.file), alt: '', draggable: 'false' });
  // The frame reproduces the plate's cover placement (css/scenes.css), so everything inside it is positioned in plate percentages.
  const frame = el('div', undefined, { class: 'scene-frame', id: 'scene-frame' });
  frame.append(plate);
  cam.append(frame);
  if (scene.planet) {
    // A rotating sphere over the painted planet disc. Until it loads (or if it cannot), the plate's own painted planet shows.
    frame.append(el('canvas', undefined, {
      class: 'scene-planet-canvas', id: 'scene-planet-canvas', 'data-plate': sceneUrl(scene.file), 'data-sphere': sceneLayerUrl(scene.planet.sphere),
    }));
  }
  if (Array.isArray(scene.water)) {
    scene.water.forEach((w, i) => {
      const fall = el('div', undefined, { class: `scene-water scene-water-${scene.id}-${i}` });
      const strip = el('div', undefined, { class: 'scene-water-strip' });
      strip.append(motionImg(w.motion, 'scene-water-img'));
      fall.append(strip, el('div', undefined, { class: 'scene-water-spray' }));
      frame.append(fall);
    });
  }
  world.append(cam);
  // Atmosphere over the plate: two mist banks (drift and, during travel, rush past), and the shared spore canvas (js/spore_ui.js).
  world.append(el('div', undefined, { class: 'scene-mist scene-mist-low', id: 'scene-mist-low' }), el('div', undefined, { class: 'scene-mist scene-mist-high', id: 'scene-mist-high' }));
  const spores = el('div', undefined, { class: 'scene-spores', id: 'scene-spores' });
  spores.append(el('canvas', undefined, { class: 'elys-spore-canvas', id: 'scene-spore-canvas', 'data-rich': 'true' }));
  world.append(spores);
  // Departure plate, present only while a flight is on screen: the scene being left dollies past and dissolves into the new one.
  const left = fromMission === null ? null : sceneFor(fromMission);
  if (left && left.file) {
    world.append(el('img', undefined, { class: 'scene-from', id: 'scene-from', src: sceneUrl(left.file), alt: '', draggable: 'false' }));
  } else if (fromMission === 1) {
    world.append(el('img', undefined, { class: 'scene-from', id: 'scene-from', src: sceneUrl('01_arrival_valley.webp'), alt: '', draggable: 'false' }));
  }
  try { requestSpores(); requestPlanet(); } catch (error) { /* ambient effects never affect the game */ }
  return world;
}
