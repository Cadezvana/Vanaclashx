/**
 * RIFTBLAde — oversized future cleaver.
 * Asymmetric hooked blade, exposed purple energy core under glass,
 * electric-blue edge filament, machined guard and piston-driven grip.
 */
import * as THREE from 'three';
import { rboxGeo, rboxTaperGeo, cylGeo, sphereGeo, coneGeo, torusGeo, put, group, extrudeGeo, leafGeo, tube } from '../lib/parts.js';
import * as MAT from '../lib/materials.js';

export function buildRiftblade() {
  const g = group(null, [0, 0, 0], [0, 0, 0], 'WEAPON_Riftblade');
  const M = {
    steel: MAT.metal(0x323850, { roughness: 0.28 }),
    dark: MAT.metal(0x191c28, { roughness: 0.42 }),
    plate: MAT.metal(0x585f7a, { roughness: 0.22 }),
    grip: MAT.leather(0x2a1c3d, { roughness: 0.7 }),
    purple: MAT.paint(0x6c3fd0, { roughness: 0.35, clearcoat: 0.8 }),
    violet: MAT.paint(0x9a6bff, { roughness: 0.3 }),
    energy: MAT.energy(0x9a4dff, { intensity: 2.8 }),
    energyCore: MAT.glowBasic(0xc79bff),
    edge: MAT.glowBasic(0x59e2ff),
    glass: MAT.glass(0x7a4fd0, { transmission: 0.85, thickness: 0.12, roughness: 0.06 }),
    rubber: MAT.rubber(0x14151d),
    wire: MAT.rubber(0x0e0f16),
  };

  /* ---------------------------------------------------------- handle */
  const handle = group(g, [0, -0.02, 0], [0, 0, 0], 'gripAssembly');
  put(handle, cylGeo(0.055, 0.062, 0.62, 14), M.dark, [0, 0.0, 0], [0, 0, 0], 'gripCore');
  // leather wrap rings
  for (let i = 0; i < 7; i++) {
    put(handle, torusGeo(0.061, 0.016, 6, 16), M.grip, [0, -0.24 + i * 0.072, 0], [Math.PI / 2, 0, 0], 'gripWrap');
  }
  put(handle, rboxGeo(0.03, 0.4, 0.02, 0.008), M.violet, [0, 0.0, 0.062], [0, 0, 0], 'gripRail');
  // pommel: hex weight + energy gem
  put(handle, cylGeo(0.085, 0.07, 0.1, 6), M.steel, [0, -0.33, 0], [0, 0, 0], 'pommelHex');
  put(handle, cylGeo(0.055, 0.055, 0.05, 6), M.purple, [0, -0.38, 0], [0, 0, 0], 'pommelCap');
  put(handle, sphereGeo(0.045, 12, 10), M.energy, [0, -0.41, 0], [0, 0, 0], 'pommelGem');
  // trigger assembly / piston
  put(handle, cylGeo(0.026, 0.026, 0.22, 8), M.plate, [0, 0.16, 0.09], [0.2, 0, 0], 'piston');
  put(handle, rboxGeo(0.055, 0.07, 0.16, 0.018), M.dark, [0, 0.27, 0.075], [0.16, 0, 0], 'pistonBlock');
  put(handle, rboxGeo(0.022, 0.09, 0.028, 0.008), M.energy, [0, 0.3, 0.16], [0.16, 0, 0], 'triggerGlow');
  put(handle, rboxGeo(0.05, 0.11, 0.035, 0.014), M.steel, [0, -0.13, 0.09], [0.3, 0, 0], 'triggerGuard');

  /* ---------------------------------------------------------- guard */
  const guard = group(g, [0, 0.34, 0], [0, 0, 0], 'guard');
  put(guard, rboxTaperGeo(0.7, 0.12, 0.18, 0.03, 0.82, 0.8), M.steel, [0, 0, 0], [0, 0, 0], 'crossguard');
  put(guard, rboxGeo(0.62, 0.035, 0.2, 0.012), M.plate, [0, 0.07, 0], [0, 0, 0], 'guardTopPlate');
  put(guard, rboxGeo(0.24, 0.06, 0.22, 0.02), M.purple, [0, -0.045, 0], [0, 0, 0], 'guardGemHousing');
  put(guard, rboxGeo(0.16, 0.035, 0.235, 0.012), M.energy, [0, -0.05, 0], [0, 0, 0], 'guardGlow');
  // prongs that hug the blade base
  [-1, 1].forEach((s) => {
    const prong = group(guard, [s * 0.3, 0.06, 0], [0, 0, s * -0.34], 'guardProng');
    put(prong, rboxTaperGeo(0.1, 0.3, 0.14, 0.028, 0.35, 0.6), M.steel, [0, 0.12, 0], [0, 0, 0], 'prongBody');
    put(prong, rboxGeo(0.05, 0.14, 0.05, 0.015), M.energy, [0, 0.2, 0.05], [0, 0, 0], 'prongGlow');
  });
  // rivets
  for (let i = 0; i < 4; i++) {
    put(guard, sphereGeo(0.018, 8, 6), M.plate, [-0.24 + i * 0.16, 0.02, 0.095], [0, 0, 0], 'guardRivet');
  }

  /* ----------------------------------------------------------- blade */
  const bladeShape = [
    [-0.16, 0.0], [-0.2, 0.55], [-0.22, 1.05], [-0.14, 1.62], [-0.03, 2.02],
    [0.24, 1.92], [0.31, 1.5], [0.29, 1.12], [0.19, 1.02], [0.25, 0.78],
    [0.18, 0.44], [0.15, 0.0],
  ];
  const blade = group(g, [0, 0.4, 0], [0, 0, 0], 'blade');
  const body = put(blade, extrudeGeo(bladeShape, 0.085, 0.02, 6), M.steel, [0, 0, 0], [0, 0, 0], 'bladeBody');
  body.material = M.steel;
  // dark inset panel
  put(blade, extrudeGeo(bladeShape.map(([x, y]) => [x * 0.62, y * 0.86 + 0.08]), 0.1, 0.012, 5), M.dark, [0, 0.06, 0], [0, 0, 0], 'bladeInset');

  // purple energy channel with glass cover on both faces
  const channel = group(blade, [0.02, 0.9, 0], [0, 0, 0], 'energyChannel');
  put(channel, rboxTaperGeo(0.085, 1.0, 0.11, 0.03, 0.5, 0.9), M.energy, [0, 0.4, 0], [0, 0, -0.03], 'coreGlow');
  [-1, 1].forEach((s) => {
    put(channel, rboxGeo(0.11, 0.94, 0.02, 0.008), M.glass, [0, 0.4, s * 0.055], [0, 0, -0.03], 'coreGlass');
    put(channel, rboxGeo(0.13, 0.06, 0.03, 0.01), M.plate, [0, -0.06, s * 0.052], [0, 0, 0], 'channelBrace');
    put(channel, rboxGeo(0.13, 0.06, 0.03, 0.01), M.plate, [0, 0.86, s * 0.052], [0, 0, 0], 'channelBrace');
  });
  // floating shards inside core
  for (let i = 0; i < 4; i++) {
    put(channel, coneGeo(0.028, 0.1 - i * 0.014, 4), M.energyCore, [0.01 * (i % 2 ? 1 : -1), 0.12 + i * 0.2, 0.04], [0, 0, i * 0.6], 'coreShard');
  }

  // electric edge filament along the cutting edge
  const edgePts = [[0.15, 0.02], [0.18, 0.44], [0.25, 0.8], [0.19, 1.03], [0.29, 1.13], [0.31, 1.5], [0.23, 1.94], [-0.02, 2.03]];
  const edge = tube(blade, M.edge, edgePts.map(([x, y]) => [x, y, 0]), 0.014, 60, 5, 'edgeFilament');
  edge.castShadow = false;
  const halo = tube(blade, MAT.glowBasic(0x1f6f92), edgePts.map(([x, y]) => [x, y, 0]), 0.032, 60, 5, 'edgeHalo');
  halo.material.transparent = true;
  halo.material.opacity = 0.28;
  halo.material.blending = THREE.AdditiveBlending;
  halo.material.depthWrite = false;
  halo.castShadow = false;

  // spine vents + spine fin
  for (let i = 0; i < 5; i++) {
    const y = 0.25 + i * 0.28;
    put(blade, rboxGeo(0.055, 0.05, 0.13, 0.014), M.violet, [-0.185 - i * 0.004, y, 0], [0, 0, 0.1], 'spineVent');
  }
  put(blade, coneGeo(0.045, 0.34, 4), M.plate, [-0.2, 0.08, 0], [0, 0, 2.6], 'spineFin');
  // tip inlay
  put(blade, coneGeo(0.05, 0.22, 4), M.energy, [0.03, 1.9, 0], [0, 0, 0.5], 'tipInlay');

  // mechanical cables: guard to pommel
  tube(g, M.wire, [[-0.25, 0.4, 0.07], [-0.3, 0.24, 0.09], [-0.26, 0.02, 0.08], [-0.16, -0.14, 0.06]], 0.016, 18, 5, 'cableA');
  tube(g, M.wire, [[0.25, 0.4, 0.07], [0.3, 0.24, 0.09], [0.26, 0.02, 0.08], [0.16, -0.14, 0.06]], 0.016, 18, 5, 'cableB');
  // grip studs
  for (let i = 0; i < 3; i++) {
    put(g, sphereGeo(0.022, 8, 6), M.plate, [0.055, -0.2 + i * 0.16, 0.03], [0, 0, 0], 'gripStud');
  }

  const light = new THREE.PointLight(0x8b4dff, 1.35, 2.6, 2);
  light.position.set(0, 1.5, 0.1);
  light.castShadow = false;
  g.add(light);

  g.userData.weapon = { name: 'Riftblade', grip: 'right', glow: light };
  g.userData.mats = M;
  return g;
}
