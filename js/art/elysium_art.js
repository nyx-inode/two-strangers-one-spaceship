// ELYSIUM window view built only through svg() and el() (SD-09 Phase 5C). Original art, decorative, aria-hidden.
// Structure: .viewport-world > .elys-layer[data-depth] (one per layer in elysiumLayers). Colours and motion are CSS
// (css/elysium.css). No hotspot layer exists. The node set depends only on the tier, so mount() keeps it across renders.
import { svg } from '../svg.js';
import { el, on } from '../render.js';
import { elysiumLayers, sporeGroups, countsForTier, ELYSIUM_SEED, VIEW_W, VIEW_H } from '../elysium_view.js';
import { PAINT_LAYERS } from '../elysium_flora.js';
import { requestElysiumPaint } from '../elysium_ui.js';
import { ART_MEDIA, ART_OVERLAYS, artUrl, isMotionProof } from '../elysium_assets.js';
import { WATERFALLS } from '../elysium_fx.js';
import { requestSpores } from '../spore_ui.js';

const box = { viewBox: `0 0 ${VIEW_W} ${VIEW_H}`, preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': 'true', focusable: 'false' };

function layerSvg(s, className, children) {
  return s('svg', { ...box, class: className }, children);
}

function glowNode(s, g) {
  return s('g', { class: `elys-glow elys-hue-${g.hue}` }, [
    s('circle', { class: 'elys-halo', cx: g.cx, cy: g.cy, r: (g.r * 2.6).toFixed(1) }),
    s('circle', { class: 'elys-core', cx: g.cx, cy: g.cy, r: g.r }),
  ]);
}

function skyArt(s, layer) {
  const { giant, moons, stars } = layer;
  const ring = `rotate(${giant.rotate} ${giant.cx} ${giant.cy})`;
  return layerSvg(s, 'elys-art', [
    s('g', { class: 'elys-stars' }, stars.map((p) => s('circle', { class: 'elys-star', cx: p.cx, cy: p.cy, r: p.r }))),
    s('g', { class: 'elys-giant', transform: ring }, [
      s('ellipse', { class: 'elys-ring', cx: giant.cx, cy: giant.cy, rx: giant.ringRx, ry: giant.ringRy, fill: 'none', 'stroke-width': 2 }),
      s('circle', { class: 'elys-giant-body', cx: giant.cx, cy: giant.cy, r: giant.r }),
      s('path', {
        class: 'elys-ring elys-ring-front', fill: 'none', 'stroke-width': 2,
        d: `M${giant.cx - giant.ringRx} ${giant.cy} A${giant.ringRx} ${giant.ringRy} 0 0 0 ${giant.cx + giant.ringRx} ${giant.cy}`,
      }),
    ]),
    ...moons.map((m, i) => s('g', { class: `elys-moon elys-moon-${i}` }, [
      s('circle', { class: 'elys-moon-halo', cx: m.cx, cy: m.cy, r: (m.r * 1.9).toFixed(1) }),
      s('circle', { class: 'elys-moon-body', cx: m.cx, cy: m.cy, r: m.r }),
    ])),
  ]);
}

function forestArt(s, layer) {
  const kids = [s('path', { class: 'elys-silhouette', d: layer.d })];
  if (layer.vines) kids.push(s('path', { class: 'elys-vines', d: layer.vines, fill: 'none', 'stroke-width': 0.7, 'stroke-linecap': 'round' }));
  const glows = layer.glows.map((g) => glowNode(s, g));
  kids.push(s('g', { class: layer.pulse ? 'elys-glows elys-pulse' : 'elys-glows' }, glows));
  return layerSvg(s, 'elys-art', kids);
}

function buildLayer(layer, doc) {
  const s = (tag, attrs, children = []) => svg(tag, attrs, children, doc);
  const node = el('div', undefined, { class: `elys-layer elys-${layer.id}`, 'data-depth': layer.depth });
  switch (layer.kind) {
    case 'sky':
      node.append(skyArt(s, layer));
      break;
    case 'rocks':
      node.append(layerSvg(s, 'elys-art', layer.rocks.map((r) => s('path', { class: r.id === 'arch' ? 'elys-arch' : 'elys-rock', d: r.d }))));
      break;
    case 'forest':
      node.append(forestArt(s, layer));
      break;
    case 'mist':
      for (let i = 0; i < layer.bands; i += 1) node.append(el('span', undefined, { class: `elys-band elys-band-${i + 1}` }));
      break;
    case 'shafts':
      node.append(layerSvg(s, 'elys-art elys-shaft-art', [
        s('defs', {}, [s('linearGradient', { id: 'elys-shaft-fill', x1: 0, y1: 0, x2: 0, y2: 1 }, [
          s('stop', { offset: 0, 'stop-color': '#bffcf4', 'stop-opacity': 0.5 }),
          s('stop', { offset: 1, 'stop-color': '#bffcf4', 'stop-opacity': 0 }),
        ])]),
        ...layer.shafts.map((p) => s('polygon', { class: 'elys-shaft', points: p.points, fill: 'url(#elys-shaft-fill)' })),
      ]));
      break;
    case 'spores':
      node.append(layerSvg(s, 'elys-art', layer.groups.map((group, gi) => s('g', { class: `elys-spore-group elys-spore-group-${gi + 1}` },
        group.map((p) => s('circle', { class: 'elys-spore', cx: p.cx, cy: p.cy, r: p.r }))))));
      break;
    default:
      break;
  }
  return node;
}

const canvasSupport = new WeakMap();
/** True when this document can make a canvas with a 2D context (cached per document). Old browsers and tests get the SVG layers. */
export function canvasAvailable(doc = globalThis.document) {
  if (!doc) return false;
  if (!canvasSupport.has(doc)) {
    let ok = false;
    try {
      const probe = doc.createElement('canvas');
      ok = typeof probe.getContext === 'function' && Boolean(probe.getContext('2d'));
    } catch { ok = false; }
    canvasSupport.set(doc, ok);
  }
  return canvasSupport.get(doc);
}

/**
 * Painted ELYSIUM world: one canvas per layer in CANVAS_LAYER_IDS plus the small SVG spore layer, same wrapper and
 * data-depth contract as the SVG world. Canvases are created empty and unsized: js/elysium_ui.js paints the ones that are
 * mounted, once per size, and render.js never resets a canvas bitmap when it keeps the old node.
 */
export function buildPaintedWorld(doc = globalThis.document, tier = 'medium') {
  const world = el('div', undefined, { class: 'viewport-world', 'aria-hidden': 'true', 'data-paint': 'canvas' });
  for (const layer of PAINT_LAYERS) {
    if (layer.id === 'spores') {
      world.append(buildLayer({ id: 'spores', depth: layer.depth, kind: 'spores', groups: sporeGroups(ELYSIUM_SEED + 6, countsForTier(tier).spores) }, doc));
      continue;
    }
    const node = el('div', undefined, { class: `elys-layer elys-${layer.id}`, 'data-depth': layer.depth });
    node.append(el('canvas', undefined, { class: 'elys-canvas', id: `elys-cv-${layer.id}`, 'data-layer': layer.id }));
    world.append(node);
  }
  requestElysiumPaint();
  return world;
}

/** The spaceship interior over the window: one transparent decorative canvas (painted by js/elysium_ui.js). */
export function buildCockpit() {
  const node = el('canvas', undefined, { class: 'bridge-cockpit', id: 'bridge-cockpit', 'aria-hidden': 'true' });
  requestElysiumPaint();
  return node;
}

// PROP-02 raster artwork. Fails over to the painted world (then SVG, then the CSS gradient) if the base image cannot load.
let artFailed = false;
/** True once the base artwork failed to load in this page session; later builds then use the procedural world. */
export const artHasFailed = () => artFailed;
export function resetArtFailure() { artFailed = false; }
function artImage(className, src, attrs = {}) {
  return el('img', undefined, { class: className, src, alt: '', decoding: 'async', draggable: 'false', ...attrs });
}
function onArtError(event, doc, tier) {
  artFailed = true;
  let world = event.currentTarget;
  while (world && !(world.getAttribute?.('class') ?? '').split(' ').includes('viewport-world')) world = world.parentNode;
  if (!world) return;
  const fallback = canvasAvailable(doc) ? buildPaintedWorld(doc, tier) : buildElysiumWorld(doc, tier, { canvas: false });
  world.setAttribute('data-paint', fallback.getAttribute('data-paint') ?? '');
  if (!fallback.getAttribute('data-paint')) world.removeAttribute('data-paint');
  world.replaceChildren(...Array.from(fallback.childNodes));
  requestElysiumPaint();
}
/**
 * Raster ELYSIUM world: a <picture> base (desktop, tablet, art-directed mobile crop) plus mist, glow and foreground overlays.
 * Same .viewport-world wrapper and data-depth contract. Decorative, aria-hidden, no inline style.
 */
export function buildArtWorld(doc = globalThis.document, tier = 'medium') {
  const world = el('div', undefined, { class: 'viewport-world', 'aria-hidden': 'true', 'data-paint': 'art' });
  const base = el('div', undefined, { class: 'elys-layer elys-art-base', 'data-depth': 0 });
  // .elys-cam carries the journey camera (one transform); the picture and the waterfall frame move together inside it.
  const cam = el('div', undefined, { class: 'elys-cam' });
  const picture = el('picture');
  picture.append(
    el('source', undefined, { media: ART_MEDIA.mobile, srcset: artUrl('mobile'), type: 'image/webp' }),
    el('source', undefined, { media: ART_MEDIA.tablet, srcset: artUrl('tablet'), type: 'image/webp' }),
  );
  const img = artImage('elys-art-img', artUrl('desktop'), { id: 'elys-art-base', fetchpriority: 'high' });
  on(img, 'error', (event) => onArtError(event, doc, tier));
  picture.append(img);
  cam.append(picture, buildWaterfallFrame());
  // In proof mode the planet motion is the sprite, so the old glow stand-in is left out.
  if (isMotionProof()) cam.append(buildMotionProof(doc));
  else cam.append(el('span', undefined, { class: 'elys-planet-glow' }));
  base.append(cam);
  world.append(base);
  for (const o of ART_OVERLAYS) {
    if (o.id === 'foreground') world.append(buildSporeLayer());
    const layer = el('div', undefined, { class: `elys-layer elys-art-${o.id}${o.wide ? ' elys-art-wide' : ''}`, 'data-depth': o.depth });
    layer.append(artImage('elys-art-img', artUrl(o.id), { id: `elys-art-${o.id}`, loading: 'lazy' }));
    world.append(layer);
  }
  requestSpores();
  return world;
}
/** Localised water motion over the waterfalls painted in the master. Positions come from CSS classes (no inline style). */
export function buildWaterfallFrame() {
  const frame = el('div', undefined, { class: 'elys-wf-frame' });
  for (const w of WATERFALLS) {
    const group = el('span', undefined, { class: `elys-wf elys-wf-${w.id}` });
    const strip = el('span', undefined, { class: 'elys-wf-strip' });
    strip.append(el('span', undefined, { class: 'elys-wf-flow' }));
    group.append(strip, el('span', undefined, { class: 'elys-wf-spray' }));
    frame.append(group);
  }
  return frame;
}
function buildSporeLayer() {
  const layer = el('div', undefined, { class: 'elys-layer elys-art-spores', 'data-depth': 0.8 });
  layer.append(el('canvas', undefined, { class: 'elys-spore-canvas', id: 'elys-spore-canvas' }));
  return layer;
}
/**
 * PROP-03 Explore Mode world: one frame with the master's exact 2.25:1 ratio holding the same living layers the cockpit window uses
 * (flowing waterfalls, planet glow, drifting mist and light points, the shared spore loop, the swaying foreground), so exploring
 * is not a frozen picture. Positions are percentages of the master. Each parallax layer gets its own class so css/explore.css can
 * move it at its own rate; the foreground stays locked to the base because it is a pixel copy of the master's corners (any
 * relative motion would ghost the mushrooms). Hotspots are appended by js/explore_ui.js.
 */
export function buildExploreWorld(doc = globalThis.document) {
  const world = el('div', undefined, { class: 'explore-world' });
  const layer = (name, file, extra = {}) => {
    const box = el('div', undefined, { class: `explore-layer explore-${name}` });
    box.append(artImage('explore-layer-img', artUrl(file), extra));
    return box;
  };
  world.append(
    artImage('explore-art', artUrl('desktop'), { fetchpriority: 'high' }),
    buildWaterfallFrame(),
    el('span', undefined, { class: 'elys-planet-glow' }),
    layer('mist', 'mist'),
    layer('points', 'glow'),
  );
  const spores = el('div', undefined, { class: 'explore-layer explore-spores' });
  spores.append(el('canvas', undefined, { class: 'elys-spore-canvas', id: 'explore-spore-canvas' }));
  world.append(spores, layer('fg', 'foreground'));
  requestSpores();
  return world;
}
/**
 * PROP-02 Stage-1 compositing PROOF (one waterfall + planet from assets/elysium/motion/). Off by default; the mission stage
 * does not use it. It is opt-in so the user can judge whether the new sprites blend over the baked master before any
 * five-waterfall rollout. Technique: each sprite is a fixed silhouette (CSS mask); a real moving water/cloud texture scrolls
 * underneath, so the edge never moves and the motion is genuine (not an opacity pulse). The sky behind the original planet is
 * NOT repainted here (no inpainting available), so a plain overlay doubles the disc; this proof shows that honestly.
 */
export function buildMotionProof(doc = globalThis.document) {
  const frame = el('div', undefined, { class: 'elys-proof', 'aria-hidden': 'true' });
  // Planet: fixed sphere silhouette over a drifting cloud texture, plus back/front ring halves around it.
  const planet = el('span', undefined, { class: 'elys-proof-planet' });
  planet.append(
    el('span', undefined, { class: 'elys-proof-ring elys-proof-ring-back' }),
    el('span', undefined, { class: 'elys-proof-sphere' }),
    el('span', undefined, { class: 'elys-proof-ring elys-proof-ring-front' }),
  );
  // Waterfall 01: fixed sprite shape masking an animated vertical water texture, with a spray base.
  const wf = el('span', undefined, { class: 'elys-proof-wf' });
  wf.append(el('span', undefined, { class: 'elys-proof-wf-water' }), el('span', undefined, { class: 'elys-proof-wf-spray' }));
  frame.append(planet, wf);
  return frame;
}
/** The whole ELYSIUM world for the observation window. `tier` is 'low' | 'medium' | 'high'. `art: true` asks for the raster art. */
export function buildElysiumWorld(doc = globalThis.document, tier = 'medium', { canvas, art } = {}) {
  if (art && !artFailed) return buildArtWorld(doc, tier);
  if (canvas ?? canvasAvailable(doc)) return buildPaintedWorld(doc, tier);
  const world = el('div', undefined, { class: 'viewport-world', 'aria-hidden': 'true' });
  for (const layer of elysiumLayers(tier)) world.append(buildLayer(layer, doc));
  return world;
}
