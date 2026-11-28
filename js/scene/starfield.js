import { starLayerConfig, generateStarData, mulberry32, twinkleOpacity } from './scene_config.js';
// Layered stars: each depth layer is one Points object, so parallax comes from camera drift.
// Per-star brightness varies through vertex colours; twinkle animates each layer's opacity.
export function createStarfield(THREE, { count = 170, tier = 'medium', reducedMotion = false } = {}) {
  const group = new THREE.Group();
  const layers = starLayerConfig({ tier, particleCount: count });
  const random = mulberry32(20240);
  const entries = layers.map((layer) => {
    const { positions, colors } = generateStarData(layer, random);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: layer.size,
      vertexColors: true,
      transparent: true,
      opacity: layer.opacity,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const points = new THREE.Points(geometry, material);
    group.add(points);
    return { layer, points, material };
  });
  // Called from the existing single render loop. With reducedMotion it keeps the static frame.
  group.userData.update = (seconds) => {
    for (const { layer, points, material } of entries) {
      material.opacity = twinkleOpacity(layer, seconds, reducedMotion);
      points.rotation.y = reducedMotion ? 0 : seconds * layer.spin;
    }
  };
  group.userData.layers = layers;
  return group;
}
