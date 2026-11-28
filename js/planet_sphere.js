// Rotating planet for the Planet Vista plate (mission 4). Pure maths, no DOM, never throws.
// The plate has a painted planet. We draw a real orthographic sphere over exactly that disc and spin it about its axis, so the
// surface features travel across the disc and wrap around the limb. The texture is the isolated sphere image (front hemisphere;
// the far side mirrors it, which is seamless at the limb). Lighting is fixed, so the terminator stays put while the surface turns.
// The painted ring crossing and the painted clouds sit in front of the planet in the plate, so those plate pixels are copied back
// over the sphere (foregroundAlpha). Coordinates are plate pixels (545 x 471).
export const PLATE = Object.freeze({ w: 545, h: 471 });
/** The painted planet disc in the plate, fitted through three limb points read off the plate (the disc runs off the top and right edges). */
export const PLANET = Object.freeze({ cx: 432, cy: 115, r: 125, pad: 4 });
/** Seconds for one full turn. Slow enough to read as a planet, fast enough to see movement within 15 to 30 s. */
export const ROTATION_SECONDS = 60;
export const rotationAt = (seconds) => ((Number.isFinite(seconds) ? seconds : 0) / ROTATION_SECONDS) * Math.PI * 2;
/** Output canvas size (px) per device tier. */
export const sphereSize = (tier) => (tier === 'high' ? 320 : tier === 'low' ? 176 : 240);
const LIGHT = (() => { const l = [-0.55, -0.4, 0.73]; const n = Math.hypot(...l); return l.map((v) => v / n); })();
/**
 * Per-pixel constants for an n x n output (does not depend on time). Pixels outside the disc have alpha 0.
 * lonOff = longitude of the surface point relative to the view centre; shade = fixed lighting (0..1.3); rim = limb glow.
 */
export function buildSphereMap(n) {
  const size = Math.max(8, Math.floor(n));
  const count = size * size;
  const map = { n: size, alpha: new Float32Array(count), lonOff: new Float32Array(count), sinLat: new Float32Array(count), cosLat: new Float32Array(count), shade: new Float32Array(count), rim: new Float32Array(count) };
  const feather = 1.6 / (size / 2);
  for (let j = 0; j < size; j += 1) {
    for (let i = 0; i < size; i += 1) {
      const u = ((i + 0.5) / size) * 2 - 1;
      const v = ((j + 0.5) / size) * 2 - 1; // down is positive
      const rr = Math.hypot(u, v);
      const k = j * size + i;
      if (rr >= 1) continue;
      const z = Math.sqrt(1 - rr * rr);
      map.alpha[k] = Math.min(1, (1 - rr) / feather);
      map.lonOff[k] = Math.atan2(u, z);
      map.sinLat[k] = -v; // north up
      map.cosLat[k] = Math.sqrt(Math.max(0, 1 - v * v));
      const diff = Math.max(0, u * LIGHT[0] + v * LIGHT[1] + z * LIGHT[2]);
      map.shade[k] = 0.42 + 0.78 * diff ** 0.85;
      map.rim[k] = (1 - z) ** 3 * 0.55 * Math.max(0, 0.35 - (u * LIGHT[0] + v * LIGHT[1]) * 0.8);
    }
  }
  return map;
}
/** Source-disc coordinates (-1..1) for a surface point at longitude lonOff + rot. The far side mirrors the near side. */
export function textureCoord(lonOff, rot, sinLat, cosLat) {
  return { x: Math.sin(lonOff + rot) * cosLat, y: -sinLat };
}
/** Smoothstep helper. */
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Centre line of the painted ring where it crosses in front of the planet (plate px), measured from the plate by column. */
const RING_PATH = Object.freeze([[300, 170], [340, 166], [380, 155], [420, 145], [480, 134], [546, 120]]);
export function ringCenterY(x) {
  if (x <= RING_PATH[0][0]) return RING_PATH[0][1];
  for (let i = 1; i < RING_PATH.length; i += 1) {
    const [x1, y1] = RING_PATH[i];
    const [x0, y0] = RING_PATH[i - 1];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return RING_PATH.at(-1)[1];
}
/** The ring is thicker on the near (left) side. */
export const ringHalfWidth = (x) => Math.max(13, 24 - (x - 310) * 0.04);
/** Top edge of the painted cloud bank over the planet (plate y for a given x); clouds lie below this line. */
export const cloudTopY = (x) => (x < 373 ? 400 : Math.max(118, 200 - (x - 373) * 0.47));
/**
 * How much of a plate pixel belongs in front of the planet (0 = planet, 1 = ring or cloud). lum is 0..255 luminance.
 * Highlights on the planet's lit side have the same colour as the ring, so the ring is found by position (a band along its path)
 * plus brightness; the cloud bank by its top edge plus brightness.
 */
export function foregroundAlpha(x, y, lum) {
  const hw = ringHalfWidth(x);
  const band = 1 - smooth(hw * 0.7, hw, Math.abs(y - ringCenterY(x)));
  const ring = band * smooth(104, 134, lum);
  const top = cloudTopY(x);
  // Along the lit top edge the brightness test finds the cloud; deeper in the bank everything is cloud, so it stays as painted.
  const cloud = Math.max(smooth(top - 4, top + 6, y) * smooth(118, 150, lum), smooth(top + 12, top + 30, y));
  return Math.max(ring, cloud);
}
/** Bounding box of the sphere canvas in percent of the plate. */
export function sphereBox() {
  const R = PLANET.r + PLANET.pad;
  return { left: ((PLANET.cx - R) / PLATE.w) * 100, top: ((PLANET.cy - R) / PLATE.h) * 100, width: ((2 * R) / PLATE.w) * 100, height: ((2 * R) / PLATE.h) * 100 };
}
