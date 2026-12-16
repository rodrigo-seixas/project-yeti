import * as THREE from 'three';

// Placeholder low-poly models built in code, used until CC0 models are added.
// Flat shading and few faces give the low-poly look.
const flat = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9 });

export function createProceduralModel(name) {
  if (name === 'tree') return createPine();
  if (name === 'rock') return createRock();
  if (name === 'mound') return createMound();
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

// Deterministic pseudo-random numbers so every render of a model is identical.
function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

// Pushes each vertex outward by a small random amount for a chunky, hand-made look.
function jitter(geometry, amount, seed) {
  const random = seeded(seed);
  const position = geometry.attributes.position;
  const offsets = new Map();
  for (let index = 0; index < position.count; index += 1) {
    const key = `${position.getX(index).toFixed(3)},${position.getY(index).toFixed(3)},${position.getZ(index).toFixed(3)}`;
    if (!offsets.has(key)) offsets.set(key, 1 + (random() - 0.5) * amount);
    const factor = offsets.get(key);
    position.setXYZ(index, position.getX(index) * factor, position.getY(index) * factor, position.getZ(index) * factor);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function createRock() {
  const rock = new THREE.Group();
  const main = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(0.6, 0), 0.35, 7), flat(0x6f7c88));
  main.scale.set(1.3, 0.75, 1);
  main.position.y = 0.38;
  rock.add(main);
  const side = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(0.32, 0), 0.4, 11), flat(0x5d6a75));
  side.scale.set(1.2, 0.8, 1);
  side.position.set(0.72, 0.2, 0.15);
  rock.add(side);
  const snow = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(0.42, 0), 0.3, 5), flat(0xf4f9fc));
  snow.scale.set(1.3, 0.35, 1);
  snow.position.set(-0.08, 0.72, -0.05);
  rock.add(snow);
  return rock;
}

function createMound() {
  // A soft, wide snow bump: round, light and low so it reads as "slows you down", not "stops you".
  const mound = new THREE.Mesh(
    jitter(new THREE.SphereGeometry(0.8, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0.12, 3),
    flat(0xb4d0e2),
  );
  mound.scale.set(1.5, 0.45, 1);
  return mound;
}
