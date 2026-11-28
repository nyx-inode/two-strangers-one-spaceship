// Pure scene configuration for the Phase 5A atmosphere (SD-09). No Three.js, no DOM.
// Everything is derived from the capability tier so low-tier devices stay cheap.
export const TIERS = Object.freeze(['low', 'medium', 'high']);
const safeTier = (tier) => (TIERS.includes(tier) ? tier : 'medium');
// Star layers, far to near. Share of the particle budget, point size, base opacity, depth band (z), parallax factor.
const STAR_LAYERS = Object.freeze([
  Object.freeze({ name: 'far', share: 0.5, size: 0.05, opacity: 0.6, zMin: -16, zMax: -9, parallax: 0.2, twinkleDepth: 0.35, twinkleSpeed: 0.5, spin: 0.002, tint: [0.72, 0.86, 1] }),
  Object.freeze({ name: 'mid', share: 0.35, size: 0.08, opacity: 0.8, zMin: -9, zMax: -3, parallax: 0.5, twinkleDepth: 0.3, twinkleSpeed: 0.8, spin: 0.004, tint: [0.78, 0.92, 1] }),
  Object.freeze({ name: 'near', share: 0.15, size: 0.13, opacity: 0.9, zMin: -3, zMax: 3, parallax: 1, twinkleDepth: 0.4, twinkleSpeed: 1.1, spin: 0.007, tint: [1, 0.94, 0.86] }),
]);
/** Star layers whose counts sum to exactly `particleCount`. Low tier uses two layers. */
export function starLayerConfig({ tier = 'medium', particleCount = 170 } = {}) {
  const total = Math.max(0, Math.floor(Number(particleCount) || 0));
  const base = safeTier(tier) === 'low' ? [STAR_LAYERS[0], STAR_LAYERS[1]] : STAR_LAYERS;
  const shareSum = base.reduce((sum, layer) => sum + layer.share, 0);
  let assigned = 0;
  const layers = base.map((layer, index) => {
    const isLast = index === base.length - 1;
    const count = isLast ? total - assigned : Math.floor((total * layer.share) / shareSum);
    assigned += count;
    return { ...layer, tint: [...layer.tint], count };
  });
  return layers;
}
/** Small deterministic PRNG (mulberry32) so star fields are reproducible and testable. */
export function mulberry32(seed = 1) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Positions (xyz) and per-star colours (rgb, brightness varies 0.45 to 1) for one layer. */
export function generateStarData(layer, random = mulberry32(1)) {
  const positions = new Float32Array(layer.count * 3);
  const colors = new Float32Array(layer.count * 3);
  for (let index = 0; index < layer.count; index += 1) {
    const offset = index * 3;
    positions[offset] = (random() - 0.5) * 34;
    positions[offset + 1] = (random() - 0.5) * 22;
    positions[offset + 2] = layer.zMin + random() * (layer.zMax - layer.zMin);
    const brightness = 0.45 + random() * 0.55;
    colors[offset] = layer.tint[0] * brightness;
    colors[offset + 1] = layer.tint[1] * brightness;
    colors[offset + 2] = layer.tint[2] * brightness;
  }
  return { positions, colors };
}
/** Layer opacity at a time. Static (base opacity) under reduced motion. Always within [opacity*(1-depth), opacity]. */
export function twinkleOpacity(layer, seconds, reducedMotion = false) {
  if (reducedMotion) return layer.opacity;
  const wave = (Math.sin(seconds * layer.twinkleSpeed + layer.zMin) + 1) / 2;
  return layer.opacity * (1 - layer.twinkleDepth * (1 - wave));
}
// Nebula layers. Original palette: deep indigo, bioluminescent teal, orchid magenta, warm amber haze.
const NEBULA_LAYERS = Object.freeze([
  Object.freeze({ name: 'indigo-haze', scale: [24, 14], position: [-2, 1.5, -12], opacity: 0.85, driftAmp: 0.5, driftSpeed: 0.03, rotationSpeed: 0.004, blobs: Object.freeze([{ x: 0.5, y: 0.5, r: 0.5, color: [58, 44, 170, 0.34] }, { x: 0.3, y: 0.62, r: 0.3, color: [20, 90, 140, 0.22] }]) }),
  Object.freeze({ name: 'teal-glow', scale: [16, 9], position: [-4.5, 2.2, -9], opacity: 0.8, driftAmp: 0.7, driftSpeed: 0.045, rotationSpeed: -0.006, blobs: Object.freeze([{ x: 0.45, y: 0.5, r: 0.46, color: [45, 226, 208, 0.3] }, { x: 0.7, y: 0.35, r: 0.22, color: [61, 169, 255, 0.2] }]) }),
  Object.freeze({ name: 'orchid-veil', scale: [14, 8], position: [5, -1.5, -10], opacity: 0.7, driftAmp: 0.6, driftSpeed: 0.035, rotationSpeed: 0.005, blobs: Object.freeze([{ x: 0.5, y: 0.5, r: 0.48, color: [214, 90, 230, 0.24] }, { x: 0.28, y: 0.4, r: 0.25, color: [139, 125, 255, 0.2] }]) }),
  Object.freeze({ name: 'amber-dust', scale: [11, 6], position: [1, -3, -7.5], opacity: 0.55, driftAmp: 0.8, driftSpeed: 0.05, rotationSpeed: -0.004, blobs: Object.freeze([{ x: 0.5, y: 0.5, r: 0.45, color: [255, 160, 90, 0.16] }, { x: 0.65, y: 0.55, r: 0.2, color: [255, 106, 61, 0.1] }]) }),
]);
const NEBULA_BY_TIER = Object.freeze({ low: 2, medium: 3, high: 4 });
const NEBULA_TEXTURE = Object.freeze({ low: 128, medium: 256, high: 256 });
/** Nebula layer specs for a tier (2, 3 or 4 layers) and its canvas texture edge in pixels. */
export function nebulaConfig({ tier = 'medium' } = {}) {
  const key = safeTier(tier);
  return {
    textureSize: NEBULA_TEXTURE[key],
    layers: NEBULA_LAYERS.slice(0, NEBULA_BY_TIER[key]).map((layer) => ({ ...layer, scale: [...layer.scale], position: [...layer.position] })),
  };
}
/** Slow drift for one nebula layer. Zero under reduced motion. */
export function nebulaDrift(layer, seconds, reducedMotion = false) {
  if (reducedMotion) return { x: 0, y: 0, rotation: 0 };
  return {
    x: Math.sin(seconds * layer.driftSpeed) * layer.driftAmp,
    y: Math.cos(seconds * layer.driftSpeed * 0.8) * layer.driftAmp * 0.4,
    rotation: Math.sin(seconds * layer.rotationSpeed * 6) * 0.08,
  };
}
const CAMERA_AMPLITUDE = Object.freeze({ low: 0, medium: 0.18, high: 0.28 });
/** Gentle camera drift (world units). Zero on low tier and under reduced motion. */
export function cameraDrift({ tier = 'medium', seconds = 0, reducedMotion = false } = {}) {
  const amplitude = reducedMotion ? 0 : CAMERA_AMPLITUDE[safeTier(tier)];
  if (amplitude === 0) return { x: 0, y: 0 };
  return { x: Math.sin(seconds * 0.05) * amplitude, y: Math.sin(seconds * 0.037 + 1) * amplitude * 0.6 };
}
