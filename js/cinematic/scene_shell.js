// SD-11 Phase 2: the persistent scene container. It is created once at boot and mounted OUTSIDE the per-render mount() tree
// (a sibling placed before #app), so mission renders, submits, reveals and Realtime updates can never recreate it. Only its
// environment image source changes. Nothing here is specific to ELYSIUM: seasons supply a manifest entry and, optionally, a
// procedural fallback builder keyed by the manifest's painterId.
//
// Back-to-front order (z-index inside the shell is 1..6; the shell itself sits under #app):
//   1 environment   <img> for the destination frame, a hidden <video> slot for 11.3, and a lazy procedural fallback
//   2 animation     scene ambient canvas (11.4, js/cinematic/ambient.js)
//   3 atmosphere    mist banks and the shared spore canvas
//   4 glass         transparent windshield (CSS only)
//   5 cockpit       structural frame canvas
//   6 dashboard     instrument canvas
//   7 mission interface and 8 dialogs/accessibility/notifications live in #app, above the shell.
// Every shell layer is decorative: aria-hidden and pointer-events: none (css/shell.css).
import { safeAssetUrl, environmentFor } from './manifest.js';
import {
  DEFAULT_SPILL, edgeColours, paintDashboard as defaultPaintDashboard, paintFrame as defaultPaintFrame,
} from './cockpit.js';
import { requestSpores as defaultRequestSpores } from '../spore_ui.js';

export const SHELL_LAYERS = Object.freeze(['environment', 'animation', 'atmosphere', 'glass', 'cockpit', 'dashboard']);
export const INTERFACE_LAYERS = Object.freeze(['mission-interface', 'dialogs']);
export const SHELL_MODES = Object.freeze(['cockpit', 'external']);
export const SHELL_STATES = Object.freeze(['none', 'pending', 'image', 'fallback']);
const MAX_PAINT_WIDTH = 2200;
const RESIZE_DEBOUNCE_MS = 200;

function make(doc, tag, attrs = {}) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

/** Default loader: resolves with the decoded HTMLImageElement, rejects on error. */
export function loadImageElement(url, win = globalThis.window) {
  return new Promise((resolve, reject) => {
    const Img = win?.Image ?? globalThis.Image;
    if (!Img) { reject(new Error('no image support')); return; }
    const img = new Img();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image failed to load'));
    img.src = url;
  });
}

/** Default colour sampler: draws the image into a small offscreen canvas and averages its edge regions. Returns null when it cannot. */
export function sampleImageEdges(img, doc = globalThis.document) {
  try {
    const canvas = doc.createElement('canvas');
    const w = 32;
    const h = 18;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    return edgeColours(ctx.getImageData(0, 0, w, h).data, w, h);
  } catch {
    return null; // tainted or unsupported: the interior keeps its palette
  }
}

/**
 * Build the shell. Options (all injectable for tests): doc, win, loadImage(url) -> Promise, sample(img) -> colours|null,
 * fallbacks { [painterId]: () => Node }, onFallbackShown(node), requestSpores(win, doc), painters { frame, dashboard }.
 */
export function createSceneShell(options = {}) {
  const doc = options.doc ?? globalThis.document;
  const win = options.win ?? globalThis.window;
  const loadImage = options.loadImage ?? ((url) => loadImageElement(url, win));
  const sample = options.sample ?? ((img) => sampleImageEdges(img, doc));
  const fallbacks = options.fallbacks ?? {};
  const requestSpores = options.requestSpores ?? defaultRequestSpores;
  const paintFrame = options.painters?.frame ?? defaultPaintFrame;
  const paintDashboard = options.painters?.dashboard ?? defaultPaintDashboard;

  const root = make(doc, 'div', {
    id: 'scene-shell', class: 'scene-shell', 'aria-hidden': 'true', 'data-mode': 'cockpit', 'data-state': 'none', 'data-active': 'false',
  });
  const layers = {};
  SHELL_LAYERS.forEach((id, i) => {
    layers[id] = make(doc, 'div', {
      id: `shell-layer-${id}`, class: `shell-layer shell-layer-${id}`, 'data-layer': id, 'data-z': i + 1, 'aria-hidden': 'true',
    });
    root.appendChild(layers[id]);
  });

  // 1 environment: image + video slot (11.3 plays video here; it is never given a src in this phase) + lazy fallback
  const image = make(doc, 'img', {
    id: 'shell-env-img', class: 'shell-media shell-env-img', alt: '', 'aria-hidden': 'true', decoding: 'async', draggable: 'false', hidden: '',
  });
  const video = make(doc, 'video', {
    id: 'shell-env-video', class: 'shell-media shell-env-video', 'aria-hidden': 'true', muted: '', playsinline: '', preload: 'none', tabindex: '-1', hidden: '',
  });
  const fallbackBox = make(doc, 'div', { id: 'shell-env-fallback', class: 'shell-fallback', 'aria-hidden': 'true', hidden: '' });
  layers.environment.append(image, video, fallbackBox);
  // 2 animation slot (empty)
  const animationSlot = make(doc, 'div', { id: 'shell-anim-slot', class: 'shell-anim-slot', 'aria-hidden': 'true' });
  const ambientCanvas = make(doc, 'canvas', { id: 'shell-ambient-canvas', class: 'shell-ambient-canvas', 'aria-hidden': 'true' });
  layers.animation.append(animationSlot, ambientCanvas); // 11.4: scene ambient effects are drawn on this canvas by js/cinematic/ambient.js
  // 3 atmosphere: reuses the existing mist banks (css/scenes.css) and the shared spore canvas (js/spore_ui.js)
  const spores = make(doc, 'div', { id: 'shell-spores', class: 'scene-spores' });
  spores.appendChild(make(doc, 'canvas', { id: 'shell-spore-canvas', class: 'elys-spore-canvas', 'data-rich': 'true' }));
  layers.atmosphere.append(
    make(doc, 'div', { id: 'shell-mist-low', class: 'scene-mist scene-mist-low' }),
    make(doc, 'div', { id: 'shell-mist-high', class: 'scene-mist scene-mist-high' }),
    spores,
  );
  // 4 glass (CSS draws the tint, edge vignette, reflections and speculars); the glint is the one animated element
  layers.glass.appendChild(make(doc, 'span', { id: 'shell-glint', class: 'shell-glint' }));
  // 5 and 6 canvases
  const cockpitCanvas = make(doc, 'canvas', { id: 'shell-cockpit', class: 'shell-canvas shell-cockpit' });
  const dashCanvas = make(doc, 'canvas', { id: 'shell-dash', class: 'shell-canvas shell-dash' });
  layers.cockpit.appendChild(cockpitCanvas);
  layers.dashboard.appendChild(dashCanvas);
  const fxCanvas = make(doc, 'canvas', { id: 'shell-dash-fx', class: 'shell-canvas shell-dash-fx', 'aria-hidden': 'true' }); // 11.4 instrument glow pulses
  layers.dashboard.appendChild(fxCanvas);
  // Navigation scope sweep: the one animated cockpit element (CSS transform loop), positioned over the painted scope well.
  const scope = make(doc, 'span', { id: 'shell-scope', class: 'shell-scope' });
  scope.appendChild(make(doc, 'span', { id: 'shell-scope-sweep', class: 'shell-scope-sweep' }));
  layers.dashboard.appendChild(scope);

  let state = 'none';
  let token = 0;
  let current = null; // the environment entry being shown or loaded
  let pending = null;
  let spill = { ...DEFAULT_SPILL };
  let spillKey = 'default';
  let lastKey = '';
  let paints = 0;
  let destroyed = false;
  let resizeTimer = null;
  let fallbackNode = null;
  let fallbackId = null;
  let ambient = null; // 11.4: set with setAmbient(); every call into it is guarded because ambience is decorative

  const setState = (next) => { state = next; root.setAttribute('data-state', next); };

  function repaint({ force = false } = {}) {
    if (destroyed) return false;
    const cssW = root.clientWidth;
    const cssH = root.clientHeight;
    if (!(cssW > 0 && cssH > 0)) return false;
    const scale = Math.min(Math.max(win?.devicePixelRatio || 1, 1), 1.5);
    const cap = Math.min(1, MAX_PAINT_WIDTH / (cssW * scale));
    const W = Math.max(64, Math.round(cssW * scale * cap));
    const H = Math.max(64, Math.round(cssH * scale * cap));
    const key = `${W}x${H}|${spillKey}`;
    if (!force && key === lastKey) return false;
    try {
      const a = cockpitCanvas.getContext?.('2d');
      const b = dashCanvas.getContext?.('2d');
      if (!a || !b) { root.setAttribute('data-canvas', 'off'); lastKey = key; return false; }
      cockpitCanvas.width = W; cockpitCanvas.height = H;
      dashCanvas.width = W; dashCanvas.height = H;
      paintFrame(a, W, H, { spill });
      paintDashboard(b, W, H);
      root.removeAttribute('data-canvas');
      lastKey = key;
      paints += 1;
      return true;
    } catch {
      root.setAttribute('data-canvas', 'off');
      lastKey = key;
      return false;
    }
  }
  const schedulePaint = () => {
    if (destroyed) return;
    if (win && typeof win.requestAnimationFrame === 'function') win.requestAnimationFrame(() => repaint());
  };
  const onResize = () => {
    if (!win?.setTimeout) return;
    win.clearTimeout?.(resizeTimer);
    resizeTimer = win.setTimeout(() => { resizeTimer = null; if (root.getAttribute('data-active') === 'true') repaint(); }, RESIZE_DEBOUNCE_MS);
  };
  const onVisibility = () => { root.setAttribute('data-paused', doc.hidden ? 'true' : 'false'); };
  win?.addEventListener?.('resize', onResize, { passive: true });
  doc.addEventListener?.('visibilitychange', onVisibility);
  onVisibility();

  function useSpill(colours) {
    spill = colours ? { ...DEFAULT_SPILL, ...colours } : { ...DEFAULT_SPILL };
    spillKey = colours ? ['left', 'right', 'top', 'bottom'].map((k) => spill[k].join(',')).join('|') : 'default';
    repaint();
  }

  function showImage(url, env, img) {
    image.setAttribute('src', url);
    image.setAttribute('data-env', env.image);
    image.removeAttribute('hidden');
    fallbackBox.setAttribute('hidden', '');
    if (env.size) { image.setAttribute('data-w', env.size.width); image.setAttribute('data-h', env.size.height); }
    setState('image');
    useSpill(sample(img));
    try { ambient?.setPreset(env.ambientPreset ?? null, env.size ?? null); } catch { /* decorative */ }
  }
  function showFallback(env) {
    image.setAttribute('hidden', '');
    image.removeAttribute('src');
    image.removeAttribute('data-env');
    const id = env?.fallback?.painterId ?? null;
    if (id && fallbacks[id] && fallbackId !== id) {
      try {
        fallbackBox.replaceChildren();
        fallbackNode = fallbacks[id]();
        if (fallbackNode) fallbackBox.appendChild(fallbackNode);
        fallbackId = id;
      } catch { fallbackNode = null; fallbackId = null; }
    }
    fallbackBox.removeAttribute('hidden');
    setState('fallback');
    useSpill(null);
    try { ambient?.setPreset(null, null); } catch { /* decorative */ }
    try { options.onFallbackShown?.(fallbackNode); } catch { /* decorative */ }
  }
  // The visible <img> can also fail later (for example when the cache is evicted): same fallback chain.
  image.addEventListener?.('error', () => { if (current && state === 'image') showFallback(current); });

  /**
   * Show a mission environment: `env` is the manifest's environmentFor() entry ({ image, size, fallback }). Repeating the same
   * image is a no-op. The previous image stays visible until the new one has loaded. Resolves with the final state.
   */
  function setEnvironment(env) {
    if (destroyed) return Promise.resolve(state);
    if (!env || typeof env.image !== 'string') {
      token += 1; current = null; pending = null;
      image.setAttribute('hidden', ''); image.removeAttribute('src'); fallbackBox.setAttribute('hidden', '');
      setState('none');
      return Promise.resolve(state);
    }
    if (current && current.image === env.image && (state === 'image' || state === 'fallback' || state === 'pending')) return pending ?? Promise.resolve(state);
    current = env;
    const mine = (token += 1);
    const url = safeAssetUrl(env.image);
    if (state !== 'image') setState('pending');
    if (!url) { showFallback(env); pending = Promise.resolve('fallback'); return pending; }
    pending = loadImage(url).then(
      (img) => { if (mine !== token || destroyed) return state; showImage(url, env, img); return 'image'; },
      () => { if (mine !== token || destroyed) return state; showFallback(env); return 'fallback'; },
    );
    return pending;
  }

  function setMode(mode) {
    if (!SHELL_MODES.includes(mode)) return root.getAttribute('data-mode');
    root.setAttribute('data-mode', mode);
    return mode;
  }
  function setActive(on) {
    const next = Boolean(on);
    if (destroyed || (root.getAttribute('data-active') === 'true') === next) return;
    root.setAttribute('data-active', next ? 'true' : 'false');
    try { ambient?.setActive(next); } catch { /* decorative */ }
    if (next) {
      schedulePaint();
      try { requestSpores(win, doc); } catch { /* decorative */ }
    }
  }
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    try { ambient?.destroy(); } catch { /* decorative */ }
    token += 1;
    win?.removeEventListener?.('resize', onResize);
    doc.removeEventListener?.('visibilitychange', onVisibility);
    if (resizeTimer !== null) win?.clearTimeout?.(resizeTimer);
    if (root.parentNode) root.parentNode.removeChild(root);
  }

  return {
    root,
    layers,
    cockpitCanvas,
    dashCanvas,
    image,
    getVideoSlot: () => video,
    getAnimationSlot: () => animationSlot,
    ambientCanvas,
    fxCanvas,
    /** Attach the 11.4 ambient controller (js/cinematic/ambient.js). It is told the preset only AFTER the destination image is shown. */
    setAmbient(next) { ambient = next ?? null; },
    setEnvironment,
    setMode,
    getMode: () => root.getAttribute('data-mode'),
    setActive,
    isActive: () => root.getAttribute('data-active') === 'true',
    state: () => state,
    repaint,
    paintCount: () => paints,
    destroy,
  };
}

/** Show the destination frame of a mission from the manifest. Returns the manifest entry, or null for an unknown season or mission. */
export function showMissionEnvironment(shell, season, missionNumber) {
  const env = environmentFor(season, missionNumber);
  if (env) shell.setEnvironment(env);
  return env;
}
