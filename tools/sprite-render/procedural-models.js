import * as THREE from 'three';

// Placeholder low-poly models built in code, used until CC0 models are added.
// Flat shading and few faces give the low-poly look.
const flat = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9 });

export function createProceduralModel(name) {
  if (name === 'tree') return createPine();
  if (name === 'rock') return createRock();
  if (name === 'mound') return createMound();
  if (name === 'ramp') return createRamp();
  if (name === 'lift-tower') return createLiftTower();
  if (name === 'lift-chair') return createLiftChair();
  if (name === 'lodge') return createLodge();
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
  // A soft snow pile (designer reference, #14): one big rounded puff flanked by two smaller
  // ones, sitting on a low, flat snow base. Few, large, smooth shapes read as soft snow,
  // never as a faceted grey rock.
  const mound = new THREE.Group();
  const snow = new THREE.MeshStandardMaterial({ color: 0xe8f2fa, roughness: 0.7 });
  const puff = (radius, x, y, z, squash = 0.85) => {
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 20), snow);
    sphere.scale.set(1, squash, 1);
    sphere.position.set(x, y, z);
    mound.add(sphere);
  };
  // Big centre puff with a smaller bump on top, and one smaller puff on each side.
  puff(0.62, 0, 0.42, -0.05);
  puff(0.44, -0.14, 0.7, -0.02, 0.75);
  puff(0.42, -0.72, 0.26, 0.12);
  puff(0.36, 0.74, 0.22, 0.14);
  puff(0.24, -0.98, 0.14, 0.28);
  puff(0.2, 0.98, 0.12, 0.3);

  // Low, flat snow base the puffs sit on.
  const base = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), snow);
  base.scale.set(1.3, 0.09, 0.85);
  mound.add(base);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.25, 28), new THREE.MeshBasicMaterial({ color: 0xc6dbea }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.08, 0.72, 1);
  shadow.position.y = 0.005;
  mound.add(shadow);
  return mound;
}

function createRamp() {
  // A packed-snow jump ramp with an icy blue tint (spec 004, revised in #39 and #41): a white wedge facing the camera almost
  // straight on, with soft snow drifts along its sides, so it reads as snow.
  const ramp = new THREE.Group();
  const halfWidth = 0.7;
  const near = 0.85;
  const far = -0.85;
  const height = 0.62;
  const a = [-halfWidth, 0, near];
  const b = [halfWidth, 0, near];
  const c = [-halfWidth, 0, far];
  const d = [halfWidth, 0, far];
  const e = [-halfWidth, height, far];
  const f = [halfWidth, height, far];
  const triangles = (...points) => new Float32Array(points.flat());
  const mesh = (positions, material) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    return new THREE.Mesh(geometry, material);
  };
  const top = new THREE.MeshStandardMaterial({ color: 0xd3eafa, roughness: 0.6, side: THREE.DoubleSide });
  const sides = new THREE.MeshStandardMaterial({ color: 0x7fb3d8, roughness: 0.95, flatShading: true, side: THREE.DoubleSide });
  const snow = new THREE.MeshStandardMaterial({ color: 0xe6f2fb, roughness: 1, flatShading: true });
  const wedge = new THREE.Group();
  wedge.add(mesh(triangles(a, b, f, a, f, e), top));
  wedge.add(mesh(triangles(a, e, c, b, d, f, c, e, f, c, f, d), sides));
  // Only a slight turn, so the ramp faces the skier but still shows a little depth.
  wedge.rotation.y = -0.12;
  ramp.add(wedge);
  const slope = Math.atan2(height, near - far);
  const along = (t) => ({ y: height * (1 - t), z: far + (near - far) * t });
  // Soft snow banks along both edges: long, lumpy drifts that follow the slope.
  const random = seeded(39);
  for (const side of [-1, 1]) {
    const bank = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), snow);
    bank.scale.set(0.16, 0.2, (near - far) * 0.55);
    bank.rotation.x = slope;
    bank.position.set(side * (halfWidth + 0.03), height / 2 + 0.02, 0);
    wedge.add(bank);
    for (let i = 0; i < 4; i += 1) {
      const t = 0.1 + i * 0.25 + random() * 0.08;
      const { y, z } = along(t);
      const size = 0.1 + random() * 0.05;
      const lump = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 1), snow);
      lump.scale.set(1.2, 0.7, 1.4);
      lump.position.set(side * (halfWidth + 0.06 + random() * 0.05), y + 0.04, z);
      wedge.add(lump);
    }
  }
  // Faint groomed lines run up the riding surface and show the jump's direction.
  for (const x of [-0.3, 0.3]) {
    const groove = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 1.7), new THREE.MeshBasicMaterial({ color: 0x6aa2cc }));
    groove.rotation.x = slope;
    groove.position.set(x, height / 2 + 0.01, 0);
    wedge.add(groove);
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), new THREE.MeshBasicMaterial({ color: 0xa9cbe3 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.9, 1, 1);
  shadow.position.y = 0.005;
  ramp.add(shadow);
  return ramp;
}

// Scenery outside the slope (#33): chairlift tower, chair with two riders, and a log lodge.
function createLiftTower() {
  const tower = new THREE.Group();
  const steel = flat(0x6d7f8c);
  const dark = flat(0x3e4b55);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 2.8, 6), steel);
  pole.position.y = 1.4;
  tower.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.12), steel);
  arm.position.y = 2.75;
  tower.add(arm);
  for (const side of [-1, 1]) {
    const wheels = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.16), dark);
    wheels.position.set(side * 0.68, 2.66, 0);
    tower.add(wheels);
  }
  const snowCap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.14), flat(0xf4f9fc));
  snowCap.position.y = 2.83;
  tower.add(snowCap);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.16, 8), flat(0x9aa8b2));
  base.position.y = 0.08;
  tower.add(base);
  return tower;
}

function createLiftChair() {
  const chair = new THREE.Group();
  const steel = flat(0x5a6873);
  const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), steel);
  hanger.position.y = 1.15;
  chair.add(hanger);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.32), flat(0x2f5d7c));
  seat.position.y = 0.68;
  chair.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.05), flat(0x2f5d7c));
  back.position.set(0, 0.8, 0.17);
  chair.add(back);
  // Two seated riders, seen from behind as the chair climbs away from the camera.
  [[-0.22, 0x3c9a8f], [0.22, 0xf2b134]].forEach(([x, color]) => {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.22), flat(color));
    torso.position.set(x, 0.92, 0.04);
    chair.add(torso);
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), flat(0xf1f4f6));
    head.position.set(x, 1.16, 0.04);
    chair.add(head);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.32), flat(0x23394a));
    legs.position.set(x, 0.7, -0.2);
    chair.add(legs);
    const skis = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.75), flat(0xe06c4f));
    skis.position.set(x, 0.42, -0.32);
    skis.rotation.x = 0.35;
    chair.add(skis);
  });
  return chair;
}

function createLodge() {
  const lodge = new THREE.Group();
  const width = 2.2;
  const depth = 1.5;
  const wallHeight = 1.05;
  const walls = new THREE.Mesh(new THREE.BoxGeometry(width, wallHeight, depth), flat(0x8a5a36));
  walls.position.y = wallHeight / 2;
  lodge.add(walls);
  // Darker log lines across the walls.
  for (let row = 1; row < 5; row += 1) {
    const log = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, 0.035, depth + 0.02), flat(0x5e3b22));
    log.position.y = (row / 5) * wallHeight;
    lodge.add(log);
  }
  // Gable roof: two slanted slabs covered in thick snow.
  const roofAngle = 0.55;
  const slab = Math.hypot(depth / 2 + 0.25, Math.tan(roofAngle) * (depth / 2 + 0.25));
  for (const side of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, 0.1, slab), flat(0x6b4429));
    roof.rotation.x = side * roofAngle;
    roof.position.set(0, wallHeight + Math.sin(roofAngle) * slab / 2 - 0.05, -side * Math.cos(roofAngle) * slab / 2 * 0.98);
    lodge.add(roof);
    const snow = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.14, slab * 0.98), new THREE.MeshStandardMaterial({ color: 0xf6fafd, roughness: 0.8 }));
    snow.rotation.x = side * roofAngle;
    snow.position.set(0, wallHeight + Math.sin(roofAngle) * slab / 2 + 0.06, -side * Math.cos(roofAngle) * slab / 2 * 0.98);
    lodge.add(snow);
  }
  // Gable ends close the triangle under the roof.
  const gable = new THREE.Shape();
  const gableHalf = depth / 2;
  gable.moveTo(-gableHalf, 0);
  gable.lineTo(gableHalf, 0);
  gable.lineTo(0, Math.tan(roofAngle) * gableHalf);
  gable.closePath();
  for (const side of [-1, 1]) {
    const end = new THREE.Mesh(new THREE.ShapeGeometry(gable), new THREE.MeshStandardMaterial({ color: 0x7a4e2f, flatShading: true, side: THREE.DoubleSide }));
    end.rotation.y = Math.PI / 2;
    end.position.set(side * width / 2, wallHeight, 0);
    lodge.add(end);
  }
  // Front door, warm lit windows and a chimney.
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, 0.04), flat(0x4a2e1a));
  door.position.set(0.25, 0.31, depth / 2 + 0.02);
  lodge.add(door);
  for (const x of [-0.6, 0.8]) {
    const window = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.04), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
    window.position.set(x, 0.6, depth / 2 + 0.02);
    lodge.add(window);
  }
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.6, 0.24), flat(0x7d7d7d));
  chimney.position.set(-0.6, wallHeight + 0.55, 0.2);
  lodge.add(chimney);
  const chimneySnow = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.3), flat(0xf6fafd));
  chimneySnow.position.set(-0.6, wallHeight + 0.88, 0.2);
  lodge.add(chimneySnow);
  // Snow drift around the base.
  const drift = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), new THREE.MeshBasicMaterial({ color: 0xdfeaf2 }));
  drift.rotation.x = -Math.PI / 2;
  drift.scale.set(1, 0.8, 1);
  drift.position.y = 0.005;
  lodge.add(drift);
  lodge.rotation.y = 0.5;
  return lodge;
}

// Original skier seen from behind, skiing away from the camera.
// Poses: straight, left, right (leaning into the turn) and crashed.
// Skier, option A from #15 ("aventureiro retrô"): a puffy yellow jacket with a teal band,
// teal trousers, a red bobble beanie with a white pompom and a red-and-white scarf flying
// behind. Warm colours stand out on the snow and against the blue-grey Yeti.
// Poses: straight, left, right (leaning into the turn) and crashed (fallen in the snow).
function createSkier(pose) {
  const body = new THREE.Group();
  const jacket = flat(0xf2b134);
  const teal = flat(0x2d6f7a);
  const red = flat(0xe0503a);
  const white = flat(0xf4f9fc);
  const dark = flat(0x1b2731);
  const box = (w, h, d, material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  const ball = (radius, material, detail = 0) => new THREE.Mesh(new THREE.IcosahedronGeometry(radius, detail), material);

  for (const side of [-1, 1]) {
    const ski = box(0.1, 0.04, 1.3, red);
    ski.position.set(side * 0.16, 0.02, -0.15);
    body.add(ski);
    const tip = box(0.1, 0.04, 0.18, red);
    tip.position.set(side * 0.16, 0.06, -0.86);
    tip.rotation.x = 0.5;
    body.add(tip);
    const leg = box(0.15, 0.5, 0.17, teal);
    leg.position.set(side * 0.16, 0.3, 0);
    leg.rotation.x = -0.25;
    body.add(leg);
    const boot = box(0.17, 0.14, 0.24, flat(0x2a2f36));
    boot.position.set(side * 0.16, 0.1, -0.02);
    body.add(boot);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 4), dark);
    pole.position.set(side * 0.4, 0.45, -0.05);
    pole.rotation.x = 0.35;
    pole.rotation.z = side * -0.15;
    body.add(pole);
  }
  const torso = box(0.48, 0.5, 0.32, jacket);
  torso.position.set(0, 0.78, 0.04);
  torso.rotation.x = -0.35;
  body.add(torso);
  const band = box(0.5, 0.12, 0.34, teal);
  band.position.set(0, 0.8, 0.04);
  band.rotation.x = -0.35;
  body.add(band);
  for (const side of [-1, 1]) {
    const arm = box(0.12, 0.4, 0.13, jacket);
    arm.position.set(side * 0.31, 0.72, -0.05);
    arm.rotation.x = 0.5;
    body.add(arm);
    const glove = box(0.13, 0.1, 0.13, dark);
    glove.position.set(side * 0.33, 0.55, -0.2);
    body.add(glove);
  }
  const head = ball(0.17, flat(0xf1c7a5));
  head.position.set(0, 1.12, -0.02);
  body.add(head);
  const goggles = box(0.28, 0.08, 0.06, dark);
  goggles.position.set(0, 1.13, -0.18);
  body.add(goggles);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), red);
  hat.position.set(0, 1.16, -0.02);
  body.add(hat);
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.07, 10), white);
  hatBand.position.set(0, 1.17, -0.02);
  body.add(hatBand);
  const pompom = ball(0.08, white, 1);
  pompom.position.set(0, 1.38, 0);
  body.add(pompom);
  // Scarf round the neck, with its striped tail flying out behind.
  const scarf = box(0.32, 0.08, 0.2, red);
  scarf.position.set(0, 1.0, 0);
  body.add(scarf);
  for (let index = 0; index < 3; index += 1) {
    const tail = box(0.12, 0.05, 0.2, index % 2 ? white : red);
    tail.position.set(0.12 + index * 0.05, 1.02 + index * 0.03, 0.2 + index * 0.18);
    tail.rotation.y = 0.3;
    body.add(tail);
  }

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
