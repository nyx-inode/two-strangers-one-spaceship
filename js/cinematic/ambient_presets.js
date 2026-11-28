// SD-11 Phase 4: per-scene ambient presets. Pure data. Every region is in IMAGE space (x, y, w, h as 0-1 of the destination frame)
// and was read off the real frame in assets/elysium/destinations/ (notes in docs/PROJECT_RECORD.md, "11.4 Phase 4"). An effect is
// listed only where the frame actually has something there; nothing warps or moves the whole picture.
// level 'core' runs on every tier, 'extra' is dropped on low-tier devices.
export const EFFECT_TYPES = Object.freeze(['waterfall', 'spray', 'mist', 'cloud', 'particles', 'pulse', 'rays', 'shimmer', 'flyer']);
export const PARTICLE_KINDS = Object.freeze(['spore', 'moisture', 'mote']);
export const PULSE_COLOURS = Object.freeze(['cyan', 'gold', 'blue', 'violet']);

const R = (x, y, w, h) => Object.freeze({ x, y, w, h });
const fx = (type, region, level, opts = {}) => Object.freeze({ type, region, level, ...opts });
const preset = (id, label, effects) => Object.freeze({ id, label, effects: Object.freeze(effects) });

export const AMBIENT_PRESETS = Object.freeze({
  // M1 Arrival Valley (1280x720). Skipped: vines (none separable), floating islands (none in frame).
  'elysium-1': preset('elysium-1', 'Arrival Valley', [
    fx('waterfall', R(0.412, 0.31, 0.036, 0.155), 'core', { alpha: 0.2 }),
    fx('waterfall', R(0.46, 0.415, 0.03, 0.13), 'core', { alpha: 0.2 }),
    fx('waterfall', R(0.538, 0.415, 0.024, 0.11), 'extra', { alpha: 0.18 }),
    fx('spray', R(0.44, 0.5, 0.075, 0.065), 'extra', { count: 5, alpha: 0.16 }),
    fx('mist', R(0.33, 0.4, 0.4, 0.14), 'core', { count: 3, alpha: 0.1 }),
    fx('cloud', R(0.3, 0.0, 0.58, 0.3), 'extra', { count: 3, alpha: 0.07 }),
    fx('particles', R(0.1, 0.3, 0.8, 0.45), 'core', { kind: 'spore', count: 22 }),
    fx('shimmer', R(0.39, 0.6, 0.28, 0.38), 'extra', { count: 14, alpha: 0.28 }),
    fx('pulse', R(0.875, 0.235, 0.04, 0.06), 'extra', { colour: 'blue', count: 2, alpha: 0.22 }),
    fx('pulse', R(0.57, 0.375, 0.05, 0.08), 'extra', { colour: 'gold', count: 2, alpha: 0.2 }),
    fx('flyer', R(0.4, 0.02, 0.4, 0.17), 'extra', {}),
  ]),
  // M2 Waterfall Approach (1280x720). Skipped: flyers (arch sky too small), vines.
  'elysium-2': preset('elysium-2', 'Waterfall Approach', [
    fx('waterfall', R(0.402, 0.285, 0.056, 0.37), 'core', { alpha: 0.24 }),
    fx('waterfall', R(0.582, 0.265, 0.056, 0.385), 'core', { alpha: 0.24 }),
    fx('spray', R(0.355, 0.64, 0.14, 0.11), 'core', { count: 7, alpha: 0.2 }),
    fx('spray', R(0.52, 0.625, 0.11, 0.12), 'core', { count: 6, alpha: 0.2 }),
    fx('mist', R(0.25, 0.45, 0.14, 0.2), 'extra', { count: 2, alpha: 0.08 }),
    fx('cloud', R(0.35, 0.02, 0.29, 0.27), 'extra', { count: 2, alpha: 0.06 }),
    fx('shimmer', R(0.33, 0.72, 0.34, 0.22), 'core', { count: 24, alpha: 0.3 }),
    fx('particles', R(0.33, 0.3, 0.35, 0.45), 'core', { kind: 'moisture', count: 18 }),
    fx('pulse', R(0.49, 0.486, 0.055, 0.083), 'core', { colour: 'cyan', count: 3, alpha: 0.2 }),
  ]),
  // M3 Ancient Treeline (1920x1080). Skipped: vine sway (vines are not separable from foliage without warping).
  'elysium-3': preset('elysium-3', 'Ancient Treeline', [
    fx('rays', R(0.6, 0.12, 0.28, 0.55), 'core', { count: 4, angle: -0.42, alpha: 0.07 }),
    fx('mist', R(0.35, 0.52, 0.4, 0.12), 'core', { count: 3, alpha: 0.09 }),
    fx('mist', R(0.45, 0.3, 0.4, 0.3), 'extra', { count: 2, alpha: 0.05 }),
    fx('particles', R(0.2, 0.25, 0.65, 0.45), 'core', { kind: 'spore', count: 20 }),
    fx('pulse', R(0.09, 0.38, 0.1, 0.14), 'core', { colour: 'cyan', count: 3, alpha: 0.26 }),
    fx('pulse', R(0.89, 0.12, 0.1, 0.45), 'core', { colour: 'cyan', count: 4, alpha: 0.26 }),
    fx('pulse', R(0.355, 0.42, 0.04, 0.1), 'extra', { colour: 'cyan', count: 2, alpha: 0.22 }),
    fx('pulse', R(0.82, 0.74, 0.18, 0.14), 'extra', { colour: 'violet', count: 3, alpha: 0.18 }),
    fx('shimmer', R(0.36, 0.65, 0.2, 0.35), 'core', { count: 18, alpha: 0.3 }),
  ]),
  // M4 Planet Vista (1920x1080). Skipped: floating-island bob (cannot be done without warping), vines.
  'elysium-4': preset('elysium-4', 'Planet Vista', [
    fx('cloud', R(0.55, 0.1, 0.43, 0.3), 'core', { count: 3, alpha: 0.08 }),
    fx('cloud', R(0.05, 0.15, 0.3, 0.25), 'extra', { count: 2, alpha: 0.07 }),
    fx('mist', R(0.85, 0.5, 0.15, 0.2), 'core', { count: 2, alpha: 0.1 }),
    fx('mist', R(0.0, 0.52, 0.07, 0.14), 'extra', { count: 1, alpha: 0.09 }),
    fx('mist', R(0.1, 0.38, 0.8, 0.12), 'extra', { count: 3, alpha: 0.06 }),
    fx('waterfall', R(0.11, 0.51, 0.095, 0.11), 'core', { alpha: 0.16 }),
    fx('waterfall', R(0.25, 0.515, 0.06, 0.075), 'extra', { alpha: 0.14 }),
    fx('waterfall', R(0.715, 0.51, 0.115, 0.12), 'core', { alpha: 0.16 }),
    fx('pulse', R(0.45, 0.3, 0.12, 0.1), 'core', { colour: 'cyan', count: 3, alpha: 0.24 }),
    fx('pulse', R(0.47, 0.52, 0.075, 0.12), 'core', { colour: 'cyan', count: 3, alpha: 0.28 }),
    fx('flyer', R(0.3, 0.05, 0.2, 0.12), 'extra', {}),
    fx('flyer', R(0.65, 0.03, 0.3, 0.1), 'extra', {}),
  ]),
  // M5 Deep Forest Sanctuary (1920x1080). Skipped: vine sway (fine vines at the opening), flyers (no open sky).
  'elysium-5': preset('elysium-5', 'Deep Forest Sanctuary', [
    fx('pulse', R(0.12, 0.02, 0.25, 0.22), 'core', { colour: 'cyan', count: 5, alpha: 0.28 }),
    fx('pulse', R(0.68, 0.03, 0.14, 0.16), 'core', { colour: 'cyan', count: 3, alpha: 0.28 }),
    fx('pulse', R(0.0, 0.35, 0.05, 0.3), 'extra', { colour: 'cyan', count: 3, alpha: 0.24 }),
    fx('pulse', R(0.3, 0.55, 0.055, 0.1), 'extra', { colour: 'cyan', count: 2, alpha: 0.22 }),
    fx('pulse', R(0.9, 0.54, 0.05, 0.07), 'extra', { colour: 'cyan', count: 2, alpha: 0.22 }),
    fx('pulse', R(0.42, 0.32, 0.2, 0.35), 'core', { colour: 'gold', count: 3, alpha: 0.12 }),
    fx('particles', R(0.35, 0.4, 0.35, 0.4), 'core', { kind: 'mote', count: 22 }),
    fx('shimmer', R(0.29, 0.72, 0.68, 0.17), 'core', { count: 30, alpha: 0.3 }),
    fx('mist', R(0.45, 0.45, 0.15, 0.15), 'extra', { count: 2, alpha: 0.07 }),
    fx('rays', R(0.4, 0.25, 0.25, 0.5), 'extra', { count: 3, angle: 0.1, alpha: 0.05 }),
  ]),
});

export const PRESET_IDS = Object.freeze(Object.keys(AMBIENT_PRESETS));

// SD-11 11.5: resting ambience for the four ending frames (1280x720, assets/elysium/destinations/ending_*.webp). Regions were read off
// the real frames. Only effects with a matching region in the frame are listed; nothing warps or moves the picture.
export const ENDING_AMBIENT_PRESETS = Object.freeze({
  // Lantern platform on a floating island, waterfalls bottom left and bottom right, golden lantern sprites in the cloud bank bottom left.
  // Skipped: waterfalls behind the ship (tiny), the ship itself.
  'ending-starlight_synchrony': preset('ending-starlight_synchrony', 'Starlight Synchrony', [
    fx('waterfall', R(0.312, 0.71, 0.058, 0.2), 'core', { alpha: 0.24 }),
    fx('waterfall', R(0.59, 0.81, 0.11, 0.19), 'core', { alpha: 0.22 }),
    fx('spray', R(0.29, 0.82, 0.1, 0.1), 'extra', { count: 5, alpha: 0.16 }),
    fx('particles', R(0.02, 0.62, 0.42, 0.36), 'core', { kind: 'mote', count: 14 }),
    fx('particles', R(0.0, 0.0, 0.55, 0.42), 'core', { kind: 'spore', count: 14 }),
    fx('pulse', R(0.43, 0.55, 0.5, 0.1), 'core', { colour: 'gold', count: 6, alpha: 0.2 }),
    fx('cloud', R(0.0, 0.55, 0.34, 0.45), 'extra', { count: 2, alpha: 0.06 }),
  ]),
  // Purple dusk beach, two moons, the ship on the sand, golden glowing wavelets in the water bottom right.
  // Skipped: the moons and the ship (nothing to move without warping).
  'ending-glorious_detour': preset('ending-glorious_detour', 'Glorious Detour', [
    fx('shimmer', R(0.32, 0.62, 0.68, 0.38), 'core', { count: 26, alpha: 0.34, colour: 'gold' }),
    fx('particles', R(0.0, 0.0, 1.0, 0.5), 'core', { kind: 'mote', count: 16 }),
    fx('pulse', R(0.0, 0.2, 0.28, 0.35), 'core', { colour: 'violet', count: 4, alpha: 0.2 }),
    fx('pulse', R(0.86, 0.38, 0.12, 0.22), 'extra', { colour: 'violet', count: 2, alpha: 0.2 }),
    fx('pulse', R(0.32, 0.8, 0.5, 0.18), 'extra', { colour: 'gold', count: 3, alpha: 0.12 }),
  ]),
  // Floating rocks and crystals under a nebula vortex. Skipped: floating-rock highlight drift (dark rocks cannot be separated
  // from the background without warping), so cosmic energy glows are used instead.
  'ending-beautifully_unqualified': preset('ending-beautifully_unqualified', 'Beautifully Unqualified', [
    fx('pulse', R(0.1, 0.64, 0.16, 0.18), 'core', { colour: 'violet', count: 2, alpha: 0.24 }),
    fx('pulse', R(0.1, 0.46, 0.22, 0.08), 'core', { colour: 'violet', count: 3, alpha: 0.2 }),
    fx('pulse', R(0.72, 0.44, 0.24, 0.1), 'core', { colour: 'violet', count: 3, alpha: 0.2 }),
    fx('pulse', R(0.72, 0.62, 0.2, 0.2), 'extra', { colour: 'violet', count: 2, alpha: 0.22 }),
    fx('pulse', R(0.3, 0.05, 0.45, 0.3), 'core', { colour: 'blue', count: 3, alpha: 0.14 }),
    fx('pulse', R(0.73, 0.22, 0.09, 0.2), 'extra', { colour: 'blue', count: 2, alpha: 0.2 }),
    fx('waterfall', R(0.3, 0.56, 0.03, 0.42), 'extra', { alpha: 0.2 }),
    fx('waterfall', R(0.68, 0.54, 0.02, 0.2), 'extra', { alpha: 0.18 }),
    fx('particles', R(0.0, 0.0, 1.0, 0.5), 'core', { kind: 'mote', count: 14 }),
  ]),
  // Wet landing pad at dusk, a chameleon beside the ship, glowing mushrooms top left, outpost windows in the back.
  // Skipped: the chameleon's spots (the creature is a small detailed shape; random pulses would not stay on its body).
  'ending-questionable_success': preset('ending-questionable_success', 'Questionable Success', [
    fx('mist', R(0.05, 0.55, 0.9, 0.4), 'core', { count: 3, alpha: 0.1 }),
    fx('mist', R(0.45, 0.65, 0.3, 0.25), 'extra', { count: 2, alpha: 0.08 }),
    fx('pulse', R(0.3, 0.2, 0.14, 0.07), 'core', { colour: 'gold', count: 2, alpha: 0.2 }),
    fx('pulse', R(0.78, 0.24, 0.1, 0.06), 'core', { colour: 'gold', count: 2, alpha: 0.2 }),
    fx('pulse', R(0.0, 0.08, 0.25, 0.25), 'core', { colour: 'cyan', count: 4, alpha: 0.2 }),
    fx('pulse', R(0.02, 0.4, 0.2, 0.12), 'extra', { colour: 'cyan', count: 3, alpha: 0.2 }),
    fx('particles', R(0.0, 0.4, 1.0, 0.5), 'extra', { kind: 'moisture', count: 12 }),
  ]),
});
export const ENDING_PRESET_IDS = Object.freeze(Object.keys(ENDING_AMBIENT_PRESETS));

export const presetFor = (id) => {
  if (typeof id !== 'string') return null;
  if (Object.hasOwn(AMBIENT_PRESETS, id)) return AMBIENT_PRESETS[id];
  return Object.hasOwn(ENDING_AMBIENT_PRESETS, id) ? ENDING_AMBIENT_PRESETS[id] : null;
};
