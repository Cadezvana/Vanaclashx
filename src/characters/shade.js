/**
 * SHADE — hooded bladesman of the back-alley shadow court.
 * Black / dark purple / magenta. Deep hood with burning violet eyes, half-cape,
 * bandaged arm, layered ragged fabric and a pair of curved shadow fangs.
 */
import * as THREE from 'three';
import * as MAT from '../lib/materials.js';
import {
  rboxGeo, rboxTaperGeo, sphereGeo, cylGeo, coneGeo, torusGeo, put, group, crystalGeo, leafGeo, tube, boltGeo,
} from '../lib/parts.js';
import { buildRig, makeArm, makeHand, makeHead, makeBoot, holdWeapon, addMark } from '../lib/humanoid.js';
import { belt, strap, panel, skirt, kneePad, chain, cape, shellGeo } from '../lib/silhouette.js';
import { buildUmbralfangs } from '../weapons/umbralfangs.js';

export const meta = {
  id: 'shade', name: 'SHADE', title: 'Umbralfangs', num: '06',
  colors: [
    { name: 'Pitch', hex: '#0f0d14' },
    { name: 'Nightshade', hex: '#2c1a40' },
    { name: 'Hex Magenta', hex: '#c74bff' },
    { name: 'Ash Violet', hex: '#7b5b9e' },
  ],
  silhouette: 'A hooded spike: peaked cowl above the shoulders, one long half-cape breaking right, bandage-wrapped arm breaking left, ragged skirt tails, and two crescent blades flaring outward like wings.',
  notes: [
    'Deep peaked cowl with layered rim, glowing eyes and a cloth mask.',
    'Asymmetric half-cape with magenta lining and a torn hem.',
    'Layered dark fabrics: tunic, sash, belt wraps, ragged under-skirt.',
    'Bandaged right arm, strapped boots, twin blade sheaths at the hip.',
  ],
  materials: [
    ['Hood / cape', 'Heavy wool weave'],
    ['Cape lining', 'Silk, magenta'],
    ['Tunic', 'Matte cotton'],
    ['Wraps', 'Linen bandage'],
    ['Leather', 'Tooled leather'],
    ['Blades', 'Blackened steel'],
    ['Eyes / runes', 'Violet emissive'],
  ],
  weapon: {
    name: 'Umbralfangs',
    desc: 'Two paired curved shadow blades. Individually cut crescents, blackened steel with purple filigree, magenta edge filaments, amethyst pommel gems and different guard details.',
    points: ['Twin asymmetric crescents', 'Magenta cutting edge', 'Hero-grip guard rings', 'Amethyst pommel gems'],
  },
};

export function buildShade() {
  const rig = buildRig({
    hipY: 1.4, chestY: 0.44, neckY: 0.3, headY: 0.38,
    hipW: 0.4, hipD: 0.3, shoulderX: 0.45, shoulderY: 0.33,
    upper: 0.52, fore: 0.48, thigh: 0.62, shin: 0.56,
    headW: 0.58, headH: 0.62, headD: 0.57,
  });
  rig.root.name = 'SHADE';

  const M = {
    skin: MAT.skin(0xb89383, { roughness: 0.68 }),
    earInner: MAT.skin(0x8f6a5e),
    hair: MAT.hair(0x2a1638, { sheen: 0x9c5bff, roughness: 0.6 }),
    hairStrand: MAT.hair(0x51287f, { sheen: 0xc77bff, roughness: 0.55 }),
    fabric: MAT.fabric(0x2e2340, { roughness: 0.92 }),
    fabricMid: MAT.fabric(0x382a49, { roughness: 0.88 }),
    fabricLight: MAT.fabric(0x4b3561, { roughness: 0.84 }),
    lining: MAT.fabric(0xb83ae0, { roughness: 0.5, bump: 0.02 }),
    linen: MAT.fabric(0x8c8177, { roughness: 0.96 }),
    linenDark: MAT.fabric(0x4b4340, { roughness: 0.94 }),
    leather: MAT.leather(0x3c2c44, { roughness: 0.58 }),
    leatherStrap: MAT.leather(0x513a5c, { roughness: 0.52 }),
    metal: MAT.metal(0x6b5c7c, { roughness: 0.34, metalness: 0.85 }),
    silver: MAT.metal(0x9b8fae, { roughness: 0.28 }),
    gem: MAT.crystal(0xb44bff, { transmission: 0.6, roughness: 0.12, glow: 0.7 }),
    glow: MAT.energy(0xc74bff, { intensity: 2.6 }),
    glowSoft: MAT.energy(0x8f3cff, { intensity: 1.4 }),
    eyeWhite: MAT.energy(0x5a1a8a, { intensity: 0.6 }),
    iris: MAT.energy(0xe07bff, { intensity: 3.2 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x090510, roughness: 0.2 }),
    catchlight: MAT.glowBasic(0xffd9ff),
    lip: MAT.skin(0x7a4b4b),
    brow: MAT.hair(0x40204f),
    lid: MAT.skin(0x8a6055),
    mask: MAT.fabric(0x120e19, { roughness: 0.92 }),
    mouthDark: MAT.skin(0x2a1414),
  };

  /* ------------------------------------------------------------- legs */
  Object.entries(rig.legs).forEach(([key, leg]) => {
    const side = leg.side;
    put(leg.hip, rboxTaperGeo(0.28, rig.d.thigh + 0.1, 0.28, 0.08, 0.9, 0.93), M.fabricMid, [0, -rig.d.thigh / 2 + 0.02, 0], [0, 0, 0], 'thigh');
    put(leg.knee, rboxTaperGeo(0.25, rig.d.shin + 0.1, 0.25, 0.075, 0.88, 0.91), M.fabric, [0, -rig.d.shin / 2 + 0.02, 0], [0, 0, 0], 'shin');
    // asymmetric leg wrap: right leg bandaged, left with strapped leather
    if (side === -1) {
      for (let i = 0; i < 5; i++) {
        put(leg.hip, rboxGeo(0.26, 0.05, 0.27, 0.015), M.linenDark, [0, -0.1 - i * 0.1, 0], [0, 0, 0.04 * (i % 2 ? 1 : -1)], 'bandageLeg');
      }
    } else {
      put(leg.hip, rboxGeo(0.27, 0.08, 0.28, 0.02), M.leather, [0, -0.22, 0], [0, 0, 0], 'thighStrap');
      put(leg.hip, rboxGeo(0.1, 0.06, 0.04, 0.012), M.silver, [0.01, -0.22, 0.14], [0, 0, 0], 'strapBuckle');
      put(leg.hip, rboxGeo(0.08, 0.1, 0.05, 0.014), M.gem, [0.14, -0.3, 0.1], [0, 0, 0], 'thighGem');
    }
    // knee guard (right only — asymmetry)
    if (side === -1) {
      kneePad(leg.knee, { main: M.leather, rim: M.silver, strap: M.leatherStrap }, { w: 0.22, h: 0.19 });
      put(leg.knee, crystalGeo(0.02, 0.07, 4), M.gem, [0, -0.02, 0.15], [0.3, 0, 0], 'kneeGem');
    } else {
      put(leg.knee, rboxGeo(0.23, 0.04, 0.24, 0.012), M.leather, [0, -0.06, 0], [0, 0, 0], 'kneeWrap');
    }
    // ragged shin wrap
    for (let i = 0; i < 3; i++) {
      put(leg.knee, rboxGeo(0.23, 0.035, 0.24, 0.01), M.linenDark, [0, -0.24 - i * 0.07, 0], [0, 0, 0.03 * (i % 2 ? -1 : 1)], 'shinWrap');
    }

    // pointed boots
    const boot = makeBoot(leg.ankle, {
      sole: M.leather, upper: M.fabricMid, trim: M.leatherStrap, toeMat: M.fabric,
      toeCapMat: M.silver, weltMat: M.leather, laces: false, heelMat: M.leather,
      tongueMat: M.fabricLight,
    }, { len: 0.5, w: 0.31, h: side === 1 ? 0.4 : 0.32, soleH: 0.07 });
    // pointed toe cap
    put(boot, coneGeo(0.09, 0.24, 5), M.fabric, [0, -0.16, 0.38], [Math.PI / 2.2, 0, 0], 'pointedToe');
    put(boot, rboxGeo(0.3, 0.045, 0.32, 0.014), M.glow, [0, -0.2, 0.05], [0, 0, 0], 'soleGlow');
    put(boot, rboxGeo(0.26, 0.03, 0.02, 0.008), M.lining, [0, -0.05, 0.3], [0.1, 0, 0], 'bootTrim');
    // straps + buckles
    put(boot, rboxGeo(0.3, 0.06, 0.32, 0.018), M.leatherStrap, [0, 0.02, 0.0], [0, 0, 0], 'bootStrap');
    put(boot, rboxGeo(0.06, 0.06, 0.04, 0.012), M.silver, [side * 0.13, 0.02, 0.14], [0, 0, 0], 'bootBuckle');
    put(boot, rboxGeo(0.05, 0.05, 0.03, 0.01), M.gem, [side * 0.13, 0.09, 0.1], [0, 0, 0], 'bootGem');
    // straps up the shin
    put(leg.ankle, rboxGeo(0.28, 0.05, 0.29, 0.014), M.leather, [0, 0.14, 0], [0, 0, 0], 'ankleStrap');
    put(leg.ankle, torusGeo(0.15, 0.012, 5, 16), M.silver, [0, 0.16, 0], [Math.PI / 2, 0, 0], 'strapRing');
  });

  /* ------------------------------------------------------------- torso */
  put(rig.hips, rboxTaperGeo(0.5, 0.3, 0.33, 0.09, 0.92, 0.98), M.fabric, [0, 0.02, 0], [0, 0, 0], 'pelvis');
  put(rig.torso, rboxTaperGeo(0.55, 0.52, 0.34, 0.1, 1.02, 1), M.fabric, [0, 0.2, 0], [0, 0, 0], 'abdomen');
  put(rig.chest, rboxTaperGeo(0.62, 0.52, 0.39, 0.11, 0.94, 0.96), M.fabricMid, [0, 0.1, 0], [0, 0, 0], 'chest');
  // asymmetric diagonal tunic wrap across the chest
  put(rig.chest, rboxTaperGeo(0.5, 0.16, 0.04, 0.012, 0.9, 0.9), M.fabricLight, [0.03, 0.18, 0.2], [0, 0, -0.5], 'chestWrap');
  put(rig.chest, rboxGeo(0.44, 0.04, 0.02, 0.006), M.lining, [0.03, 0.12, 0.23], [0, 0, -0.5], 'wrapEdge');
  // lacing at the chest (left side laced, right side open)
  for (let i = 0; i < 4; i++) {
    put(rig.chest, rboxGeo(0.03, 0.14, 0.02, 0.006), M.linenDark, [-0.14, 0.06 + i * 0.08, 0.205], [0, 0, 0.5 - i * 0.2], 'lacing');
  }
  put(rig.chest, cylGeo(0.018, 0.018, 0.02, 6), M.silver, [-0.2, 0.3, 0.21], [Math.PI / 2, 0, 0], 'lacingEyelet');
  // shoulder mantle layer (short, ragged)
  const mantle = group(rig.chest, [0, 0.26, 0], [0, 0, 0], 'mantle');
  const mantleGeo = shellGeo(1.02, 0.42, 0.26, 16, 8, 1.15);
  const mm = new THREE.Mesh(mantleGeo, M.fabric);
  mm.material.side = THREE.DoubleSide;
  mm.castShadow = true;
  mm.name = 'mantleShell';
  mantle.add(mm);
  // torn hem points
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    put(mantle, coneGeo(0.055, 0.26 + (i % 3) * 0.06, 4), M.fabric, [Math.cos(a) * 0.34, -0.16, Math.sin(a) * 0.26], [Math.PI, 0, 0], 'mantlePoint');
  }

  // half cape on the left shoulder — the big asymmetry
  const halfCape = cape(rig.chest, M.fabric, {
    pos: [0.2, 0.32, -0.16], rot: [0.1, -0.35, -0.12], w: 0.72, h: 1.35, curve: 0.22, flare: 1.4,
    hemMat: M.silver, hemR: 0.016, claspMat: M.silver,
  });
  put(halfCape, rboxGeo(0.16, 0.06, 0.16, 0.02), M.gem, [0.02, 0.6, 0.04], [0, 0, 0], 'capeGem');
  // glowing magenta edge piping on the cape
  const capeEdge = [];
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    capeEdge.push([(u - 0.5) * 0.66 * 1.1, 0.66 - u * 1.34, 0.02 - u * 0.04]);
  }
  tube(halfCape, M.glow, capeEdge, 0.014, 24, 5, 'capeEdgeGlow');
  put(halfCape, rboxGeo(0.07, 0.14, 0.03, 0.01), M.glow, [0.24, -0.1, 0.1], [0, 0, 0.3], 'capeRune');
  put(halfCape, rboxGeo(0.12, 0.12, 0.03, 0.008), M.silver, [0.02, 0.42, 0.06], [0, 0, 0], 'capeClaspPlate');
  put(halfCape, rboxGeo(0.06, 0.06, 0.03, 0.012), M.lining, [0.02, 0.42, 0.075], [0, 0, 0], 'capeClaspGem');
  // magenta lining strip along the inner edge
  const liningPts = [];
  for (let i = 0; i < 10; i++) {
    const u = i / 9;
    liningPts.push([(u - 0.5) * 0.6, 0.66 - u * 1.3, 0.1 - u * 0.12]);
  }
  tube(halfCape, M.lining, liningPts, 0.018, 20, 5, 'capeLining');
  // cape tatters
  for (let i = 0; i < 5; i++) {
    const x = -0.3 + i * 0.15;
    put(halfCape, leafGeo(0.34, 0.12, 0.02), M.fabric, [x, -0.68, 0.06 + (i % 2) * 0.04], [Math.PI - 0.2, 0, 0.1 * (i - 2)], 'capeTatter');
  }

  /* ------------------------------------------------------------- arms */
  makeArm(rig, 'L', M.fabric, { w: 0.24, d: 0.24 });
  makeArm(rig, 'R', M.fabric, { w: 0.23, d: 0.23 });
  // LEFT: dark sleeve + armored bracer + cape shoulder
  put(rig.arms.L.elbow, rboxTaperGeo(0.25, 0.42, 0.25, 0.06, 0.95, 0.95), M.fabricLight, [0, -0.24, 0], [0, 0, 0], 'sleeve');
  put(rig.arms.L.elbow, rboxGeo(0.26, 0.1, 0.26, 0.03), M.leather, [0, -0.36, 0], [0, 0, 0], 'forearmWrap');
  put(rig.arms.L.elbow, rboxTaperGeo(0.18, 0.22, 0.09, 0.025, 0.8, 0.9), M.metal, [0, -0.12, 0.13], [0.1, 0, 0], 'bracerPlate');
  put(rig.arms.L.elbow, crystalGeo(0.025, 0.1, 4), M.gem, [0, -0.12, 0.2], [0.2, 0, 0], 'bracerGem');
  put(rig.arms.L.shoulder, rboxTaperGeo(0.3, 0.16, 0.32, 0.05, 0.7, 0.8), M.leather, [0, 0.02, 0], [-0.1, 0, 0.1], 'capeAnchor');

  // RIGHT: bandaged forearm, no sleeve below the elbow
  put(rig.arms.R.shoulder, rboxGeo(0.26, 0.08, 0.27, 0.025), M.fabricLight, [0, -0.22, 0], [0, 0, 0], 'sleeveFray');
  for (let i = 0; i < 6; i++) {
    put(rig.arms.R.elbow, rboxGeo(0.21, 0.05, 0.22, 0.016), M.linen, [0, -0.06 - i * 0.055, 0], [0, 0, (i % 2 ? 0.06 : -0.06)], 'bandage');
  }
  put(rig.arms.R.elbow, rboxGeo(0.06, 0.06, 0.05, 0.014), M.silver, [0.08, -0.06, 0.1], [0, 0, 0], 'bandageClip');
  // charm hanging from the bandage
  tube(rig.arms.R.elbow, M.silver, [[0.08, -0.1, 0.11], [0.1, -0.16, 0.12], [0.09, -0.2, 0.1]], 0.006, 10, 4, 'charmChain');
  put(rig.arms.R.elbow, crystalGeo(0.02, 0.07, 4), M.gem, [0.09, -0.22, 0.1], [0.3, 0, 0], 'charmGem');

  [['L', 1], ['R', -1]].forEach(([k, s]) => {
    const hand = makeHand(rig.arms[k].wrist, s, M.skin, {
      gloveMat: M.fabric, cuffMat: M.leather, cuffTrim: M.silver, knuckleMat: M.leatherStrap,
      backPlateMat: M.metal, curl: 0.9, scale: 1.16,
      nailMat: M.silver,
    });
    put(hand, rboxGeo(0.1, 0.02, 0.02, 0.006), M.glow, [0, -0.06, 0.062], [0, 0, 0], 'handRune');
    put(hand, torusGeo(0.028, 0.008, 5, 12), M.silver, [s * 0.06, -0.09, 0.06], [0, 0, 0], 'handRing');
    if (k === 'R') {
      // floating shadow mote above the bandaged wrist
      const mote = put(hand, crystalGeo(0.022, 0.09, 4), M.glow, [-s * 0.08, -0.02, 0.1], [0.3, 0, 0.5], 'shadowMote');
      mote.castShadow = false;
    }
  });

  /* ------------------------------------------------ belts / sheaths */
  belt(rig.hips, 0.04, 0.6, 0.38, M.leather, M.silver, {
    h: 0.13, buckleCore: M.gem,
    pouches: [
      { x: 0.26, y: -0.12, z: 0.12, w: 0.12, h: 0.16, d: 0.1, flapMat: M.leatherStrap, clipMat: M.silver, ry: -0.3 },
      { x: -0.26, y: -0.1, z: -0.12, w: 0.11, h: 0.14, d: 0.1, flapMat: M.leatherStrap, ry: 0.3 },
    ],
  });
  // sash wrap over the belt
  put(rig.hips, rboxTaperGeo(0.58, 0.14, 0.4, 0.02, 0.95, 1), M.fabricLight, [0, -0.06, 0], [0, 0, 0.05], 'sash');
  put(rig.hips, rboxGeo(0.1, 0.3, 0.06, 0.015), M.lining, [-0.24, -0.2, 0.1], [0.1, 0, 0.2], 'sashTail');
  put(rig.hips, rboxGeo(0.03, 0.28, 0.03, 0.008), M.glow, [-0.3, -0.18, 0.12], [0.1, 0, 0.2], 'sashGlow');
  // blade sheaths hanging at the back-left
  [0.1, -0.6].forEach((ry, i) => {
    const sh = group(rig.hips, [-0.3, -0.04 - i * 0.02, -0.16], [0.2, ry, 0.5], 'sheath');
    put(sh, rboxTaperGeo(0.07, 0.5, 0.03, 0.02, 0.7, 0.8), M.leather, [0, -0.18, 0], [0, 0, 0], 'sheathBody');
    put(sh, rboxGeo(0.075, 0.04, 0.04, 0.012), M.silver, [0, 0.06, 0], [0, 0, 0], 'sheathMouth');
    put(sh, crystalGeo(0.02, 0.06, 4), M.gem, [0, 0.1, 0], [0, 0, 0], 'sheathGem');
    put(sh, rboxTaperGeo(0.03, 0.05, 0.02, 0.01, 0.5, 0.5), M.lining, [0, -0.4, 0], [0, 0, 0], 'sheathTie');
  });
  // belt chain draped across the front
  chain(rig.hips, M.silver, [
    [-0.3, 0.02, 0.1], [-0.22, -0.06, 0.18], [-0.08, -0.08, 0.2], [0.06, -0.05, 0.2], [0.16, 0.0, 0.16],
  ], 0.028);

  /* --------------------------------------------- ragged under-skirt */
  skirt(rig.hips, [M.fabric, M.fabricLight], {
    y: -0.02, count: 7, radius: 0.3, len: 0.46, w: 0.24, flare: 0.24, t: 0.024, vary: true, offset: 0.15,
  });
  // long back cloak panel
  panel(rig.hips, M.fabric, { wTop: 0.5, wBot: 0.62, h: 0.96, t: 0.04, pos: [0, -0.04, -0.22], rot: [-0.2, 0, 0], trimMat: M.lining });
  // glowing hem line on the ragged skirt
  const hemPts = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    hemPts.push([Math.cos(a) * 0.36, -0.5, Math.sin(a) * 0.3]);
  }
  tube(rig.hips, M.glow, hemPts, 0.009, 60, 4, 'skirtGlowHem');
  // tattered points on the skirt
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    put(rig.hips, coneGeo(0.05, 0.2, 4), M.fabric, [Math.cos(a) * 0.3, -0.62, Math.sin(a) * 0.26], [Math.PI, 0, 0], 'skirtTatter');
  }

  /* ------------------------------------------------------- head / hood */
  const face = makeHead(rig, M, {
    mouth: 'flat', browTilt: 0.36, lidTilt: 0.02, eyeW: 0.115, eyeH: 0.1,
    eyeSpread: 0.22, jawW: 0.86, lidThick: 0.24, lid: M.lid,
  });
  // glowing eye overlay (slitted, burning)
  [-1, 1].forEach((s) => {
    put(face.group, rboxGeo(0.15, 0.042, 0.02, 0.01), M.glow, [s * 0.135, 0.005, 0.318], [0, 0, 0], 'eyeGlow');
    put(face.group, rboxGeo(0.062, 0.13, 0.02, 0.008), M.glowSoft, [s * 0.13, 0.0, 0.312], [0, 0, 0], 'eyeGlowHalo');
    // sharp eyeliner wings
    put(face.group, rboxGeo(0.1, 0.02, 0.02, 0.006), M.hair, [s * 0.19, 0.04, 0.31], [0, 0, s * 0.35], 'wingLiner');
  });
  // cloth mask over nose/mouth
  put(face.group, rboxTaperGeo(0.4, 0.3, 0.1, 0.045, 1.12, 1.0), M.mask, [0, -0.255, 0.225], [0.1, 0, 0], 'faceMask');
  put(face.group, rboxGeo(0.36, 0.03, 0.045, 0.012), M.lining, [-0.01, -0.185, 0.255], [0.1, 0, 0.16], 'maskFoldA');
  put(face.group, rboxGeo(0.32, 0.025, 0.04, 0.01), M.lining, [0.01, -0.31, 0.245], [0.1, 0, -0.12], 'maskFoldB');
  put(face.group, rboxGeo(0.3, 0.03, 0.03, 0.01), M.lining, [0, -0.16, 0.28], [0.1, 0, 0], 'maskSeam');
  put(face.group, rboxGeo(0.055, 0.05, 0.02, 0.006), M.glow, [0, -0.29, 0.29], [0.1, 0, 0], 'maskRune');
  for (const s of [-1, 1]) {
    tube(face.group, M.leatherStrap, [[s * 0.2, -0.2, 0.14], [s * 0.28, -0.14, 0.04], [s * 0.28, -0.12, -0.06]], 0.012, 10, 4, 'maskStrap');
  }
  // ear piercings
  [-1, 1].forEach((s) => {
    put(face.group, torusGeo(0.03, 0.007, 5, 12), M.silver, [s * 0.3, -0.06, 0.0], [0, Math.PI / 2, 0], 'earRing');
    put(face.group, sphereGeo(0.014, 8, 6), M.gem, [s * 0.31, -0.12, 0.02], [0, 0, 0], 'earGem');
  });

  // hair escaping the hood
  const hair = group(rig.head, [0, 0.02, 0], [0, 0, 0], 'hair');
  for (let i = 0; i < 5; i++) {
    const st = put(hair, rboxTaperGeo(0.09, 0.3 + i * 0.04, 0.07, 0.025, 0.2, 0.5), i % 2 ? M.hair : M.hairStrand,
      [-0.22 + i * 0.07, 0.08 - i * 0.02, 0.2], [0.1, 0, -0.3 - i * 0.08], 'hairStrand');
    st.castShadow = true;
  }
  put(hair, rboxTaperGeo(0.16, 0.5, 0.12, 0.03, 0.3, 0.6), M.hairStrand, [-0.3, -0.1, 0.02], [0.1, 0, -0.1], 'hairLock');
  put(hair, rboxTaperGeo(0.14, 0.4, 0.1, 0.03, 0.3, 0.6), M.hair, [0.3, -0.04, -0.04], [0.1, 0, 0.12], 'hairLockR');

  /* --------------------------------------------------------------- hood */
  const hood = group(rig.head, [0, 0.02, -0.02], [0, 0, 0], 'hood');
  // crown dome
  put(hood, rboxTaperGeo(0.82, 0.36, 0.82, 0.18, 0.72, 0.86), M.fabric, [0, 0.3, -0.06], [0.06, 0, 0], 'hoodCrown');
  // side panels framing the face
  [-1, 1].forEach((s) => {
    const side = put(hood, rboxTaperGeo(0.15, 0.66, 0.6, 0.05, 0.75, 0.9), M.fabric,
      [s * 0.3, 0.02, -0.02], [0.04, s * 0.14, s * 0.06], 'hoodSide');
    side.castShadow = true;
    put(hood, rboxGeo(0.03, 0.5, 0.5, 0.01), M.lining, [s * 0.355, -0.02, -0.02], [0.04, s * 0.14, s * 0.06], 'hoodSideLining');
  });
  // back of the hood
  put(hood, rboxTaperGeo(0.62, 0.74, 0.24, 0.09, 0.8, 0.9), M.fabric, [0, 0.0, -0.26], [0.14, 0, 0], 'hoodBack');
  // pointed peak, swept back
  const peak = group(hood, [0, 0.26, -0.3], [0.9, 0, 0], 'hoodPeak');
  put(peak, coneGeo(0.16, 0.52, 5), M.fabric, [0, 0.24, 0], [0, 0, 0], 'hoodPeakCone');
  put(peak, coneGeo(0.07, 0.22, 4), M.fabricLight, [0.04, 0.5, 0], [0, 0, 0.1], 'hoodPeakTip');
  // rim around the face opening
  const rim = group(hood, [0, 0, 0], [0, 0, 0], 'hoodRim');
  const rimPts = [];
  for (let i = 0; i < 13; i++) {
    const a = 0.15 + (i / 12) * (Math.PI * 1.15);
    rimPts.push([Math.sin(a) * 0.35, 0.32 - Math.cos(a) * 0.5, 0.06 - Math.abs(Math.sin(a)) * 0.03]);
  }
  tube(rim, M.fabricLight, rimPts, 0.035, 40, 6, 'hoodRimTube');
  tube(rim, M.lining, rimPts.map(([x, y, z]) => [x * 0.94, y, z + 0.025]), 0.012, 40, 5, 'hoodRimLining');
  // brooch at the throat
  put(hood, crystalGeo(0.055, 0.16, 6), M.gem, [0.0, -0.3, 0.2], [0.4, 0, 0], 'throatGem');
  put(hood, rboxGeo(0.06, 0.02, 0.03, 0.008), M.glow, [0, -0.2, 0.27], [0.2, 0, 0], 'hoodMark');
  put(hood, torusGeo(0.05, 0.012, 5, 14), M.silver, [0, -0.28, 0.19], [0.4, 0, 0], 'gemRing');
  // hood weathering: stitch lines + patch
  put(hood, rboxGeo(0.14, 0.12, 0.02, 0.008), M.leatherStrap, [-0.24, -0.12, 0.24], [0, 0.3, 0.2], 'hoodPatch');
  for (let i = 0; i < 3; i++) {
    put(hood, rboxGeo(0.03, 0.014, 0.024, 0.005), M.silver, [-0.28 + i * 0.04, -0.1 + i * 0.03, 0.26], [0, 0.3, 0.2], 'patchStitch');
  }

  /* ------------------------------------------------------------ weapons */
  const fangs = buildUmbralfangs();
  holdWeapon(rig, 'R', fangs.A, [0.66, 0.7, 0.28], -0.3, [0, -0.01, 0.055], 1.3);
  holdWeapon(rig, 'L', fangs.B, [-0.66, 0.7, 0.28], 0.4, [0, -0.01, 0.055], 1.3);
  rig.arms.R.shoulder.rotation.set(-0.18, 0.05, -0.55);
  rig.arms.R.elbow.rotation.set(-0.5, 0, 0.08);
  rig.arms.L.shoulder.rotation.set(-0.18, -0.05, 0.55);
  rig.arms.L.elbow.rotation.set(-0.52, 0, -0.08);

  rig.head.scale.setScalar(1.24);
  rig.root.userData.character = { id: 'shade', weapon: fangs.A, height: 3.25 };
  return { root: rig.root, weapon: fangs.A, weapons: [fangs.A, fangs.B], face, rig, meta };
}
