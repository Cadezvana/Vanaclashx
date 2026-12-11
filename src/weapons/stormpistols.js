/**
 * STORMPAIRS — dual electric pistols.
 * Matching family, individual detailing: A carries a triple coil chamber,
 * B carries a twin-arc chamber and a different slide engraving / muzzle brake.
 * Grip at origin, barrel toward +Y.
 */
import * as THREE from 'three';
import { rboxGeo, rboxTaperGeo, cylGeo, sphereGeo, coneGeo, torusGeo, put, group, extrudeGeo, boltGeo } from '../lib/parts.js';
import * as MAT from '../lib/materials.js';

function pistol(variant = 'A') {
  const isA = variant === 'A';
  const g = group(null, [0, 0, 0], [0, 0, 0], `WEAPON_Stormpistol_${variant}`);
  const M = {
    shell: MAT.plastic(0xf5f7fb, { roughness: 0.28 }),
    yellow: MAT.paint(0xffcf33, { roughness: 0.32, clearcoat: 0.7 }),
    blue: MAT.paint(0x2a8cff, { roughness: 0.3 }),
    dark: MAT.metal(0x24262f, { roughness: 0.4, metalness: 0.8 }),
    steel: MAT.metal(0x9aa5bb, { roughness: 0.22 }),
    rubber: MAT.rubber(0x1a1c24),
    glow: MAT.energy(0x62d9ff, { intensity: 2.8 }),
    arc: MAT.glowBasic(0xbdf2ff),
    chamber: MAT.glass(0x8fe3ff, { transmission: 0.8, thickness: 0.08, roughness: 0.04 }),
  };

  /* grip */
  const grip = group(g, [0, -0.02, 0], [0, 0, 0], 'pistolGrip');
  put(grip, rboxTaperGeo(0.11, 0.3, 0.15, 0.03, 1.12, 1.0), M.rubber, [0, -0.17, -0.02], [0.06, 0, 0], 'gripShell');
  for (let i = 0; i < 5; i++) {
    put(grip, rboxGeo(0.115, 0.016, 0.155, 0.006), M.blue, [0, -0.08 - i * 0.045, -0.02], [0.06, 0, 0], 'gripRib');
  }
  put(grip, rboxGeo(0.06, 0.13, 0.02, 0.008), M.yellow, [0, -0.24, -0.095], [0.06, 0, 0], 'gripPlate');
  const bolt = put(grip, boltGeo(0.13, 0.018), M.dark, [0, -0.2, -0.108], [0, 0, 0], 'gripEmblem');
  bolt.scale.set(1, 1, 1);
  if (isA) put(grip, rboxGeo(0.05, 0.05, 0.02, 0.01), M.glow, [0, -0.2, -0.115], [0, 0, 0], 'gripLamp');

  /* trigger */
  put(g, rboxGeo(0.09, 0.02, 0.12, 0.008), M.dark, [0, 0.06, 0.09], [0.15, 0, 0], 'triggerGuard');
  put(g, rboxGeo(0.018, 0.09, 0.024, 0.008), M.steel, [0, 0.06, 0.045], [-0.3, 0, 0], 'trigger');

  /* frame + slide */
  put(g, rboxTaperGeo(0.13, 0.36, 0.185, 0.028, 1.0, 1.0), M.dark, [0, 0.16, 0], [0, 0, 0], 'frame');
  put(g, rboxGeo(0.145, 0.2, 0.16, 0.028), M.shell, [0, 0.13, 0], [0, 0, 0], 'shellPanel');
  put(g, rboxGeo(0.15, 0.075, 0.13, 0.024), M.yellow, [0, 0.315, 0.005], [0, 0, 0], 'slideCap');
  put(g, rboxGeo(0.125, 0.045, 0.11, 0.016), M.blue, [0, 0.37, 0.0], [0, 0, 0], 'topRail');
  // slide serrations
  for (let i = 0; i < 6; i++) {
    put(g, rboxGeo(0.152, 0.012, 0.03, 0.004), M.dark, [0, 0.2 + i * 0.03, -0.09], [0.2, 0, 0], 'serration');
  }
  // ejection port
  put(g, rboxGeo(0.06, 0.07, 0.02, 0.006), M.steel, [0.045, 0.26, 0.085], [0, 0.1, 0], 'ejectionPort');

  /* barrel + energy chamber */
  put(g, cylGeo(0.045, 0.05, 0.3, 12), M.steel, [0, 0.52, 0], [0, 0, 0], 'barrel');
  put(g, cylGeo(0.062, 0.058, 0.11, 12), M.yellow, [0, 0.52, 0], [0, 0, 0], 'barrelShroud');
  // muzzle brake prongs
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    put(g, rboxGeo(0.022, 0.1, 0.05, 0.008), M.dark, [Math.cos(a) * 0.05, 0.7, Math.sin(a) * 0.05], [0, -a, 0], 'muzzleProng');
  }
  put(g, torusGeo(0.048, 0.012, 6, 16), M.glow, [0, 0.655, 0], [Math.PI / 2, 0, 0], 'muzzleGlow');

  // exposed electrical chamber (individual to each pistol)
  if (isA) {
    put(g, sphereGeo(0.062, 16, 12), M.chamber, [0, 0.12, 0.14], [0, 0, 0], 'coilChamber');
    for (let i = 0; i < 3; i++) {
      put(g, torusGeo(0.062, 0.013, 6, 18), M.glow, [0, 0.075 + i * 0.045, 0.14], [Math.PI / 2, 0, 0], 'coilRing');
    }
    put(g, sphereGeo(0.026, 10, 8), M.arc, [0, 0.12, 0.19], [0, 0, 0], 'coilCore');
  } else {
    put(g, rboxGeo(0.09, 0.14, 0.06, 0.02), M.blue, [0, 0.12, 0.135], [0, 0, 0], 'chamberHousing');
    put(g, rboxGeo(0.055, 0.1, 0.03, 0.012), M.glow, [0, 0.12, 0.172], [0, 0, 0], 'twinArc');
    put(g, rboxGeo(0.016, 0.13, 0.02, 0.006), M.arc, [-0.02, 0.12, 0.19], [0, 0, 0.2], 'arcFilamentA');
    put(g, rboxGeo(0.016, 0.13, 0.02, 0.006), M.arc, [0.02, 0.12, 0.19], [0, 0, -0.2], 'arcFilamentB');
  }
  // side detail differs: A full lightning insignia, B triple micro-vents
  if (isA) {
    put(g, boltGeo(0.2, 0.02), M.blue, [0.078, 0.18, 0], [0, Math.PI / 2, 0], 'sideBolt');
    put(g, boltGeo(0.12, 0.014), M.glow, [0.086, 0.18, 0], [0, Math.PI / 2, 0], 'sideBoltCore');
  } else {
    for (let i = 0; i < 3; i++) {
      put(g, rboxGeo(0.022, 0.1, 0.03, 0.008), M.steel, [0.072, 0.16 + i * 0.035, 0.02 - i * 0.02], [0.3, 0, 0], 'microVent');
    }
  }
  // pinky magazine + baseplate
  put(g, rboxGeo(0.085, 0.05, 0.13, 0.016), M.yellow, [0, -0.065, -0.01], [0.06, 0, 0], 'magBase');
  put(g, rboxGeo(0.06, 0.03, 0.02, 0.008), M.glow, [0, -0.075, 0.06], [0, 0, 0], 'magWindow');

  // rear sight
  put(g, rboxGeo(0.1, 0.03, 0.04, 0.01), M.dark, [0, 0.39, -0.04], [0, 0, 0], 'rearSight');
  put(g, sphereGeo(0.012, 8, 6), M.glow, [0, 0.4, -0.055], [0, 0, 0], 'sightDot');

  g.userData.mats = M;
  g.userData.weapon = { name: `Stormpistol ${variant}`, grip: isA ? 'right' : 'left' };
  return g;
}

export function buildStormpistols() {
  return { A: pistol('A'), B: pistol('B') };
}
