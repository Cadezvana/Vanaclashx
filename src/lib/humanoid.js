/**
 * Rig-ready stylized humanoid scaffolding: named joint pivots, a modeled head,
 * articulated hands, and sculpted boots. Characters compose their own clothing
 * and silhouette on top of these pivots.
 */
import * as THREE from 'three';
import { rboxGeo, rboxTaperGeo, sphereGeo, cylGeo, put, group, mesh, both, torusGeo, tube } from './parts.js';

export const DIMS = {
  hipY: 1.34,
  chestY: 0.46,
  neckY: 0.92,
  headY: 0.42,
  hipW: 0.44,
  hipD: 0.32,
  shoulderX: 0.44,
  shoulderY: 0.34,
  upper: 0.5,
  fore: 0.46,
  thigh: 0.6,
  shin: 0.52,
  headW: 0.6,
  headH: 0.64,
  headD: 0.58,
};

export function buildRig(d = {}) {
  const D = { ...DIMS, ...d };
  const root = group(null, [0, 0, 0], [0, 0, 0], 'ROOT');
  const hips = group(root, [0, D.hipY, 0], [0, 0, 0], 'hips');
  const torso = group(hips, [0, 0.02, 0], [0, 0, 0], 'spine');
  const chest = group(torso, [0, D.chestY, 0], [0, 0, 0], 'chest');
  const neck = group(chest, [0, D.neckY, 0], [0, 0, 0], 'neck');
  const head = group(neck, [0, D.headY, 0], [0, 0, 0], 'head');

  const arms = {};
  const legs = {};
  [1, -1].forEach((side, i) => {
    const key = side === 1 ? 'L' : 'R';
    const shoulder = group(chest, [D.shoulderX * side, D.shoulderY, 0], [0, 0, 0], `shoulder.${key}`);
    shoulder.rotation.z = -0.12 * side; // relaxed A-pose
    const elbow = group(shoulder, [0, -D.upper, 0], [0, 0, 0], `elbow.${key}`);
    const wrist = group(elbow, [0, -D.fore, 0], [0, 0, 0], `wrist.${key}`);
    const hand = group(wrist, [0, -0.07, 0], [0, 0, 0], `hand.${key}`);
    const weaponMount = group(hand, [0, -0.1, 0.02], [0, 0, 0], `weaponMount.${key}`);
    arms[key] = { side, shoulder, elbow, wrist, hand, weaponMount };

    const hip = group(hips, [D.hipW * 0.5 * side, -0.07, 0], [0, 0, 0], `hip.${key}`);
    const knee = group(hip, [0, -D.thigh, 0], [0, 0, 0], `knee.${key}`);
    const ankle = group(knee, [0, -D.shin, 0], [0, 0, 0], `ankle.${key}`);
    const foot = group(ankle, [0, -0.06, 0], [0, 0, 0], `foot.${key}`);
    legs[key] = { side, hip, knee, ankle, foot };
  });

  root.userData.rig = { hips, chest, neck, head, arms, legs, dims: D };
  return { root, hips, torso, chest, neck, head, arms, legs, d: D };
}

/* ------------------------------------------------------------- limbs */

/** Soft tapered limb segment centred between two joints. */
export function segment(parent, mat, w, h, d, taper = 0.85, pos = [0, -0.25, 0], name = 'limb') {
  const g = rboxTaperGeo(w, h, d, Math.min(w, d) * 0.34, taper, taper);
  return put(parent, g, mat, pos, [0, 0, 0], name);
}

export function makeArm(rig, sideKey, mats, o = {}) {
  const a = rig.arms[sideKey];
  const D = rig.d;
  const w = o.w ?? 0.24;
  const d = o.d ?? 0.24;
  // upper arm + forearm as sculpted tapered volumes
  const upper = put(a.shoulder, rboxTaperGeo(w, D.upper + 0.12, d, Math.min(w, d) * 0.36, 1.06, o.upperTaper ?? 1.0),
    mats, [0, -D.upper / 2 + 0.02, 0], [0, 0, 0], 'upperArm');
  const fore = put(a.elbow, rboxTaperGeo(w * (o.foreScale ?? 0.94), D.fore + 0.1, d * (o.foreScale ?? 0.94), Math.min(w, d) * 0.34, 1.12, 1.0),
    mats, [0, -D.fore / 2 + 0.01, 0], [0, 0, 0], 'forearm');
  // elbow joint pad
  if (o.elbowCap !== false) {
    put(a.elbow, sphereGeo(w * 0.44, 14, 10), o.elbowMat || mats, [0, 0.02, 0], [0, 0, 0], 'elbowPad');
  }
  return { upper, fore };
}

/* ------------------------------------------------------------- hands */

/**
 * Articulated hand: palm, knuckle ridge, four two-joint fingers, opposed thumb,
 * optional glove cuff and plating. `curl` 0..1 closes the fist around a grip.
 */
export function makeHand(parent, side, mats, o = {}) {
  const s = o.scale ?? 1;
  const skin = o.gloveMat || mats;
  const g = group(parent, [0, -0.02, 0], [0, 0, 0], 'handMesh');
  const palmW = 0.2 * s;
  const palmH = 0.2 * s;
  const palmD = 0.11 * s;
  put(g, rboxGeo(palmW, palmH, palmD, 0.045 * s), skin, [0, -0.06 * s, 0], [0, 0, 0], 'palm');
  // knuckle ridge
  put(g, rboxGeo(palmW * 0.95, 0.055 * s, palmD * 1.05, 0.025 * s), o.knuckleMat || skin,
    [0, -0.145 * s, 0.005], [0, 0, 0], 'knuckles');

  const curl = o.curl ?? 0.55;
  const fingers = 4;
  for (let i = 0; i < fingers; i++) {
    const t = (i - (fingers - 1) / 2) / ((fingers - 1) / 2);
    const fx = t * palmW * 0.33;
    const len = (0.1 - Math.abs(t) * 0.018) * s;
    const root = group(g, [fx, -0.165 * s, 0], [0, 0, 0], `finger${i}.root`);
    root.rotation.x = -curl * 0.9;
    put(root, rboxGeo(0.042 * s, len, 0.05 * s, 0.018 * s), skin, [0, -len / 2, 0], [0, 0, 0], `finger${i}.a`);
    const mid = group(root, [0, -len, 0], [0, 0, 0], `finger${i}.mid`);
    mid.rotation.x = -curl * 1.15;
    put(mid, rboxGeo(0.038 * s, len * 0.86, 0.046 * s, 0.016 * s), skin, [0, -len * 0.43, 0], [0, 0, 0], `finger${i}.b`);
    if (o.nailMat) put(mid, rboxGeo(0.032 * s, 0.018 * s, 0.04 * s, 0.008 * s), o.nailMat, [0, -len * 0.8, 0.012 * s], [0, 0, 0], 'nail');
  }
  // thumb
  const th = group(g, [palmW * 0.48 * side, -0.06 * s, 0.02 * s], [0, 0, 0], 'thumb');
  th.rotation.z = side * 0.85;
  th.rotation.x = -0.5 - curl * 0.4;
  put(th, rboxGeo(0.052 * s, 0.12 * s, 0.058 * s, 0.022 * s), skin, [0, -0.05 * s, 0.01 * s], [0, 0, 0], 'thumb.a');
  const th2 = group(th, [0, -0.1 * s, 0.01 * s], [0, 0, 0], 'thumb.b');
  th2.rotation.x = -curl * 0.7;
  put(th2, rboxGeo(0.046 * s, 0.075 * s, 0.05 * s, 0.02 * s), skin, [0, -0.032 * s, 0], [0, 0, 0], 'thumb.b');

  // glove cuff / wrist wrap
  if (o.cuffMat) {
    put(g, rboxGeo(palmW * 1.18, 0.13 * s, palmD * 1.25, 0.035 * s), o.cuffMat, [0, 0.055 * s, 0], [0, 0, 0], 'gloveCuff');
    if (o.cuffTrim) put(g, rboxGeo(palmW * 1.24, 0.03 * s, palmD * 1.32, 0.012 * s), o.cuffTrim, [0, 0.118 * s, 0], [0, 0, 0], 'cuffTrim');
  }
  if (o.backPlateMat) {
    put(g, rboxGeo(palmW * 0.8, 0.09 * s, 0.03 * s, 0.014 * s), o.backPlateMat, [0, -0.07 * s, palmD * 0.52], [0, 0, 0], 'handPlate');
  }
  return g;
}

/* --------------------------------------------------------------- head */

/**
 * Simplified stylized head: two skin volumes, ears, a button nose, graphic
 * eyes (white shape + iris + pupil + one highlight), bold brows and a single
 * drawn mouth line. No lid/fold/lip plates — the read stays clean at a glance.
 */
export function makeHead(rig, mats, o = {}) {
  const D = rig.d;
  const w = o.w ?? D.headW;
  const h = o.h ?? D.headH;
  const d = o.d ?? D.headD;
  const skin = mats.skin;
  const g = group(rig.head, [0, 0, 0], [0, 0, 0], 'headMesh');

  // cranium + jaw: two volumes, no separate chin or cheek plates
  put(g, rboxTaperGeo(w, h * 0.72, d, w * 0.3, o.craniumTaper ?? 0.95, 0.99), skin,
    [0, h * 0.14, 0], [0, 0, 0], 'cranium');
  put(g, rboxTaperGeo(w * (o.jawW ?? 0.88), h * 0.55, d * (o.jawD ?? 0.9), w * 0.24, 1.0, 0.68), skin,
    [0, -h * 0.26, 0.012], [0, 0, 0], 'jaw');

  // ears: one soft piece per side
  [-1, 1].forEach((s) => {
    put(g, rboxGeo(0.078, h * 0.19, d * 0.12, 0.03), skin,
      [s * (w / 2 - 0.006), -h * 0.05, -0.016], [0, 0, s * 0.12], 'ear');
  });

  // nose: a single soft button
  const nose = put(g, sphereGeo(w * 0.05, 14, 12), skin, [0, -h * 0.128, d * 0.47], [0, 0, 0], 'nose');
  nose.scale.set(1, 0.72, 0.5);

  // brows and mouth default to a darkened skin tone so every face reads cleanly
  const tint = (mul, hex, t) => new THREE.MeshStandardMaterial({
    color: skin.color.clone().multiplyScalar(mul).lerp(new THREE.Color(hex), t),
    roughness: 0.72,
  });
  const browMat = mats.brow || tint(0.3, 0x241a18, 0.35);

  const face = { eyes: [], pupils: [], brows: [], mouth: null };
  const eyeY = h * 0.012;
  const eyeX = w * (o.eyeSpread ?? 0.23);
  const eyeW = o.eyeW ?? w * 0.2;
  const eyeH = o.eyeH ?? h * 0.2;
  const eyeZ = d * 0.455;

  [-1, 1].forEach((s) => {
    const eyeRig = group(g, [s * eyeX, eyeY, eyeZ], [0, s * (o.eyeTilt ?? 0.06), 0], 'eyeSocket');
    const glow = o.glowEyes;
    const eye = put(eyeRig, rboxGeo(eyeW, eyeH, 0.055, Math.min(eyeW, eyeH) * 0.3),
      glow || mats.eyeWhite || mats.skin, [0, 0, 0], [0, 0, 0], 'eye');
    if (!glow) {
      const iris = put(eyeRig, sphereGeo(eyeH * 0.34, 16, 12), mats.iris, [0, 0, 0.03], [0, 0, 0], 'iris');
      iris.scale.set(1, 1, 0.34);
      const pupil = put(eyeRig, sphereGeo(eyeH * 0.17, 12, 10), mats.pupil || mats.irisDark, [0, 0, 0.046], [0, 0, 0], 'pupil');
      pupil.scale.set(1, 1, 0.26);
      face.pupils.push(pupil);
      put(eyeRig, sphereGeo(eyeH * 0.08, 8, 8), mats.catchlight, [eyeW * 0.1, eyeH * 0.14, 0.052], [0, 0, 0], 'catchlight');
    }

    const brow = put(g, rboxGeo(eyeW * 1.2, h * (o.browThick ?? 0.072), 0.05, 0.024),
      browMat, [s * eyeX, eyeY + h * (o.browLift ?? 0.118), d * 0.462], [0, 0, s * (o.browTilt ?? 0.16)], 'brow');

    face.eyes.push(eye);
    face.brows.push(brow);
  });

  // mouth: one drawn line, with an optional fang
  const mouthY = -h * 0.235;
  const mouth = group(g, [0, mouthY, d * 0.452], [0.04, 0, 0], 'mouth');
  const dark = mats.mouthDark || tint(0.34, 0x6d2f36, 0.42);
  const lipW = w * (o.mouthW ?? 0.25);
  const style = o.mouth || 'flat';

  const asym = style === 'smirk' ? 0.019 : 0;
  const lift = style === 'grin' ? 0.013 : 0.009;
  tube(mouth, dark, [
    [-lipW * 0.5, lift, 0],
    [-lipW * 0.26, 0.0, 0.004],
    [lipW * 0.26, 0.001 + asym * 0.6, 0.004],
    [lipW * 0.5, lift + asym, 0],
  ], 0.0115, 20, 6, 'mouthLine');

  if (o.fang) {
    put(mouth, rboxTaperGeo(0.019, h * 0.038, 0.022, 0.005, 1.0, 0.22), mats.teeth || mats.eyeWhite,
      [lipW * 0.2, -h * 0.012, 0.004], [0, 0, 0.1], 'fang');
  }

  face.mouth = mouth;
  face.group = g;
  face.eyeW = eyeW;
  face.eyeH = eyeH;
  face.mouthY = mouthY;
  return face;
}

/** Cheek marks, freckles, scars and war paint — small surface decals. */
export function addMark(parent, mat, w, h, pos, rot = [0, 0, 0], d = 0.012) {
  return put(parent, rboxGeo(w, h, d, Math.min(w, h) * 0.4), mat, pos, rot, 'mark');
}

/* --------------------------------------------------------------- boots */

/**
 * Sculpted footwear: outsole, midsole welt, upper, toe cap, ankle collar,
 * tongue, laces and hardware. Extra decoration is handled by the caller.
 */
export function makeBoot(parent, mats, o = {}) {
  const len = o.len ?? 0.42;
  const w = o.w ?? 0.26;
  const h = o.h ?? 0.24;
  const g = group(parent, [0, 0, 0], [0, 0, 0], 'boot');
  const sole = o.soleMat || mats.sole;
  const upper = o.upperMat || mats.upper;
  const trim = o.trimMat || mats.trim;

  put(g, rboxGeo(w * 1.06, o.soleH ?? 0.07, len * 1.02, 0.028), sole, [0, -h * 0.42, len * 0.16], [0, 0, 0], 'outsole');
  put(g, rboxGeo(w * 1.02, 0.035, len * 0.98, 0.024), o.weltMat || trim, [0, -h * 0.33, len * 0.15], [0, 0, 0], 'welt');
  // main upper
  put(g, rboxTaperGeo(w, h * 0.72, len * 0.78, 0.055, 0.92, 0.94), upper, [0, -h * 0.16, len * 0.06], [0, 0, 0], 'upper');
  // toe box
  put(g, rboxTaperGeo(w * 0.96, h * 0.5, len * 0.48, 0.06, 0.84, 0.8), o.toeMat || upper, [0, -h * 0.2, len * 0.42], [0.04, 0, 0], 'toeBox');
  put(g, rboxGeo(w * 0.84, 0.045, len * 0.34, 0.02), o.toeCapMat || trim, [0, -h * 0.01, len * 0.44], [0.02, 0, 0], 'toeCap');
  // heel counter
  put(g, rboxGeo(w * 0.96, h * 0.5, 0.1, 0.035), o.heelMat || trim, [0, -h * 0.12, -len * 0.26], [0, 0, 0], 'heelCounter');
  // ankle collar
  put(g, rboxGeo(w * 1.02, h * 0.3, len * 0.5, 0.05), upper, [0, h * 0.2, -len * 0.02], [0, 0, 0], 'ankleCollar');
  put(g, torusGeo(w * 0.42, 0.022, 6, 16), trim, [0, h * 0.32, -len * 0.02], [Math.PI / 2, 0, 0], 'collarRim');
  // tongue + laces
  if (o.laces !== false) {
    put(g, rboxGeo(w * 0.34, h * 0.42, 0.04, 0.016), o.tongueMat || upper, [0, h * 0.06, len * 0.2], [0.24, 0, 0], 'tongue');
    for (let i = 0; i < 4; i++) {
      const y = h * 0.02 + i * 0.055;
      const z = len * 0.16 - i * 0.025;
      put(g, rboxGeo(w * 0.46, 0.014, 0.014, 0.005), o.laceMat || trim, [0, y, z], [0, 0, 0.34], 'lace');
      put(g, rboxGeo(w * 0.46, 0.014, 0.014, 0.005), o.laceMat || trim, [0, y, z], [0, 0, -0.34], 'lace');
    }
  }
  return g;
}

/** Thin sculpted ear/antenna/panel detail helper used by characters. */
export function antenna(parent, mat, x, y, z, h = 0.3, r = 0.02, tilt = 0.2, tipMat = null) {
  const g = group(parent, [x, y, z], [0, 0, tilt], 'antenna');
  put(g, cylGeo(r, r * 1.1, h, 8), mat, [0, h / 2, 0], [0, 0, 0], 'rod');
  put(g, sphereGeo(r * 1.7, 10, 8), tipMat || mat, [0, h, 0], [0, 0, 0], 'tip');
  return g;
}

/**
 * Pose a weapon inside a hand mount so its local +Y points along a chosen
 * world direction. Keeps the weapon parented to the wrist for future rigging
 * while guaranteeing a readable, collision-free display pose.
 */
export function holdWeapon(rig, sideKey, weapon, worldDir = [0, 1, 0], roll = 0, offset = [0, -0.01, 0.055], scale = 1) {
  const mount = rig.arms[sideKey].weaponMount;
  const wrist = rig.arms[sideKey].wrist;
  rig.root.updateMatrixWorld(true);
  const D = new THREE.Vector3(worldDir[0], worldDir[1], worldDir[2]).normalize();

  // Rotate the wrist so the fist's knuckle axis (local X) follows the weapon,
  // letting the modeled fingers curl around the shaft instead of clipping it.
  const align = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), D);
  const parentQ = new THREE.Quaternion();
  wrist.parent.getWorldQuaternion(parentQ);
  wrist.quaternion.copy(parentQ.invert().multiply(align));

  // Weapon local +Y (shaft/blade axis) is mapped onto the fist's X axis.
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2);
  if (roll) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), roll));
  weapon.quaternion.copy(q);
  weapon.position.set(offset[0], offset[1], offset[2]);
  weapon.scale.setScalar(scale);
  mount.add(weapon);
  rig.root.updateMatrixWorld(true);
  return weapon;
}
