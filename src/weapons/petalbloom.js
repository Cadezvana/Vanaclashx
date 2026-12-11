/**
 * PETALBLOOM — magical flower staff.
 * Turned wooden haft with brass ferrules and a wrapping vine, crowned by a
 * layered bloom: sculpted petals, glowing pink heart, hanging dew charms.
 */
import * as THREE from 'three';
import { rboxGeo, cylGeo, sphereGeo, coneGeo, torusGeo, put, group, leafGeo, tube, ring } from '../lib/parts.js';
import * as MAT from '../lib/materials.js';

export function buildPetalbloom() {
  const g = group(null, [0, 0, 0], [0, 0, 0], 'WEAPON_Petalbloom');
  const M = {
    wood: MAT.wood(0x7a4b2c, { roughness: 0.72 }),
    darkWood: MAT.wood(0x4a2b19, { roughness: 0.8 }),
    brass: MAT.metal(0xc9a45c, { roughness: 0.3, metalness: 0.9 }),
    silver: MAT.metal(0xd8e2ea, { roughness: 0.24 }),
    pink: MAT.plastic(0xff7fc0, { roughness: 0.34, clearcoat: 0.5 }),
    pinkDeep: MAT.plastic(0xe64a96, { roughness: 0.4 }),
    white: MAT.plastic(0xfff4fa, { roughness: 0.28 }),
    leaf: MAT.fabric(0x3f9a52, { roughness: 0.6 }),
    leafLight: MAT.fabric(0x6cc46a, { roughness: 0.58 }),
    vine: MAT.fabric(0x2f7a45, { roughness: 0.7 }),
    glow: MAT.energy(0xff59b0, { intensity: 2.4 }),
    core: MAT.glowBasic(0xffd6ef),
    dew: MAT.glass(0xd9fff0, { transmission: 0.9, thickness: 0.12, roughness: 0.05 }),
  };

  /* ------------------------------------------------------------- haft */
  const haft = group(g, [0, 0, 0], [0, 0, 0], 'haft');
  // grip at origin, shaft runs up
  put(haft, cylGeo(0.046, 0.062, 1.86, 12), M.wood, [0, 0.62, 0], [0, 0, 0], 'staffShaft');
  put(haft, cylGeo(0.058, 0.046, 0.26, 12), M.darkWood, [0, 1.48, 0], [0, 0, 0], 'shaftTaper');
  // leather grip wrap
  for (let i = 0; i < 8; i++) {
    put(haft, torusGeo(0.058, 0.013, 5, 14), M.darkWood, [0, -0.02 + i * 0.048, 0], [Math.PI / 2, 0, 0], 'gripWrap');
  }
  // brass ferrules
  [-0.2, 0.16, 1.2].forEach((y, i) => {
    put(haft, cylGeo(0.072, 0.072, 0.07, 12), M.brass, [0, y, 0], [0, 0, 0], `ferrule${i}`);
    put(haft, torusGeo(0.073, 0.012, 5, 16), M.silver, [0, y + 0.035, 0], [Math.PI / 2, 0, 0], 'ferruleRim');
  });
  // bottom cap + small leaf
  put(haft, coneGeo(0.062, 0.14, 6), M.brass, [0, -0.28, 0], [Math.PI, 0, 0], 'buttCap');
  put(haft, sphereGeo(0.045, 12, 10), M.dew, [0, -0.35, 0], [0, 0, 0], 'buttDew');
  put(haft, leafGeo(0.22, 0.1, 0.02), M.leaf, [0.05, -0.18, 0], [0, 0, 0.9], 'buttLeaf');

  // wrapping vine with leaves and a rose
  const vinePts = [];
  for (let i = 0; i < 40; i++) {
    const t = i / 39;
    const a = t * Math.PI * 6.2;
    const y = -0.14 + t * 1.45;
    vinePts.push([Math.cos(a) * 0.066, y, Math.sin(a) * 0.066]);
  }
  tube(haft, M.vine, vinePts, 0.016, 90, 5, 'wrappingVine');
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const a = t * Math.PI * 6.2 + 0.8;
    const y = -0.1 + t * 1.42;
    const lf = put(haft, leafGeo(0.16, 0.075, 0.016), i % 2 ? M.leaf : M.leafLight,
      [Math.cos(a) * 0.1, y, Math.sin(a) * 0.1], [0, -a + Math.PI / 2, 0.5 + (i % 3) * 0.25], 'vineLeaf');
    lf.castShadow = true;
  }
  // hanging charm chain
  tube(g, M.brass, [[0.07, 0.42, 0], [0.14, 0.34, 0.02], [0.15, 0.24, 0.01]], 0.008, 16, 4, 'charmChain');
  put(g, sphereGeo(0.03, 10, 8), M.glow, [0.15, 0.21, 0.01], [0, 0, 0], 'charmOrb');
  put(g, torusGeo(0.045, 0.01, 5, 14), M.silver, [0.15, 0.21, 0.01], [0, 0, 0], 'charmRing');

  /* -------------------------------------------------------- bloom head */
  const bloom = group(g, [0, 1.62, 0], [0, 0.15, 0], 'bloomHead');
  // receptacle / calyx knot
  put(bloom, sphereGeo(0.13, 16, 12), M.vine, [0, -0.02, -0.03], [0, 0, 0], 'receptacle');
  put(bloom, sphereGeo(0.1, 14, 10), M.leaf, [0, -0.02, -0.07], [0, 0, 0], 'calyxBack');
  // sepals hugging the stem
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    put(bloom, leafGeo(0.26, 0.11, 0.03), i % 2 ? M.leaf : M.leafLight,
      [Math.cos(a) * 0.08, -0.04, Math.sin(a) * 0.04], [0.9, -a, 0.2], 'sepal');
  }
  // layered petals in the flower plane (facing forward)
  const rings = [
    { n: 7, len: 0.34, wid: 0.31, r: 0.09, z: -0.01, tilt: 0.26, mat: M.pinkDeep },
    { n: 7, len: 0.29, wid: 0.27, r: 0.085, z: 0.03, tilt: 0.16, mat: M.pink },
    { n: 5, len: 0.22, wid: 0.21, r: 0.07, z: 0.06, tilt: 0.08, mat: M.white },
  ];
  rings.forEach((ring, li) => {
    for (let i = 0; i < ring.n; i++) {
      const a = (i / ring.n) * Math.PI * 2 + li * 0.28;
      const arm = group(bloom, [0, 0, ring.z], [0, 0, a], 'petalArm');
      const petal = put(arm, leafGeo(ring.len, ring.wid, 0.04, 0.55), li === 2 ? M.white : ring.mat,
        [0, ring.r, 0], [ring.tilt, 0, 0], 'petal');
      petal.castShadow = true;
      // soft crease rather than a tip stud
      put(arm, rboxGeo(0.014, ring.len * 0.5, 0.008, 0.003), M.petalLight,
        [0, ring.r + ring.len * 0.3, 0.028 + ring.z * 0.2], [ring.tilt, 0, 0], 'petalVein');
    }
  });
  // glowing heart
  const heart = put(bloom, sphereGeo(1, 18, 14), M.glow, [0, 0, 0.1], [0, 0, 0], 'bloomHeart');
  heart.scale.set(0.13, 0.13, 0.075);
  const core = put(bloom, sphereGeo(1, 14, 12), M.core, [0, 0, 0.145], [0, 0, 0], 'bloomCore');
  core.scale.set(0.075, 0.075, 0.05);
  // pollen ring
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    put(bloom, sphereGeo(0.018, 8, 6), M.heartLight, [Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.185], [0, 0, 0], 'pollen');
  }
  // floating dew beads
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.5;
    put(bloom, sphereGeo(0.022 + (i % 3) * 0.006, 12, 10), M.dew,
      [Math.cos(a) * (0.34 + i * 0.01), Math.sin(a) * 0.3, 0.08 + (i % 2) * 0.08], [0, 0, 0], 'dewBead');
  }
  // leaves framing the bloom
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.7;
    put(bloom, leafGeo(0.4, 0.16, 0.026), i % 2 ? M.leafLight : M.leaf,
      [Math.cos(a) * 0.16, Math.sin(a) * 0.16 - 0.06, -0.06], [0.4, -a, 0], 'bloomLeaf');
  }

  const light = new THREE.PointLight(0xff69b8, 1.5, 2.6, 2);
  light.position.set(0, 1.8, 0.1);
  g.add(light);

  g.userData.mats = M;
  g.userData.weapon = { name: 'Petalbloom', grip: 'right' };
  return g;
}
