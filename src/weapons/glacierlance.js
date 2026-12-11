/**
 * GLACIERLANCE — long ice spear.
 * Silver ferruled haft, leather wrap, frost crystal collar, and a translucent
 * faceted crystal head with a burning-cold inner core and orbiting shards.
 */
import * as THREE from 'three';
import { rboxGeo, rboxTaperGeo, cylGeo, sphereGeo, coneGeo, torusGeo, put, group, crystalGeo, leafGeo, tube } from '../lib/parts.js';
import * as MAT from '../lib/materials.js';

export function buildGlacierlance() {
  const g = group(null, [0, 0, 0], [0, 0, 0], 'WEAPON_Glacierlance');
  const M = {
    silver: MAT.metal(0xc3cdda, { roughness: 0.22, metalness: 0.95 }),
    darkSilver: MAT.metal(0x7f8a9c, { roughness: 0.32 }),
    wrap: MAT.leather(0x2a3a4e, { roughness: 0.62 }),
    white: MAT.paint(0xf2f8ff, { roughness: 0.3, clearcoat: 0.6 }),
    ice: MAT.crystal(0x9fd8ff, { transmission: 0.72, roughness: 0.1, glow: 0.3 }),
    iceDeep: MAT.crystal(0x5fb6f0, { transmission: 0.55, roughness: 0.14, glow: 0.2 }),
    core: MAT.energy(0x6fd0ff, { intensity: 2.6 }),
    hotCore: MAT.glowBasic(0xe6f9ff),
    frost: MAT.glass(0xdff4ff, { transmission: 0.86, roughness: 0.1 }),
  };

  /* ------------------------------------------------------------- haft */
  const haft = group(g, [0, 0, 0], [0, 0, 0], 'haft');
  put(haft, cylGeo(0.042, 0.055, 1.72, 12), M.darkSilver, [0, 0.6, 0], [0, 0, 0], 'spearShaft');
  // leather grip
  for (let i = 0; i < 10; i++) {
    put(haft, torusGeo(0.052, 0.014, 5, 14), M.wrap, [0, -0.14 + i * 0.05, 0], [Math.PI / 2, 0, 0], 'gripWrap');
  }
  // ferrules
  [0.34, 1.16, 1.34].forEach((y, i) => {
    put(haft, cylGeo(0.064, 0.064, 0.09, 12), M.silver, [0, y, 0], [0, 0, 0], `ferrule${i}`);
    put(haft, torusGeo(0.066, 0.011, 5, 16), M.white, [0, y + 0.045, 0], [Math.PI / 2, 0, 0], 'ferruleRim');
  });
  // butt spike
  put(haft, coneGeo(0.055, 0.22, 6), M.silver, [0, -0.4, 0], [Math.PI, 0, 0], 'buttSpike');
  put(haft, sphereGeo(0.034, 10, 8), M.core, [0, -0.5, 0], [0, 0, 0], 'buttCore');
  // frost bands
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    put(haft, crystalGeo(0.016, 0.08, 4), M.ice, [Math.cos(a) * 0.055, 0.72, Math.sin(a) * 0.055], [Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6], 'shaftFrost');
  }

  /* ------------------------------------------------------- spear collar */
  const collar = group(g, [0, 1.42, 0], [0, 0, 0], 'collar');
  put(collar, cylGeo(0.09, 0.07, 0.16, 8), M.silver, [0, 0, 0], [0, 0, 0], 'collarBase');
  put(collar, torusGeo(0.1, 0.018, 6, 18), M.white, [0, 0.06, 0], [Math.PI / 2, 0, 0], 'collarRing');
  // four guard crystals angled outward
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const shard = put(collar, crystalGeo(0.045, 0.3, 5), M.iceDeep,
      [Math.cos(a) * 0.09, 0.12, Math.sin(a) * 0.09], [Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55], 'guardCrystal');
    shard.castShadow = true;
  }

  /* -------------------------------------------------------------- head */
  const head = group(g, [0, 1.5, 0], [0, 0, 0], 'spearHead');
  // central blade: faceted crystal cone with long profile
  put(head, coneGeo(0.15, 1.0, 6), M.ice, [0, 0.52, 0], [0, Math.PI / 6, 0], 'crystalBlade');
  put(head, coneGeo(0.09, 0.5, 6), M.iceDeep, [0, 0.98, 0], [0, Math.PI / 6, 0], 'crystalTip');
  put(head, coneGeo(0.055, 0.22, 6), M.white, [0, 1.2, 0], [0, Math.PI / 6, 0], 'tipCap');
  // side fins (wide spearhead silhouette)
  [-1, 1].forEach((s) => {
    const fin = put(head, leafGeo(0.66, 0.28, 0.04, 0.7), M.ice,
      [s * 0.1, 0.14, 0], [0, 0, s * -0.5], 'bladeFin');
    fin.castShadow = true;
    put(head, rboxGeo(0.014, 0.34, 0.012, 0.004), M.hotCore, [s * 0.2, 0.28, 0.02], [0, 0, s * -0.42], 'finFilament');
  });
  // inner burning core visible through the crystal
  put(head, coneGeo(0.05, 0.62, 5), M.core, [0, 0.46, 0], [0, 0, 0], 'innerCore');
  put(head, sphereGeo(0.04, 12, 10), M.hotCore, [0, 0.18, 0], [0, 0, 0], 'corePearl');
  // orbiting frost shards
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    put(head, crystalGeo(0.026, 0.13 + (i % 2) * 0.05, 4), M.frost,
      [Math.cos(a) * 0.22, 0.2 + i * 0.06, Math.sin(a) * 0.22], [Math.cos(a) * 0.7, a, Math.sin(a) * 0.7], 'orbitShard');
  }
  // frost growth hugging the blade base
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    put(head, crystalGeo(0.03, 0.16, 4), M.ice,
      [Math.cos(a) * 0.075, 0.05, Math.sin(a) * 0.075], [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], 'frostGrowth');
  }
  // ribbon tassel
  const tasselPts = [[0.06, 1.32, 0], [0.18, 1.2, 0.05], [0.16, 1.02, 0.09], [0.08, 0.86, 0.04]];
  tube(g, MAT.fabric(0xbfe9ff, { roughness: 0.8 }), tasselPts, 0.018, 24, 5, 'tasselRibbon');
  put(g, sphereGeo(0.03, 10, 8), M.silver, [0.06, 1.32, 0], [0, 0, 0], 'tasselBead');

  const light = new THREE.PointLight(0x7fd4ff, 1.5, 3.2, 2);
  light.position.set(0, 2.1, 0);
  g.add(light);

  g.userData.mats = M;
  g.userData.weapon = { name: 'Glacierlance', grip: 'right' };
  return g;
}
