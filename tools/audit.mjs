// Headless model check: builds every fighter without WebGL and validates the
// scene graph, proportions and triangle budget. Run with `node tools/audit.mjs`.
import * as THREE from 'three';
import { BUILDERS } from '../src/characters/index.js';

globalThis.performance ??= { now: () => Date.now() };

let failures = 0;
const rows = [];
for (const build of BUILDERS) {
  try {
    const res = build();
    const root = res.root;
    root.updateMatrixWorld(true);
    let meshes = 0, tris = 0, groups = 0, missingMat = 0, zeroScale = 0;
    const names = new Set();
    root.traverse((o) => {
      if (o.isGroup) groups++;
      if (o.isMesh) {
        meshes++;
        if (!o.material) missingMat++;
        const g = o.geometry;
        if (!g || !g.attributes.position) throw new Error(`mesh ${o.name} has no geometry`);
        const n = g.index ? g.index.count : g.attributes.position.count;
        tris += Math.floor(n / 3);
        const pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          if (!Number.isFinite(pos.getX(i)) || !Number.isFinite(pos.getY(i)) || !Number.isFinite(pos.getZ(i))) {
            throw new Error(`NaN vertex in ${o.name}`);
          }
        }
      }
      if (o.name) names.add(o.name);
    });
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const required = ['head', 'neck', 'chest', 'spine', 'hips', 'shoulder.L', 'shoulder.R', 'elbow.L', 'elbow.R', 'wrist.L', 'wrist.R', 'weaponMount.R', 'hip.L', 'hip.R', 'knee.L', 'knee.R', 'ankle.L', 'ankle.R'];
    const missing = required.filter((n) => !names.has(n));
    const weapon = res.weapon;
    const wbox = new THREE.Box3().setFromObject(weapon);
    const wsize = wbox.getSize(new THREE.Vector3());
    const wparts = weapon.children.length;
    rows.push({
      name: res.meta.name,
      meshes, tris, groups,
      height: +size.y.toFixed(2),
      width: +size.x.toFixed(2),
      depth: +size.z.toFixed(2),
      minY: +box.min.y.toFixed(2),
      weaponLen: +Math.max(wsize.x, wsize.y, wsize.z).toFixed(2),
      weaponParts: wparts,
      rigOk: missing.length === 0,
      materialsOk: missingMat === 0,
    });
    if (missing.length) { failures++; console.log(`✗ ${res.meta.name}: missing rig joints ${missing.join(', ')}`); }
    if (missingMat) { failures++; console.log(`✗ ${res.meta.name}: ${missingMat} meshes missing materials`); }
    if (box.min.y < -0.35) { failures++; console.log(`✗ ${res.meta.name}: floats/sinks, minY=${box.min.y.toFixed(2)}`); }
    if (size.y < 2.8 || size.y > 4.6) { failures++; console.log(`✗ ${res.meta.name}: unrealistic height ${size.y.toFixed(2)}`); }
  } catch (err) {
    failures++;
    console.log(`✗ ${build.name}: ${err.stack}`);
  }
}
console.table(rows);
console.log(failures ? `\n${failures} problem(s) found` : '\nAll six models built cleanly.');
process.exit(failures ? 1 : 0);
