/**
 * BLOOM — petal-armored naturalist.
 * Pink / green / white. Voluminous curly botanical hair with a living flower
 * crown, layered leaf capelet, petal skirt and root-grown boots.
 */
import * as THREE from 'three';
import * as MAT from '../lib/materials.js';
import {
  rboxGeo, rboxTaperGeo, sphereGeo, cylGeo, coneGeo, torusGeo, put, group, leafGeo, tube, ring,
} from '../lib/parts.js';
import { buildRig, makeArm, makeHand, makeHead, makeBoot, holdWeapon, addMark } from '../lib/humanoid.js';
import { belt, skirt, panel, kneePad, rivets } from '../lib/silhouette.js';
import { buildPetalbloom } from '../weapons/petalbloom.js';

export const meta = {
  id: 'bloom', name: 'BLOOM', title: 'Petalbloom', num: '04',
  colors: [
    { name: 'Blossom Pink', hex: '#ff7fc0' },
    { name: 'Sprout Green', hex: '#4fbf6a' },
    { name: 'Petal White', hex: '#fff4fa' },
    { name: 'Bark Brown', hex: '#7a4b2c' },
  ],
  silhouette: 'Soft and airy: a big cloud of curls ringed with blossoms, a leaf capelet that widens the shoulders, a flared petal skirt, and a bloom taller than the character. Everything tapers inward at the waist.',
  notes: [
    'Voluminous botanical hair: sculpted curl clusters, vine braid, leaf accents.',
    'Living flower crown with six individually built blossoms.',
    'Layered outfit: tunic, leaf capelet, vine belt, eight-panel petal skirt.',
    'Root-grown boots with flower toes, leaf cuffs and petal soles.',
  ],
  materials: [
    ['Tunic', 'Soft linen weave'],
    ['Capelet / leaves', 'Waxy leaf cloth'],
    ['Petal skirt', 'Sheer layered fabric'],
    ['Belt / bracers', 'Braided vine + bark'],
    ['Boots', 'Suede + living roots'],
    ['Blossoms', 'Satin petal plastic'],
    ['Staff bloom', 'Emissive bio-luminescence'],
  ],
  weapon: {
    name: 'Petalbloom',
    desc: 'A living staff: turned wooden haft wrapped by a growing vine, brass ferrules, layered sculpted petals around a glowing pink heart, stamens, floating dew and hanging charms.',
    points: ['Three petal layers', 'Glowing pink core', 'Living vine wrap', 'Dew-drop glass charms'],
  },
};

/** Small blossom built from sculpted petals — reused on hair and costume. */
function blossom(parent, mats, scale = 1, o = {}) {
  const g = group(parent, o.pos || [0, 0, 0], o.rot || [0, 0, 0], 'blossom');
  const petals = o.petals ?? 5;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    const p = group(g, [0, 0, 0], [0, -a, 0], 'petal');
    const lf = put(p, leafGeo(0.11 * scale, 0.075 * scale, 0.02 * scale), i % 2 ? mats.petalLight : mats.petal,
      [0, 0, 0], [1.15, 0, 0], 'petalBlade');
    lf.position.set(0, 0.02 * scale, 0.028 * scale);
  }
  put(g, sphereGeo(0.038 * scale, 12, 10), mats.heart, [0, 0.012 * scale, 0.03 * scale], [0, 0, 0], 'blossomHeart');
  put(g, sphereGeo(0.018 * scale, 8, 8), mats.heartLight, [0, 0.02 * scale, 0.055 * scale], [0, 0, 0], 'heartLight');
  if (o.leaves) {
    for (let i = 0; i < 2; i++) {
      const a = 0.6 + i * 2.4;
      put(g, leafGeo(0.13 * scale, 0.06 * scale, 0.015 * scale), mats.leaf,
        [Math.cos(a) * 0.06 * scale, -0.03 * scale, Math.sin(a) * 0.03 * scale], [0.3, -a, 0.6], 'blossomLeaf');
    }
  }
  return g;
}

export function buildBloom() {
  const rig = buildRig({
    hipY: 1.36, chestY: 0.43, neckY: 0.3, headY: 0.38,
    hipW: 0.38, hipD: 0.28, shoulderX: 0.4, shoulderY: 0.32,
    upper: 0.5, fore: 0.46, thigh: 0.6, shin: 0.54,
    headW: 0.58, headH: 0.62, headD: 0.57,
  });
  rig.root.name = 'BLOOM';

  const M = {
    skin: MAT.skin(0xf0cbb2),
    earInner: MAT.skin(0xe0a894),
    blush: MAT.skin(0xeaa0a4),
    hair: MAT.hair(0xff8fc4, { sheen: 0xffd6ea, roughness: 0.55 }),
    hairDeep: MAT.hair(0xdb5f9e, { sheen: 0xffc0dd, roughness: 0.6 }),
    hairTip: MAT.hair(0x6cc46a, { sheen: 0xd6ffd0, roughness: 0.5 }),
    tunic: MAT.fabric(0xfff4fa, { roughness: 0.88 }),
    tunicGreen: MAT.fabric(0x3f9a52, { roughness: 0.85 }),
    linen: MAT.fabric(0xf7e6ea, { roughness: 0.92 }),
    leaf: MAT.fabric(0x2f7d46, { roughness: 0.62, bump: 0.03 }),
    leafLight: MAT.fabric(0x6cc46a, { roughness: 0.6 }),
    vine: MAT.fabric(0x3f6b3a, { roughness: 0.82 }),
    bark: MAT.wood(0x6b4326, { roughness: 0.85 }),
    petal: MAT.plastic(0xff7fc0, { roughness: 0.4, clearcoat: 0.35 }),
    petalLight: MAT.plastic(0xffe3f1, { roughness: 0.35, clearcoat: 0.4 }),
    heart: MAT.energy(0xff59b0, { intensity: 2.0 }),
    heartLight: MAT.glowBasic(0xffe0f2),
    dew: MAT.glass(0xe8fff6, { transmission: 0.9, thickness: 0.1, roughness: 0.06 }),
    brass: MAT.metal(0xc9a45c, { roughness: 0.35 }),
    sole: MAT.rubber(0xf6c7d8),
    suede: MAT.leather(0x9b6b4a, { roughness: 0.8 }),
    suedeDark: MAT.leather(0x5e3d28, { roughness: 0.85 }),
    eyeWhite: MAT.eyeWhite(),
    iris: MAT.energy(0x3fbf76, { intensity: 0.7 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x122a18, roughness: 0.2 }),
    catchlight: MAT.glowBasic(0xffffff),
    lip: MAT.skin(0xd4807f),
    brow: MAT.hair(0xc96a96),
    lid: MAT.skin(0xc99080),
    eyeLash: MAT.hair(0x8c3f66, { roughness: 0.7 }),
  };

  /* ------------------------------------------------------------- legs */
  Object.entries(rig.legs).forEach(([key, leg]) => {
    const side = leg.side;
    // soft leggings
    put(leg.hip, rboxTaperGeo(0.26, rig.d.thigh + 0.1, 0.27, 0.08, 0.88, 0.92), M.linen, [0, -rig.d.thigh / 2 + 0.02, 0], [0, 0, 0], 'leggingThigh');
    put(leg.knee, rboxTaperGeo(0.23, rig.d.shin + 0.1, 0.24, 0.07, 0.86, 0.9), M.linen, [0, -rig.d.shin / 2 + 0.02, 0], [0, 0, 0], 'leggingShin');
    // leaf knee guard
    put(leg.knee, leafGeo(0.26, 0.16, 0.03), M.leafLight, [0, -0.04, 0.12], [0.35, 0, 0], 'kneeLeaf');
    put(leg.knee, leafGeo(0.2, 0.12, 0.024), M.leaf, [side * 0.07, -0.1, 0.1], [0.5, 0, side * 0.4], 'kneeLeafSmall');
    // vine wrap around the shin
    const pts = [];
    for (let i = 0; i < 22; i++) {
      const a = (i / 21) * Math.PI * 4;
      pts.push([Math.cos(a) * 0.115, -0.05 - (i / 21) * 0.34, Math.sin(a) * 0.115]);
    }
    tube(leg.knee, M.vine, pts, 0.013, 60, 5, 'shinVine');
    // little flower at the calf
    blossom(leg.knee, M, 0.8, { pos: [side * 0.11, -0.24, 0.06], rot: [0, side * Math.PI / 2, 0], petals: 5 });

    // root-grown boots
    const boot = makeBoot(leg.ankle, {
      sole: M.sole, upper: M.suede, trim: M.suedeDark, toeMat: M.suedeDark,
      toeCapMat: M.bark, weltMat: M.bark, laces: false, heelMat: M.bark, tongueMat: M.leafLight,
    }, { len: 0.48, w: 0.31, h: 0.32, soleH: 0.07 });
    // leaf cuff and roots creeping over the boot
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      put(boot, leafGeo(0.24, 0.11, 0.022), i % 2 ? M.leaf : M.leafLight,
        [Math.cos(a) * 0.13, 0.1, Math.sin(a) * 0.13], [0.8, -a, 0.2], 'bootLeaf');
    }
    tube(boot, M.bark, [[0.0, -0.16, 0.28], [0.08, -0.06, 0.22], [0.1, 0.06, 0.1], [0.06, 0.12, -0.02]], 0.018, 18, 5, 'rootWrap');
    tube(boot, M.bark, [[-0.04, -0.16, 0.26], [-0.1, -0.05, 0.18], [-0.09, 0.06, 0.06]], 0.015, 16, 5, 'rootWrap');
    // flower toe
    blossom(boot, M, 1.05, { pos: [0, -0.04, 0.32], rot: [-1.2, 0, 0], petals: 6, leaves: true });
    put(boot, sphereGeo(0.035, 10, 8), M.dew, [side * 0.1, 0.04, 0.2], [0, 0, 0], 'dewDrop');
    // petal heel
    put(boot, leafGeo(0.16, 0.1, 0.02), M.petal, [0, -0.08, -0.24], [-0.9, 0, 0], 'heelPetal');
  });

  /* ------------------------------------------------------------- torso */
  put(rig.hips, rboxTaperGeo(0.5, 0.3, 0.33, 0.09, 0.94, 1), M.tunic, [0, 0.02, 0], [0, 0, 0], 'pelvis');
  // tunic with layered hem
  put(rig.torso, rboxTaperGeo(0.56, 0.5, 0.35, 0.1, 1.02, 1.02), M.tunic, [0, 0.2, 0], [0, 0, 0], 'tunicAbdomen');
  put(rig.chest, rboxTaperGeo(0.62, 0.52, 0.4, 0.11, 0.94, 0.96), M.tunic, [0, 0.1, 0], [0, 0, 0], 'tunicChest');
  // green sash panels & stitching
  put(rig.torso, rboxTaperGeo(0.5, 0.16, 0.02, 0.008, 0.9, 0.9), M.tunicGreen, [0, 0.36, 0.2], [0.05, 0, 0], 'sash');
  put(rig.chest, rboxGeo(0.03, 0.44, 0.02, 0.006), M.tunicGreen, [0, 0.06, 0.215], [0, 0, 0], 'tunicSeam');
  for (let i = 0; i < 4; i++) {
    put(rig.chest, sphereGeo(0.016, 8, 6), M.brass, [0, 0.2 - i * 0.1, 0.225], [0, 0, 0], 'tunicButton');
  }
  // vine belt
  const beltPts = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 25) * Math.PI * 2;
    beltPts.push([Math.cos(a) * 0.3, 0.06 + Math.sin(a * 3) * 0.012, Math.sin(a) * 0.185]);
  }
  tube(rig.hips, M.vine, beltPts, 0.026, 70, 6, 'vineBelt');
  [-1, 1].forEach((s) => {
    blossom(rig.hips, M, 1.15, { pos: [s * 0.16, 0.08, 0.2], rot: [0.2, s * 0.3, 0], petals: 5, leaves: true });
  });
  put(rig.hips, leafGeo(0.3, 0.14, 0.022), M.leaf, [0.24, 0.02, 0.16], [0.2, -0.4, 0.9], 'beltLeaf');
  put(rig.hips, sphereGeo(0.04, 12, 10), M.dew, [-0.28, 0.0, 0.06], [0, 0, 0], 'beltDew');

  // petal skirt: 10 panels, alternating pink / white / green
  skirt(rig.hips, [M.petal, M.petalLight, M.leafLight, M.petal], {
    y: 0.04, count: 10, radius: 0.29, len: 0.5, w: 0.22, flare: 0.2, flareBottom: 1.5,
    t: 0.024, trimMat: M.leaf, offset: 0.2,
  });
  // longer back petal layer
  skirt(rig.hips, [M.tunicGreen, M.leaf], {
    y: 0.02, count: 5, radius: 0.26, len: 0.34, w: 0.24, flare: 0.28, t: 0.02, offset: 0.0,
  });

  /* -------------------------------------------------- leaf capelet */
  const cape = group(rig.chest, [0, 0.24, -0.02], [0, 0, 0], 'leafCapelet');
  const leafCount = 9;
  for (let i = 0; i < leafCount; i++) {
    const a = -Math.PI * 0.92 + (i / (leafCount - 1)) * Math.PI * 1.84;
    const rad = 0.3;
    const lf = put(cape, leafGeo(0.52 - Math.abs(a) * 0.06, 0.24, 0.03), i % 2 ? M.leaf : M.leafLight,
      [Math.sin(a) * rad, -0.02, Math.cos(a) * rad * 0.7], [0.55, -a, 0], 'capeLeaf');
    lf.castShadow = true;
    put(cape, rboxGeo(0.02, 0.2, 0.012, 0.004), M.vine, [Math.sin(a) * rad * 0.85, -0.12, Math.cos(a) * rad * 0.62], [0.55, -a, 0], 'leafVein');
  }
  // capelet collar of small leaves
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    put(rig.chest, leafGeo(0.16, 0.08, 0.018), M.leafLight, [Math.sin(a) * 0.16, 0.31, Math.cos(a) * 0.14], [0.6, -a, 0], 'collarLeaf');
  }
  // hanging vine with dew beads around the shoulder
  tube(rig.chest, M.vine, [[0.3, 0.34, 0.06], [0.34, 0.2, 0.1], [0.3, 0.06, 0.14], [0.24, -0.02, 0.12]], 0.012, 18, 5, 'shoulderVine');
  put(rig.chest, sphereGeo(0.03, 10, 8), M.dew, [0.24, -0.04, 0.13], [0, 0, 0], 'shoulderDew');

  /* ------------------------------------------------------------- arms */
  makeArm(rig, 'L', M.tunic, { w: 0.23, d: 0.23 });
  makeArm(rig, 'R', M.tunic, { w: 0.23, d: 0.23 });
  [['L', 1], ['R', -1]].forEach(([k, s]) => {
    const arm = rig.arms[k];
    // puffed sleeve at the shoulder
    put(arm.shoulder, rboxTaperGeo(0.3, 0.24, 0.3, 0.09, 0.7, 0.8), M.tunic, [0, -0.1, 0], [0, 0, 0], 'puffSleeve');
    put(arm.shoulder, rboxGeo(0.3, 0.05, 0.3, 0.018), M.tunicGreen, [0, -0.21, 0], [0, 0, 0], 'sleeveBand');
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      put(arm.shoulder, leafGeo(0.2, 0.1, 0.02), M.leaf, [Math.cos(a) * 0.14, -0.22, Math.sin(a) * 0.14], [0.9, -a, 0], 'sleeveLeaf');
    }
    // bare forearm + vine wrist wrap
    put(arm.elbow, rboxTaperGeo(0.18, 0.38, 0.18, 0.05, 1.08, 1.04), M.skin, [0, -0.22, 0], [0, 0, 0], 'forearm');
    const wrap = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 13) * Math.PI * 3;
      wrap.push([Math.cos(a) * 0.09, -0.3 - (i / 13) * 0.1, Math.sin(a) * 0.09]);
    }
    tube(arm.elbow, M.vine, wrap, 0.012, 40, 5, 'wristVine');
    blossom(arm.elbow, M, 0.85, { pos: [s * 0.08, -0.34, 0.05], rot: [0, s * 0.4, 0], petals: 5 });

    const hand = makeHand(arm.wrist, s, M.skin, {
      gloveMat: M.skin, cuffMat: M.tunicGreen, cuffTrim: M.leafLight,
      nailMat: M.petal, curl: 0.7, scale: 1.12,
    });
    put(hand, torusGeo(0.055, 0.012, 5, 14), M.brass, [0, -0.02, 0], [Math.PI / 2, 0, 0], 'fingerRing');
    put(hand, sphereGeo(0.02, 8, 6), M.heartLight, [0, -0.02, 0.06], [0, 0, 0], 'ringGem');
  });

  /* ------------------------------------------------------------- head */
  const face = makeHead(rig, M, {
    mouth: 'grin', browTilt: -0.06, lidTilt: -0.14, eyeW: 0.12, eyeH: 0.125,
    eyeSpread: 0.225, jawW: 0.9, lidThick: 0.18, eyeliner: M.eyeLash, eyelinerTilt: 0.3,
    lid: M.lid,
  });
  // blush + freckles
  [-1, 1].forEach((s) => {
    put(face.group, sphereGeo(0.04, 12, 10), M.blush, [s * 0.18, -0.1, 0.288], [0, 0, 0], 'blush')
      .scale.set(1.1, 0.42, 0.22);
  });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.3;
    addMark(face.group, M.brow, 0.011, 0.011, [Math.cos(a) * 0.15, -0.1 + Math.sin(a) * 0.025, 0.29], [0, 0, 0], 0.008);
  }
  // flower behind the ear
  blossom(rr(face.group), M, 1.2, { pos: [0.3, 0.04, 0.06], rot: [0, Math.PI / 2, 0.4], petals: 6, leaves: true });

  /* -------------------------------------------------------------- hair */
  const hair = group(rig.head, [0, 0.02, 0], [0, 0, 0], 'hair');
  // base volume
  put(hair, rboxTaperGeo(0.72, 0.44, 0.7, 0.2, 0.82, 0.9), M.hair, [0, 0.28, -0.06], [0.04, 0, 0], 'hairVolume');
  put(hair, rboxTaperGeo(0.78, 0.3, 0.66, 0.16, 0.9, 0.94), M.hairDeep, [0, 0.1, -0.1], [0.12, 0, 0], 'hairLowerMass');
  // curl clusters — ellipsoid lobes around the mass
  const curls = [
    [-0.34, 0.3, 0.1, 0.2, 0.16, 0.2], [0.34, 0.32, 0.08, 0.22, 0.17, 0.2],
    [-0.2, 0.45, -0.02, 0.18, 0.16, 0.18], [0.16, 0.47, -0.04, 0.2, 0.17, 0.19],
    [0.0, 0.5, 0.12, 0.18, 0.16, 0.16], [-0.4, 0.14, -0.02, 0.18, 0.2, 0.2],
    [0.4, 0.16, -0.04, 0.19, 0.2, 0.19], [-0.26, 0.2, -0.22, 0.2, 0.18, 0.2],
    [0.24, 0.22, -0.24, 0.2, 0.19, 0.2], [0.0, 0.3, -0.26, 0.24, 0.2, 0.18],
    [-0.16, 0.16, 0.27, 0.14, 0.13, 0.12], [0.36, 0.14, 0.22, 0.13, 0.14, 0.12],
    [-0.44, 0.24, 0.02, 0.12, 0.14, 0.14], [0.46, 0.26, -0.06, 0.12, 0.15, 0.13],
  ];
  curls.forEach(([x, y, z, sx, sy, sz], i) => {
    const c = put(hair, sphereGeo(1, 14, 12), i % 4 === 0 ? M.hairDeep : M.hair, [x, y, z], [0, 0, 0], 'curl');
    c.scale.set(sx, sy, sz);
    c.castShadow = true;
    // highlight curl on a few lobes
    if (i % 3 === 0) {
      const hl = put(hair, torusGeo(0.08, 0.018, 5, 14, Math.PI * 1.2), M.petalLight, [x + 0.02, y + 0.04, z + 0.08], [0.5, 0.4, 0.8], 'curlHighlight');
      hl.scale.set(sx * 1.4, sy * 1.4, 1);
    }
  });
  // long side locks and back length
  [-1, 1].forEach((s) => {
    const lock = put(hair, rboxTaperGeo(0.13, 0.5, 0.16, 0.05, 0.5, 0.7), M.hairDeep,
      [s * 0.34, -0.12, 0.1], [0.1, 0, s * 0.1], 'sideLock');
    lock.castShadow = true;
    put(hair, sphereGeo(0.09, 12, 10), M.hair, [s * 0.35, -0.36, 0.12], [0, 0, 0], 'lockCurl');
  });
  const backHair = put(hair, rboxTaperGeo(0.54, 0.6, 0.18, 0.08, 0.7, 0.9), M.hairDeep, [0, -0.16, -0.28], [0.14, 0, 0], 'backHair');
  backHair.castShadow = true;
  for (let i = 0; i < 3; i++) {
    put(hair, sphereGeo(0.1 + i * 0.01, 12, 10), M.hair, [-0.18 + i * 0.18, -0.4 - i * 0.02, -0.26], [0, 0, 0], 'backCurl');
  }
  // fringe curls over the forehead
  for (let i = 0; i < 4; i++) {
    const c = put(hair, sphereGeo(1, 12, 10), i % 2 ? M.hair : M.hairDeep,
      [-0.24 + i * 0.15, 0.34 - (i % 2) * 0.03, 0.29], [0, 0, 0], 'fringeCurl');
    c.scale.set(0.085, 0.07, 0.07);
  }
  // green tips / leaves woven in
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    put(hair, leafGeo(0.3, 0.12, 0.02), i % 2 ? M.leaf : M.hairTip,
      [Math.cos(a) * 0.32, 0.34 + Math.sin(a) * 0.12, Math.sin(a) * 0.22 - 0.04],
      [0.5 + Math.sin(a) * 0.3, -a, 0.5], 'hairLeaf');
  }
  // living flower crown
  const crown = group(rig.head, [0, 0.36, 0], [0.04, 0, 0], 'flowerCrown');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    blossom(crown, M, i % 2 ? 1.15 : 0.9, {
      pos: [Math.cos(a) * 0.3, 0.08 + Math.sin(i * 2) * 0.04, Math.sin(a) * 0.26],
      rot: [0.6, -a, 0], petals: i % 2 ? 6 : 5, leaves: i % 3 === 0,
    });
  }
  // braided vine through the crown
  const braidPts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 23) * Math.PI * 2;
    braidPts.push([Math.cos(a) * 0.32, 0.4 + Math.sin(a * 4) * 0.02, Math.sin(a) * 0.28]);
  }
  tube(hair, M.vine, braidPts, 0.015, 60, 5, 'crownBraid');
  put(hair, sphereGeo(0.045, 12, 10), M.dew, [-0.3, 0.42, 0.16], [0, 0, 0], 'crownDew');

  /* ------------------------------------------------------------ weapon */
  const staff = buildPetalbloom();
  holdWeapon(rig, 'R', staff, [0.46, 0.88, 0.1], 0.2, [0, -0.01, 0.055], 1.18);
  rig.arms.R.shoulder.rotation.set(-0.1, 0, -0.18);
  rig.arms.R.elbow.rotation.set(-0.1, 0, 0.06);
  rig.arms.L.shoulder.rotation.set(0.08, 0, 0.3);
  rig.arms.L.elbow.rotation.set(-0.28, 0, 0);

  rig.head.scale.setScalar(1.22);
  rig.root.userData.character = { id: 'bloom', weapon: staff, height: 3.25 };
  return { root: rig.root, weapon: staff, face, rig, meta };
}

function rr(o) {
  return o;
}
