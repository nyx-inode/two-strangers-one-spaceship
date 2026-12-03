// SD-11 Phase 3: DOM glue for the transition video. Thin adapters around the shell's <video> slot, the shell's still image and the
// browser APIs, plus the persistent 'Skip cinematic' button. All lifecycle decisions live in travel_controller.js.
// State is published as data-travel on <body> and on #scene-shell so CSS (css/shell.css) can hide the HUD (which lives in #app and is
// rebuilt on every render) and shake the cockpit layers; nothing here depends on the per-render tree.
import { createTravelController } from './travel_controller.js';

/** Load and decode an image off-screen. Resolves with the element, rejects on error. */
export function decodeImage(url, win = globalThis.window) {
  return new Promise((resolve, reject) => {
    const Img = win?.Image ?? globalThis.Image;
    if (!Img) { reject(new Error('no image support')); return; }
    const img = new Img();
    img.onerror = () => reject(new Error('image failed to load'));
    img.onload = () => {
      if (typeof img.decode === 'function') img.decode().then(() => resolve(img), () => resolve(img));
      else resolve(img);
    };
    img.src = url;
  });
}

/** Adapter over a <video>. Events are normalised to 'playing' | 'ended' | 'error' | 'stalled' | 'waiting' | 'timeupdate'. */
// hooks.beforeSound(): optional. Returns a promise that resolves when sound may start (the ambient track is silent). It is
// awaited only for sound-bearing playback (muted false). It must never reject. Its absence leaves playback unchanged.
export function createVideoAdapter(el, win = globalThis.window, hooks = {}) {
  const EVENTS = ['playing', 'ended', 'error', 'stalled', 'waiting', 'timeupdate'];
  const raf = (fn) => (win?.requestAnimationFrame ? win.requestAnimationFrame(fn) : win.setTimeout(fn, 33));
  const caf = (id) => (win?.cancelAnimationFrame ? win.cancelAnimationFrame(id) : win.clearTimeout(id));
  const setSrc = (url) => {
    if (el.getAttribute('src') !== url) el.setAttribute('src', url);
  };
  return {
    el,
    preload(url) {
      setSrc(url);
      el.setAttribute('preload', 'auto');
      el.preload = 'auto';
    },
    play(url, { muted }) {
      const start = () => new Promise((resolve, reject) => {
        setSrc(url);
        el.preload = 'auto';
        el.muted = Boolean(muted);
        el.volume = 0;
        try { el.currentTime = 0; } catch { /* metadata not loaded yet: it starts at 0 anyway */ }
        const onPlaying = () => { cleanup(); resolve(); };
        const onError = () => { cleanup(); reject(new Error('video error')); };
        const cleanup = () => { el.removeEventListener('playing', onPlaying); el.removeEventListener('error', onError); };
        el.addEventListener('playing', onPlaying);
        el.addEventListener('error', onError);
        let p;
        try { p = el.play(); } catch (e) { cleanup(); reject(e); return; }
        if (p && typeof p.catch === 'function') p.catch((e) => { cleanup(); reject(e); });
      });
      if (!muted && typeof hooks.beforeSound === 'function') {
        return Promise.resolve().then(() => hooks.beforeSound()).then(start);
      }
      return start();
    },
    timeMs: () => (Number(el.currentTime) || 0) * 1000,
    pause() { try { el.pause(); } catch { /* ignore */ } },
    show() { el.removeAttribute('hidden'); },
    hide() { el.setAttribute('hidden', ''); },
    unload() {
      try { el.pause(); } catch { /* ignore */ }
      el.removeAttribute('src');
      el.setAttribute('preload', 'none');
      try { el.load(); } catch { /* ignore */ }
    },
    setVolume(v) { try { el.volume = Math.min(1, Math.max(0, v)); } catch { /* ignore */ } },
    setMuted(m) { el.muted = Boolean(m); },
    onEvent(fn) {
      const handlers = EVENTS.map((type) => {
        const h = () => fn(type);
        el.addEventListener(type, h);
        return [type, h];
      });
      return () => handlers.forEach(([type, h]) => el.removeEventListener(type, h));
    },
    tick(fn) {
      let stopped = false;
      let id = null;
      const useVfc = typeof el.requestVideoFrameCallback === 'function';
      const loop = () => {
        if (stopped) return;
        fn(Number(el.currentTime) * 1000 || 0);
        if (stopped) return;
        id = useVfc ? el.requestVideoFrameCallback(loop) : raf(loop);
      };
      id = useVfc ? el.requestVideoFrameCallback(loop) : raf(loop);
      // Backstop: rVFC and rAF stop in background tabs and when the video stalls, so poll slowly as well.
      const poll = win.setInterval(() => { if (!stopped) fn(Number(el.currentTime) * 1000 || 0); }, 100);
      return () => {
        stopped = true;
        win.clearInterval(poll);
        if (id !== null) { if (useVfc) el.cancelVideoFrameCallback?.(id); else caf(id); }
      };
    },
  };
}

/** Scene adapter: swaps the shell's still image to the destination and waits until that image is decoded and painted. */
export function createSceneAdapter(shell, win = globalThis.window) {
  const frame = () => new Promise((resolve) => (win?.requestAnimationFrame ? win.requestAnimationFrame(() => resolve()) : resolve()));
  return {
    async showDestination(env) {
      await shell.setEnvironment(env);
      const img = shell.image;
      if (img && typeof img.decode === 'function' && img.getAttribute('src')) { try { await img.decode(); } catch { /* fallback chain handles it */ } }
      await frame();
      await frame();
    },
  };
}

/** Read the user's mute preference and gesture state from the shared terminal audio. `audio` is optional (null = treat as muted). */
export function audioPrefs(audio, win = globalThis.window) {
  return {
    muted: () => (audio ? Boolean(audio.isMuted()) : true),
    canUnmute: () => {
      const ua = win?.navigator?.userActivation;
      return ua ? Boolean(ua.hasBeenActive) : true; // no API: try unmuted, play() falls back to muted on rejection
    },
    volume: () => (audio ? audio.getVolume() : 1),
    stop: () => audio?.stop?.(),
  };
}

/**
 * Wire the controller to the real shell. Returns { controller, skipButton, destroy }.
 * options: shell, audio (terminal audio or null), season, doc, win, storage.
 */
export function createTravelUi(options) {
  const { shell } = options;
  const doc = options.doc ?? globalThis.document;
  const win = options.win ?? globalThis.window;
  const body = doc.body;
  const skipButton = doc.createElement('button');
  skipButton.setAttribute('type', 'button');
  skipButton.setAttribute('id', 'skip-travel');
  skipButton.setAttribute('class', 'skip-travel');
  skipButton.setAttribute('aria-label', 'Skip cinematic');
  skipButton.setAttribute('hidden', '');
  skipButton.textContent = 'Skip cinematic';
  body.appendChild(skipButton);

  const controller = createTravelController({
    season: options.season ?? 'elysium',
    video: createVideoAdapter(shell.getVideoSlot(), win),
    scene: createSceneAdapter(shell, win),
    loadImage: (url) => decodeImage(url, win),
    audio: audioPrefs(options.audio ?? null, win),
    setTimeout: (fn, ms) => win.setTimeout(fn, ms),
    clearTimeout: (id) => win.clearTimeout(id),
    storage: options.storage ?? (() => { try { return win.sessionStorage; } catch { return null; } })(),
    reducedMotion: () => Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    hidden: () => Boolean(doc.hidden),
    onPhase: (phase) => {
      // 11.4: destination ambience is off during the video and starts again only once the controller is back to idle, which is after
      // the destination image has been swapped in (the shell hands the new preset to the ambient controller at that swap).
      try { options.ambient?.setSuspended(phase !== 'idle' && phase !== 'out'); } catch { /* decorative */ }
      if (phase === 'idle') { body.removeAttribute('data-travel'); shell.root.removeAttribute('data-travel'); }
      else { body.setAttribute('data-travel', phase); shell.root.setAttribute('data-travel', phase); }
      if (phase === 'playing' || phase === 'loading') skipButton.removeAttribute('hidden');
      else {
        // 11.6: a focused Skip button that disappears would drop keyboard focus to <body>; hand it to the page container instead.
        const hadFocus = doc.activeElement === skipButton;
        skipButton.setAttribute('hidden', '');
        if (hadFocus) { try { doc.getElementById('app')?.focus?.({ preventScroll: true }); } catch { /* focus is best effort */ } }
      }
    },
  });
  const onSkip = () => controller.skip();
  const onVis = () => controller.visibilityChanged(Boolean(doc.hidden));
  skipButton.addEventListener('click', onSkip);
  doc.addEventListener('visibilitychange', onVis);
  return {
    controller,
    skipButton,
    destroy() {
      skipButton.removeEventListener('click', onSkip);
      doc.removeEventListener('visibilitychange', onVis);
      controller.reset();
      skipButton.remove?.();
    },
  };
}
