/**
 * FROST — high-born cryomancer duelist.
 * Ice blue / white / silver. Sharp crystalline hair, long layered coat with a
 * high collar, silver chains and crystal growths, and a translucent ice lance.
 */
import * as THREE from 'three';
import * as MAT from '../lib/materials.js';
import {
  rboxGeo, rboxTaperGeo, sphereGeo, cylGeo, coneGeo, torusGeo, put, group, crystalGeo, leafGeo, tube,
} from '../lib/parts.js';
import { buildRig, makeArm, makeHand, makeHead, makeBoot, holdWeapon, addMark } from '../lib/humanoid.js';
import { belt, strap, collar, panel, kneePad, shinGuard, chain, rivets } from '../lib/silhouette.js';
import { buildGlacierlance } from '../weapons/glacierlance.js';

export const meta = {
  id: 'frost', name: 'FROST', title: 'Glacierlance', num: '05',
  colors: [
    { name: 'Glacier Ice', hex: '#a8e6ff' },
    { name: 'Frost White', hex: '#f2fbff' },
    { name: 'Polished Silver', hex: '#b9c4d4' },
    { name: 'Deep Ice', hex: '#4a7fb5' },
  ],
  silhouette: 'Tallest and leanest. A long coat splits into sharp tails, a high flared collar frames the head, crystal shards grow off the right shoulder and crown, and the lance adds a thin vertical spire above everything.',
  notes: [
    'Long layered winter coat: high collar, cinched waist, torn-ice tail panels.',
    'Crystal growths across the right pauldron and up the collar.',
    'Silver chain, frosted filigree, gem clasps and a crystal pendant.',
    'Crystal-knuckle gloves and boots with translucent luminous ice soles.',
  ],
  materials: [
    ['Coat', 'Brushed wool blend'],
    ['Coat lining', 'Silk, ice blue'],
    ['Trousers', 'Fine knit'],
    ['Trim / chain', 'Polished silver'],
    ['Crystals', 'Transmissive faceted crystal'],
    ['Soles', 'Luminous glass-ice'],
    ['Lance head', 'Crystal + inner energy'],
  ],
  weapon: {
    name: 'Glacierlance',
    desc: 'A long spear with a silver ferruled haft and leather wrap, crowned by a translucent faceted crystal head with a burning-cold core, side fins, guard shards and orbiting frost.',
    points: ['1.1 m crystal head', 'Inner cold core', 'Four guard shards', 'Orbiting frost fragments'],
  },
};

export function buildFrost() {
  const rig = buildRig({
    hipY: 1.48, chestY: 0.46, neckY: 0.31, headY: 0.4,
    hipW: 0.4, hipD: 0.3, shoulderX: 0.45, shoulderY: 0.33,
    upper: 0.54, fore: 0.5, thigh: 0.64, shin: 0.58,
    headW: 0.56, headH: 0.61, headD: 0.56,
  });
  rig.root.name = 'FROST';

  const M = {
    skin: MAT.skin(0xe9d5cf, { roughness: 0.55 }),
    earInner: MAT.skin(0xdab6b4),
    frostMark: MAT.skin(0xbfe6f2),
    hair: MAT.hair(0x9fd9ee, { sheen: 0xeaf9ff, roughness: 0.28 }),
    hairIce: MAT.crystal(0x74c9ff, { transmission: 0.5, roughness: 0.12, glow: 0.35 }),
    hairSilver: MAT.metal(0xdbe6f2, { roughness: 0.18 }),
    coat: MAT.fabric(0xcfe9f6, { roughness: 0.84, bump: 0.03 }),
    coatBlue: MAT.fabric(0x6ab3d8, { roughness: 0.76 }),
    lining: MAT.fabric(0x2f6f96, { roughness: 0.5, bump: 0.02 }),
    knit: MAT.fabric(0x243b52, { roughness: 0.9 }),
    pants: MAT.fabric(0x9dbdd0, { roughness: 0.88 }),
    silver: MAT.metal(0xc8d3e0, { roughness: 0.2, metalness: 0.95 }),
    silverDark: MAT.metal(0x8795a8, { roughness: 0.3 }),
    crystal: MAT.crystal(0x7cc7f5, { transmission: 0.62, roughness: 0.1, glow: 0.32 }),
    crystalDeep: MAT.crystal(0x3f8fd0, { transmission: 0.5, roughness: 0.14, glow: 0.24 }),
    iceSole: MAT.glass(0xbfeaff, { transmission: 0.75, thickness: 0.2, roughness: 0.06 }),
    glow: MAT.energy(0x74d4ff, { intensity: 2.3 }),
    frostDust: MAT.glowBasic(0xe8faff),
    leather: MAT.leather(0x5b7288),
    eyeWhite: MAT.eyeWhite(),
    iris: MAT.energy(0x6cc8ff, { intensity: 0.85 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x0a1c2c, roughness: 0.16 }),
    catchlight: MAT.glowBasic(0xffffff),
    lip: MAT.skin(0xc39aa0),
    brow: MAT.hair(0x5d7b95, { sheen: 0xcfeaff }),
    lid: MAT.skin(0xcbb2b0),
    lash: MAT.hair(0x5d7b95),
  };

  /* ------------------------------------------------------------- legs */
  Object.entries(rig.legs).forEach(([key, leg]) => {
    const side = leg.side;
    put(leg.hip, rboxTaperGeo(0.27, rig.d.thigh + 0.1, 0.27, 0.08, 0.9, 0.93), M.pants, [0, -rig.d.thigh / 2 + 0.02, 0], [0, 0, 0], 'thigh');
    put(leg.knee, rboxTaperGeo(0.24, rig.d.shin + 0.1, 0.24, 0.07, 0.88, 0.91), M.pants, [0, -rig.d.shin / 2 + 0.02, 0], [0, 0, 0], 'shin');
    // coat trouser stripe
    put(leg.hip, rboxGeo(0.03, rig.d.thigh * 0.85, 0.02, 0.006), M.silverDark, [side * 0.11, -rig.d.thigh / 2, 0.02], [0, 0, 0], 'trouserStripe');
    // frosted knee
    kneePad(leg.knee, { main: M.silver, rim: M.crystal, strap: M.leather }, { w: 0.22, h: 0.2 });
    put(leg.knee, crystalGeo(0.03, 0.09, 4), M.crystal, [0, 0.0, 0.15], [0.4, 0, 0], 'kneeCrystal');
    shinGuard(leg.knee, { main: M.silverDark, trim: M.silver }, { w: 0.19, h: 0.3, y: -0.26 });
    // crystal shards on the calves
    for (let i = 0; i < 2; i++) {
      put(leg.knee, crystalGeo(0.026, 0.12, 4), M.crystalDeep, [side * 0.1, -0.12 - i * 0.08, -0.02], [0, 0, side * -0.5], 'calfShard');
    }
    // boots with luminous ice soles
    const boot = makeBoot(leg.ankle, {
      sole: M.iceSole, upper: M.coatBlue, trim: M.silver, toeMat: M.silverDark, toeCapMat: M.silver,
      weltMat: M.silverDark, laces: false, tongueMat: M.lining, heelMat: M.silverDark,
    }, { len: 0.52, w: 0.33, h: 0.38, soleH: 0.08 });
    put(boot, rboxGeo(0.3, 0.04, 0.44, 0.014), M.glow, [0, -0.2, 0.06], [0, 0, 0], 'soleGlow');
    // crystal ankle spikes
    [-1, 0, 1].forEach((k) => {
      put(boot, crystalGeo(0.032, 0.15, 4), M.crystal, [k * 0.09, 0.14, -0.12], [0.3, 0, k * 0.35], 'ankleShard');
    });
    put(boot, rboxGeo(0.3, 0.07, 0.3, 0.02), M.silver, [0, 0.02, 0.02], [0, 0, 0], 'bootBand');
    put(boot, rboxGeo(0.29, 0.05, 0.42, 0.016), M.silverDark, [0, -0.1, 0.13], [0.06, 0, 0], 'toeStrap');
    put(boot, leafGeo(0.16, 0.08, 0.018), M.crystal, [0, -0.02, 0.3], [1.2, 0, 0], 'toeIce');
    put(boot, sphereGeo(0.028, 10, 8), M.glow, [side * 0.13, 0.02, 0.12], [0, 0, 0], 'bootGem');
    // coat hem over the boot
    put(leg.ankle, rboxTaperGeo(0.28, 0.16, 0.3, 0.03, 0.9, 0.9), M.coat, [0, 0.14, 0], [0, 0, 0], 'coatCuff');
    put(leg.ankle, rboxGeo(0.29, 0.03, 0.31, 0.01), M.coatBlue, [0, 0.2, 0], [0, 0, 0], 'coatCuffTrim');
  });

  /* ------------------------------------------------------------- torso */
  put(rig.hips, rboxTaperGeo(0.5, 0.3, 0.33, 0.09, 0.9, 1), M.pants, [0, 0.02, 0], [0, 0, 0], 'pelvis');
  // knit turtleneck
  put(rig.torso, rboxTaperGeo(0.54, 0.5, 0.34, 0.1, 1.04, 1.02), M.knit, [0, 0.2, 0], [0, 0, 0], 'knitAbdomen');
  put(rig.chest, rboxTaperGeo(0.6, 0.52, 0.38, 0.11, 0.95, 0.96), M.knit, [0, 0.1, 0], [0, 0, 0], 'knitChest');
  put(rig.chest, cylGeo(0.14, 0.155, 0.16, 12), M.knit, [0, 0.31, 0], [0, 0, 0], 'turtleneck');
  for (let i = 0; i < 4; i++) {
    put(rig.chest, torusGeo(0.145, 0.008, 4, 16), M.lining, [0, 0.24 + i * 0.045, 0], [Math.PI / 2, 0, 0], 'knitRib');
  }

  // coat body: fitted at the waist, flaring at the hip
  const coat = group(rig.chest, [0, 0, 0], [0, 0, 0], 'coat');
  put(coat, rboxTaperGeo(0.66, 0.6, 0.42, 0.11, 0.92, 0.94), M.coat, [0, 0.09, 0], [0, 0, 0], 'coatTorso');
  put(coat, rboxTaperGeo(0.7, 0.56, 0.46, 0.1, 1.04, 1.06), M.coatBlue, [0, -0.28, 0], [0, 0, 0], 'coatSkirt');
  put(coat, rboxTaperGeo(0.68, 0.2, 0.44, 0.06, 0.98, 1.02), M.coat, [0, -0.02, 0], [0, 0, 0], 'coatRib');
  // double-breasted front panels + lapels
  [-1, 1].forEach((s) => {
    const lapel = put(coat, rboxTaperGeo(0.2, 0.5, 0.06, 0.02, 0.7, 0.9), M.coat,
      [s * 0.16, 0.2, 0.19], [0.05, s * -0.18, s * 0.06], 'lapel');
    put(coat, rboxGeo(0.035, 0.5, 0.05, 0.012), M.silver, [s * 0.25, 0.2, 0.205], [0.05, s * -0.18, s * 0.06], 'lapelTrim');
    put(coat, rboxGeo(0.05, 0.05, 0.04, 0.012), M.glow, [s * 0.12, 0.12, 0.235], [0, 0, 0], 'coatButton');
    put(coat, rboxGeo(0.05, 0.05, 0.04, 0.012), M.glow, [s * 0.12, -0.06, 0.24], [0, 0, 0], 'coatButton');
  });
  // lining flash down the open front
  put(coat, rboxGeo(0.16, 0.86, 0.04, 0.012), M.lining, [0, -0.04, 0.16], [0.02, 0, 0], 'liningFlash');
  [-1, 1].forEach((s2) => {
    put(coat, rboxTaperGeo(0.16, 0.5, 0.4, 0.04, 0.9, 0.95), M.coatBlue, [s2 * 0.3, 0.06, 0], [0, 0, 0], 'coatSidePanel');
    put(coat, rboxGeo(0.025, 0.46, 0.03, 0.008), M.silver, [s2 * 0.375, 0.06, 0.02], [0, 0, 0], 'coatSideSeam');
  });
  // navy underlayer flashing at the coat opening
  put(coat, rboxTaperGeo(0.24, 0.34, 0.06, 0.02, 0.9, 0.9), M.knit, [0, 0.2, 0.2], [0.03, 0, 0], 'underlayerV');
  // wide silver coat belt at the waist
  put(coat, rboxGeo(0.72, 0.1, 0.46, 0.025), M.silverDark, [0, -0.16, 0], [0, 0, 0], 'coatBelt');
  put(coat, rboxGeo(0.16, 0.14, 0.06, 0.02), M.silver, [0, -0.16, 0.24], [0, 0, 0], 'coatBuckle');
  put(coat, rboxGeo(0.07, 0.07, 0.04, 0.012), M.glow, [0, -0.16, 0.27], [0, 0, 0], 'coatBuckleGem');
  [[-0.26, 0.3], [0.26, 0.3]].forEach(([x, y]) => {
    put(coat, crystalGeo(0.035, 0.1, 5), M.crystal, [x, y, 0.19], [0.3, 0, x > 0 ? 0.3 : -0.3], 'coatStud');
  });
  // silver frosted filigree across the chest
  const filigree = [[-0.24, 0.28, 0.19], [-0.1, 0.34, 0.215], [0.05, 0.28, 0.225], [0.18, 0.34, 0.21]];
  tube(coat, M.silver, filigree, 0.011, 24, 5, 'filigree');
  put(coat, crystalGeo(0.035, 0.1, 6), M.crystal, [0.06, 0.27, 0.25], [0.4, 0, 0.3], 'chestGem');

  // coat tails — layered, pointed like broken ice
  const tails = group(rig.hips, [0, 0.12, 0], [0, 0, 0], 'coatTails');
  panel(tails, M.coat, { wTop: 0.38, wBot: 0.4, h: 1.02, t: 0.05, pos: [0.26, 0, 0.06], rot: [0.16, -0.3, 0.08], trimMat: M.coatBlue });
  panel(tails, M.coat, { wTop: 0.36, wBot: 0.38, h: 0.94, t: 0.05, pos: [-0.26, 0, 0.06], rot: [0.16, 0.3, -0.08], trimMat: M.coatBlue });
  panel(tails, M.coatBlue, { wTop: 0.46, wBot: 0.52, h: 1.06, t: 0.05, pos: [0.16, 0, -0.18], rot: [-0.12, 0, 0.03], trimMat: M.lining });
  panel(tails, M.coatBlue, { wTop: 0.46, wBot: 0.5, h: 1.0, t: 0.05, pos: [-0.16, 0, -0.18], rot: [-0.12, 0, -0.03], trimMat: M.lining });
  // long back train
  const train = put(tails, rboxTaperGeo(0.56, 1.0, 0.06, 0.02, 0.8, 0.9), M.coat, [0, -0.5, -0.22], [-0.06, 0, 0], 'coatTrain');
  train.castShadow = true;
  put(tails, rboxGeo(0.58, 0.04, 0.07, 0.014), M.silver, [0, -0.4, -0.2], [-0.06, 0, 0], 'trainTrim');

  // high flared collar
  const col = collar(rig.chest, { main: M.coat, trim: M.silver }, {
    y: 0.28, radius: 0.23, h: 0.4, w: 0.2, count: 5, arc: 2.8, t: 0.06, asym: false, flare: 0.3,
  });
  col.rotation.z = 0.02;
  put(rig.chest, rboxGeo(0.52, 0.06, 0.06, 0.02), M.lining, [0, 0.28, -0.22], [0, 0, 0], 'collarInner');
  // crystals rising from the collar
  for (let i = 0; i < 4; i++) {
    put(rig.chest, crystalGeo(0.035 + i * 0.006, 0.24 + i * 0.05, 5), M.crystal,
      [-0.24 + i * 0.08, 0.5, -0.14 - i * 0.02], [0.2, i, 0.2 - i * 0.1], 'collarCrystal');
  }

  /* ------------------------------------------------------------- arms */
  makeArm(rig, 'L', M.coat, { w: 0.23, d: 0.23 });
  makeArm(rig, 'R', M.coat, { w: 0.23, d: 0.23 });
  [['L', 1], ['R', -1]].forEach(([k, s]) => {
    const arm = rig.arms[k];
    // slim sleeve with silver cuff bands
    put(arm.shoulder, rboxTaperGeo(0.26, 0.1, 0.26, 0.03, 0.95, 0.95), M.coat, [0, -0.24, 0], [0, 0, 0], 'sleeveCuff');
    put(arm.shoulder, torusGeo(0.128, 0.014, 5, 16), M.silver, [0, -0.28, 0], [Math.PI / 2, 0, 0], 'cuffBand');
    put(arm.elbow, rboxTaperGeo(0.24, 0.44, 0.24, 0.06, 1.02, 1), M.coat, [0, -0.22, 0], [0, 0, 0], 'lowerSleeve');
    put(arm.shoulder, rboxTaperGeo(0.16, 0.3, 0.27, 0.04, 0.95, 0.98), M.coatBlue, [s * 0.1, -0.12, 0], [0, 0, 0], 'sleevePanel');
    put(arm.elbow, torusGeo(0.115, 0.014, 5, 16), M.silverDark, [0, -0.36, 0], [Math.PI / 2, 0, 0], 'sleeveBand');
    // shoulder epaulette with crystal
    put(arm.shoulder, rboxTaperGeo(0.28, 0.08, 0.3, 0.025, 0.7, 0.8), M.silver, [0, 0.04, 0], [0, 0, 0], 'epaulette');
    put(arm.shoulder, crystalGeo(0.05, 0.2, 5), M.crystal, [s * 0.06, 0.1, 0.04], [0.1, 0, s * 0.4], 'shoulderCrystal');

    // crystal-knuckle gloves
    const hand = makeHand(arm.wrist, s, M.skin, {
      gloveMat: M.silverDark, knuckleMat: M.silver, cuffMat: M.coat, cuffTrim: M.silver,
      backPlateMat: M.silver, nailMat: M.crystal, curl: 0.75, scale: 1.16,
    });
    for (let i = 0; i < 3; i++) {
      put(hand, crystalGeo(0.018, 0.07, 4), M.crystal, [-0.06 + i * 0.055, -0.16, 0.06], [0.2, 0, 0], 'knuckleCrystal');
    }
    put(hand, rboxGeo(0.05, 0.05, 0.03, 0.01), M.glow, [0, 0.02, 0.08], [0, 0, 0], 'wristGem');
  });

  // pauldron of grown ice on the right shoulder
  const icePaul = group(rig.arms.R.shoulder, [-0.02, 0.06, 0], [0, 0, -0.2], 'icePauldron');
  put(icePaul, rboxTaperGeo(0.4, 0.16, 0.42, 0.05, 0.7, 0.8), M.silverDark, [0, 0, 0], [0, 0, 0], 'pauldronBase');
  put(icePaul, rboxGeo(0.42, 0.03, 0.44, 0.012), M.silver, [0, 0.06, 0], [0, 0, 0], 'pauldronRim');
  const shards = [
    [0.14, 0.06, 0.1, 0.07, 0.42, 0.5, 0, 0.3],
    [-0.1, 0.06, 0.12, 0.05, 0.32, 0.3, 0.2, -0.4],
    [0.02, 0.06, -0.12, 0.055, 0.36, -0.4, 0.3, 0.1],
    [0.2, 0.02, -0.08, 0.045, 0.26, 0.2, 0.1, 0.7],
  ];
  shards.forEach(([x, y, z, r, h, rx, rz, ry]) => {
    put(icePaul, crystalGeo(r, h, 5), M.crystal, [x, y, z], [rx, ry, rz], 'pauldronShard');
  });
  // left shoulder: silver plate, smaller and cleaner (asymmetry)
  const pl = group(rig.arms.L.shoulder, [0.02, 0.04, 0], [0, 0, 0.16], 'silverPauldron');
  put(pl, rboxTaperGeo(0.34, 0.13, 0.38, 0.04, 0.72, 0.85), M.silver, [0, 0, 0], [0, 0, 0], 'pauldronPlate');
  put(pl, rboxGeo(0.3, 0.03, 0.32, 0.01), M.silverDark, [0, -0.06, 0], [0, 0, 0], 'pauldronLower');
  put(pl, crystalGeo(0.032, 0.14, 4), M.crystal, [0.08, 0.08, 0.06], [0.1, 0, 0.4], 'plateShard');

  /* --------------------------------------------------- belt / harness */
  belt(rig.hips, 0.1, 0.62, 0.4, M.silverDark, M.silver, {
    h: 0.1, buckleCore: M.glow,
    pouches: [{ x: -0.24, y: -0.12, z: 0.12, w: 0.12, h: 0.14, d: 0.1, flapMat: M.coat, clipMat: M.silver, ry: 0.3 }],
  });
  put(rig.hips, rboxGeo(0.14, 0.1, 0.05, 0.014), M.silver, [0, 0.1, 0.215], [0, 0, 0], 'beltPlate');
  put(rig.hips, crystalGeo(0.035, 0.12, 6), M.crystal, [0, 0.1, 0.24], [0.2, 0, 0], 'beltGem');
  // silver chain draped on the left hip
  chain(rig.hips, M.silver, [
    [0.24, 0.14, 0.16], [0.32, 0.04, 0.16], [0.34, -0.08, 0.12], [0.3, -0.16, 0.06],
  ], 0.03);
  // pendant
  tube(rig.chest, M.silver, [[0.1, 0.42, 0.19], [0.12, 0.32, 0.23], [0.08, 0.24, 0.24]], 0.008, 12, 4, 'pendantChain');
  put(rig.chest, crystalGeo(0.04, 0.15, 6), M.crystal, [0.08, 0.2, 0.25], [0, 0, 0.1], 'pendantGem');
  put(rig.chest, torusGeo(0.03, 0.008, 5, 12), M.silver, [0.08, 0.26, 0.25], [Math.PI / 2, 0, 0], 'pendantRing');

  /* ------------------------------------------------------------- head */
  const face = makeHead(rig, M, {
    mouth: 'smirk', browTilt: 0.34, lidTilt: 0.06, eyeW: 0.115, eyeH: 0.095,
    eyeSpread: 0.215, jawW: 0.86, lidThick: 0.18, eyeliner: M.lash, eyelinerTilt: 0.3,
    lid: M.lid, cheekbones: true,
  });
  // frost mark on the left cheek
  const frost = [[0.15, -0.05, 0.3], [0.19, -0.02, 0.29], [0.21, -0.09, 0.28], [0.17, -0.12, 0.29], [0.13, -0.1, 0.30]];
  tube(face.group, M.frostMark, frost, 0.008, 16, 4, 'frostMark');
  // silver ear cuffs
  [-1, 1].forEach((s) => {
    put(face.group, torusGeo(0.038, 0.009, 5, 12), M.silver, [s * 0.3, -0.08, 0], [0, Math.PI / 2, 0], 'earCuff');
    put(face.group, crystalGeo(0.018, 0.07, 4), M.crystal, [s * 0.3, -0.02, 0.02], [0, 0, s * 0.3], 'earCrystal');
  });

  /* ------------------------------------------------------------- hair */
  const hair = group(rig.head, [0, 0.02, 0], [0, 0, 0], 'hair');
  // close-cropped icy underlayer
  put(hair, rboxTaperGeo(0.58, 0.22, 0.56, 0.11, 0.9, 0.94), M.hair, [0, 0.23, -0.03], [0.04, 0, 0], 'scalp');
  put(hair, rboxTaperGeo(0.46, 0.34, 0.2, 0.06, 0.8, 0.9), M.crystalDeep, [0, 0.02, -0.28], [0.2, 0, 0], 'backMass');
  // crystalline crown: tall shards rising asymmetrically
  const crownShards = [
    [-0.02, 0.34, 0.02, 0.09, 0.72, -0.12, 0.0, 0.16],
    [0.15, 0.32, 0.0, 0.08, 0.6, -0.16, 0.2, 0.42],
    [-0.17, 0.31, -0.01, 0.075, 0.56, -0.18, -0.2, -0.4],
    [0.06, 0.34, -0.12, 0.08, 0.66, -0.5, 0.1, 0.3],
    [-0.08, 0.33, -0.14, 0.075, 0.6, -0.55, -0.1, -0.3],
    [0.22, 0.24, -0.1, 0.06, 0.36, -0.5, 0.3, 0.75],
    [-0.23, 0.23, -0.1, 0.06, 0.34, -0.5, -0.3, -0.75],
    [0.0, 0.3, -0.24, 0.07, 0.48, -0.95, 0.0, 0.05],
    [0.14, 0.3, 0.2, 0.055, 0.3, 0.55, 0.2, 0.2],
    [-0.15, 0.29, 0.2, 0.05, 0.26, 0.6, -0.2, -0.2],
  ];
  crownShards.forEach(([x, y, z, r, h, rx, ry, rz], i) => {
    const shard = put(hair, crystalGeo(r, h, i % 2 ? 5 : 4), i % 3 === 0 ? M.hairIce : (i % 2 ? M.crystal : M.crystal),
      [x, y, z], [rx, ry, rz], 'hairShard');
    shard.castShadow = true;
    put(hair, crystalGeo(r * 0.4, h * 0.32, 4), M.crystalDeep, [x, y + h * 0.38, z], [rx, ry, rz], 'shardTip');
    put(hair, crystalGeo(r * 0.3, h * 0.34, 4), M.hairIce, [x + 0.035, y + h * 0.06, z - 0.04], [rx + 0.35, ry, rz], 'shardFin');
  });
  // silver streaks woven through
  for (let i = 0; i < 4; i++) {
    put(hair, rboxTaperGeo(0.045, 0.36 - i * 0.03, 0.05, 0.014, 0.2, 0.4), M.hairSilver,
      [-0.2 + i * 0.13, 0.26, 0.18], [0.3, 0, 0.25 - i * 0.16], 'silverStreak');
  }
  // fringe framing the face: soft blue hair, not white
  [-1, 1].forEach((s2) => {
    const fr = put(hair, rboxTaperGeo(0.1, 0.4, 0.09, 0.024, 0.25, 0.5), M.hair,
      [s2 * 0.24, 0.06, 0.22], [0.1, 0, s2 * 0.14], 'fringe');
    fr.castShadow = true;
    put(hair, crystalGeo(0.022, 0.1, 4), M.crystal, [s2 * 0.27, -0.08, 0.21], [0, 0, s2 * 0.2], 'fringeCrystal');
  });
  put(hair, rboxTaperGeo(0.14, 0.26, 0.08, 0.025, 0.2, 0.5), M.hair, [-0.03, 0.16, 0.28], [0.2, 0, -0.18], 'fringeCenter');
  // circlet worn over the crown
  put(hair, torusGeo(0.28, 0.018, 5, 26), M.silver, [0, 0.18, 0], [Math.PI / 2, 0, 0], 'circlet');
  put(hair, crystalGeo(0.055, 0.26, 6), M.crystal, [0, 0.19, 0.26], [0.2, 0, 0], 'circletGem');
  put(hair, crystalGeo(0.03, 0.14, 5), M.hairIce, [0.14, 0.18, 0.23], [0.3, 0, 0.4], 'circletGemSide');
  put(hair, crystalGeo(0.028, 0.12, 5), M.hairIce, [-0.14, 0.18, 0.23], [0.3, 0, -0.4], 'circletGemSide');
  // icy breath motes
  for (let i = 0; i < 5; i++) {
    put(hair, sphereGeo(0.012 + i * 0.003, 6, 5), M.frostDust, [0.2 - i * 0.1, 0.55 + i * 0.03, 0.1], [0, 0, 0], 'frostMote');
  }

  /* ------------------------------------------------------------ weapon */
  const spear = buildGlacierlance();
  holdWeapon(rig, 'R', spear, [-0.2, 0.975, 0.03], 0.22, [0, -0.01, 0.055], 1.02);
  rig.arms.R.shoulder.rotation.set(-0.06, 0, -0.24);
  rig.arms.R.elbow.rotation.set(-0.08, 0, 0.04);
  rig.arms.L.shoulder.rotation.set(0.1, 0, 0.26);
  rig.arms.L.elbow.rotation.set(-0.3, 0, 0);

  rig.head.scale.setScalar(1.2);
  rig.root.userData.character = { id: 'frost', weapon: spear, height: 3.35 };
  return { root: rig.root, weapon: spear, face, rig, meta };
}
