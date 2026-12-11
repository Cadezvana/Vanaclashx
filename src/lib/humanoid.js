/**
 * Rig-ready stylized humanoid scaffolding: named joint pivots, a modeled head,
 * articulated hands, and sculpted boots. Characters compose their own clothing
 * and silhouette on top of these pivots.
 */
import * as THREE from 'three';
import { rboxGeo, rboxTaperGeo, sphereGeo, cylGeo, put, group, mesh, both, torusGeo } from './parts.js';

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
 * Fully modeled head: skull volume, cheek/jaw structure, ears, lips, brows,
 * layered eyes with irises and catchlights. Expression is driven by tilt values.
 */
export function makeHead(rig, mats, o = {}) {
  const D = rig.d;
  const w = o.w ?? D.headW;
  const h = o.h ?? D.headH;
  const d = o.d ?? D.headD;
  const skin = mats.skin;
  const g = group(rig.head, [0, 0, 0], [0, 0, 0], 'headMesh');

  // cranium + jaw: two volumes give a real face plane and a chin
  put(g, rboxTaperGeo(w, h * 0.74, d, w * 0.3, o.craniumTaper ?? 0.94, 0.98), skin,
    [0, h * 0.13, 0], [0, 0, 0], 'cranium');
  put(g, rboxTaperGeo(w * (o.jawW ?? 0.84), h * 0.36, d * (o.jawD ?? 0.8), w * 0.22, 1.1, 1.02), skin,
    [0, -h * 0.21, 0.012], [0, 0, 0], 'jaw');
  put(g, rboxGeo(w * 0.24, h * 0.08, d * 0.13, 0.03), skin, [0, -h * 0.375, d * 0.3], [0.18, 0, 0], 'chin');
  // ears
  [-1, 1].forEach((s2) => {
    put(g, rboxGeo(0.072, h * 0.19, d * 0.12, 0.026), skin, [s2 * (w / 2 + 0.005), -h * 0.04, -0.012], [0, 0, s2 * 0.14], 'ear');
    put(g, rboxGeo(0.034, h * 0.1, d * 0.065, 0.013), mats.earInner || skin, [s2 * (w / 2 + 0.026), -h * 0.04, -0.008], [0, 0, s2 * 0.14], 'earInner');
  });

  // nose: bridge, tip and nostrils proud of the face plane
  put(g, rboxTaperGeo(w * 0.1, h * 0.16, d * 0.09, 0.026, 1.55, 1.0), skin, [0, -h * 0.04, d * 0.452], [0.06, 0, 0], 'noseBridge');
  put(g, sphereGeo(w * 0.058, 12, 10), skin, [0, -h * 0.118, d * 0.468], [0, 0, 0], 'noseTip');
  [-1, 1].forEach((s2) => {
    put(g, sphereGeo(w * 0.019, 8, 6), mats.nostril || mats.lip || skin, [s2 * w * 0.042, -h * 0.146, d * 0.472], [0, 0, 0], 'nostril');
  });

  // brow ridge (subtle) and forehead plane
  put(g, rboxGeo(w * 0.7, h * 0.032, 0.035, 0.014), skin, [0, h * 0.1, d * 0.455], [0.12, 0, 0], 'browRidge');

  const face = { eyes: [], pupils: [], brows: [], mouth: null };
  const eyeY = h * 0.005;
  const eyeX = w * (o.eyeSpread ?? 0.235);
  const socketMat = mats.socket || new THREE.MeshStandardMaterial({ color: skin.color.clone().multiplyScalar(0.72), roughness: 0.7 });
  const eyeW = o.eyeW ?? w * 0.19;
  const eyeH = o.eyeH ?? h * 0.19;

  [-1, 1].forEach((s, i) => {
    const socket = group(g, [s * eyeX, eyeY, d * 0.445], [0, s * 0.1, 0], 'eyeSocket');
    // eye socket recess
    put(socket, rboxGeo(eyeW * 1.32, eyeH * 1.34, 0.07, 0.03), socketMat, [0, 0, -0.012], [0, 0, 0], 'socket');
    const eye = put(socket, rboxGeo(eyeW, eyeH, 0.07, 0.03), mats.eyeWhite || mats.skin, [0, 0, 0.026], [0, 0, 0], 'eye');
    const iris = put(socket, sphereGeo(eyeH * 0.38, 14, 12), mats.iris, [0, 0, 0.058], [0, 0, 0], 'iris');
    iris.scale.set(1, 1, 0.5);
    const pupil = put(socket, sphereGeo(eyeH * 0.18, 12, 10), mats.pupil || mats.irisDark, [0, 0, 0.072], [0, 0, 0], 'pupil');
    pupil.scale.set(1, 1, 0.5);
    put(socket, sphereGeo(eyeH * 0.08, 8, 8), mats.catchlight, [eyeW * 0.16, eyeH * 0.17, 0.082], [0, 0, 0], 'catchlight');
    // eyelid / lash line
    const lid = put(socket, rboxGeo(eyeW * 1.12, eyeH * (o.lidThick ?? 0.19), 0.05, 0.018), mats.lid || mats.hairAccent || mats.skin,
      [0, eyeH * 0.54, 0.045], [0, 0, s * (o.lidTilt ?? 0.06)], 'upperLid');
    // brow
    const brow = put(g, rboxGeo(eyeW * 1.15, h * 0.05, 0.05, 0.018), mats.brow || mats.skin,
      [s * eyeX, eyeY + h * 0.155, d * 0.472], [0, 0, s * (o.browTilt ?? 0.16)], 'brow');
    face.eyes.push(eye);
    face.pupils.push(pupil);
    face.brows.push(brow);
    face.lids = face.lids || [];
    face.lids.push(lid);
    if (o.eyeliner) {
      put(socket, rboxGeo(eyeW * 1.24, 0.013, 0.02, 0.006), o.eyeliner, [0, eyeH * 0.68, 0.058], [0, 0, s * (o.eyelinerTilt ?? 0.16)], 'eyeliner');
    }
  });

  // mouth: sculpted lips with a real smile curve
  const mouthY = -h * 0.225;
  const mouth = group(g, [0, mouthY, d * 0.468], [0.04, 0, 0], 'mouth');
  const mMat = mats.lip || mats.mouthDark || mats.skin;
  const dark = mats.mouthDark || mMat;
  const lipW = w * (o.mouthW ?? 0.23);
  const corner = group(mouth, [0, 0.004, 0.012], [0, 0, 0], 'smile');
  const lift = o.mouth === 'flat' ? 0.0 : 0.026;
  put(mouth, rboxGeo(lipW, 0.026, 0.032, 0.011), mMat, [0, 0.016, 0.004], [0, 0, 0], 'upperLip');
  put(mouth, rboxGeo(lipW * 0.82, 0.042, 0.042, 0.016), mMat, [0, -0.024, 0.012], [0, 0, 0], 'lowerLip');
  // dark smile line, three segments
  put(mouth, rboxGeo(lipW * 0.52, 0.011, 0.02, 0.004), dark, [0, 0.0, 0.028], [0, 0, 0], 'lipLineMid');
  [-1, 1].forEach((s2) => {
    put(mouth, rboxGeo(lipW * 0.3, 0.011, 0.02, 0.004), dark, [s2 * lipW * 0.39, lift, 0.026], [0, 0, s2 * 0.42], 'lipLineCorner');
  });
  if (o.mouth === 'grin') {
    const open = put(mouth, sphereGeo(1, 14, 10), dark, [0, -0.014, 0.026], [0, 0, 0], 'mouthOpen');
    open.scale.set(lipW * 0.5, 0.033, 0.018);
    const teeth = put(mouth, sphereGeo(1, 14, 10), mats.teeth || mats.eyeWhite, [0, 0.012, 0.038], [0, 0, 0], 'teeth');
    teeth.scale.set(lipW * 0.46, 0.014, 0.01);
    if (o.fang) put(mouth, rboxGeo(0.02, 0.034, 0.02, 0.007), mats.teeth || mats.eyeWhite, [lipW * 0.3, 0.002, 0.038], [0, 0, 0.1], 'fang');
    const tongue = put(mouth, sphereGeo(1, 10, 8), mats.tongue || mMat, [0, -0.036, 0.028], [0, 0, 0], 'tongue');
    tongue.scale.set(lipW * 0.26, 0.016, 0.012);
  }
  if (o.mouth === 'smirk') {
    put(mouth, rboxGeo(0.038, 0.026, 0.028, 0.01), mMat, [lipW * 0.52, 0.036, 0.006], [0, 0, 0.4], 'mouthCornerUp');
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
