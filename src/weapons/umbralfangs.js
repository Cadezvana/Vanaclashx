/**
 * UMBRALFANGS — paired curved shadow blades.
 * Asymmetric crescent silhouettes, blackened steel with magenta edge glow,
 * faceted amethyst heart, wrapped grip and hanging charm.
 */
import * as THREE from 'three';
import { rboxGeo, cylGeo, sphereGeo, coneGeo, torusGeo, put, group, extrudeGeo, crystalGeo, tube } from '../lib/parts.js';
import * as MAT from '../lib/materials.js';

function crescentPoints(variant) {
  const hook = variant === 'A' ? 1 : -1;
  return [
    [0.0, 0.3], [0.1, 0.46], [0.22, 0.72], [0.3, 1.02], [0.44, 1.26], [0.6, 1.42],
    [0.56 + hook * 0.03, 1.58], [0.44, 1.46], [0.3, 1.24], [0.24, 0.98], [0.23, 0.74], [0.15, 0.5], [0.07, 0.36],
  ];
}

function fang(variant) {
  const isA = variant === 'A';
  const g = group(null, [0, 0, 0], [0, 0, 0], `WEAPON_Umbralfang_${variant}`);
  const M = {
    black: MAT.metal(0x171420, { roughness: 0.34, metalness: 0.9 }),
    purpleSteel: MAT.metal(0x4b2a70, { roughness: 0.3, metalness: 0.85 }),
    magenta: MAT.paint(0xc14bff, { roughness: 0.3, clearcoat: 0.8 }),
    grip: MAT.leather(0x1b1224, { roughness: 0.74 }),
    gem: MAT.crystal(0xb44bff, { transmission: 0.6, roughness: 0.12, glow: 0.6 }),
    glow: MAT.energy(0xd45bff, { intensity: 2.4 }),
    edge: MAT.glowBasic(0xff5ce0),
    silver: MAT.metal(0x8e86a6, { roughness: 0.26 }),
  };

  /* grip */
  const grip = group(g, [0, 0, 0], [0, -0.12, 0], 'grip');
  put(grip, cylGeo(0.038, 0.045, 0.4, 10), M.black, [0, -0.03, 0], [0, 0, 0], 'gripCore');
  for (let i = 0; i < 6; i++) {
    put(grip, torusGeo(0.045, 0.012, 5, 12), M.grip, [0, -0.16 + i * 0.052, 0], [Math.PI / 2, 0, 0], 'gripWrap');
  }
  put(grip, sphereGeo(0.05, 10, 8), M.purpleSteel, [0, -0.22, 0], [0, 0, 0], 'pommel');
  put(grip, coneGeo(0.028, 0.13, 4), M.silver, [0, -0.3, 0], [Math.PI, 0, 0], 'pommelSpike');
  // gem in the pommel (each blade gets a different cut)
  if (isA) put(grip, crystalGeo(0.036, 0.11, 6), M.gem, [0, -0.24, 0.04], [0.3, 0, 0], 'pommelGem');
  else put(grip, crystalGeo(0.032, 0.13, 4), M.gem, [0, -0.24, -0.04], [-0.3, 0, 0], 'pommelGem');

  /* guard: sweeping quillons */
  const guard = group(g, [0, 0.17, 0], [0, 0, 0], 'guard');
  put(guard, rboxGeo(0.26, 0.07, 0.1, 0.02), M.purpleSteel, [0, 0, 0], [0, 0, 0], 'guardBlock');
  put(guard, rboxGeo(0.15, 0.045, 0.12, 0.014), M.glow, [0, 0.005, 0], [0, 0, 0], 'guardGlow');
  [-1, 1].forEach((s) => {
    const q = group(guard, [s * 0.1, 0.01, 0], [0, 0, s * 0.35], 'quillon');
    put(q, rboxGeo(0.06, 0.17, 0.08, 0.018), M.black, [0, 0.06, 0], [0, 0, 0], 'quillonBody');
    put(q, coneGeo(0.032, 0.1, 4), M.silver, [0, 0.15, 0], [0, 0, 0], 'quillonTip');
  });
  // ring detail (individual per blade)
  if (isA) put(guard, torusGeo(0.06, 0.014, 5, 14), M.magenta, [0.02, -0.02, 0.06], [Math.PI / 2, 0, 0], 'guardRing');
  else put(guard, rboxGeo(0.04, 0.06, 0.06, 0.012), M.gem, [-0.03, -0.02, 0.06], [0, 0, 0.4], 'guardGem');

  /* curved blade */
  const pts = crescentPoints(variant);
  const blade = group(g, [0, 0.19, 0], [0, 0, 0], 'blade');
  const body = put(blade, extrudeGeo(pts, 0.055, 0.014, 5), M.black, [0, 0, 0], [0, 0, 0], 'bladeBody');
  body.castShadow = true;
  // layered purple filigree plate on both faces
  const inner = pts.map(([x, y]) => [x * 0.72 + 0.04, (y - 0.3) * 0.84 + 0.3]);
  [-1, 1].forEach((s) => {
    put(blade, extrudeGeo(inner, 0.02, 0.006, 4), s > 0 ? M.purpleSteel : M.black, [0, 0, s * 0.032], [0, 0, 0], 'bladeFiligree');
  });
  // magenta cutting edge filament along the inner curve
  const edgePts = [[0.07, 0.36], [0.15, 0.5], [0.23, 0.74], [0.24, 0.98], [0.3, 1.24], [0.44, 1.46], [0.56, 1.58]];
  tube(blade, M.edge, edgePts.map(([x, y]) => [x, y, 0]), 0.013, 40, 5, 'edgeFilament');
  const halo = tube(blade, MAT.glowBasic(0x7f2f9e), edgePts.map(([x, y]) => [x, y, 0]), 0.03, 40, 5, 'edgeHalo');
  halo.material.transparent = true;
  halo.material.opacity = 0.25;
  halo.material.blending = THREE.AdditiveBlending;
  halo.material.depthWrite = false;
  // rune notch + spine vents
  put(blade, coneGeo(0.05, 0.18, 4), M.magenta, [0.36, 1.28, 0], [0, 0, -0.7], 'runeShard');
  for (let i = 0; i < 4; i++) {
    put(blade, rboxGeo(0.03, 0.06, 0.062, 0.01), M.glow, [0.09 + i * 0.02, 0.5 + i * 0.18, 0], [0, 0, 0.35], 'spineGlow');
  }
  // hanging charm
  tube(g, M.silver, [[0.08, 0.12, 0.02], [0.12, 0.05, 0.04], [0.13, -0.02, 0.03]], 0.006, 12, 4, 'charmChain');
  put(g, sphereGeo(0.022, 10, 8), M.gem, [0.13, -0.03, 0.03], [0, 0, 0], 'charmBead');

  if (isA) {
    const light = new THREE.PointLight(0xc14bff, 0.9, 1.6, 2);
    light.position.set(0, 0.9, 0);
    g.add(light);
  }

  g.userData.mats = M;
  g.userData.weapon = { name: `Umbralfang ${variant}`, grip: isA ? 'right' : 'left' };
  return g;
}

export function buildUmbralfangs() {
  return { A: fang('A'), B: fang('B') };
}
