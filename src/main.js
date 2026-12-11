/**
 * VANACLASHX — Stage 01: Character Design & 3D Modeling.
 * A model-room viewer for six original, rig-ready fighters. No gameplay,
 * no animation systems, no maps — only models, materials and presentation.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { BUILDERS } from './characters/index.js';
import './style.css';

/* --------------------------------------------------------------- renderer */
const canvas = document.getElementById('scene');
const shell = document.getElementById('canvasShell');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = makeBackdrop();
scene.fog = new THREE.Fog(0x0c0f17, 16, 34);

const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);
camera.position.set(0, 2.6, 8.5);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.minDistance = 1.2;
controls.maxDistance = 30;
controls.target.set(0, 1.8, 0);
controls.maxPolarAngle = Math.PI * 0.92;
controls.rotateSpeed = 0.85;

/* -------------------------------------------------------------- lighting */
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.42;

const hemi = new THREE.HemisphereLight(0xbfd4ff, 0x1a1622, 0.55);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xfff1dd, 2.35);
key.position.set(4.4, 7.2, 5.2);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 1;
key.shadow.camera.far = 24;
key.shadow.camera.left = -9;
key.shadow.camera.right = 9;
key.shadow.camera.top = 7;
key.shadow.camera.bottom = -2;
key.shadow.bias = -0.0006;
key.shadow.normalBias = 0.02;
scene.add(key);

const fill = new THREE.DirectionalLight(0x93b8ff, 0.85);
fill.position.set(-5.5, 3.4, 3.2);
scene.add(fill);

const rimA = new THREE.DirectionalLight(0x9a6bff, 2.2);
rimA.position.set(-2.8, 4.2, -5.4);
scene.add(rimA);

const rimB = new THREE.DirectionalLight(0x54d8ff, 1.5);
rimB.position.set(4.6, 2.6, -4.2);
scene.add(rimB);

const topSpot = new THREE.SpotLight(0xffffff, 18, 18, 0.62, 0.55, 1.4);
topSpot.position.set(0.4, 9.5, 2.6);
topSpot.target.position.set(0, 1.2, 0);
topSpot.castShadow = false;
scene.add(topSpot, topSpot.target);

/* --------------------------------------------------------------- studio */
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(80, 80),
  new THREE.MeshStandardMaterial({ color: 0x151924, roughness: 0.92, metalness: 0.08 }),
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
floor.position.y = -0.002;
scene.add(floor);

const stage = new THREE.Mesh(
  new THREE.CylinderGeometry(3.35, 3.5, 0.06, 64),
  new THREE.MeshStandardMaterial({ color: 0x1e2431, roughness: 0.7, metalness: 0.25 }),
);
stage.position.y = -0.03;
stage.receiveShadow = true;
stage.castShadow = false;
scene.add(stage);

const stageRing = new THREE.Mesh(
  new THREE.TorusGeometry(3.4, 0.014, 6, 120),
  new THREE.MeshBasicMaterial({ color: 0x51617f, toneMapped: false }),
);
stageRing.rotation.x = -Math.PI / 2;
stageRing.position.y = 0.006;
scene.add(stageRing);

const stageGlowRing = new THREE.Mesh(
  new THREE.TorusGeometry(2.9, 0.008, 6, 120),
  new THREE.MeshBasicMaterial({ color: 0x6f8cff, transparent: true, opacity: 0.55, toneMapped: false }),
);
stageGlowRing.rotation.x = -Math.PI / 2;
stageGlowRing.position.y = 0.006;
scene.add(stageGlowRing);

// soft gradient "cyc" backdrop behind the stage
const backdrop = new THREE.Mesh(
  new THREE.CylinderGeometry(17, 17, 22, 48, 1, true, Math.PI * 0.15, Math.PI * 1.7),
  new THREE.MeshBasicMaterial({ map: makeCycTexture(), transparent: true, depthWrite: false, side: THREE.BackSide, toneMapped: false }),
);
backdrop.position.y = 8;
scene.add(backdrop);

/* ------------------------------------------------------------- composer */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.55, 1.0);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* --------------------------------------------------------------- models */
const roster = [];
const lineup = new THREE.Group();
lineup.name = 'LINEUP';
scene.add(lineup);

BUILDERS.forEach((build) => {
  const holder = new THREE.Group();
  holder.name = 'HOLDER';
  const result = build();
  holder.add(result.root);
  holder.visible = false;
  lineup.add(holder);
  roster.push({ holder, ...result, spec: measure(result.root) });
});

let active = 0;
let mode = 'single'; // 'single' | 'lineup'
let turntable = false;

/* ------------------------------------------------------------------- UI */
const ui = {
  roster: document.getElementById('roster'),
  stageName: document.getElementById('stageName'),
  stageSub: document.getElementById('stageSub'),
  stageKicker: document.getElementById('stageKicker'),
  detailBody: document.getElementById('detailBody'),
  detailTag: document.getElementById('detailTag'),
  swatches: document.getElementById('swatches'),
  triCount: document.getElementById('triCount'),
  viewLabel: document.getElementById('viewLabel'),
  poseChip: document.getElementById('poseChip'),
  turntable: document.getElementById('turntableBtn'),
  reset: document.getElementById('resetBtn'),
};

function buildRosterUI() {
  ui.roster.innerHTML = roster
    .map((entry, i) => {
      const m = entry.meta;
      const grad = `linear-gradient(140deg, ${m.colors[0].hex}, ${m.colors[2].hex})`;
      return `
        <button class="roster-card${i === active ? ' active' : ''}" data-index="${i}">
          <div class="roster-thumb" style="background:${grad}">${m.name[0]}</div>
          <div class="roster-info">
            <h3>${m.name}</h3>
            <p>${m.title} · ${m.colors[0].name}</p>
          </div>
          <span class="roster-idx">${m.num}</span>
        </button>`;
    })
    .join('');
  ui.roster.querySelectorAll('.roster-card').forEach((btn) => {
    btn.addEventListener('click', () => select(Number(btn.dataset.index)));
  });
}

function fmt(n) {
  return n.toLocaleString('en-US');
}

function renderDetail() {
  const e = roster[active];
  const m = e.meta;
  ui.stageName.textContent = mode === 'lineup' ? 'ROSTER LINEUP' : m.name;
  ui.stageSub.textContent = mode === 'lineup'
    ? 'All six fighters · shared art direction check'
    : `${m.title} · ${m.colors.map((c) => c.name).join(' / ')}`;
  ui.stageKicker.textContent = mode === 'lineup' ? `Full roster · ${roster.length} fighters` : `Fighter ${m.num} / 06`;
  ui.detailTag.textContent = mode === 'lineup' ? 'ALL' : m.name;

  ui.swatches.innerHTML = (mode === 'lineup' ? roster[active].meta.colors : m.colors)
    .map((c) => `<span class="swatch"><i style="background:${c.hex}"></i>${c.name}</span>`)
    .join('');

  const mats = m.materials.map(([k, v]) => `<div class="mat-row"><span>${k}</span><span>${v}</span></div>`).join('');
  const notes = m.notes.map((n) => `<li>${n}</li>`).join('');
  const weapon = m.weapon;
  const wPoints = weapon.points.map((p) => `<li>${p}</li>`).join('');

  ui.detailBody.innerHTML = `
    <div class="detail-sec">
      <h4>Silhouette</h4>
      <p>${m.silhouette}</p>
    </div>
    <div class="detail-sec">
      <h4>Construction</h4>
      <ul>${notes}</ul>
    </div>
    <div class="weapon-box">
      <span class="tag">Weapon · modeled separately</span>
      <h4 style="margin-top:8px">${weapon.name}</h4>
      <p>${weapon.desc}</p>
      <ul style="margin:10px 0 0;padding-left:18px;color:#c9d1e3;font-size:13px;line-height:1.6">${wPoints}</ul>
    </div>
    <div class="detail-sec">
      <h4>Material breakdown</h4>
      ${mats}
    </div>
    <div class="detail-sec">
      <h4>Model spec</h4>
      <div class="mat-row"><span>Mesh objects</span><span>${fmt(e.spec.meshes)}</span></div>
      <div class="mat-row"><span>Triangles</span><span>${fmt(e.spec.tris)}</span></div>
      <div class="mat-row"><span>Height (units)</span><span>${e.spec.height.toFixed(2)}</span></div>
      <div class="mat-row"><span>Rig joints</span><span>${e.spec.joints}</span></div>
      <div class="mat-row"><span>Weapon mount</span><span>Right hand · wrist pivot</span></div>
    </div>`;
  ui.triCount.textContent = `${fmt(e.spec.tris)} tris`;
}

function measure(root) {
  let meshes = 0;
  let tris = 0;
  let joints = 0;
  root.traverse((o) => {
    if (o.isMesh && o.geometry) {
      meshes += 1;
      const g = o.geometry;
      const indexCount = g.index ? g.index.count : g.attributes.position.count;
      tris += Math.floor(indexCount / 3);
    }
    if (o.isGroup) joints += 1;
  });
  const box = new THREE.Box3().setFromObject(root);
  return { meshes, tris, joints, height: box.max.y - box.min.y, box };
}

/* ------------------------------------------------------------- camera rig */
const VIEWS = {
  front: { az: 0, el: 0.06, pad: 1.24 },
  side: { az: Math.PI / 2, el: 0.05, pad: 1.24 },
  back: { az: Math.PI, el: 0.06, pad: 1.24 },
  hero: { az: -0.62, el: 0.12, pad: 1.26 },
  weapon: { az: 0.55, el: 0.1, pad: 1.5, weapon: true },
};

let tween = null;
let currentView = 'front';

function cameraPoseFor(viewName, entry, forLineup = false) {
  const v = VIEWS[viewName] || VIEWS.front;
  const box = new THREE.Box3();
  if (forLineup) {
    box.setFromObject(lineup);
  } else if (v.weapon && entry.weapon) {
    box.setFromObject(entry.weapon);
  } else {
    box.setFromObject(entry.root);
  }
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const aspect = Math.max(0.5, camera.aspect);
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const fitH = size.y / (2 * Math.tan(fov / 2));
  const fitW = size.x / (2 * Math.tan(fov / 2) * aspect);
  let dist = Math.max(fitH, fitW) * v.pad;
  if (v.weapon) dist = Math.max(fitH, fitW, 0.6) * 1.12;
  if (forLineup) dist = Math.max(fitH, fitW) * 1.18;

  const az = v.az + (v.weapon ? 0.15 : 0);
  const el = v.el + (viewName === 'front' || viewName === 'back' ? 0.0 : 0);
  const dir = new THREE.Vector3(
    Math.sin(az) * Math.cos(el),
    Math.sin(el) + 0.06,
    Math.cos(az) * Math.cos(el),
  ).normalize();
  const target = center.clone();
  if (!v.weapon) target.y = box.min.y + size.y * 0.47;
  const pos = target.clone().add(dir.multiplyScalar(dist));
  return { pos, target };
}

function moveCamera(viewName, instant = false) {
  currentView = viewName;
  const pose = cameraPoseFor(viewName, roster[active], mode === 'lineup');
  if (instant) {
    camera.position.copy(pose.pos);
    controls.target.copy(pose.target);
    controls.update();
    tween = null;
  } else {
    tween = {
      t: 0,
      fromPos: camera.position.clone(),
      toPos: pose.pos,
      fromTarget: controls.target.clone(),
      toTarget: pose.target,
    };
  }
  document.querySelectorAll('.view-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === viewName);
  });
  const deg = Math.round(((VIEWS[viewName]?.az || 0) * 180) / Math.PI);
  const label = viewName === 'hero' ? 'THREE-QUARTER' : viewName === 'weapon' ? 'WEAPON DETAIL' : viewName.toUpperCase();
  ui.viewLabel.textContent = viewName === 'weapon' ? `${label}` : `${label} · ${deg}°`;
  ui.poseChip.textContent = viewName === 'weapon'
    ? 'Detail view · weapon modeled as its own object'
    : 'Pose · weapon ready, facing forward';
}

/* ------------------------------------------------------------- selection */
function select(index, view = 'front') {
  active = index;
  mode = 'single';
  lineup.children.forEach((h, i) => {
    h.visible = i === index;
    h.position.set(0, 0, 0);
    h.rotation.set(0, 0, 0);
  });
  roster[active].holder.rotation.set(0, 0, 0);
  const accent = roster[active].meta.colors[2].hex;
  rimA.color.set(accent);
  rimB.color.set(roster[active].meta.colors[0].hex);
  stageGlowRing.material.color.set(accent);
  document.querySelectorAll('.roster-card').forEach((c, i) => c.classList.toggle('active', i === active));
  renderDetail();
  moveCamera(view);
  turntable = false;
  updateTurntableUI();
}

function showLineup() {
  mode = 'lineup';
  lineup.children.forEach((h) => {
    h.visible = true;
    h.rotation.set(0, 0, 0);
  });
  const spacing = 2.75;
  lineup.children.forEach((h, i) => {
    h.position.set((i - (lineup.children.length - 1) / 2) * spacing, 0, 0);
  });
  renderDetail();
  moveCamera('front');
  turntable = false;
  updateTurntableUI();
}

function updateTurntableUI() {
  ui.turntable.textContent = turntable ? '⟳ Turntable: On' : '⟳ Turntable: Off';
  ui.turntable.classList.toggle('on', turntable);
}

/* --------------------------------------------------------------- events */
document.querySelectorAll('.view-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.view === 'lineup') {
      showLineup();
      return;
    }
    if (mode === 'lineup') {
      mode = 'single';
      lineup.children.forEach((h, i) => {
        h.visible = i === active;
        h.position.set(0, 0, 0);
      });
      renderDetail();
    }
    moveCamera(btn.dataset.view);
  });
});

ui.turntable.addEventListener('click', () => {
  turntable = !turntable;
  updateTurntableUI();
});

ui.reset.addEventListener('click', () => moveCamera('front'));

const exportBtn = document.getElementById('exportBtn');
if (exportBtn) {
  exportBtn.addEventListener('click', async () => {
    const entry = roster[active];
    const label = exportBtn.textContent;
    exportBtn.textContent = '⤓ Exporting…';
    exportBtn.disabled = true;
    try {
      const exporter = new GLTFExporter();
      const sceneRoot = new THREE.Group();
      const clone = entry.root.clone(true);
      clone.position.set(0, 0, 0);
      sceneRoot.add(clone);
      const buf = await exporter.parseAsync(sceneRoot, { binary: true, onlyVisible: false });
      const blob = new Blob([buf], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vanaclashx_${entry.meta.id}.glb`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      console.error(err);
      alert('Export failed in this browser — the live model is still intact.');
    } finally {
      exportBtn.textContent = label;
      exportBtn.disabled = false;
    }
  });
}

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement) return;
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '6') select(Number(k) - 1);
  else if (k === 'f') moveCamera('front');
  else if (k === 's') moveCamera('side');
  else if (k === 'b') moveCamera('back');
  else if (k === 'h') moveCamera('hero');
  else if (k === 'w') moveCamera('weapon');
  else if (k === 'l') showLineup();
  else if (k === 't') {
    turntable = !turntable;
    updateTurntableUI();
  }
});

/* ---------------------------------------------------------------- resize */
function resize() {
  const w = shell.clientWidth;
  const h = Math.max(420, Math.min(700, Math.round(w * 0.62)));
  renderer.setSize(w, h);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  bloom.resolution.set(w, h);
}
window.addEventListener('resize', resize);

/* ------------------------------------------------------------------ loop */
const clock = new THREE.Clock();
function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (tween) {
    tween.t = Math.min(1, tween.t + dt / 0.62);
    const e = 1 - Math.pow(1 - tween.t, 3);
    camera.position.lerpVectors(tween.fromPos, tween.toPos, e);
    controls.target.lerpVectors(tween.fromTarget, tween.toTarget, e);
    if (tween.t >= 1) tween = null;
  }
  if (turntable) {
    if (mode === 'lineup') {
      lineup.children.forEach((h, i) => (h.rotation.y += dt * 0.35));
    } else {
      roster[active].holder.rotation.y += dt * 0.4;
    }
  }
  stageGlowRing.material.opacity = 0.42 + Math.sin(performance.now() * 0.0012) * 0.1;
  controls.update();
  composer.render();
  requestAnimationFrame(animate);
}

/* ------------------------------------------------------------------ init */
buildRosterUI();
select(0, 'front');
resize();
moveCamera('front', true);
animate();

/* --------------------------------------------------------------- textures */
function makeBackdrop() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(512, 380, 40, 512, 420, 760);
  g.addColorStop(0, '#2c3550');
  g.addColorStop(0.38, '#1c2334');
  g.addColorStop(0.72, '#11151f');
  g.addColorStop(1, '#080a10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  // subtle horizontal studio band
  const lg = ctx.createLinearGradient(0, 0, 0, 1024);
  lg.addColorStop(0, 'rgba(255,255,255,0.03)');
  lg.addColorStop(0.5, 'rgba(0,0,0,0)');
  lg.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, 1024, 1024);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  return tex;
}

function makeCycTexture() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, 'rgba(90,110,160,0.0)');
  g.addColorStop(0.45, 'rgba(70,86,130,0.12)');
  g.addColorStop(0.78, 'rgba(40,50,78,0.30)');
  g.addColorStop(1, 'rgba(10,12,18,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
