/**
 * Off-screen CPU preview renderer (no WebGL available in this sandbox).
 * Purpose: verify silhouette, part placement and camera framing of each model.
 * Flat-shaded z-buffer rasterizer; materials approximated by base/emissive color.
 *   node tools/render.mjs [nameFilter] [views]
 */
import * as THREE from 'three';
import { PNG } from 'pngjs';
import fs from 'node:fs';
import path from 'node:path';
import { BUILDERS } from '../src/characters/index.js';

const OUT = '/tmp/preview';
fs.mkdirSync(OUT, { recursive: true });

const W = 460;
const H = 660;

const lights = [
  { dir: new THREE.Vector3(0.45, 0.78, 0.62).normalize(), color: [1.0, 0.96, 0.9], intensity: 1.15 },
  { dir: new THREE.Vector3(-0.62, 0.35, 0.4).normalize(), color: [0.68, 0.78, 1.0], intensity: 0.5 },
  { dir: new THREE.Vector3(-0.2, 0.4, -0.9).normalize(), color: [0.78, 0.55, 1.0], intensity: 0.55 },
  { dir: new THREE.Vector3(0.8, 0.2, -0.5).normalize(), color: [0.4, 0.8, 1.0], intensity: 0.4 },
];

function renderView(root, az, el, pad = 1.18, targetBox = null) {
  const box = targetBox || new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const fov = 34 * Math.PI / 180;
  const aspect = W / H;
  const fitH = size.y / (2 * Math.tan(fov / 2));
  const fitW = size.x / (2 * Math.tan(fov / 2) * aspect);
  const dist = Math.max(fitH, fitW) * pad;
  const camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 100);
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el) + 0.08, Math.cos(az) * Math.cos(el)).normalize();
  const target = new THREE.Vector3(center.x, box.min.y + size.y * 0.46, center.z);
  camera.position.copy(target.clone().add(dir.multiplyScalar(dist)));
  camera.lookAt(target);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
  return { camera, target };
}

function shade(mesh, n, out) {
  const m = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  const base = m.color ? [m.color.r, m.color.g, m.color.b] : [0.8, 0.8, 0.8];
  const em = m.emissive ? [m.emissive.r * (m.emissiveIntensity || 1), m.emissive.g * (m.emissiveIntensity || 1), m.emissive.b * (m.emissiveIntensity || 1)] : [0, 0, 0];
  const emissiveOnly = m.type === 'MeshBasicMaterial';
  let r = 0, g = 0, b = 0;
  if (emissiveOnly) {
    r = base[0]; g = base[1]; b = base[2];
  } else {
    for (const L of lights) {
      const d = Math.max(0, n.dot(L.dir));
      const wrap = 0.22 + 0.78 * d;
      r += base[0] * L.color[0] * L.intensity * wrap;
      g += base[1] * L.color[1] * L.intensity * wrap;
      b += base[2] * L.color[2] * L.intensity * wrap;
    }
    r = r * 0.55 + base[0] * 0.18;
    g = g * 0.55 + base[1] * 0.18;
    b = b * 0.55 + base[2] * 0.18;
  }
  r += em[0] * 0.9; g += em[1] * 0.9; b += em[2] * 0.9;
  const tf = (v) => Math.min(255, Math.round(Math.pow(1 - Math.exp(-v * 1.25), 1 / 2.2) * 255));
  out[0] = tf(r); out[1] = tf(g); out[2] = tf(b);
}

function rasterize(root, camera) {
  const png = new PNG({ width: W, height: H });
  const color = new Uint8ClampedArray(W * H * 3);
  for (let i = 0; i < W * H; i++) {
    const y = Math.floor(i / W);
    const t = y / H;
    color[i * 3] = 16 + 26 * (1 - t);
    color[i * 3 + 1] = 20 + 30 * (1 - t);
    color[i * 3 + 2] = 28 + 44 * (1 - t);
  }
  const depth = new Float32Array(W * H).fill(Infinity);

  const viewMat = camera.matrixWorldInverse;
  const projMat = camera.projectionMatrix;
  const vp = new THREE.Matrix4().multiplyMatrices(projMat, viewMat);
  const v = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const v3 = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const rgb = [0, 0, 0];

  root.updateMatrixWorld(true);
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const geo = mesh.geometry;
    if (!geo || !geo.attributes.position) return;
    const pos = geo.attributes.position;
    const idx = geo.index;
    const count = idx ? idx.count : pos.count;
    const mw = mesh.matrixWorld;
    const flip = mw.determinant() < 0;
    for (let i = 0; i < count; i += 3) {
      const a = idx ? idx.getX(i) : i;
      const b = idx ? idx.getX(i + 1) : i + 1;
      const c = idx ? idx.getX(i + 2) : i + 2;
      v.fromBufferAttribute(pos, a).applyMatrix4(mw);
      v2.fromBufferAttribute(pos, b).applyMatrix4(mw);
      v3.fromBufferAttribute(pos, c).applyMatrix4(mw);
      e1.subVectors(v2, v);
      e2.subVectors(v3, v);
      nrm.crossVectors(e1, e2);
      if (nrm.lengthSq() < 1e-12) continue;
      nrm.normalize();
      const toCam = new THREE.Vector3().subVectors(camera.position, v).normalize();
      if (nrm.dot(toCam) < 0) {
        if (!flip) continue;
        nrm.negate();
      }
      // project
      const pa = v.clone().applyMatrix4(vp);
      const pb = v2.clone().applyMatrix4(vp);
      const pc = v3.clone().applyMatrix4(vp);
      if (pa.z < -1 || pb.z < -1 || pc.z < -1) continue;
      const sxA = (pa.x * 0.5 + 0.5) * W, syA = (1 - (pa.y * 0.5 + 0.5)) * H;
      const sxB = (pb.x * 0.5 + 0.5) * W, syB = (1 - (pb.y * 0.5 + 0.5)) * H;
      const sxC = (pc.x * 0.5 + 0.5) * W, syC = (1 - (pc.y * 0.5 + 0.5)) * H;
      const minX = Math.max(0, Math.floor(Math.min(sxA, sxB, sxC)));
      const maxX = Math.min(W - 1, Math.ceil(Math.max(sxA, sxB, sxC)));
      const minY = Math.max(0, Math.floor(Math.min(syA, syB, syC)));
      const maxY = Math.min(H - 1, Math.ceil(Math.max(syA, syB, syC)));
      if (maxX < minX || maxY < minY) continue;
      if ((maxX - minX) * (maxY - minY) < 0.4) continue;
      const area = (sxB - sxA) * (syC - syA) - (sxC - sxA) * (syB - syA);
      if (Math.abs(area) < 1e-9) continue;
      shade(mesh, nrm, rgb);
      const denom = 1 / area;
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const px = x + 0.5, py = y + 0.5;
          const w0 = ((sxB - px) * (syC - py) - (sxC - px) * (syB - py)) * denom;
          const w1 = ((sxC - px) * (syA - py) - (sxA - px) * (syC - py)) * denom;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const z = w0 * pa.z + w1 * pb.z + w2 * pc.z;
          const o = y * W + x;
          if (z >= depth[o]) continue;
          depth[o] = z;
          // skip transparent-ish surfaces so glass/energy read as glow only when bright
          color[o * 3] = rgb[0];
          color[o * 3 + 1] = rgb[1];
          color[o * 3 + 2] = rgb[2];
        }
      }
    }
  });

  for (let i = 0; i < W * H; i++) {
    png.data[i * 4] = color[i * 3];
    png.data[i * 4 + 1] = color[i * 3 + 1];
    png.data[i * 4 + 2] = color[i * 3 + 2];
    png.data[i * 4 + 3] = 255;
  }
  return png;
}

const filter = process.argv[2] || '';
const only = process.argv[3] || 'front';
const views = [
  { key: 'front', az: 0, el: 0.04, pad: 1.16 },
  { key: 'side', az: Math.PI / 2, el: 0.04, pad: 1.16 },
  { key: 'back', az: Math.PI, el: 0.04, pad: 1.16 },
  { key: 'hero', az: -0.62, el: 0.1, pad: 1.18 },
];

for (const build of BUILDERS) {
  const res = build();
  const name = res.meta.name.toLowerCase();
  if (filter && !name.includes(filter)) continue;
  for (const vw of views) {
    if (only !== 'all' && only !== vw.key) continue;
    const { camera } = renderView(res.root, vw.az, vw.el, vw.pad);
    const png = rasterize(res.root, camera);
    const file = path.join(OUT, `${name}_${vw.key}.png`);
    fs.writeFileSync(file, PNG.sync.write(png));
    console.log('wrote', file);
  }
  // face close-up (head volume only)
  if (only === 'all' || only === 'face') {
    const head = res.root.getObjectByName('headMesh');
    if (head) {
      const hbox = new THREE.Box3().setFromObject(head);
      const { camera } = renderView(res.root, -0.14, 0.04, 1.22, hbox);
      const png = rasterize(res.root, camera);
      const file = path.join(OUT, `${name}_face.png`);
      fs.writeFileSync(file, PNG.sync.write(png));
      console.log('wrote', file);
    }
  }
  // weapon close-up
  if (only === 'all' || only === 'weapon') {
    const wbox = new THREE.Box3().setFromObject(res.weapon);
    const { camera } = renderView(res.weapon, 0.4, 0.08, 1.1, wbox);
    const png = rasterize(res.weapon, camera);
    const file = path.join(OUT, `${name}_weapon.png`);
    fs.writeFileSync(file, PNG.sync.write(png));
    console.log('wrote', file);
  }
}
