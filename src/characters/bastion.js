/**
 * BASTION — industrial wall of a fighter.
 * Red / charcoal / orange. Heavy layered armor, oversized pauldrons, thick
 * gauntlets, welded plating, and a hand-forged plasma maul.
 */
import * as THREE from 'three';
import * as MAT from '../lib/materials.js';
import {
  rboxGeo, rboxTaperGeo, sphereGeo, cylGeo, coneGeo, torusGeo, put, group, tube,
} from '../lib/parts.js';
import { buildRig, makeArm, makeHand, makeHead, makeBoot, holdWeapon, addMark } from '../lib/humanoid.js';
import { belt, strap, pauldron, panel, kneePad, shinGuard, rivets, chain } from '../lib/silhouette.js';
import { buildQuakebreaker } from '../weapons/quakebreaker.js';

export const meta = {
  id: 'bastion', name: 'BASTION', title: 'Quakebreaker', num: '03',
  colors: [
    { name: 'Rust Red', hex: '#c4392f' },
    { name: 'Gunmetal', hex: '#33363e' },
    { name: 'Foundry Orange', hex: '#ff8a2b' },
    { name: 'Cold Steel', hex: '#8b929e' },
  ],
  silhouette: 'The widest silhouette on the roster: tiny head, enormous trapezius, a pauldron stack wider than the hips, welding apron tails and slab-like boots. The maul head sits above the shoulder like a second skull.',
  notes: [
    'Three-plate pauldrons — left side is larger, spiked and welded asymmetrically.',
    'Layered armor: padded coverall, ribbed cuirass, bolted chest carapace, apron.',
    'Forged gauntlets with piston forearms, hazard plating and knuckle studs.',
    'Industrial harness, chain, gas canisters, tool loops and slab steel-toe boots.',
  ],
  materials: [
    ['Coverall', 'Heavy duck canvas'],
    ['Carapace', 'Painted forged steel'],
    ['Bare plate', 'Hot-rolled steel'],
    ['Apron / gloves', 'Oiled leather'],
    ['Pipes / tanks', 'Anodized alloy'],
    ['Soles', 'Vulcanized rubber'],
    ['Chamber', 'Borosilicate + plasma'],
  ],
  weapon: {
    name: 'Quakebreaker',
    desc: 'A maul built like a piece of plant machinery: cast head, bolt-on striking faces, exposed orange plasma chamber, hydraulic neck and a wrapped counterweighted haft.',
    points: ['0.9 m head span', 'Orange plasma chamber', 'Hydraulic piston neck', 'Studded strike faces'],
  },
};

export function buildBastion() {
  const rig = buildRig({
    hipY: 1.42, chestY: 0.46, neckY: 0.3, headY: 0.35,
    hipW: 0.52, hipD: 0.4, shoulderX: 0.62, shoulderY: 0.33,
    upper: 0.44, fore: 0.42, thigh: 0.58, shin: 0.54,
    headW: 0.58, headH: 0.6, headD: 0.58,
  });
  rig.root.name = 'BASTION';

  const M = {
    skin: MAT.skin(0xb98263, { roughness: 0.7 }),
    earInner: MAT.skin(0xa06b4f),
    stubble: MAT.hair(0x3a2a24, { roughness: 0.95 }),
    hair: MAT.hair(0x6d2b22, { sheen: 0xff9a7a, roughness: 0.8 }),
    hairDark: MAT.hair(0x3a1512, { roughness: 0.85 }),
    canvas: MAT.fabric(0x2f3138, { roughness: 0.95 }),
    canvasLight: MAT.fabric(0x3c4048, { roughness: 0.92 }),
    red: MAT.paint(0xb5352c, { roughness: 0.5, metalness: 0.3, clearcoat: 0.25 }),
    redDark: MAT.paint(0x7e2620, { roughness: 0.55, metalness: 0.35 }),
    orange: MAT.paint(0xf07a22, { roughness: 0.4 }),
    orangeDim: MAT.paint(0xb85618, { roughness: 0.5 }),
    steel: MAT.metal(0x848c98, { roughness: 0.36, metalness: 0.92 }),
    steelDark: MAT.metal(0x3b3f47, { roughness: 0.46 }),
    bareSteel: MAT.metal(0xa8b0ba, { roughness: 0.25 }),
    leather: MAT.leather(0x4a3021, { roughness: 0.66 }),
    leatherDark: MAT.leather(0x26190f, { roughness: 0.7 }),
    rubber: MAT.rubber(0x1a1b21),
    glow: MAT.energy(0xff7a1a, { intensity: 2.6 }),
    ember: MAT.glowBasic(0xffc187),
    eyeWhite: MAT.eyeWhite(),
    iris: MAT.energy(0xff9a33, { intensity: 0.9 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x140a05, roughness: 0.25 }),
    catchlight: MAT.glowBasic(0xfff2dd),
    lip: MAT.skin(0x94624c),
    teeth: MAT.glowBasic(0xfdf7ee),
    mouthDark: MAT.skin(0x4a241c),
    brow: MAT.hair(0x4a1d16),
    goggle: MAT.glass(0xffb15c, { transmission: 0.7, thickness: 0.08, roughness: 0.08 }),
    lid: MAT.skin(0x93604a),
  };

  /* ------------------------------------------------------------- legs */
  Object.entries(rig.legs).forEach(([key, leg]) => {
    const side = leg.side;
    // padded coverall
    put(leg.hip, rboxTaperGeo(0.34, rig.d.thigh + 0.12, 0.36, 0.09, 0.92, 0.94), M.canvas, [0, -rig.d.thigh / 2 + 0.02, 0], [0, 0, 0], 'thighPad');
    put(leg.knee, rboxTaperGeo(0.29, rig.d.shin + 0.12, 0.3, 0.075, 0.9, 0.92), M.canvas, [0, -rig.d.shin / 2 + 0.02, 0], [0, 0, 0], 'shinPad');
    // thigh plate + straps
    put(leg.hip, rboxTaperGeo(0.3, 0.26, 0.1, 0.03, 0.8, 0.9), M.steelDark, [0, -0.22, 0.16], [0.06, 0, 0], 'thighPlate');
    put(leg.hip, rboxGeo(0.32, 0.06, 0.4, 0.02), M.leather, [0, -0.34, 0], [0, 0, 0], 'thighStrap');
    put(leg.hip, rboxGeo(0.08, 0.07, 0.02, 0.01), M.orange, [0, -0.34, 0.19], [0, 0, 0], 'thighClip');
    // knee: heavy segmented pad
    kneePad(leg.knee, { main: M.red, rim: M.steelDark, alt: M.steel }, { w: 0.3, h: 0.24 });
    put(leg.knee, rboxGeo(0.3, 0.05, 0.26, 0.016), M.leather, [0, -0.13, 0], [0, 0, 0], 'kneeStrap');
    put(leg.knee, rboxGeo(0.24, 0.03, 0.02, 0.008), M.orange, [0, -0.06, 0.16], [0, 0, 0], 'kneeHazard');
    // shin guard + bolts
    shinGuard(leg.knee, { main: M.steelDark, trim: M.steel }, { w: 0.24, h: 0.36, y: -0.24 });
    rivets(leg.knee, M.bareSteel, { pos: [0, -0.12, 0.17], from: -0.08, to: 0.08, count: 3, r: 0.016 });
    put(leg.knee, rboxGeo(0.26, 0.06, 0.26, 0.016), M.leather, [0, -0.4, 0], [0, 0, 0], 'shinStrapLow');

    // slab boots
    const boot = makeBoot(leg.ankle, {
      sole: M.rubber, upper: M.canvasLight, trim: M.steelDark, toeCapMat: M.bareSteel,
      toeMat: M.steelDark, weltMat: M.leather, laceMat: M.orange, tongueMat: M.leatherDark,
      heelMat: M.steelDark,
    }, { len: 0.54, w: 0.39, h: 0.36, soleH: 0.11 });
    put(boot, rboxGeo(0.36, 0.1, 0.2, 0.03), M.bareSteel, [0, -0.14, 0.28], [0.06, 0, 0], 'steelToe');
    put(boot, rboxGeo(0.34, 0.08, 0.12, 0.02), M.steelDark, [0, 0.04, -0.05], [0, 0, 0], 'ankleArmor');
    put(boot, rboxGeo(0.36, 0.1, 0.34, 0.025), M.leather, [0, 0.0, 0.02], [0, 0, 0], 'bootStrap');
    put(boot, rboxGeo(0.1, 0.08, 0.05, 0.014), M.steel, [side * 0.17, 0.0, 0.1], [0, 0, 0], 'bootBuckle');
    put(boot, rboxGeo(0.24, 0.04, 0.05, 0.012), M.orange, [0, -0.02, 0.36], [0, 0, 0], 'toeHazard');
    // pant cuff / gaiter
    put(leg.ankle, rboxGeo(0.34, 0.14, 0.34, 0.04), M.canvasLight, [0, 0.16, 0], [0, 0, 0], 'gaiter');
    put(leg.ankle, rboxGeo(0.35, 0.04, 0.35, 0.014), M.leather, [0, 0.21, 0], [0, 0, 0], 'gaiterStrap');
    put(leg.ankle, cylGeo(0.02, 0.02, 0.03, 8), M.bareSteel, [side * 0.15, 0.21, 0.1], [Math.PI / 2, 0, 0], 'gaiterRivet');
  });

  /* -------------------------------------------------------- hips / torso */
  put(rig.hips, rboxTaperGeo(0.72, 0.34, 0.44, 0.11, 0.96, 1), M.canvas, [0, 0.02, 0], [0, 0, 0], 'pelvisPad');
  put(rig.hips, rboxTaperGeo(0.64, 0.3, 0.1, 0.03, 0.9, 0.9), M.steelDark, [0, 0.02, 0.21], [0.02, 0, 0], 'pelvisPlate');
  put(rig.hips, rboxGeo(0.6, 0.05, 0.04, 0.014), M.orange, [0, 0.09, 0.26], [0, 0, 0], 'pelvisHazard');

  // ribbed coverall torso
  put(rig.torso, rboxTaperGeo(0.78, 0.54, 0.46, 0.12, 1.02, 1.02), M.canvas, [0, 0.2, 0], [0, 0, 0], 'abdomen');
  put(rig.chest, rboxTaperGeo(0.94, 0.56, 0.5, 0.14, 0.9, 0.94), M.canvasLight, [0, 0.1, 0], [0, 0, 0], 'chestPad');
  // ribbed belly bands
  for (let i = 0; i < 5; i++) {
    put(rig.torso, rboxGeo(0.7 - i * 0.01, 0.05, 0.02, 0.012), M.canvas, [0, 0.02 + i * 0.08, 0.235], [0, 0, 0], 'ribBand');
  }
  // trapezius slabs
  [-1, 1].forEach((s) => {
    put(rig.chest, rboxTaperGeo(0.3, 0.2, 0.36, 0.06, 0.6, 0.7), M.canvasLight, [s * 0.28, 0.36, -0.02], [0, 0, s * 0.24], 'trap');
    put(rig.chest, rboxGeo(0.26, 0.05, 0.3, 0.016), M.leather, [s * 0.28, 0.3, -0.02], [0, 0, s * 0.24], 'trapStrap');
  });

  // red cuirass: front chest carapace, two bolted plates
  const cuirass = group(rig.chest, [0, 0.02, 0.2], [0.04, 0, 0], 'cuirass');
  put(cuirass, rboxTaperGeo(0.8, 0.5, 0.16, 0.06, 0.84, 0.9), M.red, [0, 0.1, 0], [0, 0, 0], 'chestPlate');
  put(cuirass, rboxTaperGeo(0.52, 0.24, 0.08, 0.03, 0.9, 0.9), M.redDark, [0, -0.13, 0.07], [0, 0, 0], 'abdomenPlate');
  put(cuirass, rboxGeo(0.86, 0.09, 0.7, 0.03), M.leather, [0, -0.02, -0.1], [0, 0, 0], 'chestHarness');
  // center spine + orange seam
  put(cuirass, rboxGeo(0.1, 0.48, 0.05, 0.016), M.steelDark, [0, 0.1, 0.09], [0, 0, 0], 'sternumBar');
  put(cuirass, rboxGeo(0.04, 0.42, 0.04, 0.012), M.orange, [0, 0.1, 0.12], [0, 0, 0], 'sternumGlow');
  // hazard chevrons on lower plate
  for (let i = 0; i < 3; i++) {
    put(cuirass, rboxGeo(0.2, 0.04, 0.03, 0.01), M.orange, [-0.12 + i * 0.12, -0.2, 0.12], [0, 0, 0.5], 'hazardStripe');
  }
  // weld rivets on the carapace
  rivets(cuirass, M.bareSteel, { pos: [0, 0.32, 0.1], from: -0.32, to: 0.32, count: 7, r: 0.017 });
  rivets(cuirass, M.bareSteel, { pos: [0, -0.11, 0.11], from: -0.22, to: 0.22, count: 5, r: 0.015 });
  // shoulder-to-chest straps
  strap(rig.chest, M.leatherDark, { from: [0.32, 0.36, 0.16], to: [-0.3, -0.3, 0.22], w: 0.11, t: 0.045, buckleMat: M.steel });
  strap(rig.chest, M.leatherDark, { from: [-0.32, 0.36, -0.16], to: [0.3, -0.3, 0.2], w: 0.1, t: 0.04, buckleMat: M.steel });

  // back: power pack + canisters
  const pack = group(rig.chest, [0, 0.14, -0.28], [0.06, 0, 0], 'powerPack');
  put(pack, rboxTaperGeo(0.56, 0.6, 0.2, 0.05, 0.9, 0.95), M.steelDark, [0, 0, 0], [0, 0, 0], 'packShell');
  put(pack, rboxGeo(0.5, 0.06, 0.22, 0.02), M.bareSteel, [0, 0.24, 0], [0, 0, 0], 'packBand');
  put(pack, rboxGeo(0.5, 0.06, 0.22, 0.02), M.bareSteel, [0, -0.24, 0], [0, 0, 0], 'packBand');
  [-1, 1].forEach((s) => {
    put(pack, cylGeo(0.09, 0.09, 0.44, 12), M.steel, [s * 0.16, 0.02, -0.13], [0, 0, 0], 'canister');
    put(pack, cylGeo(0.095, 0.095, 0.07, 12), M.orange, [s * 0.16, 0.22, -0.13], [0, 0, 0], 'canisterCap');
    put(pack, cylGeo(0.095, 0.095, 0.05, 12), M.orangeDim, [s * 0.16, -0.18, -0.13], [0, 0, 0], 'canisterBase');
    tube(pack, M.steelDark, [[s * 0.16, 0.26, -0.13], [s * 0.26, 0.36, -0.08], [s * 0.2, 0.16, 0.02]], 0.018, 16, 5, 'canisterHose');
  });
  put(pack, rboxGeo(0.14, 0.14, 0.06, 0.02), M.orange, [0, 0.02, -0.14], [0, 0, 0], 'packVent');
  put(pack, rboxGeo(0.1, 0.1, 0.04, 0.012), M.glow, [0, 0.02, -0.17], [0, 0, 0], 'packGlow');

  // leather apron hanging from the belt
  const apron = group(rig.hips, [0, 0.0, 0.24], [0.06, 0, 0], 'apron');
  put(apron, rboxTaperGeo(0.46, 0.62, 0.05, 0.02, 0.86, 0.9), M.leather, [0, -0.34, 0], [0, 0, 0], 'apronBody');
  put(apron, rboxGeo(0.44, 0.06, 0.06, 0.018), M.leatherDark, [0, -0.62, 0], [0, 0, 0], 'apronHem');
  put(apron, rboxGeo(0.12, 0.16, 0.03, 0.012), M.leatherDark, [0.14, -0.3, 0.04], [0, 0, 0], 'apronPocket');
  put(apron, rboxGeo(0.16, 0.03, 0.02, 0.006), M.orange, [-0.06, -0.12, 0.05], [0, 0, 0.1], 'apronMark');

  /* ------------------------------------------------------------- arms */
  makeArm(rig, 'L', M.canvasLight, { w: 0.34, d: 0.34 });
  makeArm(rig, 'R', M.canvasLight, { w: 0.33, d: 0.33 });
  [['L', 1], ['R', -1]].forEach(([k, s]) => {
    const arm = rig.arms[k];
    // red upper sleeve armor
    put(arm.shoulder, rboxTaperGeo(0.4, 0.34, 0.4, 0.08, 0.86, 0.9), M.red, [0, -0.12, 0], [0, 0, 0], 'sleevePlate');
    put(arm.shoulder, rboxGeo(0.4, 0.06, 0.4, 0.02), M.leather, [0, -0.28, 0], [0, 0, 0], 'sleeveStrap');
    put(arm.shoulder, rboxGeo(0.42, 0.05, 0.42, 0.016), M.orange, [0, -0.3, 0], [0, 0, 0], 'sleeveHazard');
    // forearm armor with pistons
    put(arm.elbow, rboxTaperGeo(0.34, 0.4, 0.32, 0.07, 0.9, 0.92), M.steelDark, [0, -0.2, 0], [0, 0, 0], 'forearmArmor');
    put(arm.elbow, rboxGeo(0.28, 0.09, 0.3, 0.028), M.red, [0, -0.06, 0.02], [0, 0, 0], 'forearmBand');
    put(arm.elbow, cylGeo(0.03, 0.03, 0.26, 8), M.bareSteel, [s * 0.13, -0.2, -0.06], [0, 0, 0.06], 'pistonRod');
    put(arm.elbow, rboxGeo(0.1, 0.08, 0.1, 0.02), M.steel, [s * 0.13, -0.3, -0.06], [0, 0, 0], 'pistonFoot');
    put(arm.elbow, rboxGeo(0.06, 0.04, 0.05, 0.012), M.glow, [s * 0.13, -0.12, 0.06], [0, 0, 0], 'pistonGlow');
    put(arm.elbow, rboxGeo(0.26, 0.035, 0.28, 0.012), M.orange, [0, -0.36, 0], [0, 0, 0], 'forearmHazard');
    rivets(arm.elbow, M.bareSteel, { pos: [0, -0.14, 0.17], from: -0.1, to: 0.1, count: 3, r: 0.016 });

    // gigantic gauntlets
    const hand = makeHand(arm.wrist, s, M.skin, {
      gloveMat: M.leather, knuckleMat: M.steelDark, cuffMatshown: true, cuffMat: M.leather,
      cuffTrim: M.steel, backPlateMat: M.steelDark, curl: 0.95, scale: 1.52,
    });
    put(hand, rboxGeo(0.26, 0.08, 0.06, 0.02), M.red, [0, -0.06, 0.09], [0, 0, 0], 'handStripe');
    [0, 1, 2, 3].forEach((i) => {
      put(hand, sphereGeo(0.024, 8, 6), M.bareSteel, [-0.075 + i * 0.05, -0.155, 0.075], [0, 0, 0], 'knuckleStud');
    });
    put(hand, cylGeo(0.055, 0.055, 0.04, 8), M.orange, [s * 0.09, -0.02, 0.02], [0, 0, Math.PI / 2], 'wristGauge');
  });

  /* ----------------------------------------------- pauldrons (asym) */
  const paL = pauldron(rig.arms.L.shoulder, 1, { main: M.red, alt: M.redDark, rim: M.steelDark, spikeMat: M.bareSteel },
    { w: 0.52, h: 0.26, d: 0.52, plates: 3, spikes: 3, crestMat: M.orange, x: 0.06, tilt: 0.28, stagger: 0.05, layerGap: 0.55 });
  paL.position.y = 0.06;
  put(paL, rboxGeo(0.16, 0.1, 0.16, 0.025), M.orange, [0.2, -0.02, 0.06], [0, 0, -0.2], 'pauldronLamp');
  put(paL, rboxGeo(0.1, 0.06, 0.1, 0.02), M.glow, [0.22, -0.02, 0.09], [0, 0, -0.2], 'pauldronGlow');

  const paR = pauldron(rig.arms.R.shoulder, -1, { main: M.steelDark, alt: M.red, rim: M.bareSteel },
    { w: 0.42, h: 0.22, d: 0.46, plates: 2, tilt: 0.2, x: 0.02, stagger: 0.03 });
  paR.position.y = 0.04;
  put(paR, rboxGeo(0.24, 0.03, 0.28, 0.01), M.orange, [-0.06, 0.06, 0], [0, 0, 0], 'pauldronHazard');
  put(paR, sphereGeo(0.03, 8, 6), M.bareSteel, [-0.16, 0.02, 0.16], [0, 0, 0], 'pauldronRivet');

  /* --------------------------------------------------------- neck / belt */
  put(rig.chest, cylGeo(0.19, 0.21, 0.14, 12), M.steelDark, [0, 0.32, 0], [0, 0, 0], 'neckCollar');
  put(rig.chest, torusGeo(0.2, 0.022, 6, 20), M.orange, [0, 0.38, 0], [Math.PI / 2, 0, 0], 'neckRing');
  put(rig.neck, cylGeo(0.16, 0.18, 0.2, 12), M.skin, [0, -0.04, 0], [0, 0, 0], 'neck');

  belt(rig.hips, 0.06, 0.8, 0.5, M.leather, M.bareSteel, {
    h: 0.18,
    buckleCore: M.orange,
    pouches: [
      { x: 0.34, y: -0.14, z: 0.14, w: 0.18, h: 0.2, d: 0.14, flapMat: M.leatherDark, clipMat: M.steel, ry: -0.3 },
      { x: -0.34, y: -0.14, z: 0.14, w: 0.2, h: 0.22, d: 0.14, flapMat: M.leatherDark, clipMat: M.steel, ry: 0.3 },
      { x: 0.18, y: -0.16, z: 0.24, w: 0.1, h: 0.26, d: 0.1, flapMat: M.steelDark, clipMat: M.orange, ry: -0.1 },
    ],
  });
  // tool loops and chain on the left hip
  put(rig.hips, torusGeo(0.06, 0.016, 5, 14), M.bareSteel, [-0.42, -0.06, 0.08], [0, 0, 0], 'toolLoop');
  put(rig.hips, cylGeo(0.028, 0.024, 0.34, 8), M.steel, [-0.42, -0.18, 0.06], [0.1, 0, 0.15], 'wrenchShaft');
  put(rig.hips, rboxGeo(0.08, 0.12, 0.04, 0.015), M.bareSteel, [-0.44, -0.36, 0.1], [0.1, 0, 0.15], 'wrenchHead');
  chain(rig.hips, M.bareSteel, [
    [0.4, 0.02, 0.18], [0.44, -0.06, 0.16], [0.42, -0.16, 0.12], [0.36, -0.22, 0.08],
  ], 0.036);

  /* --------------------------------------------------------- head/face */
  const face = makeHead(rig, M, {
    mouth: 'flat', browTilt: 0.42, lidTilt: 0.02, eyeW: 0.1, eyeH: 0.075,
    eyeSpread: 0.2, jawW: 1.02, jawD: 1.0, lidThick: 0.3, craniumTaper: 1.0,
  });
  // heavy brow / squint shadow plates
  [-1, 1].forEach((s) => {
    put(face.group, rboxGeo(0.16, 0.045, 0.05, 0.015), M.lid, [s * 0.155, 0.09, 0.30], [0, 0, s * 0.2], 'heavyBrow');
  });
  // nose broken bridge
  put(face.group, rboxGeo(0.09, 0.05, 0.05, 0.018), M.skin, [0, 0.02, 0.33], [0, 0, 0.12], 'noseBridge');
  // stubble: jaw plates
  put(face.group, rboxTaperGeo(0.3, 0.1, 0.05, 0.03, 0.6, 0.8), M.stubble, [0, -0.355, 0.27], [0.3, 0, 0], 'stubbleChin');
  [-1, 1].forEach((s2) => {
    put(face.group, rboxGeo(0.075, 0.19, 0.05, 0.02), M.stubble, [s2 * 0.19, -0.22, 0.265], [0.08, s2 * 0.3, s2 * 0.1], 'stubbleJaw');
  });
  // scar through the eyebrow and cheek
  addMark(face.group, M.lip, 0.014, 0.17, [-0.12, 0.02, 0.31], [0, 0, 0.18]);
  addMark(face.group, M.lip, 0.014, 0.1, [-0.13, -0.07, 0.31], [0, 0, -0.15]);
  addMark(face.group, M.lip, 0.03, 0.012, [-0.14, -0.06, 0.31], [0, 0, 0], 0.014);
  // welded ear plate + bolt
  [-1, 1].forEach((s) => {
    put(face.group, rboxGeo(0.07, 0.16, 0.12, 0.025), M.steelDark, [s * 0.31, -0.04, 0], [0, 0, s * 0.1], 'earPlate');
    put(face.group, cylGeo(0.022, 0.022, 0.05, 8), M.bareSteel, [s * 0.34, -0.04, 0.02], [0, 0, Math.PI / 2], 'earBolt');
  });

  /* ------------------------------------------------------------- hair */
  const hair = group(rig.head, [0, 0.0, 0], [0, 0, 0], 'hair');
  // tight shaved sides, kept off the face
  [-1, 1].forEach((s2) => {
    put(hair, rboxTaperGeo(0.09, 0.3, 0.46, 0.035, 0.9, 0.9), M.hairDark, [s2 * 0.28, 0.2, -0.06], [0, 0, 0], 'shavedSide');
    for (let i = 0; i < 3; i++) {
      put(hair, rboxGeo(0.016, 0.16 - i * 0.03, 0.02, 0.005), M.hair, [s2 * 0.325, 0.22, -0.1 + i * 0.06], [0, 0, 0], 'shaveLine');
    }
  });
  // high, squared flat-top set back from the brow
  put(hair, rboxTaperGeo(0.44, 0.32, 0.47, 0.05, 0.94, 0.96), M.hair, [0, 0.4, -0.05], [0.03, 0, 0], 'flattop');
  put(hair, rboxGeo(0.42, 0.055, 0.45, 0.02), M.hairDark, [0, 0.555, -0.05], [0.03, 0, 0], 'flattopTop');
  put(hair, rboxTaperGeo(0.3, 0.14, 0.36, 0.035, 0.86, 0.92), M.hair, [0, 0.62, -0.05], [0.03, 0, 0], 'flattopCrown');
  put(hair, rboxGeo(0.12, 0.08, 0.2, 0.025), M.hairDark, [0.02, 0.66, -0.06], [0.03, 0, 0.05], 'flattopRidge');
  for (let i = 0; i < 4; i++) {
    put(hair, rboxTaperGeo(0.055, 0.2, 0.4, 0.018, 0.5, 0.75), M.hair, [-0.12 + i * 0.08, 0.4, -0.07], [0.06, 0, 0.04 - i * 0.03], 'flattopGroove');
  }
  put(hair, rboxTaperGeo(0.47, 0.12, 0.49, 0.035, 0.94, 0.96), M.hairDark, [0, 0.26, -0.05], [0, 0, 0], 'flattopBase');
  // sideburns
  [-1, 1].forEach((s2) => {
    put(hair, rboxGeo(0.05, 0.2, 0.1, 0.018), M.hairDark, [s2 * 0.29, 0.0, 0.05], [0, 0, 0], 'sideburn');
  });

  /* --------------------------------------------------- welding goggles */
  const gg = group(rig.head, [0, 0.2, 0.275], [0.2, 0, 0], 'weldingGoggles');
  put(gg, rboxGeo(0.44, 0.09, 0.14, 0.03), M.steelDark, [0, 0, 0], [0, 0, 0], 'goggleHousing');
  [-1, 1].forEach((s) => {
    put(gg, cylGeo(0.085, 0.085, 0.08, 12), M.steel, [s * 0.14, 0.015, 0.05], [Math.PI / 2, 0, 0], 'lensRing');
    put(gg, cylGeo(0.07, 0.07, 0.05, 12), M.goggle, [s * 0.14, 0.015, 0.08], [Math.PI / 2, 0, 0], 'weldLens');
    put(gg, rboxGeo(0.05, 0.06, 0.05, 0.014), M.orange, [s * 0.21, 0.07, 0.0], [0, 0, 0], 'goggleDial');
  });
  put(rig.head, torusGeo(0.3, 0.025, 5, 20), M.leather, [0, 0.2, -0.01], [Math.PI / 2, 0, 0], 'goggleStrap');

  /* ------------------------------------------------------------ weapon */
  const hammer = buildQuakebreaker();
  holdWeapon(rig, 'R', hammer, [-0.42, 0.86, -0.3], 0.4, [0, -0.01, 0.055], 1.2);
  rig.arms.R.shoulder.rotation.set(0.3, 0.12, -0.5);
  rig.arms.R.elbow.rotation.set(-0.95, 0.12, 0.1);
  rig.arms.L.shoulder.rotation.set(-0.12, 0, 0.26);
  rig.arms.L.elbow.rotation.set(-0.35, 0, -0.05);

  rig.head.scale.setScalar(1.18);
  rig.root.userData.character = { id: 'bastion', weapon: hammer, height: 3.3 };
  return { root: rig.root, weapon: hammer, face, rig, meta };
}
