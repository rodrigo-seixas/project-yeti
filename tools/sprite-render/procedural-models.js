import * as THREE from 'three';

// Placeholder low-poly models built in code, used until CC0 models are added.
// Flat shading and few faces give the low-poly look.
const flat = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9 });

export function createProceduralModel(name) {
  if (name === 'tree') return createPine();
  throw new Error(`Unknown procedural model: ${name}`);
}

function createPine() {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.6, 6), flat(0x6b4a33));
  trunk.position.y = 0.3;
  tree.add(trunk);
  const tiers = [
    { radius: 0.75, height: 0.9, y: 0.85 },
    { radius: 0.58, height: 0.8, y: 1.35 },
    { radius: 0.4, height: 0.7, y: 1.8 },
  ];
  for (const tier of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.radius, tier.height, 7), flat(0x2f6b5a));
    cone.position.y = tier.y;
    cone.rotation.y = tier.y; // vary facets per tier
    tree.add(cone);
    const snow = new THREE.Mesh(new THREE.ConeGeometry(tier.radius * 0.7, tier.height * 0.45, 7), flat(0xf4f9fc));
    snow.position.y = tier.y + tier.height * 0.29;
    snow.rotation.y = tier.y;
    tree.add(snow);
  }
  return tree;
}
