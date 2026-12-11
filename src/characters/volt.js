/**
 * VOLT — storm-runner in layered sportswear.
 * Yellow / white / electric blue. Swept futuristic crest, goggles, utility
 * belt, high-tops, and a matched pair of electric pistols.
 */
import * as THREE from 'three';
import * as MAT from '../lib/materials.js';
import {
  rboxGeo, rboxTaperGeo, sphereGeo, cylGeo, coneGeo, torusGeo, put, group, boltGeo, tube,
} from '../lib/parts.js';
import { buildRig, makeArm, makeHand, makeHead, makeBoot, holdWeapon, addMark, antenna } from '../lib/humanoid.js';
import { belt, strap, collar, kneePad, rivets, chain, badge } from '../lib/silhouette.js';
import { buildStormpistols } from '../weapons/stormpistols.js';

export const meta = {
  id: 'volt', name: 'VOLT', title: 'Stormpairs', num: '02',
  colors: [
    { name: 'Volt Yellow', hex: '#ffcf33' },
    { name: 'Cloud White', hex: '#f5f7fb' },
    { name: 'Electric Blue', hex: '#2a8cff' },
    { name: 'Graphite', hex: '#23262f' },
  ],
  silhouette: 'Compact, athletic and forward-driving. Cropped bomber + high-tops make a springy stacked shape, while the swept crest and both raised pistols create a wide "V" of energy.',
  notes: [
    'Bomber jacket layered over a printed tee, ribbed hem and cuffs.',
    'Utility belt with bolt buckle, four pouches and a coiled cable.',
    'High-top sneakers with translucent blue soles and ankle straps.',
    'Forehead goggles, ear bolts, wrist bands and a bolt pendant.',
  ],
  materials: [
    ['Bomber shell', 'Nylon weave, semi-matte'],
    ['Tee', 'Cotton jersey'],
    ['Cargo pants', 'Ripstop nylon'],
    ['Gloves / sneakers', 'Synthetic leather'],
    ['Buckles / bolts', 'Anodized alloy'],
    ['Sole + goggle lens', 'Translucent rubber / glass'],
    ['Arc chambers', 'Energy emissive'],
  ],
  weapon: {
    name: 'Stormpairs',
    desc: 'Two compact electric pistols. Pistol A: triple-coil glass chamber with full lightning insignia. Pistol B: twin-arc housing and micro-vent slide — matching family, individual detail.',
    points: ['Exposed coil chamber', 'Vented muzzle brake', 'Trigger + mag window', 'Yellow / blue accent split'],
  },
};

export function buildVolt() {
  const rig = buildRig({
    hipY: 1.32, chestY: 0.42, neckY: 0.29, headY: 0.38,
    hipW: 0.42, hipD: 0.3, shoulderX: 0.49, shoulderY: 0.32,
    upper: 0.5, fore: 0.46, thigh: 0.58, shin: 0.52,
    headW: 0.6, headH: 0.63, headD: 0.58,
  });
  rig.root.name = 'VOLT';

  const M = {
    skin: MAT.skin(0xd9a37c),
    earInner: MAT.skin(0xc78d67),
    hair: MAT.hair(0xfff3b8, { sheen: 0xffe066 }),
    hairDeep: MAT.hair(0xe0a92a, { sheen: 0xfff0a0 }),
    hairBlue: MAT.hair(0x2a8cff, { sheen: 0x9fd4ff }),
    hairDark: MAT.hair(0x2a2a2f, { sheen: 0x55555f }),
    tee: MAT.fabric(0xf5f7fb, { roughness: 0.9 }),
    jacket: MAT.fabric(0xffcf33, { roughness: 0.72, bump: 0.03 }),
    jacketDeep: MAT.fabric(0xe2a91c, { roughness: 0.78 }),
    cobalt: MAT.fabric(0x2a8cff, { roughness: 0.68 }),
    cobaltDark: MAT.fabric(0x1a5cbf, { roughness: 0.72 }),
    pants: MAT.fabric(0xeef2f8, { denim: true, roughness: 0.88 }),
    nylon: MAT.fabric(0x2b2f3a, { roughness: 0.6 }),
    rubber: MAT.rubber(0x1e2028),
    sole: MAT.plastic(0x2a8cff, { roughness: 0.35, clearcoat: 0.6 }),
    leather: MAT.leather(0x24262f),
    steel: MAT.metal(0xb9c4d6, { roughness: 0.22 }),
    chrome: MAT.metal(0xe8eef8, { roughness: 0.15 }),
    glow: MAT.energy(0x5fd8ff, { intensity: 2.5 }),
    spark: MAT.glowBasic(0xd8f4ff),
    goggleGlass: MAT.glass(0x7fe4ff, { transmission: 0.82, thickness: 0.06, roughness: 0.04 }),
    eyeWhite: MAT.eyeWhite(),
    iris: MAT.energy(0x33b4ff, { intensity: 0.8 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.18 }),
    catchlight: MAT.glowBasic(0xffffff),
    lip: MAT.skin(0xb7715c),
    teeth: MAT.glowBasic(0xfdfdfd),
    mouthDark: MAT.skin(0x5e2b2b),
    lid: MAT.skin(0xa96a48),
    brow: MAT.hair(0xc9a24a),
  };

  /* ------------------------------------------------------------- legs */
  Object.entries(rig.legs).forEach(([key, leg]) => {
    const side = leg.side;
    put(leg.hip, rboxTaperGeo(0.32, rig.d.thigh + 0.1, 0.31, 0.085, 0.94, 0.96), M.pants, [0, -rig.d.thigh / 2 + 0.02, 0], [0, 0, 0], 'cargoThigh');
    put(leg.knee, rboxTaperGeo(0.28, rig.d.shin + 0.1, 0.28, 0.08, 0.92, 0.94), M.pants, [0, -rig.d.shin / 2 + 0.02, 0], [0, 0, 0], 'cargoShin');
    // yellow outer cargo panel + stitching
    put(leg.hip, rboxTaperGeo(0.12, rig.d.thigh * 0.72, 0.3, 0.03, 0.9, 1), M.jacket, [side * 0.11, -rig.d.thigh / 2 - 0.02, 0], [0, 0, 0], 'cargoPanel');
    put(leg.hip, rboxGeo(0.14, 0.15, 0.06, 0.02), M.jacketDeep, [side * 0.12, -0.2, 0.13], [0, 0, 0], 'cargoPocket');
    put(leg.hip, rboxGeo(0.14, 0.04, 0.07, 0.012), M.nylon, [side * 0.12, -0.13, 0.14], [0, 0, 0], 'cargoFlap');
    // knee pad
    kneePad(leg.knee, { main: M.cobalt, rim: M.jacket, strap: M.nylon }, { w: 0.24, h: 0.2 });
    put(leg.knee, rboxGeo(0.08, 0.03, 0.02, 0.008), M.glow, [0, -0.02, 0.14], [0, 0, 0], 'kneeGlow');
    // shin strap
    put(leg.knee, rboxGeo(0.26, 0.05, 0.28, 0.015), M.nylon, [0, -0.2, 0], [0, 0, 0], 'shinStrap');
    put(leg.knee, rboxGeo(0.06, 0.05, 0.03, 0.01), M.jacket, [side * 0.1, -0.2, 0.13], [0, 0, 0], 'shinClip');

    // high-top sneakers
    const boot = makeBoot(leg.ankle, {
      sole: M.sole, upper: M.jacket, trim: M.tee, toeMat: M.tee, toeCapMat: M.cobalt,
      laceMat: M.tee, tongueMat: M.tee, weltMat: M.chrome, heelMat: M.cobalt, lace: true,
    }, { len: 0.5, w: 0.34, h: 0.4, soleH: 0.09 });
    put(boot, rboxGeo(0.3, 0.05, 0.44, 0.016), M.cobalt, [0, -0.235, 0.06], [0, 0, 0], 'midsoleStripe');
    put(boot, rboxGeo(0.31, 0.11, 0.14, 0.03), M.tee, [0, 0.06, -0.1], [0, 0, 0], 'heelTab');
    put(boot, rboxGeo(0.15, 0.09, 0.03, 0.012), M.cobalt, [side * 0.1, 0.05, 0.06], [0, 0, 0], 'ankleStrap');
    put(boot, cylGeo(0.018, 0.018, 0.02, 6), M.chrome, [side * 0.1, 0.05, 0.085], [Math.PI / 2, 0, 0], 'strapBolt');
    // swoosh flash
    const swoosh = put(boot, boltGeo(0.3, 0.014), M.cobalt, [side * 0.155, -0.02, 0.06], [0, side * Math.PI / 2, 0.15], 'swoosh');
    swoosh.castShadow = false;
    // scuff guard
    put(boot, rboxGeo(0.28, 0.06, 0.1, 0.02), M.nylon, [0, -0.06, 0.33], [0.1, 0, 0], 'toeGuard');
  });

  /* ------------------------------------------------------------- torso */
  put(rig.hips, rboxTaperGeo(0.54, 0.3, 0.35, 0.09, 0.97, 1), M.pants, [0, 0.02, 0], [0, 0, 0], 'pelvis');
  // tee
  put(rig.torso, rboxTaperGeo(0.58, 0.52, 0.37, 0.1, 1.08, 1.04), M.tee, [0, 0.2, 0], [0, 0, 0], 'teeAbdomen');
  put(rig.chest, rboxTaperGeo(0.66, 0.54, 0.41, 0.11, 0.95, 0.96), M.tee, [0, 0.1, 0], [0, 0, 0], 'teeChest');
  // tee print: emblem + bolt
  put(rig.chest, cylinderEmblem(0.15), M.cobalt, [0, 0.12, 0.21], [Math.PI / 2, 0, 0], 'teeEmblem');
  put(rig.chest, boltGeo(0.28, 0.02), M.jacket, [0, 0.13, 0.235], [0, 0, 0], 'teeBolt');
  // collar ribbing
  put(rig.chest, torusGeo(0.165, 0.035, 6, 20), M.cobalt, [0, 0.33, 0], [Math.PI / 2, 0, 0], 'teeCollar');

  /* ------------------------------------------------------ bomber jacket */
  const jacket = group(rig.chest, [0, 0, 0], [0, 0, 0], 'bomber');
  // back + sides, cropped at the waist
  put(jacket, rboxTaperGeo(0.72, 0.54, 0.13, 0.05, 0.96, 0.92), M.jacket, [0, 0.1, -0.19], [0.02, 0, 0], 'jacketBack');
  put(jacket, rboxTaperGeo(0.36, 0.56, 0.1, 0.045, 0.9, 0.9), M.jacket, [0.2, 0.11, 0.18], [0.02, -0.13, 0], 'jacketFrontL');
  put(jacket, rboxTaperGeo(0.34, 0.5, 0.1, 0.045, 0.9, 0.9), M.jacket, [-0.2, 0.14, 0.18], [0.02, 0.13, 0], 'jacketFrontR');
  // white racing stripe down each panel
  put(jacket, rboxGeo(0.05, 0.5, 0.03, 0.01), M.tee, [0.33, 0.1, 0.225], [0.02, -0.13, 0], 'raceStripeL');
  put(jacket, rboxGeo(0.05, 0.44, 0.03, 0.01), M.tee, [-0.33, 0.12, 0.225], [0.02, 0.13, 0], 'raceStripeR');
  put(jacket, rboxGeo(0.04, 0.48, 0.035, 0.01), M.cobalt, [0.38, 0.1, 0.21], [0.02, -0.13, 0], 'bluePipingL');
  put(jacket, rboxGeo(0.04, 0.42, 0.035, 0.01), M.cobalt, [-0.38, 0.12, 0.21], [0.02, 0.13, 0], 'bluePipingR');
  // zipper + pull
  put(jacket, rboxGeo(0.035, 0.5, 0.03, 0.008), M.chrome, [0.02, 0.12, 0.245], [0, 0, 0], 'zipper');
  put(jacket, rboxGeo(0.05, 0.07, 0.03, 0.01), M.steel, [0.02, 0.34, 0.255], [0, 0, 0], 'zipperPull');
  // ribbed hem and cuffs
  put(rig.hips, rboxGeo(0.66, 0.11, 0.4, 0.04), M.cobalt, [0, 0.16, 0], [0, 0, 0], 'ribHem');
  for (let i = 0; i < 7; i++) {
    put(rig.hips, rboxGeo(0.02, 0.1, 0.02, 0.006), M.cobaltDark, [-0.25 + i * 0.083, 0.16, 0.205], [0, 0, 0], 'hemRib');
  }
  // collar: popped blue with white trim
  const col = collar(rig.chest, { main: M.cobalt, trim: M.jacket }, { y: 0.29, radius: 0.22, h: 0.17, w: 0.18, count: 5, arc: 2.4, t: 0.05, flare: 0.34 });
  col.rotation.z = 0.03;
  // shoulder patch
  const patch = group(rig.arms.L.shoulder, [0.11, -0.1, 0.06], [0, 0.4, 0], 'sleevePatch');
  put(patch, rboxGeo(0.14, 0.14, 0.03, 0.012), M.cobalt, [0, 0, 0], [0, 0, 0], 'patchBacking');
  put(patch, boltGeo(0.2, 0.012), M.jacket, [0, 0.0, 0.02], [0, 0, 0], 'patchBolt');

  /* ------------------------------------------------------------- arms */
  makeArm(rig, 'L', M.jacket, { w: 0.25, d: 0.25 });
  makeArm(rig, 'R', M.jacket, { w: 0.25, d: 0.25 });
  [['L', 1], ['R', -1]].forEach(([k, s]) => {
    // cropped sleeve ends above the elbow, ribbed blue cuff
    put(rig.arms[k].shoulder, rboxGeo(0.28, 0.1, 0.28, 0.035), M.cobalt, [0, -0.24, 0], [0, 0, 0], 'sleeveCuff');
    for (let i = 0; i < 5; i++) {
      put(rig.arms[k].shoulder, rboxGeo(0.02, 0.09, 0.02, 0.006), M.cobaltDark, [-0.1 + i * 0.05, -0.24, 0.14], [0, 0, 0], 'cuffRib');
    }
    put(rig.arms[k].shoulder, rboxGeo(0.27, 0.02, 0.27, 0.008), M.tee, [0, -0.19, 0], [0, 0, 0], 'cuffTrim');
    // bare forearm with wrist band
    put(rig.arms[k].elbow, rboxTaperGeo(0.21, 0.4, 0.21, 0.055, 1.06, 1.02), M.jacket, [0, -0.24, 0], [0, 0, 0], 'forearm');
    put(rig.arms[k].elbow, rboxGeo(0.22, 0.07, 0.22, 0.02), M.tee, [0, -0.2, 0], [0, 0, 0], 'forearmBand');
    put(rig.arms[k].elbow, rboxGeo(0.215, 0.03, 0.215, 0.01), M.cobalt, [0, -0.31, 0], [0, 0, 0], 'forearmCuff');
    put(rig.arms[k].elbow, torusGeo(0.115, 0.024, 6, 16), M.nylon, [0, -0.04, 0], [Math.PI / 2, 0, 0], 'wristBand');
    put(rig.arms[k].elbow, torusGeo(0.107, 0.012, 5, 16), M.jacket, [0, -0.08, 0], [Math.PI / 2, 0, 0], 'wristBandTrim');
    // elbow spark plate
    put(rig.arms[k].shoulder, rboxGeo(0.14, 0.1, 0.05, 0.018), M.nylon, [s * 0.06, -0.16, 0.1], [0, 0, 0], 'elbowGuard');

    // detailed gloves
    const handG = makeHand(rig.arms[k].wrist, s, M.skin, {
      gloveMat: M.tee, knuckleMat: M.jacket, cuffMat: M.cobalt, cuffTrim: M.tee,
      backPlateMat: M.jacket, nailMat: M.chrome, curl: 0.8, scale: 1.22,
    });
    put(handG, boltGeo(0.24, 0.012), M.cobalt, [s * 0.055, -0.06, 0.065], [0, 0, 0], 'gloveBolt');
    put(handG, sphereGeo(0.016, 8, 6), M.glow, [0, -0.03, 0.07], [0, 0, 0], 'knuckleSpark');
  });

  /* ------------------------------------------------------- utility belt */
  belt(rig.hips, 0.02, 0.63, 0.4, M.nylon, M.steel, {
    h: 0.15,
    buckleCore: M.jacket,
    pouches: [
      { x: 0.28, y: -0.12, z: 0.12, w: 0.15, h: 0.17, d: 0.12, flapMat: M.jacket, clipMat: M.chrome, ry: -0.28 },
      { x: -0.28, y: -0.12, z: 0.12, w: 0.14, h: 0.16, d: 0.11, flapMat: M.jacket, clipMat: M.chrome, ry: 0.28 },
      { x: 0.15, y: -0.1, z: 0.19, w: 0.1, h: 0.12, d: 0.1, flapMat: M.cobalt, ry: -0.1 },
      { x: -0.14, y: -0.1, z: -0.19, w: 0.12, h: 0.13, d: 0.1, flapMat: M.cobalt, ry: 0.1 },
    ],
  });
  // belt buckle bolt
  put(rig.hips, boltGeo(0.19, 0.02), M.jacket, [0, 0.02, 0.215], [0, 0, 0], 'beltBolt');
  // shoulder strap + cable to belt
  strap(rig.chest, M.nylon, { from: [0.3, 0.38, 0.1], to: [0.18, -0.34, 0.28], w: 0.09, t: 0.035, buckleMat: M.chrome, buckleAt: 0.5 });
  put(rig.chest, rboxGeo(0.1, 0.13, 0.06, 0.02), M.cobalt, [0.24, -0.12, 0.2], [0, 0, 0], 'strapPouch');
  tube(rig.chest, M.nylon, [[0.22, -0.16, 0.2], [0.26, -0.28, 0.16], [0.2, -0.36, 0.18]], 0.016, 14, 5, 'coiledCable');
  // bolt pendant
  tube(rig.chest, M.chrome, [[-0.1, 0.42, 0.2], [-0.12, 0.32, 0.24], [-0.1, 0.24, 0.24]], 0.008, 12, 4, 'pendantChain');
  put(rig.chest, boltGeo(0.16, 0.015), M.jacket, [-0.1, 0.2, 0.25], [0, 0, 0], 'pendantBolt');

  /* ------------------------------------------------------------- head */
  const face = makeHead(rig, M, {
    mouth: 'grin', fang: true, browTilt: 0.1, lidTilt: -0.06, eyeW: 0.115, eyeH: 0.12,
    eyeSpread: 0.22, jawW: 0.88, jawD: 0.95, lidThick: 0.22,
  });
  // freckles
  for (let i = 0; i < 7; i++) {
    const a = i * 1.7;
    addMark(face.group, M.skin, 0.012, 0.012, [Math.cos(a) * 0.16, -0.03 + Math.sin(a) * 0.03, 0.29], [0, 0, 0], 0.01);
  }
  // ear bolts
  [-1, 1].forEach((s) => {
    const b = put(face.group, boltGeo(0.14, 0.015), M.chrome, [s * 0.32, -0.03, 0.02], [0, s * Math.PI / 2, 0], 'earBolt');
    b.castShadow = true;
    put(face.group, torusGeo(0.032, 0.008, 5, 12), M.jacket, [s * 0.3, -0.13, 0], [0, Math.PI / 2, 0], 'earRing');
  });

  /* ------------------------------------------------ hair: swept crest */
  const hair = group(rig.head, [0, 0.02, 0], [0, 0, 0], 'hair');
  // shaved sides with line cuts
  [-1, 1].forEach((s) => {
    put(hair, rboxTaperGeo(0.11, 0.34, 0.5, 0.04, 0.9, 0.9), M.hairDark, [s * 0.28, 0.14, -0.02], [0, 0, 0.08 * s], 'shavedSide');
    for (let i = 0; i < 3; i++) {
      put(hair, rboxGeo(0.02, 0.2 - i * 0.05, 0.02, 0.006), M.hairDeep, [s * 0.335, 0.14, -0.06 + i * 0.07], [0, 0, 0], 'shaveLine');
    }
  });
  // swept crest: a blade-like wave of hair driving backward
  put(hair, rboxTaperGeo(0.34, 0.16, 0.5, 0.06, 0.78, 0.9), M.hairDeep, [0, 0.34, -0.04], [0.08, 0, 0.06], 'crestBase');
  const crest = [
    [-0.06, 0.36, 0.2, 0.34, -0.62, 0.34, 0.085],
    [-0.02, 0.4, 0.1, 0.44, -0.88, 0.5, 0.095],
    [-0.08, 0.43, -0.02, 0.5, -1.1, 0.62, 0.1],
    [-0.04, 0.42, -0.14, 0.44, -1.35, 0.42, 0.095],
    [-0.1, 0.38, -0.24, 0.36, -1.62, 0.28, 0.085],
    [0.1, 0.34, 0.14, 0.24, -0.5, -0.2, 0.065],
    [0.05, 0.32, -0.3, 0.28, -1.85, 0.12, 0.07],
  ];
  crest.forEach(([x, y, z, len, rx, rz, thick], i) => {
    const sp = group(hair, [x, y, z], [rx, 0, rz], 'crestSpike');
    const mat = i === 2 ? M.hairBlue : i % 3 === 0 ? M.hair : M.hairDeep;
    put(sp, coneGeo(thick, len, 5), mat, [0, len / 2, 0], [0, 0, 0], 'crestCone');
    put(sp, coneGeo(thick * 0.42, len * 0.42, 5), M.hair, [0, len * 0.72, 0], [0, 0, 0], 'crestTip');
    // groove down the cone
    put(sp, rboxGeo(thick * 0.16, len * 0.5, 0.012, 0.004), M.hairDeep, [0, len * 0.3, thick * 0.75], [0, 0, 0], 'crestGroove');
  });
  // swooping fringe over the brow
  for (let i = 0; i < 3; i++) {
    const f = put(hair, rboxTaperGeo(0.12, 0.22 + i * 0.05, 0.08, 0.03, 0.3, 0.6), i === 1 ? M.hairBlue : M.hair,
      [-0.2 + i * 0.14, 0.24, 0.3], [0.12, 0, 0.5 - i * 0.22], 'fringe');
    f.castShadow = true;
  }
  // blue lightning streak
  put(hair, boltGeo(0.24, 0.02), M.hairBlue, [-0.26, 0.26, 0.24], [0.2, 0, 0.4], 'hairBolt');
  // tiny antenna pins (tech accessory)
  antenna(hair, M.chrome, 0.22, 0.36, -0.12, 0.24, 0.014, -0.35, M.glow);

  /* ---------------------------------------------------------- goggles */
  const goggles = group(rig.head, [0, 0.26, 0.24], [0.16, 0, 0], 'goggles');
  put(goggles, rboxGeo(0.44, 0.06, 0.1, 0.02), M.nylon, [0, 0, 0.02], [0, 0, 0], 'goggleStrapFront');
  [-1, 1].forEach((s) => {
    put(goggles, cylGeo(0.085, 0.09, 0.07, 14), M.chrome, [s * 0.13, 0.03, 0.06], [Math.PI / 2, 0, 0], 'lensRim');
    put(goggles, cylGeo(0.072, 0.072, 0.05, 14), M.goggleGlass, [s * 0.13, 0.03, 0.09], [Math.PI / 2, 0, 0], 'lens');
    put(goggles, cylGeo(0.02, 0.02, 0.06, 8), M.steel, [s * 0.2, 0.03, 0.04], [Math.PI / 2, 0, 0], 'lensBolt');
    put(goggles, rboxGeo(0.06, 0.02, 0.02, 0.006), M.glow, [s * 0.13, 0.09, 0.1], [0, 0, 0], 'lensGlow');
  });
  put(goggles, rboxGeo(0.06, 0.07, 0.06, 0.02), M.steel, [0.24, 0.02, 0.02], [0, 0, 0], 'goggleDial');
  // strap around the skull
  put(rig.head, torusGeo(0.31, 0.022, 5, 20), M.nylon, [0, 0.26, -0.02], [Math.PI / 2, 0, 0], 'goggleStrap');

  /* ----------------------------------------------------------- weapons */
  const pistols = buildStormpistols();
  holdWeapon(rig, 'R', pistols.A, [0.42, 0.58, 0.7], 0.2, [0, -0.01, 0.055], 1.3);
  holdWeapon(rig, 'L', pistols.B, [-0.42, 0.58, 0.7], 0.2, [0, -0.01, 0.055], 1.3);
  rig.arms.R.shoulder.rotation.set(-0.44, 0.12, -0.52);
  rig.arms.R.elbow.rotation.set(-0.92, 0, 0.08);
  rig.arms.L.shoulder.rotation.set(-0.44, -0.12, 0.52);
  rig.arms.L.elbow.rotation.set(-0.92, 0, -0.08);

  rig.head.scale.setScalar(1.22);
  rig.root.userData.character = { id: 'volt', weapon: pistols.A, height: 3.1 };
  return { root: rig.root, weapon: pistols.A, weapons: [pistols.A, pistols.B], face, rig, meta };
}

/** Small extruded disc used as a shirt emblem backing. */
function cylinderEmblem(r) {
  return cylGeo(r, r, 0.03, 24);
}
