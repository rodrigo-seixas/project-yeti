import * as THREE from 'three';

// Placeholder low-poly models built in code, used until CC0 models are added.
// Flat shading and few faces give the low-poly look.
const flat = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9 });

export function createProceduralModel(name) {
  if (name === 'tree') return createPine();
  if (name === 'rock') return createRock();
  if (name === 'mound') return createMound();
  if (name.startsWith('skier')) return createSkier(name.split('-')[1] ?? 'straight');
  if (name.startsWith('yeti')) return createYeti(name.split('-')[1] ?? 'run1');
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
  // A soft, puffy snow pile (designer references, #14): smooth rounded puffs heaped on a low,
  // flat base, pale with blue shading. Round and soft, so it never reads as a faceted grey rock.
  const mound = new THREE.Group();
  const snow = new THREE.MeshStandardMaterial({ color: 0xe4f0fa, roughness: 0.7 });
  const random = seeded(19);
  const puff = (radius, x, y, z) => {
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), snow);
    sphere.scale.set(1, 0.78, 1);
    sphere.position.set(x, y, z);
    mound.add(sphere);
  };
  // Overlapping puffs in shrinking rings make a soft, lumpy heap that tapers to the top.
  const rings = [
    { count: 11, radius: 0.92, puff: 0.38, y: 0.16 },
    { count: 8, radius: 0.62, puff: 0.38, y: 0.4 },
    { count: 5, radius: 0.32, puff: 0.34, y: 0.66 },
  ];
  for (const ring of rings) {
    for (let index = 0; index < ring.count; index += 1) {
      const angle = (index / ring.count) * Math.PI * 2 + random() * 0.4;
      const size = ring.puff * (0.8 + random() * 0.4);
      puff(size, Math.cos(angle) * ring.radius * 1.15, ring.y + (random() - 0.5) * 0.08, Math.sin(angle) * ring.radius);
    }
  }
  puff(0.62, 0, 0.3, 0);
  puff(0.34, 0, 0.86, 0);

  // Faint blue contact shadow grounds the pile on the slope.
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.25, 28), new THREE.MeshBasicMaterial({ color: 0xc6dbea }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.15, 0.95, 1);
  shadow.position.y = 0.005;
  mound.add(shadow);
  return mound;
}

// Original skier seen from behind, skiing away from the camera.
// Poses: straight, left, right (leaning into the turn) and crashed.
function createSkier(pose) {
  const body = new THREE.Group();
  const jacket = flat(0xe06c4f);
  const pants = flat(0x23394a);
  const dark = flat(0x1b2731);

  for (const side of [-1, 1]) {
    const ski = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 1.3), flat(0xf2b134));
    ski.position.set(side * 0.16, 0.02, -0.15);
    body.add(ski);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.16), pants);
    leg.position.set(side * 0.16, 0.3, 0);
    leg.rotation.x = -0.25;
    body.add(leg);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 4), dark);
    pole.position.set(side * 0.38, 0.45, -0.05);
    pole.rotation.x = 0.35;
    pole.rotation.z = side * -0.15;
    body.add(pole);
  }
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.3), jacket);
  torso.position.set(0, 0.78, 0.04);
  torso.rotation.x = -0.35;
  body.add(torso);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.4, 0.12), jacket);
    arm.position.set(side * 0.3, 0.72, -0.05);
    arm.rotation.x = 0.5;
    body.add(arm);
  }
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), flat(0xf1f4f6));
  head.position.set(0, 1.12, -0.02);
  body.add(head);
  const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.05), dark);
  goggles.position.set(0, 1.12, -0.18);
  body.add(goggles);

  const skier = new THREE.Group();
  skier.add(body);
  if (pose === 'left' || pose === 'right') {
    const side = pose === 'left' ? 1 : -1;
    body.rotation.z = side * 0.32; // lean into the turn
    body.rotation.y = side * 0.35; // skis point toward the turn
  }
  if (pose === 'crashed') {
    body.rotation.x = -1.35; // fallen backwards in the snow
    body.rotation.y = 0.5;
    body.position.y = 0.2;
  }
  return skier;
}

// Original Yeti design: a hulking, icy blue-grey creature with a shaggy back ridge and
// curved dark horns, seen from behind as it chases the skier down the slope.
// Poses: run1 / run2 (alternating stride) and catch (arms raised over the head).
function createYeti(pose) {
  const fur = flat(0xa3b7c7);
  const furShade = flat(0x7790a4);
  const skin = flat(0x4a5d70);
  const horn = flat(0x2b2f3a);
  const yeti = new THREE.Group();

  const body = new THREE.Mesh(jitter(new THREE.IcosahedronGeometry(0.7, 0), 0.18, 21), fur);
  body.scale.set(1.15, 1.05, 0.85);
  body.position.y = 1.15;
  yeti.add(body);
  // Shaggy ridge of fur along the back.
  for (let index = 0; index < 4; index += 1) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 5), furShade);
    tuft.position.set(0, 1.55 - index * 0.25, 0.5 - index * 0.04);
    tuft.rotation.x = 1.1;
    yeti.add(tuft);
  }
  const head = new THREE.Mesh(jitter(new THREE.DodecahedronGeometry(0.33, 0), 0.15, 9), fur);
  head.position.set(0, 1.95, -0.08);
  yeti.add(head);
  for (const side of [-1, 1]) {
    const hornMesh = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.4, 5), horn);
    hornMesh.position.set(side * 0.28, 2.18, -0.05);
    hornMesh.rotation.z = side * -0.7;
    yeti.add(hornMesh);
  }

  const stride = pose === 'run2' ? -1 : 1;
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.7, 0.34), furShade);
    leg.position.set(side * 0.35, 0.38, side * stride * 0.18);
    leg.rotation.x = side * stride * 0.35;
    yeti.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.46), skin);
    foot.position.set(side * 0.35, 0.06, side * stride * 0.25 - 0.06);
    yeti.add(foot);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.85, 0.3), fur);
    const hand = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), skin);
    if (pose === 'catch') {
      arm.position.set(side * 0.78, 1.95, -0.1);
      arm.rotation.z = side * -0.45;
      hand.position.set(side * 0.98, 2.38, -0.15);
    } else {
      arm.position.set(side * 0.85, 1.05, -side * stride * 0.2);
      arm.rotation.x = -side * stride * 0.5;
      arm.rotation.z = side * 0.25;
      hand.position.set(side * 0.95, 0.62, -side * stride * 0.4);
    }
    yeti.add(arm);
    yeti.add(hand);
  }
  return yeti;
}
