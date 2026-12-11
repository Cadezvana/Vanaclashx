/**
 * QUAKEBREAKER — oversized industrial maul.
 * Cast alloy head with bolt-on face plates, orange plasma chamber behind
 * reinforced glass, hydraulic piston neck, wrapped grip and counterweight.
 */
import * as THREE from 'three';
import { rboxGeo, rboxTaperGeo, cylGeo, sphereGeo, coneGeo, torusGeo, put, group, extrudeGeo, tube } from '../lib/parts.js';
import * as MAT from '../lib/materials.js';

export function buildQuakebreaker() {
  const g = group(null, [0, 0, 0], [0, 0, 0], 'WEAPON_Quakebreaker');
  const M = {
    steel: MAT.metal(0x7c828f, { roughness: 0.34, metalness: 0.95 }),
    dark: MAT.metal(0x33363e, { roughness: 0.45 }),
    cast: MAT.paint(0x3b3d45, { roughness: 0.55, metalness: 0.5, clearcoat: 0.2 }),
    red: MAT.paint(0xc4392f, { roughness: 0.4, clearcoat: 0.35 }),
    orange: MAT.paint(0xf07a22, { roughness: 0.38 }),
    glow: MAT.energy(0xff7a1a, { intensity: 2.6 }),
    core: MAT.glowBasic(0xffb066),
    glass: MAT.glass(0xffb066, { transmission: 0.78, thickness: 0.15, roughness: 0.05 }),
    grip: MAT.rubber(0x1d1e24),
    leather: MAT.leather(0x4a2e22),
  };

  /* ----------------------------------------------------------- shaft */
  const shaft = group(g, [0, 0, 0], [0, 0, 0], 'shaft');
  put(shaft, cylGeo(0.062, 0.072, 1.12, 14), M.dark, [0, 0.34, 0], [0, 0, 0], 'shaftCore');
  // grip wrap
  for (let i = 0; i < 9; i++) {
    put(shaft, torusGeo(0.072, 0.019, 6, 16), M.grip, [0, -0.24 + i * 0.075, 0], [Math.PI / 2, 0, 0], 'gripWrap');
  }
  put(shaft, rboxGeo(0.16, 0.16, 0.16, 0.035), M.cast, [0, -0.34, 0], [0, 0, 0.3], 'counterweight');
  put(shaft, cylGeo(0.06, 0.06, 0.06, 6), M.orange, [0, -0.44, 0], [0, 0, 0], 'counterweightCap');
  // shaft collars
  [-0.02, 0.42].forEach((y, i) => {
    put(shaft, cylGeo(0.09, 0.09, 0.09, 12), M.steel, [0, y, 0], [0, 0, 0], `collar${i}`);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      put(shaft, sphereGeo(0.016, 8, 6), M.dark, [Math.cos(a) * 0.09, y, Math.sin(a) * 0.09], [0, 0, 0], 'collarBolt');
    }
  });
  // haft guards / red band
  put(shaft, rboxGeo(0.14, 0.12, 0.14, 0.032), M.red, [0, 0.2, 0], [0, 0.4, 0], 'haftGuard');
  put(shaft, rboxGeo(0.1, 0.05, 0.1, 0.02), M.orange, [0, 0.28, 0], [0, 0.4, 0], 'haftGuardTrim');

  /* --------------------------------------------------- hydraulic neck */
  const neck = group(g, [0, 0.9, 0], [0, 0, 0], 'neck');
  put(neck, cylGeo(0.085, 0.1, 0.2, 10), M.cast, [0, 0.06, 0], [0, 0, 0], 'neckBlock');
  [-1, 1].forEach((s) => {
    put(neck, cylGeo(0.032, 0.032, 0.3, 8), M.steel, [s * 0.11, 0.08, 0], [0, 0, 0], 'piston');
    put(neck, rboxGeo(0.06, 0.09, 0.11, 0.02), M.dark, [s * 0.11, -0.06, 0], [0, 0, 0], 'pistonFoot');
    put(neck, torusGeo(0.042, 0.012, 5, 12), M.orange, [s * 0.11, 0.23, 0], [Math.PI / 2, 0, 0], 'pistonRing');
  });
  // suspension springs
  for (let i = 0; i < 6; i++) {
    put(neck, torusGeo(0.08, 0.014, 5, 14), M.steel, [0, 0.02 + i * 0.03, 0], [Math.PI / 2, 0, 0], 'spring');
  }

  /* ------------------------------------------------------------- head */
  const head = group(g, [0, 1.2, 0], [0, 0, 0], 'hammerHead');
  // central housing
  put(head, rboxTaperGeo(0.4, 0.46, 0.34, 0.06, 0.9, 0.92), M.cast, [0, 0, 0], [0, 0, 0], 'headCore');
  // striking faces (left/right, along X)
  [-1, 1].forEach((s) => {
    const face = group(head, [s * 0.32, 0, 0], [0, 0, s * 0.06], `face${s}`);
    put(face, rboxTaperGeo(0.3, 0.5, 0.44, 0.05, 1.06, 1.03), M.steel, [0, 0, 0], [0, 0, 0], 'faceBlock');
    put(face, rboxGeo(0.08, 0.42, 0.36, 0.035), M.dark, [s * 0.12, 0, 0], [0, 0, 0], 'faceInset');
    // studded striking plate
    for (let i = 0; i < 4; i++) {
      put(face, rboxTaperGeo(0.1, 0.11, 0.34, 0.02, 0.6, 0.7), M.steel, [s * 0.17, 0.17 - i * 0.11, 0], [0, 0, 0], 'strikeStud');
    }
    // red stripe
    put(face, rboxGeo(0.05, 0.5, 0.1, 0.02), M.red, [s * 0.235, 0, 0.15], [0, 0, 0], 'faceStripe');
    put(face, rboxGeo(0.03, 0.44, 0.04, 0.01), M.orange, [s * 0.265, 0, 0.15], [0, 0, 0], 'faceStripeTrim');
  });
  // top wedge spikes
  for (let i = 0; i < 3; i++) {
    put(head, coneGeo(0.07, 0.24, 4), M.steel, [-0.14 + i * 0.14, 0.28, 0], [0, Math.PI / 4, 0], 'crownSpike');
  }
  // bottom teeth
  for (let i = 0; i < 4; i++) {
    put(head, coneGeo(0.045, 0.14, 4), M.dark, [-0.12 + i * 0.08, -0.28, 0], [Math.PI, 0, 0], 'jawTooth');
  }

  /* ------------------------------------------------- energy chamber */
  const chamber = group(head, [0, 0, 0.18], [0, 0, 0], 'plasmaChamber');
  put(chamber, cylGeo(0.16, 0.16, 0.09, 18), M.dark, [0, 0, 0], [Math.PI / 2, 0, 0], 'chamberRing');
  put(chamber, cylGeo(0.135, 0.135, 0.11, 18), M.glass, [0, 0, 0.005], [Math.PI / 2, 0, 0], 'chamberGlass');
  put(chamber, sphereGeo(0.075, 16, 12), M.glow, [0, 0, 0.02], [0, 0, 0], 'plasmaCore');
  put(chamber, sphereGeo(0.04, 12, 10), M.core, [0, 0, 0.05], [0, 0, 0], 'plasmaHotspot');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    put(chamber, rboxGeo(0.03, 0.09, 0.03, 0.01), M.steel, [Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0.01], [0, 0, a], 'cageBar');
  }
  put(chamber, torusGeo(0.175, 0.022, 6, 20), M.orange, [0, 0, 0], [0, 0, 0], 'chamberTrim');
  // rear vented plate
  const rear = group(head, [0, 0, -0.19], [0, 0, 0], 'rearVent');
  put(rear, rboxGeo(0.26, 0.3, 0.06, 0.02), M.dark, [0, 0, 0], [0, 0, 0], 'ventPlate');
  for (let i = 0; i < 4; i++) {
    put(rear, rboxGeo(0.2, 0.025, 0.02, 0.006), M.orange, [0, 0.09 - i * 0.06, -0.03], [0, 0, 0], 'ventSlat');
  }

  // cables and hose from neck to head
  tube(g, MAT.rubber(0x14151b), [[0.1, 0.98, 0.12], [0.22, 1.1, 0.16], [0.2, 1.22, 0.1]], 0.024, 16, 6, 'hydraulicHose');
  tube(g, MAT.rubber(0x14151b), [[-0.1, 0.98, 0.12], [-0.22, 1.1, 0.16], [-0.2, 1.22, 0.1]], 0.024, 16, 6, 'hydraulicHose');

  const light = new THREE.PointLight(0xff8a2b, 1.6, 2.8, 2);
  light.position.set(0, 1.24, 0.42);
  g.add(light);

  g.userData.mats = M;
  g.userData.weapon = { name: 'Quakebreaker', grip: 'right' };
  return g;
}
