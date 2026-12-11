/**
 * RIFT — lanky street-duelist in an oversized asymmetric jacket.
 * Purple / black / electric blue. Messy spiked hair, one arm loaded with
 * tech, oversized energy cleaver.
 */
import * as THREE from 'three';
import * as MAT from '../lib/materials.js';
import {
  rboxGeo, rboxTaperGeo, sphereGeo, cylGeo, coneGeo, torusGeo, put, group, leafGeo, tube,
} from '../lib/parts.js';
import { buildRig, makeArm, makeHand, makeHead, makeBoot, holdWeapon, addMark } from '../lib/humanoid.js';
import { belt, strap, panel, collar, kneePad, shinGuard, rivets } from '../lib/silhouette.js';
import { buildRiftblade } from '../weapons/riftblade.js';

export const meta = {
  id: 'rift', name: 'RIFT', title: 'Riftblade', num: '01',
  colors: [
    { name: 'Void Purple', hex: '#6c3fd0' },
    { name: 'Midnight', hex: '#17131f' },
    { name: 'Electric Blue', hex: '#4fdcff' },
    { name: 'Dusk Violet', hex: '#a682ff' },
  ],
  silhouette: 'Tall, narrow-hipped and top-heavy: one huge jacket shoulder and a belled left sleeve push the outline left, while the blade sweeps right. Long spiked hair adds vertical noise.',
  notes: [
    'Oversized asymmetric jacket — left panel and belled sleeve drop well past the waist.',
    'Ribbed undershirt and fitted tech trousers keep the mass readable.',
    'Left forearm rig: coolant canister, glowing ring, three-segment bracer.',
    'Layered harness, cropped belt, hip pouches and uneven coat tails.',
  ],
  materials: [
    ['Jacket shell', 'Woven canvas, matte'],
    ['Jacket lining', 'Satin weave, low sheen'],
    ['Undershirt', 'Ribbed knit'],
    ['Trousers', 'Stretch tech fabric'],
    ['Harness / boots', 'Full-grain leather'],
    ['Bracer / buckles', 'Brushed steel'],
    ['Glow seams', 'Energy emissive'],
  ],
  weapon: {
    name: 'Riftblade',
    desc: 'Oversized hooked cleaver. Exposed purple energy core behind glass, electric-blue edge filament, machined guard, piston grip and hex pommel with a floating gem.',
    points: ['0.7 m guard span', 'Purple plasma core', 'Cyan edge filament', 'Piston-driven grip'],
  },
};

export function buildRift() {
  const rig = buildRig({
    hipY: 1.4, chestY: 0.44, neckY: 0.3, headY: 0.4,
    hipW: 0.4, hipD: 0.29, shoulderX: 0.45, shoulderY: 0.33,
    upper: 0.52, fore: 0.48, thigh: 0.62, shin: 0.56,
    headW: 0.58, headH: 0.62, headD: 0.56,
  });
  rig.root.name = 'RIFT';

  const M = {
    skin: MAT.skin(0xe7c3b2),
    earInner: MAT.skin(0xd9a493),
    hair: MAT.hair(0x6f36c9, { sheen: 0xb18cff }),
    hairDark: MAT.hair(0x3f1c7d, { sheen: 0x8f6aff }),
    hairTip: MAT.hair(0x9a63ff, { sheen: 0xd9c4ff }),
    jacket: MAT.fabric(0x5b2f9e, { denim: true, roughness: 0.88 }),
    jacketDark: MAT.fabric(0x2b1845, { roughness: 0.9 }),
    lining: MAT.fabric(0x1b2540, { roughness: 0.55, bump: 0.02 }),
    shirt: MAT.fabric(0x171320, { roughness: 0.86 }),
    pants: MAT.fabric(0x1a1622, { denim: true, roughness: 0.9 }),
    leather: MAT.leather(0x241a2f),
    leatherDark: MAT.leather(0x14101a),
    steel: MAT.metal(0x9aa5bd, { roughness: 0.26 }),
    darkMetal: MAT.metal(0x2a2c3a, { roughness: 0.38 }),
    glow: MAT.energy(0x4fdcff, { intensity: 2.4 }),
    glowBasic: MAT.glowBasic(0x9ceeff),
    violetGlow: MAT.energy(0xa06bff, { intensity: 1.8 }),
    glass: MAT.glass(0x6f5cd6, { transmission: 0.8, thickness: 0.08 }),
    eyeWhite: MAT.eyeWhite(),
    iris: MAT.energy(0x4fdcff, { intensity: 0.9 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x0a1020, roughness: 0.2 }),
    catchlight: MAT.glowBasic(0xffffff),
    lip: MAT.skin(0xb97f80),
    earring: MAT.metal(0xc9d4e8, { roughness: 0.2 }),
  };

  /* ------------------------------------------------------------ legs */
  Object.entries(rig.legs).forEach(([key, leg]) => {
    const side = leg.side;
    // fitted trouser thigh
    put(leg.hip, rboxTaperGeo(0.29, rig.d.thigh + 0.1, 0.29, 0.08, 0.92, 0.94), M.pants, [0, -rig.d.thigh / 2 + 0.02, 0], [0, 0, 0], 'thigh');
    put(leg.knee, rboxTaperGeo(0.26, rig.d.shin + 0.1, 0.26, 0.075, 0.88, 0.9), M.pants, [0, -rig.d.shin / 2 + 0.02, 0], [0, 0, 0], 'shin');
    // outer seam piping
    put(leg.hip, rboxGeo(0.02, rig.d.thigh * 0.9, 0.02, 0.006), M.jacketDark, [side * 0.12, -rig.d.thigh / 2, 0.01], [0, 0, 0], 'seam');
    // knee guard + shin strap
    kneePad(leg.knee, { main: M.darkMetal, rim: M.steel, strap: M.leather }, { w: 0.22, h: 0.2 });
    put(leg.knee, rboxGeo(0.24, 0.05, 0.25, 0.016), M.leather, [0, -0.16, 0], [0, 0, 0], 'shinStrap');
    put(leg.knee, sphereGeo(0.022, 8, 6), M.steel, [side * 0.11, -0.16, 0.09], [0, 0, 0], 'strapRivet');
    // thigh strap/holster
    put(leg.hip, rboxGeo(0.27, 0.06, 0.28, 0.018), M.leather, [0, -0.2, 0], [0, 0, 0], 'thighStrap');
    put(leg.hip, rboxGeo(0.1, 0.16, 0.07, 0.02), M.leatherDark, [side * 0.15, -0.24, 0.02], [0, 0, 0], 'thighPouch');
    put(leg.hip, rboxGeo(0.03, 0.05, 0.03, 0.008), M.glow, [side * 0.15, -0.22, 0.06], [0, 0, 0], 'pouchLight');

    // boots
    const boot = makeBoot(leg.ankle, {
      sole: MAT.rubber(0x11131a),
      upper: M.leatherDark,
      trim: M.steel,
      toeCapMat: M.darkMetal,
      laceMat: M.jacketDark,
      weltMat: M.leather,
    }, { len: 0.5, w: 0.33, h: 0.34, soleH: 0.08 });
    put(boot, rboxGeo(0.3, 0.035, 0.42, 0.012), M.glow, [0, -0.19, 0.06], [0, 0, 0], 'soleGlowStrip');
    put(boot, rboxGeo(0.34, 0.07, 0.22, 0.02), M.steel, [0, 0.02, 0.03], [0, 0, 0], 'anklePlate');
    put(boot, rboxGeo(0.33, 0.1, 0.16, 0.022), M.steel, [0, -0.14, 0.32], [0.08, 0, 0], 'steelToe');
    put(boot, rboxGeo(0.05, 0.09, 0.09, 0.014), M.leather, [side * 0.15, 0.02, 0.0], [0, 0, 0], 'bootBuckle');
    put(boot, rboxGeo(0.035, 0.05, 0.035, 0.01), M.violetGlow, [side * 0.15, 0.02, 0.05], [0, 0, 0], 'bootGlow');
    // pant cuff bunched over boot
    put(leg.ankle, rboxGeo(0.27, 0.1, 0.28, 0.03), M.pants, [0, 0.12, 0], [0, 0, 0], 'pantCuff');
  });

  /* ------------------------------------------------------------ torso */
  // hips / pelvis in trousers
  put(rig.hips, rboxTaperGeo(0.52, 0.3, 0.34, 0.09, 0.96, 1.0), M.pants, [0, 0.02, 0], [0, 0, 0], 'pelvis');
  // ribbed undershirt
  put(rig.torso, rboxTaperGeo(0.58, 0.5, 0.36, 0.1, 1.1, 1.05), M.shirt, [0, 0.2, 0], [0, 0, 0], 'abdomen');
  put(rig.chest, rboxTaperGeo(0.64, 0.52, 0.4, 0.11, 0.94, 0.96), M.shirt, [0, 0.1, 0], [0, 0, 0], 'chest');
  // rib texture bands
  for (let i = 0; i < 5; i++) {
    put(rig.chest, rboxGeo(0.5, 0.012, 0.02, 0.005), M.jacketDark, [0, -0.02 + i * 0.075, 0.205], [0, 0, 0], 'rib');
  }
  put(rig.chest, rboxGeo(0.34, 0.08, 0.35, 0.03), M.jacketDark, [0, 0.36, 0], [0, 0, 0], 'neckRib');
  put(rig.chest, rboxGeo(0.16, 0.03, 0.02, 0.008), M.glow, [0, 0.32, 0.2], [0, 0, 0], 'collarLight');

  /* ------------------------------------------------------- jacket body */
  const jacket = group(rig.chest, [0, 0, 0], [0, 0, 0], 'jacket');
  // back panel (broad, drops low)
  put(jacket, rboxTaperGeo(0.7, 0.8, 0.12, 0.05, 0.94, 0.9), M.jacket, [0, 0.06, -0.19], [0.02, 0, 0], 'jacketBack');
  put(jacket, rboxGeo(0.5, 0.05, 0.13, 0.018), M.jacketDark, [0, 0.4, -0.19], [0, 0, 0], 'jacketBackYoke');
  // left front panel — oversized, wraps past the waist
  const leftPanel = put(jacket, rboxTaperGeo(0.4, 0.92, 0.1, 0.045, 0.82, 0.9), M.jacket,
    [0.2, 0.02, 0.19], [0.03, -0.12, 0.02], 'jacketFrontLeft');
  put(jacket, rboxGeo(0.1, 0.86, 0.11, 0.02), M.jacketDark, [0.34, 0.03, 0.2], [0.03, -0.12, 0.02], 'leftPlacket');
  put(jacket, rboxGeo(0.03, 0.8, 0.04, 0.008), M.glow, [0.3, 0.02, 0.245], [0.03, -0.12, 0.02], 'leftGlowSeam');
  // right front panel — cropped at the ribs
  put(jacket, rboxTaperGeo(0.34, 0.6, 0.1, 0.045, 0.84, 0.9), M.jacket,
    [-0.21, 0.2, 0.19], [0.02, 0.1, -0.02], 'jacketFrontRight');
  put(jacket, rboxGeo(0.08, 0.56, 0.1, 0.018), M.jacketDark, [-0.34, 0.2, 0.2], [0.02, 0.1, -0.02], 'rightPlacket');
  put(jacket, rboxGeo(0.13, 0.13, 0.12, 0.03), M.leatherDark, [-0.16, 0.44, 0.22], [0, 0, 0], 'rightChestPocket');
  put(jacket, rboxGeo(0.05, 0.02, 0.02, 0.006), M.steel, [-0.16, 0.48, 0.28], [0, 0, 0], 'pocketZip');
  // inner lining flash at the open front
  put(jacket, rboxGeo(0.2, 0.72, 0.04, 0.014), M.lining, [0.02, 0.04, 0.15], [0.02, 0, 0], 'liningFlash');
  put(jacket, rboxGeo(0.03, 0.66, 0.045, 0.01), M.violetGlow, [0.11, 0.02, 0.16], [0.02, 0, 0], 'liningGlow');

  // coat tails: deliberately uneven lengths
  const tails = group(rig.hips, [0, 0.1, 0], [0, 0, 0], 'coatTails');
  panel(tails, M.jacket, { wTop: 0.34, wBot: 0.4, h: 0.62, t: 0.05, pos: [0.24, -0.02, 0.1], rot: [0.14, -0.25, 0.06], trimMat: M.jacketDark });
  panel(tails, M.jacket, { wTop: 0.34, wBot: 0.3, h: 0.4, t: 0.05, pos: [-0.24, -0.02, 0.09], rot: [0.12, 0.24, -0.05], trimMat: M.jacketDark });
  panel(tails, M.jacketDark, { wTop: 0.5, wBot: 0.56, h: 0.66, t: 0.045, pos: [0, -0.02, -0.17], rot: [-0.14, 0, 0], trimMat: M.leather });

  // collar: tall, asymmetric, popped
  const col = collar(rig.chest, { main: M.jacket, trim: M.jacketDark }, { y: 0.28, radius: 0.23, h: 0.26, w: 0.2, count: 5, arc: 2.6, asym: true, t: 0.055, flare: 0.3 });
  col.rotation.z = -0.05;

  // shoulder yoke / epaulette detail
  put(rig.chest, rboxGeo(0.28, 0.08, 0.3, 0.03), M.jacketDark, [0.24, 0.36, 0], [0, 0, -0.12], 'shoulderYokeL');
  put(rig.chest, rboxGeo(0.22, 0.07, 0.26, 0.028), M.jacketDark, [-0.24, 0.36, 0], [0, 0, 0.12], 'shoulderYokeR');

  /* ------------------------------------------------------------- arms */
  const armL = makeArm(rig, 'L', M.jacket, { w: 0.26, d: 0.26 });
  const armR = makeArm(rig, 'R', M.jacket, { w: 0.24, d: 0.24 });
  // LEFT: bell sleeve, wide cuff, tech bracer
  put(rig.arms.L.elbow, rboxTaperGeo(0.34, 0.44, 0.34, 0.09, 1.22, 1.2), M.jacket, [0, -0.24, 0], [0, 0, 0], 'bellSleeve');
  put(rig.arms.L.elbow, rboxGeo(0.36, 0.09, 0.36, 0.03), M.jacketDark, [0, -0.42, 0], [0, 0, 0], 'sleeveCuff');
  put(rig.arms.L.elbow, rboxGeo(0.37, 0.025, 0.37, 0.01), M.violetGlow, [0, -0.46, 0], [0, 0, 0], 'cuffGlow');
  // sleeve seam panel
  put(rig.arms.L.shoulder, rboxGeo(0.28, 0.4, 0.06, 0.02), M.jacketDark, [0.02, -0.28, 0.12], [0, 0, 0.1], 'sleeveSeam');
  // bracer on left forearm
  const bracer = group(rig.arms.L.elbow, [0, -0.3, 0], [0, 0, 0], 'bracer');
  put(bracer, cylGeo(0.145, 0.135, 0.26, 10), M.darkMetal, [0, 0, 0], [0, 0, 0], 'bracerShell');
  put(bracer, cylGeo(0.15, 0.15, 0.07, 10), M.steel, [0, 0.1, 0], [0, 0, 0], 'bracerBandTop');
  put(bracer, torusGeo(0.152, 0.018, 6, 18), M.glow, [0, 0.1, 0], [Math.PI / 2, 0, 0], 'bracerRing');
  put(bracer, rboxGeo(0.12, 0.1, 0.1, 0.02), M.darkMetal, [0, -0.06, 0.13], [0, 0, 0], 'bracerCanister');
  put(bracer, cylGeo(0.045, 0.045, 0.16, 8), M.glass, [0, -0.02, 0.18], [0, 0, 0], 'canisterGlass');
  put(bracer, cylGeo(0.032, 0.032, 0.1, 8), M.glow, [0, -0.02, 0.18], [0, 0, 0], 'canisterCore');
  tube(bracer, M.darkMetal, [[0.1, 0.08, 0.12], [0.16, 0.03, 0.16], [0.1, -0.02, 0.18]], 0.014, 12, 5, 'canisterPipe');
  put(bracer, coneGeo(0.045, 0.12, 5), M.steel, [-0.13, 0.02, 0.06], [0, 0, -1.2], 'bracerFin');

  // RIGHT: sleeve rolled to the elbow — bare forearm with glove
  put(rig.arms.R.shoulder, rboxGeo(0.27, 0.06, 0.27, 0.02), M.jacketDark, [0, -0.26, 0], [0, 0, 0], 'rolledCuff');
  put(rig.arms.R.shoulder, rboxGeo(0.28, 0.03, 0.28, 0.012), M.violetGlow, [0, -0.29, 0], [0, 0, 0], 'rolledCuffGlow');
  put(rig.arms.R.elbow, rboxTaperGeo(0.2, 0.4, 0.2, 0.055, 1.1, 1.05), M.skin, [0, -0.23, 0], [0, 0, 0], 'bareForearm');

  makeHand(rig.arms.L.wrist, 1, M.skin, {
    gloveMat: M.leatherDark, cuffMat: M.leather, cuffTrim: M.steel, knuckleMat: M.darkMetal,
    backPlateMat: M.steel, curl: 0.28, scale: 1.2,
  });
  makeHand(rig.arms.R.wrist, -1, M.skin, {
    gloveMat: M.leatherDark, cuffMat: M.leather, cuffTrim: M.steel, knuckleMat: M.darkMetal,
    backPlateMat: M.steel, curl: 0.85, scale: 1.2,
  });

  // shoulder patch on the big side
  put(rig.arms.R.shoulder, sphereGeo(0.05, 12, 10), M.steel, [-0.14, -0.06, 0.06], [0, 0, 0], 'elbowStud');

  /* ----------------------------------------------------------- harness */
  strap(rig.chest, M.leather, { from: [0.26, 0.36, 0.18], to: [-0.2, -0.16, 0.22], w: 0.09, t: 0.035, buckleMat: M.steel, buckleAt: 0.55 });
  strap(rig.chest, M.leather, { from: [-0.24, 0.34, -0.18], to: [0.18, -0.18, 0.2], w: 0.08, t: 0.03, buckleMat: M.steel, buckleAt: 0.4 });
  put(rig.chest, rboxGeo(0.13, 0.1, 0.06, 0.02), M.darkMetal, [0.03, 0.12, 0.235], [0, 0, 0.05], 'chestBuckle');
  put(rig.chest, rboxGeo(0.06, 0.05, 0.04, 0.012), M.glow, [0.03, 0.12, 0.27], [0, 0, 0.05], 'chestBuckleGlow');
  belt(rig.hips, 0.06, 0.6, 0.38, M.leather, M.steel, {
    h: 0.12,
    buckleCore: M.glow,
    pouches: [
      { x: 0.27, y: -0.12, z: 0.12, w: 0.15, h: 0.18, d: 0.12, flapMat: M.leatherDark, clipMat: M.steel, ry: -0.3 },
      { x: -0.26, y: -0.1, z: 0.1, w: 0.12, h: 0.14, d: 0.1, flapMat: M.leatherDark, ry: 0.3 },
    ],
  });
  // belt chains
  tube(rig.hips, M.steel, [[0.28, 0.06, 0.1], [0.3, -0.04, 0.06], [0.27, -0.1, 0.02], [0.22, -0.12, 0.0]], 0.012, 14, 4, 'hipChain');

  /* ------------------------------------------------------------- head */
  const face = makeHead(rig, M, {
    mouth: 'smirk', browTilt: 0.24, lidTilt: 0.12, eyeW: 0.115, eyeH: 0.115,
    eyeSpread: 0.23, jawW: 0.82, lidThick: 0.2, eyeliner: M.jacketDark,
  });
  // cheek scar + beauty mark
  addMark(face.group, M.jacketDark, 0.012, 0.1, [0.14, -0.09, 0.29], [0, 0, 0.4]);
  addMark(face.group, M.jacketDark, 0.016, 0.016, [-0.15, -0.1, 0.29]);
  // ear cuff + hoop
  [-1, 1].forEach((s) => {
    put(face.group, torusGeo(0.035, 0.008, 5, 12), M.earring, [s * 0.315, -0.05, 0], [0, Math.PI / 2, 0], 'earCuff');
  });
  put(face.group, torusGeo(0.05, 0.008, 5, 14), M.earring, [0.33, -0.1, 0.02], [0, Math.PI / 2, 0.3], 'earHoop');

  /* ------------------------------------------------------------- hair */
  const hair = group(rig.head, [0, 0.02, 0], [0, 0, 0], 'hair');
  // close-cropped underlayer so the spikes read as one messy mass
  put(hair, rboxTaperGeo(0.64, 0.26, 0.61, 0.14, 0.92, 0.95), M.hairDark, [0, 0.22, -0.03], [0.05, 0, 0], 'hairBase');
  put(hair, rboxTaperGeo(0.5, 0.3, 0.22, 0.07, 0.7, 0.9), M.hairDark, [0, 0.04, -0.28], [0.2, 0, 0], 'backMass');
  // messy crown spikes: thin, numerous, uneven — none of them vertical
  const crownSpikes = [
    [-0.2, 0.3, 0.1, 0.3, -0.45, 0.7, 0.05],
    [-0.06, 0.38, 0.06, 0.38, -0.3, 0.25, 0.058],
    [0.1, 0.4, 0.03, 0.42, -0.22, -0.4, 0.055],
    [0.24, 0.33, 0.0, 0.28, -0.35, -0.85, 0.048],
    [-0.3, 0.24, 0.02, 0.26, -0.5, 1.05, 0.046],
    [0.02, 0.44, -0.04, 0.4, -0.62, -0.05, 0.05],
    [-0.16, 0.4, -0.1, 0.34, -0.7, 0.5, 0.05],
    [0.16, 0.4, -0.12, 0.32, -0.75, -0.5, 0.048],
    [0.3, 0.24, -0.1, 0.3, -0.8, -1.25, 0.045],
    [-0.33, 0.22, -0.12, 0.26, -0.85, 1.3, 0.044],
    [0.0, 0.34, -0.22, 0.34, -1.15, 0.05, 0.052],
    [0.22, 0.22, -0.24, 0.3, -1.3, -0.4, 0.045],
    [-0.22, 0.22, -0.24, 0.28, -1.3, 0.45, 0.045],
    [0.1, 0.2, -0.3, 0.24, -1.55, -0.2, 0.042],
  ];
  crownSpikes.forEach(([x, y, z, len, rx, rz, thick], i) => {
    const sp = group(hair, [x, y, z], [rx, i * 0.7, rz], 'crownSpike');
    put(sp, coneGeo(thick, len, 5), i % 4 === 0 ? M.hairTip : M.hair, [0, len / 2, 0], [0, 0, 0], 'spike');
    put(sp, coneGeo(thick * 0.42, len * 0.34, 5), M.hairDark, [0, len * 0.78, 0], [0, 0, 0], 'spikeTip');
  });
  // long fringe swept over the right eye only
  const fringe = [
    [-0.32, 0.22, 0.24, 0.3, 0.2, -0.62, 0.055],
    [-0.22, 0.26, 0.28, 0.26, 0.14, -0.4, 0.065],
    [-0.1, 0.28, 0.3, 0.18, 0.1, -0.2, 0.045],
  ];
  fringe.forEach(([x, y, z, len, rx, rz, wdt], i) => {
    const fr = put(hair, rboxTaperGeo(wdt, len, 0.07, 0.02, 0.25, 0.5), i === 1 ? M.hair : M.hairTip,
      [x, y, z], [rx, 0, rz], 'fringe');
    fr.castShadow = true;
  });
  // a couple of loose strands with blue tips
  put(hair, coneGeo(0.03, 0.26, 4), M.hair, [0.2, 0.16, 0.24], [0.2, 0, 0.9], 'looseStrand');
  put(hair, coneGeo(0.024, 0.2, 4), M.hairTip, [0.3, 0.06, 0.2], [0.1, 0, 1.2], 'looseStrandTip');
  // sideburns and nape spikes
  [-1, 1].forEach((s2) => {
    put(hair, rboxTaperGeo(0.07, 0.22, 0.09, 0.022, 0.4, 0.5), M.hairDark, [s2 * 0.31, -0.04, 0.02], [0, 0, s2 * 0.06], 'sideburn');
  });
  for (let i = 0; i < 5; i++) {
    const sp = group(hair, [-0.24 + i * 0.12, 0.02, -0.29], [0, 0, 0.25 - i * 0.12], 'napeSpike');
    sp.rotation.x = 1.1;
    put(sp, coneGeo(0.045, 0.24 + (i % 2) * 0.08, 4), M.hairDark, [0, 0.12, 0], [0, 0, 0], 'nape');
  }

  /* ------------------------------------------------------------ weapon */
  const blade = buildRiftblade();
  holdWeapon(rig, 'R', blade, [-0.82, 0.56, 0.24], 0.22, [0, -0.01, 0.055], 1.16);
  rig.arms.R.shoulder.rotation.set(-0.22, 0.2, -0.66);
  rig.arms.R.elbow.rotation.set(-0.3, 0, 0.05);
  rig.arms.L.shoulder.rotation.set(0.05, 0, 0.2);
  rig.arms.L.elbow.rotation.set(-0.12, 0, 0);

  rig.head.scale.setScalar(1.24);
  rig.root.userData.character = { id: 'rift', weapon: blade, height: 3.2 };
  return { root: rig.root, weapon: blade, face, rig, meta };
}
