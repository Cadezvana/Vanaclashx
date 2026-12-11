/**
 * Shared costume vocabulary — belts, collars, pauldrons, capes, skirts, straps,
 * hardware. Characters combine these with their own proportions and unique
 * sculpted pieces so the universe reads consistently without clones.
 */
import * as THREE from 'three';
import { rboxGeo, rboxTaperGeo, sphereGeo, cylGeo, coneGeo, torusGeo, put, group, ring, tube, TAU, extrudeGeo } from './parts.js';

export function belt(parent, y, w, d, mat, buckleMat, o = {}) {
  const g = group(parent, [0, y, 0], [0, 0, 0], 'belt');
  put(g, rboxGeo(w, o.h ?? 0.13, d, 0.035), mat, [0, 0, 0], [0, 0, 0], 'band');
  if (buckleMat) {
    put(g, rboxGeo(w * 0.22, (o.h ?? 0.13) * 1.35, 0.05, 0.018), buckleMat, [0, 0, d * 0.5], [0, 0, 0], 'buckle');
    if (o.buckleCore) put(g, rboxGeo(w * 0.1, (o.h ?? 0.13) * 0.7, 0.06, 0.01), o.buckleCore, [0, 0, d * 0.51], [0, 0, 0], 'buckleCore');
  }
  if (o.studs) {
    const n = o.studs;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      put(g, sphereGeo(0.016, 8, 6), buckleMat || mat, [Math.cos(a) * w * 0.5, 0, Math.sin(a) * d * 0.5], [0, 0, 0], 'stud');
    }
  }
  (o.pouches || []).forEach((p) => {
    const pg = group(g, [p.x ?? w * 0.32, p.y ?? -0.1, p.z ?? d * 0.42], [0, p.ry || 0, 0], 'pouch');
    put(pg, rboxGeo(p.w ?? 0.16, p.h ?? 0.18, p.d ?? 0.12, 0.03), p.mat || mat, [0, 0, 0], [0, 0, 0], 'pouchBody');
    if (p.flapMat) put(pg, rboxGeo((p.w ?? 0.16) * 1.06, (p.h ?? 0.18) * 0.36, (p.d ?? 0.12) * 1.08, 0.022), p.flapMat, [0, (p.h ?? 0.18) * 0.3, 0.008], [0.12, 0, 0], 'pouchFlap');
    if (p.clipMat) put(pg, rboxGeo(0.03, 0.05, 0.02, 0.008), p.clipMat, [0, 0, (p.d ?? 0.12) * 0.52], [0, 0, 0], 'pouchClip');
  });
  return g;
}

export function strap(parent, mat, o = {}) {
  const from = o.from || [0, 0.4, 0.2];
  const to = o.to || [0, -0.2, 0.25];
  const dir = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const len = dir.length();
  const g = group(parent, from, [0, 0, 0], 'strap');
  const s = put(g, rboxGeo(o.w ?? 0.1, len, o.t ?? 0.035, 0.012), mat, [0, 0, 0], [0, 0, 0], 'strapBody');
  s.position.copy(dir.clone().multiplyScalar(0.5));
  s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  if (o.buckleMat) {
    put(g, rboxGeo((o.w ?? 0.1) * 1.2, 0.05, (o.t ?? 0.035) * 1.6, 0.012), o.buckleMat,
      [dir.x * (o.buckleAt ?? 0.6), dir.y * (o.buckleAt ?? 0.6), dir.z * (o.buckleAt ?? 0.6) + 0.01], [0, 0, 0], 'strapBuckle');
  }
  return g;
}

/** Layered pauldron with rim, panels and optional spikes. */
export function pauldron(parent, side, mats, o = {}) {
  const w = o.w ?? 0.4;
  const h = o.h ?? 0.24;
  const d = o.d ?? 0.42;
  const g = group(parent, [o.x ?? side * 0.02, o.y ?? 0.02, o.z ?? 0], [0, 0, side * (o.tilt ?? 0.12)], 'pauldron');
  const plates = o.plates ?? 3;
  for (let i = 0; i < plates; i++) {
    const t = i / Math.max(1, plates - 1);
    const pw = w * (1 - t * 0.18);
    put(g, rboxTaperGeo(pw, h * (1 - t * 0.22), d * (1 - t * 0.12), 0.055, 0.82, 0.9), i === 0 ? mats.main : mats.alt || mats.main,
      [side * t * (o.stagger ?? 0.03), -i * (h * (o.layerGap ?? 0.5)), -i * 0.008], [0, 0, side * (o.layerTilt ?? 0.1)], `pauldronPlate${i}`);
    put(g, rboxGeo(pw * 0.96, 0.03, d * 0.9, 0.012), mats.rim || mats.alt || mats.main,
      [side * t * (o.stagger ?? 0.03), -i * (h * (o.layerGap ?? 0.5)) - h * 0.4, -i * 0.008], [0, 0, 0], 'plateRim');
  }
  if (o.crestMat) {
    put(g, rboxTaperGeo(w * 0.22, h * 1.15, d * 0.34, 0.035, 1.2, 1), o.crestMat, [side * w * 0.3, h * 0.45, 0], [0, 0, side * -0.22], 'pauldronCrest');
  }
  if (o.spikes) {
    for (let i = 0; i < o.spikes; i++) {
      const sp = put(g, coneGeo(w * 0.1, h * 0.8, 5), o.spikeMat || mats.rim || mats.main,
        [side * (w * 0.18 + i * 0.09), h * (0.25 + i * 0.05), d * 0.18 - i * 0.07], [0.2, 0, side * -0.6], 'pauldronSpike');
      sp.castShadow = true;
    }
  }
  if (o.boltMat) {
    put(g, cylGeo(0.028, 0.028, 0.03, 8), o.boltMat, [0, -h * 0.1, d * 0.5], [Math.PI / 2, 0, 0], 'rivet');
  }
  return g;
}

/**
 * Open shell used for hoods, capes, coat tails. Built as a curved grid with
 * thickness so it catches light on both sides.
 */
export function shellGeo(w = 1, h = 1, curve = 0.35, segW = 14, segH = 10, flare = 1.3) {
  const pos = [];
  const idx = [];
  const uv = [];
  for (let j = 0; j <= segH; j++) {
    const v = j / segH;
    for (let i = 0; i <= segW; i++) {
      const u = i / segW;
      const x = (u - 0.5) * w * (1 + (flare - 1) * v);
      let z = Math.cos((u - 0.5) * Math.PI) * curve * (1 - 0.25 * v);
      const y = (0.5 - v) * h;
      // gentle vertical sway so cloth is not a flat cylinder
      z += Math.sin(v * Math.PI) * curve * 0.28;
      pos.push(x, y, z);
      uv.push(u, 1 - v);
    }
  }
  for (let j = 0; j < segH; j++) {
    for (let i = 0; i < segW; i++) {
      const a = j * (segW + 1) + i;
      const b = a + 1;
      const c = a + segW + 1;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function cape(parent, mat, o = {}) {
  const g = group(parent, o.pos || [0, 0.5, -0.18], o.rot || [0.08, 0, 0], 'cape');
  const geo = shellGeo(o.w ?? 0.9, o.h ?? 1.5, o.curve ?? 0.3, 16, 12, o.flare ?? 1.35);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  m.material.side = THREE.DoubleSide;
  m.name = 'capeShell';
  g.add(m);
  if (o.hemMat) {
    // hem band follows the bottom edge
    const pts = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      pts.push([(u - 0.5) * (o.w ?? 0.9) * (o.flare ?? 1.35), -(o.h ?? 1.5) / 2, Math.cos((u - 0.5) * Math.PI) * (o.curve ?? 0.3) * 0.75]);
    }
    tube(g, o.hemMat, pts, (o.hemR ?? 0.022), 20, 6, 'capeHem');
  }
  if (o.claspMat) {
    put(g, rboxGeo(0.14, 0.08, 0.05, 0.02), o.claspMat, [0, (o.h ?? 1.5) / 2 - 0.04, 0.01], [0, 0, 0], 'capeClasp');
  }
  return g;
}

/** Trapezoid cloth panel that hangs from the waist. */
export function panel(parent, mat, o = {}) {
  const wTop = o.wTop ?? 0.2;
  const wBot = o.wBot ?? 0.28;
  const h = o.h ?? 0.5;
  const geo = extrudeGeo(
    [[-wTop / 2, h / 2], [wTop / 2, h / 2], [wBot / 2, -h / 2], [-wBot / 2, -h / 2]],
    o.t ?? 0.03, 0.012, 4,
  );
  const g = group(parent, o.pos || [0, 0, 0], o.rot || [0, 0, 0], 'clothPanel');
  const m = put(g, geo, mat, [0, -h / 2, 0], [0, 0, 0], 'panelBody');
  m.material.side = THREE.DoubleSide;
  if (o.trimMat) {
    put(g, rboxGeo(wBot * 1.02, 0.045, (o.t ?? 0.03) * 1.6, 0.012), o.trimMat, [0, -h + 0.01, 0], [0, 0, 0], 'panelTrim');
  }
  return g;
}

/** Skirt of overlapping petal/cloth panels around the hips. */
export function skirt(parent, mats, o = {}) {
  const g = group(parent, [0, o.y ?? -0.02, 0], [0, 0, 0], 'skirt');
  const n = o.count ?? 8;
  const rad = o.radius ?? 0.3;
  const len = o.len ?? 0.5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (o.offset ?? 0);
    const p = group(g, [Math.cos(a) * rad, 0, Math.sin(a) * rad], [0, -a + Math.PI / 2, 0], 'skirtPanel');
    p.rotation.x = o.flare ?? 0.14;
    const wTop = (o.w ?? 0.2) * (o.vary ? 1 + Math.sin(i * 2.4) * 0.15 : 1);
    panel(p, Array.isArray(mats) ? mats[i % mats.length] : mats, {
      wTop, wBot: wTop * (o.flareBottom ?? 1.35), h: len, t: o.t ?? 0.028,
      trimMat: o.trimMat,
    });
  }
  return g;
}

export function kneePad(parent, mats, o = {}) {
  const g = group(parent, [0, 0, 0.02], [0, 0, 0], 'kneePad');
  put(g, rboxTaperGeo(o.w ?? 0.2, o.h ?? 0.18, 0.14, 0.045, 0.8, 0.9), mats.main, [0, -0.02, 0.0], [0.12, 0, 0], 'kneeShell');
  put(g, rboxGeo((o.w ?? 0.2) * 0.8, 0.03, 0.12, 0.012), mats.rim || mats.alt || mats.main, [0, -0.1, 0.02], [0.1, 0, 0], 'kneeRim');
  if (mats.strap) put(g, rboxGeo((o.w ?? 0.2) * 1.15, 0.035, 0.16, 0.012), mats.strap, [0, 0.06, -0.02], [0, 0, 0], 'kneeStrap');
  return g;
}

export function shinGuard(parent, mats, o = {}) {
  const g = group(parent, [0, o.y ?? -0.2, 0.09], [0, 0, 0], 'shinGuard');
  put(g, rboxTaperGeo(o.w ?? 0.18, o.h ?? 0.34, 0.1, 0.035, 0.85, 0.9), mats.main, [0, 0, 0], [0.04, 0, 0], 'shinPlate');
  if (mats.trim) {
    put(g, rboxGeo((o.w ?? 0.18) * 0.9, 0.035, 0.11, 0.012), mats.trim, [0, (o.h ?? 0.34) * 0.4, 0], [0, 0, 0], 'shinTrim');
    put(g, rboxGeo((o.w ?? 0.18) * 0.9, 0.035, 0.11, 0.012), mats.trim, [0, -(o.h ?? 0.34) * 0.4, 0], [0, 0, 0], 'shinTrim');
  }
  return g;
}

export function collar(parent, mats, o = {}) {
  const g = group(parent, [0, o.y ?? 0.86, 0], [0, 0, 0], 'collar');
  const n = o.count ?? 5;
  const rad = o.radius ?? 0.26;
  for (let i = 0; i < n; i++) {
    const a = (o.start ?? 0.4) + (i / (n - 1)) * (o.arc ?? 2.4) - (o.arc ?? 2.4) / 2;
    const p = group(g, [Math.sin(a) * rad, 0, Math.cos(a) * rad], [0, a, 0], 'collarPanel');
    p.rotation.x = -(o.flare ?? 0.22);
    const hh = (o.h ?? 0.3) * (o.asym ? 1 + Math.sin(i * 1.7) * 0.3 : 1);
    put(p, rboxGeo(o.w ?? 0.16, hh, o.t ?? 0.045, 0.02), mats.main, [0, hh / 2, 0], [0, 0, 0], 'collarBody');
    if (mats.trim) put(p, rboxGeo((o.w ?? 0.16) * 1.05, 0.03, (o.t ?? 0.045) * 1.4, 0.01), mats.trim, [0, hh, 0], [0, 0, 0], 'collarTrim');
  }
  return g;
}

export function chain(parent, mats, pts, linkR = 0.035) {
  const g = group(parent, [0, 0, 0], [0, 0, 0], 'chain');
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const t = put(g, torusGeo(linkR, linkR * 0.26, 6, 12), mats, [p[0], p[1], p[2]], [i % 2 ? 0 : Math.PI / 2, 0, i % 2 ? Math.PI / 2 : 0], 'link');
    t.castShadow = true;
  }
  return g;
}

/** Rivet row along a line — hardware that sells scale. */
export function rivets(parent, mat, o = {}) {
  const n = o.count ?? 4;
  const g = group(parent, o.pos || [0, 0, 0], o.rot || [0, 0, 0], 'rivets');
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    put(g, sphereGeo(o.r ?? 0.018, 8, 6), mat, [THREE.MathUtils.lerp(o.from ?? -0.1, o.to ?? 0.1, t), 0, 0], [0, 0, 0], 'rivet');
  }
  return g;
}

/** Spiky hair cluster from cones with varied tilt/length. */
export function spikes(parent, mat, o = {}) {
  const g = group(parent, o.pos || [0, 0, 0], o.rot || [0, 0, 0], 'spikeCluster');
  const n = o.count ?? 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (o.phase ?? 0);
    const r = o.radius ?? 0.16;
    const rr = r * (0.7 + Math.sin(i * 2.7) * 0.3);
    const len = (o.len ?? 0.28) * (0.7 + Math.abs(Math.sin(i * 1.9)) * 0.6);
    const sp = group(g, [Math.cos(a) * rr, (o.y ?? 0) + Math.sin(i * 1.3) * 0.03, Math.sin(a) * rr], [0, -a, 0], 'spike');
    sp.rotation.z = (o.spread ?? 0.5) * Math.cos(a);
    sp.rotation.x = (o.spread ?? 0.5) * Math.sin(a) + (o.backTilt ?? 0);
    put(sp, coneGeo(o.thick ?? 0.055, len, 5), mat, [0, len / 2, 0], [0, 0, 0], 'spikeCone');
    if (o.tipMat) put(sp, coneGeo((o.thick ?? 0.055) * 0.55, len * 0.35, 5), o.tipMat, [0, len * 0.82, 0], [0, 0, 0], 'spikeTip');
  }
  return g;
}

/** Extruded badge / emblem plate. */
export function badge(parent, mat, points, pos, rot = [0, 0, 0], scale = 1, depth = 0.03) {
  const geo = extrudeGeo(points.map(([x, y]) => [x * scale, y * scale]), depth, 0.006, 3);
  return put(parent, geo, mat, pos, rot, 'badge');
}
