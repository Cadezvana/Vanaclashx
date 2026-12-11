/**
 * Vanaclashx — material library.
 * Real material differentiation: woven cloth, grained leather, brushed metal,
 * painted alloy, glossy plastic, transmissive glass/crystal, and emissive energy.
 * Procedural textures are generated once and shared; colors stay per-character.
 */
import * as THREE from 'three';

const HAS_DOM = typeof document !== 'undefined';
const texCache = new Map();

function canvas(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

/** Tileable grayscale bump/noise texture drawn with a callback on the 2D ctx. */
function makeTexture(key, size, draw, { repeat = 3, srgb = false } = {}) {
  if (!HAS_DOM) return null;
  if (texCache.has(key)) return texCache.get(key);
  const c = canvas(size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  draw(ctx, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  return t;
}

function grain(ctx, size, amount = 0.14, count = 2400) {
  for (let i = 0; i < count; i++) {
    const v = 128 + (Math.random() - 0.5) * 255 * amount;
    ctx.fillStyle = `rgba(${v},${v},${v},0.5)`;
    const s = Math.random() * 2.4 + 0.4;
    ctx.fillRect(Math.random() * size, Math.random() * size, s, s);
  }
}

const weaveTex = () =>
  makeTexture('weave', 256, (ctx, s) => {
    for (let y = 0; y < s; y += 4) {
      for (let x = 0; x < s; x += 4) {
        const on = ((x / 4 + y / 4) % 2) < 1;
        ctx.fillStyle = on ? 'rgba(150,150,150,0.35)' : 'rgba(110,110,110,0.3)';
        ctx.fillRect(x, y, 4, 4);
      }
    }
    grain(ctx, s, 0.18, 1200);
  }, { repeat: 7 });

const denimTex = () =>
  makeTexture('denim', 256, (ctx, s) => {
    for (let y = 0; y < s; y += 3) {
      ctx.strokeStyle = y % 6 === 0 ? 'rgba(160,160,160,0.35)' : 'rgba(105,105,105,0.3)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y + (Math.random() - 0.5) * 2);
      ctx.stroke();
    }
    grain(ctx, s, 0.2, 1500);
  }, { repeat: 8 });

const leatherTex = () =>
  makeTexture('leather', 256, (ctx, s) => {
    for (let i = 0; i < 2600; i++) {
      const r = Math.random() * 3 + 0.6;
      const v = 128 + (Math.random() - 0.5) * 90;
      ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
      ctx.beginPath();
      ctx.arc(Math.random() * s, Math.random() * s, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { repeat: 5 });

const brushedTex = () =>
  makeTexture('brushed', 256, (ctx, s) => {
    for (let i = 0; i < 700; i++) {
      const y = Math.random() * s;
      ctx.strokeStyle = `rgba(${Math.random() > 0.5 ? 165 : 95},${Math.random() > 0.5 ? 165 : 95},${Math.random() > 0.5 ? 165 : 95},0.22)`;
      ctx.lineWidth = Math.random() * 1.3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y + (Math.random() - 0.5) * 3);
      ctx.stroke();
    }
  }, { repeat: 4 });

const plateTex = () =>
  makeTexture('plate', 256, (ctx, s) => {
    grain(ctx, s, 0.1, 1500);
    ctx.strokeStyle = 'rgba(70,70,70,0.4)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo((s / 4) * i, 0);
      ctx.lineTo((s / 4) * i, s);
      ctx.stroke();
    }
  }, { repeat: 3 });

const woodTex = () =>
  makeTexture('wood', 256, (ctx, s) => {
    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = `rgba(${90 + Math.random() * 40},${60 + Math.random() * 30},30,0.32)`;
      ctx.lineWidth = Math.random() * 3 + 0.6;
      const y = Math.random() * s;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * 0.3, y + (Math.random() - 0.5) * 14, s * 0.7, y + (Math.random() - 0.5) * 14, s, y);
      ctx.stroke();
    }
  }, { repeat: 2 });

const scalesTex = () =>
  makeTexture('scales', 256, (ctx, s) => {
    const step = 22;
    for (let y = 0; y < s + step; y += step * 0.7) {
      for (let x = 0; x < s + step; x += step) {
        ctx.beginPath();
        ctx.arc(x + ((Math.round(y / (step * 0.7)) % 2) * step) / 2, y, step * 0.55, 0.1, Math.PI - 0.1);
        ctx.strokeStyle = 'rgba(80,80,80,0.5)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
  }, { repeat: 4 });

function withTex(mat, tex, kind = 'bump', strength = 0.6) {
  if (!tex) return mat;
  if (kind === 'bump') {
    mat.bumpMap = tex;
    mat.bumpScale = strength;
  } else {
    mat.roughnessMap = tex;
  }
  return mat;
}

/* ---------------------------------------------------------- material makers */

export function fabric(color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color, roughness: opts.roughness ?? 0.92, metalness: 0,
  });
  withTex(m, opts.denim ? denimTex() : weaveTex(), 'bump', opts.bump ?? 0.045);
  m.userData.family = 'woven fabric';
  return m;
}

export function leather(color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color, roughness: opts.roughness ?? 0.58, metalness: 0.04,
  });
  withTex(m, leatherTex(), 'bump', opts.bump ?? 0.05);
  m.userData.family = 'leather';
  return m;
}

export function metal(color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color, roughness: opts.roughness ?? 0.32, metalness: opts.metalness ?? 0.92,
  });
  withTex(m, opts.plate ? plateTex() : brushedTex(), 'roughness');
  m.envMapIntensity = opts.env ?? 1.1;
  m.userData.family = 'metal';
  return m;
}

export function paint(color, opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: opts.roughness ?? 0.42, metalness: opts.metalness ?? 0.35,
    clearcoat: opts.clearcoat ?? 0.55, clearcoatRoughness: 0.35,
  });
  m.userData.family = 'painted alloy';
  return m;
}

export function plastic(color, opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: opts.roughness ?? 0.24, metalness: 0,
    clearcoat: opts.clearcoat ?? 0.8, clearcoatRoughness: 0.18,
  });
  m.userData.family = 'molded plastic';
  return m;
}

export function rubber(color = 0x22242c, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color, roughness: opts.roughness ?? 0.95, metalness: 0,
  });
  m.userData.family = 'rubber';
  return m;
}

export function glass(color = 0xbfe6ff, opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: opts.roughness ?? 0.05, metalness: 0, transmission: opts.transmission ?? 0.92, thickness: opts.thickness ?? 0.25,
    ior: 1.46, transparent: true, opacity: 1, envMapIntensity: 1.4,
    attenuationColor: new THREE.Color(color), attenuationDistance: 1.2,
  });
  m.userData.family = 'glass';
  return m;
}

export function crystal(color = 0x9fdcff, opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: opts.roughness ?? 0.16, metalness: 0.05,
    transmission: opts.transmission ?? 0.65, thickness: 0.4, ior: 1.6,
    iridescence: opts.iridescence ?? 0.35, iridescenceIOR: 1.3,
    transparent: true, clearcoat: 0.9, clearcoatRoughness: 0.06,
    attenuationColor: new THREE.Color(color), attenuationDistance: 0.9,
    emissive: new THREE.Color(opts.emissive ?? color), emissiveIntensity: opts.glow ?? 0.18,
  });
  m.userData.family = 'crystal';
  return m;
}

export function energy(color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color: 0x000000, emissive: new THREE.Color(color),
    emissiveIntensity: opts.intensity ?? 2.6, roughness: 0.4, metalness: 0,
    toneMapped: true,
  });
  m.userData.family = 'energy emissive';
  return m;
}

export function skin(color, opts = {}) {
  const m = new THREE.MeshStandardMaterial({
    color, roughness: opts.roughness ?? 0.62, metalness: 0.02,
  });
  m.userData.family = 'skin';
  return m;
}

export function hair(color, opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: opts.roughness ?? 0.5, metalness: 0.04,
    sheen: 0.7, sheenColor: new THREE.Color(opts.sheen ?? 0xffffff),
    sheenRoughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4,
  });
  m.userData.family = 'hair';
  return m;
}

export function eyeWhite() {
  return new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.22, metalness: 0 });
}

export function glowBasic(color) {
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
  m.userData.family = 'emissive core';
  return m;
}

export function wood(color = 0x6c4426, opts = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.78, metalness: 0 });
  withTex(m, woodTex(), 'bump', 0.03);
  m.userData.family = 'wood';
  return m;
}
