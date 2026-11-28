import { nebulaConfig, nebulaDrift } from './scene_config.js';
function paintLayer(context, size, layer) {
  context.clearRect(0, 0, size, size);
  for (const blob of layer.blobs) {
    const cx = blob.x * size;
    const cy = blob.y * size;
    const radius = blob.r * size;
    const [r, g, b, a] = blob.color;
    const gradient = context.createRadialGradient(cx, cy, radius * 0.05, cx, cy, radius);
    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a})`);
    gradient.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${(a * 0.4).toFixed(3)})`);
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
}
// Layered canvas-texture sprites that drift slowly. Cheaper on low tier (fewer layers, smaller textures).
export function createNebula(THREE, { documentRef = globalThis.document, tier = 'medium', reducedMotion = false } = {}) {
  const group = new THREE.Group();
  if (!documentRef) return group;
  const { textureSize, layers } = nebulaConfig({ tier });
  const entries = [];
  for (const layer of layers) {
    const canvas = documentRef.createElement('canvas');
    canvas.width = textureSize;
    canvas.height = textureSize;
    const context = canvas.getContext('2d');
    if (!context) continue;
    paintLayer(context, textureSize, layer);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
      opacity: layer.opacity,
    }));
    sprite.scale.set(layer.scale[0], layer.scale[1], 1);
    sprite.position.set(layer.position[0], layer.position[1], layer.position[2]);
    group.add(sprite);
    entries.push({ layer, sprite });
  }
  group.userData.update = (seconds) => {
    for (const { layer, sprite } of entries) {
      const drift = nebulaDrift(layer, seconds, reducedMotion);
      sprite.position.set(layer.position[0] + drift.x, layer.position[1] + drift.y, layer.position[2]);
      sprite.material.rotation = drift.rotation;
    }
  };
  group.userData.update(0);
  return group;
}
