/**
 * Vanaclashx — shared geometry vocabulary.
 * Everything here is plain Three.js geometry so the roster stays rig-friendly:
 * meshes live inside named joint groups, never in a flattened soup.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

const geoCache = new Map();
function cached(key, make) {
  if (!geoCache.has(key)) geoCache.set(key, make());
  return geoCache.get(key);
}

/* ---------------------------------------------------------- primitives */

export function rboxGeo(w = 0.2, h = 0.2, d = 0.2, r = 0.05, seg = 4) {
  const rad = Math.max(0.001, Math.min(r, Math.min(Math.abs(w), Math.abs(h), Math.abs(d)) / 2 - 0.0005));
  const key = `rb|${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${rad.toFixed(3)}|${seg}`;
  return cached(key, () => new RoundedBoxGeometry(w, h, d, seg, rad));
}

/** Rounded box whose top face is scaled in — limbs, tapered torsos, boots. */
export function rboxTaperGeo(w, h, d, r, topX = 1, topZ = 1, seg = 4) {
  const g = rboxGeo(w, h, d, r, seg).clone();
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp((y + h / 2) / h, 0, 1);
    const sx = THREE.MathUtils.lerp(1, topX, t);
    const sz = THREE.MathUtils.lerp(1, topZ, t);
    pos.setX(i, pos.getX(i) * sx);
    pos.setZ(i, pos.getZ(i) * sz);
  }
  pos.needsUpdate = true;
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

export function sphereGeo(r = 0.1, w = 16, h = 12) {
  return cached(`sp|${r}|${w}|${h}`, () => new THREE.SphereGeometry(r, w, h));
}

export function cylGeo(rt = 0.1, rb = 0.1, h = 0.2, seg = 16, open = false) {
  return cached(`cy|${rt}|${rb}|${h}|${seg}|${open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
}

export function coneGeo(r = 0.1, h = 0.2, seg = 6) {
  return cached(`co|${r}|${h}|${seg}`, () => new THREE.ConeGeometry(r, h, seg, 1));
}

export function torusGeo(r = 0.2, tube = 0.03, rseg = 8, tseg = 20, arc = TAU) {
  return cached(`to|${r}|${tube}|${rseg}|${tseg}|${arc}`, () => new THREE.TorusGeometry(r, tube, rseg, tseg, arc));
}

/** Faceted gem / crystal shard: two stacked cones with a hard waist. */
export function crystalGeo(r = 0.1, h = 0.3, seg = 6, waist = 0.62) {
  const g = new THREE.ConeGeometry(r, h * waist, seg, 1);
  const top = new THREE.ConeGeometry(r * 0.92, h * (1 - waist), seg, 1);
  top.rotateY(Math.PI / seg);
  top.translate(0, h * (waist + (1 - waist) / 2) - h / 2, 0);
  g.translate(0, h * waist / 2 - h / 2, 0);
  const geo = mergeGeos([g, top]);
  geo.computeVertexNormals();
  return geo;
}

export function mergeGeos(list) {
  // lightweight merge for non-indexed geometries
  const nonIndexed = list.map((g) => (g.index ? g.toNonIndexed() : g));
  let total = 0;
  nonIndexed.forEach((g) => (total += g.attributes.position.count));
  const out = new THREE.BufferGeometry();
  (['position', 'normal', 'uv']).forEach((name) => {
    if (!nonIndexed[0].attributes[name]) return;
    const item = nonIndexed[0].attributes[name].itemSize;
    const arr = new Float32Array(total * item);
    let off = 0;
    nonIndexed.forEach((g) => {
      const src = g.attributes[name];
      if (!src) return;
      arr.set(src.array.subarray(0, src.count * item), off);
      off += src.count * item;
    });
    out.setAttribute(name, new THREE.BufferAttribute(arr, item));
  });
  return out;
}

/** Extrude a 2D outline into a chunky beveled slab. */
export function extrudeGeo(points, depth = 0.06, bevel = 0.02, curveSegments = 8) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  const bevelSize = Math.min(bevel, Math.max(0.001, Math.min(depth / 2, 0.04)));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.005, depth - bevelSize * 2),
    bevelEnabled: bevelSize > 0.002,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments,
  });
  g.translate(0, 0, -(depth - bevelSize * 2) / 2);
  g.computeVertexNormals();
  return g;
}

/** Leaf / petal blade with a pointed tip. */
export function leafGeo(len = 0.3, wid = 0.14, depth = 0.02, tipSharp = 0.85) {
  const pts = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const y = t * len;
    const taper = Math.sin(Math.PI * Math.pow(t, tipSharp)) * (1 - 0.25 * t);
    pts.push([wid * 0.5 * taper + 0.002, y - len * 0.5]);
  }
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    const y = t * len;
    const taper = Math.sin(Math.PI * Math.pow(t, tipSharp)) * (1 - 0.25 * t);
    pts.push([-wid * 0.5 * taper - 0.002, y - len * 0.5]);
  }
  return extrudeGeo(pts, depth, depth * 0.6, 6);
}

/** Lightning bolt slab (Volt). */
export function boltGeo(scale = 1, depth = 0.04) {
  const p = [
    [0.05, 0.5], [-0.22, -0.02], [-0.03, -0.02], [-0.13, -0.5],
    [0.24, 0.06], [0.04, 0.06], [0.16, 0.5],
  ].map(([x, y]) => [x * scale, y * scale]);
  return extrudeGeo(p, depth, depth * 0.4, 2);
}

/* ---------------------------------------------------------- node helpers */

export function mesh(geo, mat, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  // tiny studs and beads don't need their own shadow pass
  let big = true;
  if (geo && geo.attributes && geo.attributes.position) {
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    big = geo.boundingSphere ? geo.boundingSphere.radius > 0.028 : true;
  }
  m.castShadow = opts.castShadow !== false && big;
  m.receiveShadow = opts.receiveShadow !== false;
  m.name = opts.name || 'part';
  return m;
}

/** Add a mesh at a transform and return it. */
export function put(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], name = 'part') {
  const m = mesh(geo, mat, { name });
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  parent.add(m);
  return m;
}

export function group(parent, pos = [0, 0, 0], rot = [0, 0, 0], name = 'group') {
  const g = new THREE.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  g.rotation.set(rot[0], rot[1], rot[2]);
  g.name = name;
  if (parent) parent.add(g);
  return g;
}

/** Rounded slab shortcut. */
export function slab(parent, mat, w, h, d, pos, rot = [0, 0, 0], r = 0.03, name = 'slab') {
  return put(parent, rboxGeo(w, h, d, r), mat, pos, rot, name);
}

/** Tube through a list of points — vines, cables, chains, trim. */
export function tube(parent, mat, pts, radius = 0.02, seg = 24, radial = 6, name = 'tube') {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const g = new THREE.TubeGeometry(curve, seg, radius, radial, false);
  return put(parent, g, mat, [0, 0, 0], [0, 0, 0], name);
}

/** Ring of repeated objects — spikes, studs, rivets, petals. */
export function ring(parent, count, radius, cb, opts = {}) {
  const start = opts.start || 0;
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = start + (i / count) * TAU;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * radius, opts.y || 0, Math.sin(a) * radius);
    g.rotation.y = -a + (opts.faceOut ? 0 : 0);
    parent.add(g);
    cb(g, i, a);
    out.push(g);
  }
  return out;
}

/** Symmetric builder: calls fn('L') and fn('R') with mirrored x. */
export function both(parent, fn) {
  const L = new THREE.Group();
  const R = new THREE.Group();
  L.name = 'sideL';
  R.name = 'sideR';
  parent.add(L, R);
  fn(L, 1, 'L');
  fn(R, -1, 'R');
  return { L, R };
}

export function disposeScene(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    // geometry is cached and shared on purpose
    if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose && m.dispose());
    else if (o.material && o.material.userData.unique) o.material.dispose();
  });
}
