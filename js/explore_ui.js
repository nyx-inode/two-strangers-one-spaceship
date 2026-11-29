// PROP-03 / 13.3 Explore Mode: thin DOM layer for every mission's environment. Hotspots are local interactions; a genuine one asks the
// injected onDiscover (the discovery session, which calls the elysium_discover RPC). Nothing here touches missions or the cockpit.
// The pane is a sibling of the (aria-hidden) window art, so hotspots are real focusable buttons. The camera is a simulated 2.5D
// move over one flat image: p (pan 0..1) and z (zoom) are written to one CSS rule (see css/explore.css) and every layer derives
// its transform from them, so the art, the living layers and the hotspots cannot drift apart. The only animation loop here runs
// while the camera is easing and stops when it settles; the waterfalls, mist and spores use the existing CSS and spore loop.
import { el, on } from './render.js';
import { buildExploreWorld } from './art/elysium_art.js';
import { buildTreasureSprite } from './art/treasure_art.js';
import { spotsFor, viewpointsFor, startViewpoint } from './content/treasures.js';
import { safeAssetUrl } from './cinematic/manifest.js';
import { frameFor } from './content/treasures.js';
import { buildDiscoveryNotice } from './elysium/discovery_ui.js';
import {
  initialExplore, openExplore, closeExplore, pickSpot, clearLine, markCentred, needsNudge,
  initialCamera, cameraFor, stepCamera, dragTarget, keyIntent, lookStep, nextPan,
  nearestViewpoint, stepViewpoint, spotVisible, geometryFor, DRAG_THRESHOLD_PX, LINE_MS, GENUINE_LINE_MS, ZOOM_MIN,
} from './explore.js';

/** World for missions 2-5: the real destination frame, nothing else (the living layers belong to the Mission 1 master). */
function buildFrameWorld(doc, mission) {
  const world = el('div', undefined, { class: 'explore-world explore-world-frame' });
  const frame = frameFor(mission);
  const src = frame ? safeAssetUrl(frame.image) : null;
  if (src) world.append(el('img', undefined, { class: 'explore-art', src, alt: '', decoding: 'async', draggable: 'false' }));
  return world;
}

const drag = { active: false, moved: false, startX: 0, startP: 0, pointerId: null };

/** Nodes for the stage: a launch button while closed, or the exploration pane while open. ctx comes from the controller. */
export function buildExplore(doc, ctx) {
  if (!ctx.open) {
    const launch = el('button', 'Look around', {
      type: 'button', id: 'explore-launch', class: 'explore-launch', 'aria-label': 'Look around: explore ELYSIUM (optional)',
    });
    on(launch, 'click', () => ctx.onOpen());
    return [launch];
  }
  const root = el('div', undefined, { id: 'explore', class: 'explore', role: 'region', 'data-camera': '', 'data-mission': String(ctx.mission), 'aria-label': 'Exploring ELYSIUM. Optional.' });
  on(root, 'keydown', (event) => {
    if (event.key === 'Escape') { event.preventDefault(); ctx.onClose(); return; }
    const intent = keyIntent(event.key);
    if (!intent || event.altKey || event.ctrlKey || event.metaKey) return;
    // Keys on a focused hotspot button keep their normal meaning (Enter, Space); looking around uses the arrows and A/D.
    event.preventDefault();
    if (intent.look) ctx.onLook(intent.look);
    else ctx.onView(intent.view);
  });
  const scroll = el('div', undefined, {
    id: 'explore-scroll', class: 'explore-scroll', tabindex: 0,
    'aria-label': 'ELYSIUM panorama. Arrow keys or A and D look around, Page Up and Page Down change viewpoint. Tab visits curious objects.',
  });
  const world = ctx.mission === 1 ? buildExploreWorld(doc) : buildFrameWorld(doc, ctx.mission);
  const onArt = world.childNodes?.[0];
  if (onArt) on(onArt, 'error', () => ctx.onClose());
  for (const spot of spotsFor(ctx.mission)) {
    const state = (spot.treasure && ctx.foundTreasures?.includes(spot.treasure)) ? 'found' : ctx.seen.includes(spot.id) ? 'seen' : 'new';
    const button = el('button', undefined, {
      type: 'button', id: `explore-spot-${spot.id}`, class: `explore-spot explore-spot-${spot.id}`, 'aria-label': spot.label, 'data-state': state,
    });
    on(button, 'click', () => { if (!drag.moved) ctx.onPick(spot.id); });
    on(button, 'focus', () => ctx.onFocusSpot(spot.id));
    button.append(buildTreasureSprite(spot.sprite, `explore-${spot.id}`, doc));
    world.append(button);
  }
  scroll.append(world);
  on(scroll, 'pointerdown', (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    drag.active = true; drag.moved = false; drag.startX = event.clientX; drag.startP = ctx.cameraTarget().p; drag.pointerId = event.pointerId;
  });
  on(scroll, 'pointermove', (event) => {
    if (!drag.active) return;
    const node = event.currentTarget;
    if (!drag.moved && Math.abs(event.clientX - drag.startX) > DRAG_THRESHOLD_PX) {
      drag.moved = true;
      try { node.setPointerCapture(drag.pointerId); } catch { /* capture is a nicety */ }
    }
    if (drag.moved) ctx.onDrag(drag.startP, event.clientX - drag.startX, node.clientWidth, node.clientHeight);
  });
  const endDrag = () => { drag.active = false; ctx.onDragEnd(); setTimeout(() => { drag.moved = false; }, 0); };
  on(scroll, 'pointerup', endDrag);
  on(scroll, 'pointercancel', endDrag);

  const bar = el('div', undefined, { class: 'explore-bar' });
  if (ctx.favorNotice) bar.append(ctx.favorNotice);
  if (ctx.partnerNoticeText) bar.append(el('p', ctx.partnerNoticeText, { id: 'elysium-partner-notice', class: 'elysium-partner-notice', role: 'status' }));
  bar.append(el('p', ctx.line ? `Ship's AI: ${ctx.line.text}` : '', { id: 'explore-ai', class: 'explore-ai', role: 'status', 'aria-live': 'polite' }));
  if (ctx.nudge) bar.append(el('p', 'The ship has news. Return to the cockpit when you are ready.', { class: 'explore-nudge', role: 'status' }));
  bar.append(el('p', 'Drag, swipe or use A and D to look around.', { class: 'explore-hint' }));
  const row = el('div', undefined, { class: 'explore-row' });
  const views = ctx.views;
  const label = (i) => views[i]?.label ?? '';
  const prev = el('button', '‹', { type: 'button', id: 'explore-prev', class: 'explore-nav', 'aria-label': `Previous viewpoint${ctx.viewIndex > 0 ? `: ${label(ctx.viewIndex - 1)}` : ''}` });
  const next = el('button', '›', { type: 'button', id: 'explore-next', class: 'explore-nav', 'aria-label': `Next viewpoint${ctx.viewIndex < views.length - 1 ? `: ${label(ctx.viewIndex + 1)}` : ''}` });
  prev.disabled = ctx.viewIndex <= 0;
  next.disabled = ctx.viewIndex >= views.length - 1;
  on(prev, 'click', () => ctx.onView(-1));
  on(next, 'click', () => ctx.onView(1));
  const back = el('button', ctx.returnLabel ?? 'Return to Cockpit', { type: 'button', id: 'explore-return', class: 'explore-return' });
  on(back, 'click', () => ctx.onClose());
  row.append(prev, back, next);
  bar.append(row, el('p', `Viewpoint: ${label(ctx.viewIndex)}`, { id: 'explore-view-name', class: 'explore-view-name' }));
  root.append(scroll);
  if (ctx.notice) root.append(buildDiscoveryNotice(doc, ctx.notice, { onContinue: ctx.onNoticeContinue, onView: ctx.onNoticeView, onReveal: ctx.onNoticeReveal }));
  root.append(bar);
  return [root];
}

// ---- Camera writer ------------------------------------------------------------------------------------------------------------
// The camera lives in one CSS rule (not an inline style attribute: mount() would strip that on the next render, and the CSP
// forbids inline styles). CSSOM writes to a stylesheet rule are allowed by the CSP. If the rule cannot be found, the pane's own
// custom property is used instead.
let cameraRule;
function findCameraRule(doc) {
  if (cameraRule !== undefined) return cameraRule;
  cameraRule = null;
  for (const sheet of Array.from(doc.styleSheets ?? [])) {
    let rules;
    try { rules = Array.from(sheet.cssRules ?? []); } catch { continue; }
    const hit = rules.find((r) => r.selectorText === '.explore[data-camera]');
    if (hit) { cameraRule = hit; break; }
  }
  return cameraRule;
}
export function writeCamera(doc, cam) {
  const rule = findCameraRule(doc);
  const target = rule ?? doc.getElementById?.('explore');
  if (!target?.style) return false;
  target.style.setProperty('--p', cam.p.toFixed(4));
  target.style.setProperty('--z', cam.z.toFixed(4));
  return true;
}

/**
 * Holds the local explore state and camera. onChange re-renders the room; nothing else leaves this module.
 */
export function createExplore({ onChange, doc = globalThis.document, win = globalThis.window, onDiscover = null, knownTreasures = () => [], closeFocusId = null }) {
  let state = initialExplore();
  let timer = null;
  let cam = initialCamera();
  let target = initialCamera();
  let rate = 6;
  let raf = null;
  let lastT = 0;
  let viewIndex = 0;
  let activeMission = 1;
  const geo = () => geometryFor(activeMission);
  const reducedMotion = () => Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  const pane = () => {
    const node = doc.getElementById?.('explore-scroll');
    return { w: node?.clientWidth || 0, h: node?.clientHeight || 0 };
  };
  const set = (next) => { if (next !== state) { state = next; onChange?.(); } };
  const stopTimer = () => { if (timer) { clearTimeout(timer); timer = null; } };
  const stopLoop = () => { if (raf !== null) { win?.cancelAnimationFrame?.(raf); raf = null; } };
  const tick = (now) => {
    raf = null;
    const dt = lastT ? (now - lastT) / 1000 : 0.016;
    lastT = now;
    cam = stepCamera(cam, target, dt, rate);
    writeCamera(doc, cam);
    if (cam.p !== target.p || cam.z !== target.z) raf = win.requestAnimationFrame(tick);
    else lastT = 0;
  };
  const moveTo = (next, fast = false) => {
    target = next;
    rate = fast ? 14 : 6;
    if (reducedMotion() || !win?.requestAnimationFrame) { cam = { ...target }; writeCamera(doc, cam); return; }
    if (raf === null) { lastT = 0; raf = win.requestAnimationFrame(tick); }
  };
  const syncView = () => {
    const { w, h } = pane();
    const views = viewpointsFor(activeMission);
    if (!views.length || !(w > 0)) return viewIndex;
    return nearestViewpoint(views, target, w, h, geo());
  };
  const api = {
    state: () => state,
    isOpen: () => state.open,
    camera: () => ({ ...cam }),
    cameraTarget: () => ({ ...target }),
    mission: () => activeMission,
    open(phase, mission = 1) {
      activeMission = mission;
      cam = initialCamera(); target = initialCamera(); viewIndex = 0;
      set(openExplore(state, phase));
      if (win?.requestAnimationFrame) win.requestAnimationFrame(() => doc.getElementById('explore-scroll')?.focus?.());
    },
    /** Opens a route-owned pane without emitting while a screen is being mounted. */
    openQuiet(phase, mission = 1) {
      stopTimer(); stopLoop();
      activeMission = mission;
      cam = initialCamera(); target = initialCamera(); viewIndex = 0;
      state = { ...state, open: true, openPhase: phase ?? null, line: null, centred: false };
    },
    close() {
      stopTimer(); stopLoop();
      const was = state.open;
      const focusId = closeFocusId ? closeFocusId(activeMission) : 'explore-launch';
      set(closeExplore(state));
      if (was && win?.requestAnimationFrame) win.requestAnimationFrame(() => doc.getElementById(focusId)?.focus?.());
    },
    /** Closes without a re-render. Used while rendering, when the mission or a journey makes Explore Mode unavailable. */
    closeQuiet() { stopTimer(); stopLoop(); state = closeExplore(state); },
    /** 13.3 live fix: forgets what this page session looked at or found. Called when the player enters a different room. */
    resetSession() { stopTimer(); stopLoop(); state = initialExplore(); },
    pick(mission, id) {
      stopTimer();
      set(pickSpot(state, mission, id, knownTreasures()));
      if (state.line) {
        if (state.line.genuine && state.line.fresh && state.line.treasure && onDiscover) {
          const spotId = id;
          // The session sends one request per treasure. A failed save must not leave the spot looking found.
          Promise.resolve(onDiscover(state.line.treasure)).then((result) => {
            if (result?.status === 'error') {
              stopTimer();
              set({ ...state, found: state.found.filter((f) => f !== spotId), line: { spotId, genuine: false, text: result.error?.message || 'The ship could not save that find. Try again.' } });
              timer = setTimeout(() => { timer = null; set(clearLine(state)); }, LINE_MS);
            }
          });
        }
        timer = setTimeout(() => { timer = null; set(clearLine(state)); }, state.line.genuine ? GENUINE_LINE_MS : LINE_MS);
      }
    },
    look(dir) {
      const { w, h } = pane();
      if (!(w > 0)) return;
      moveTo({ p: nextPan(target.p, lookStep(dir, w, h, target.z, geo())), z: target.z });
      const i = syncView();
      if (i !== viewIndex) { viewIndex = i; onChange?.(); }
    },
    view(dir) {
      const views = viewpointsFor(activeMission);
      const { w, h } = pane();
      if (!views.length || !(w > 0)) return;
      viewIndex = stepViewpoint(views.length, viewIndex, dir);
      moveTo(cameraFor(views[viewIndex].x, views[viewIndex].z, w, h, geo()));
      onChange?.();
    },
    drag(startP, dx, w, h) { moveTo({ p: dragTarget(startP, dx, w, h, target.z, geo()), z: target.z }, true); },
    dragEnd() { rate = 6; const i = syncView(); if (i !== viewIndex) { viewIndex = i; onChange?.(); } },
    focusSpot(mission, id) {
      const spot = spotsFor(mission).find((s) => s.id === id);
      const { w, h } = pane();
      if (!spot || !(w > 0) || spotVisible(cam, spot.x, w, h, geo())) return;
      moveTo(cameraFor(spot.x, Math.max(ZOOM_MIN, target.z), w, h, geo()));
    },
    /** After a render: put a freshly opened pane on the cockpit view once and make sure the rule matches the camera. */
    afterRender() {
      if (!state.open) return;
      if (!state.centred) {
        // Open on the start viewpoint at once (the pane has just appeared, so there is nothing to ease from).
        const views = viewpointsFor(activeMission);
        const { w, h } = pane();
        const first = views[startViewpoint(activeMission)];
        if (first && w > 0) { cam = cameraFor(first.x, first.z, w, h, geo()); target = { ...cam }; }
        writeCamera(doc, cam);
        state = markCentred(state);
        const wanted = first ? startViewpoint(activeMission) : 0;
        if (wanted !== viewIndex) { viewIndex = wanted; onChange?.(); }
      }
    },
    /** Context for buildExplore / buildStage. */
    context(mission, phase, extra = {}) {
      const views = viewpointsFor(mission);
      return {
        mission, open: state.open, seen: state.seen, found: state.found, line: state.line, nudge: needsNudge(state, phase), ...extra,
        views, viewIndex: Math.min(viewIndex, Math.max(0, views.length - 1)),
        cameraTarget: () => ({ ...target }),
        onOpen: extra.onOpen ?? (() => api.open(phase, mission)), onClose: extra.onClose ?? (() => api.close()), onPick: (id) => api.pick(mission, id),
        onLook: (dir) => api.look(dir), onView: (dir) => api.view(dir), onFocusSpot: (id) => api.focusSpot(mission, id),
        onDrag: (startP, dx, w, h) => api.drag(startP, dx, w, h), onDragEnd: () => api.dragEnd(),
      };
    },
  };
  return api;
}
