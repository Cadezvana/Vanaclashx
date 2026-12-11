# VANACLASHX

**Stage 01 — Character Design & 3D Modeling**

A live 3D model room for six original fighters designed for a stylized multiplayer
fighting game. This stage is *only* about characters, weapons, materials and
presentation: there is no movement system, no camera gameplay, no maps, no menus
with gameplay, and no character animation.

> Run it: `npm install` then `npm run dev` → open the served URL.

---

## What this is

Vanaclashx is a real-time **Three.js** model viewer. Every fighter is built from
**actual 3D geometry** (no image substitutes, no billboards): modeled head, face,
hair, torso, arms with articulated hands, legs, footwear, layered clothing,
accessories and a separately modeled weapon. Every character is parented to a
named joint hierarchy so it can be rigged and animated in a later stage.

The art direction is a **polished blocky-stylized humanoid** look inspired by
Roblox *Phighting*-style fighters: rounded chunky volumes, expressive faces,
oversized silhouettes, exaggerated hands and footwear, thick cloth layering and
oversized weapons with exposed energy components.

## The roster

| # | Fighter | Role / title | Palette | Weapon |
|---|---------|--------------|---------|--------|
| 01 | **RIFT** | Riftblade | purple · black · electric blue | oversized energy cleaver |
| 02 | **VOLT** | Stormpairs | yellow · white · electric blue | twin electric pistols |
| 03 | **BASTION** | Quakebreaker | red · charcoal · orange | plasma maul |
| 04 | **BLOOM** | Petalbloom | pink · green · white | living flower staff |
| 05 | **FROST** | Glacierlance | ice blue · white · silver | crystal ice spear |
| 06 | **SHADE** | Umbralfangs | black · dark purple · magenta | paired curved shadow blades |

Each fighter was designed with a distinct silhouette:

- **RIFT** — tall, narrow-hipped, top-heavy: huge asymmetric jacket, belled left
  sleeve, messy spiked hair, blade sweeping wide to the right.
- **VOLT** — compact and springy: cropped bomber, high-tops, swept crest, goggles,
  two pistols held wide.
- **BASTION** — the widest: small head, slab trapezius, three-plate pauldrons,
  welded chest carapace, maul resting above the shoulder.
- **BLOOM** — soft and airy: cloud of botanical curls, flower crown, leaf capelet,
  flared petal skirt, bloom on a tall staff.
- **FROST** — the tallest and leanest: long coat, high collar, crystalline crown,
  silver hardware, translucent spear head.
- **SHADE** — a hooded spike: peaked cowl, half-cape, bandaged arm, ragged layers,
  twin crescents flaring like wings.

## In the app

- **Front / Side / Back / ¾ Hero** camera presets for full model inspection.
- **Weapon** close-up (each weapon is its own scene-graph object, not part of the
  body mesh).
- **Lineup** mode showing all six side by side for art-direction consistency.
- **Turntable** toggle for inspection only (the model is not animated).
- **Export GLB** to download the currently displayed character + weapon as a
  binary glTF asset.
- Orbit / zoom / pan, keyboard shortcuts (`1`–`6`, `F`, `S`, `B`, `H`, `W`, `L`, `T`).

## Technical structure

```
src/
  main.js                 scene, studio lighting, bloom, cameras, UI, GLB export
  lib/
    parts.js              geometry vocabulary (rounded boxes, tapered limbs,
                          crystal shards, extruded silhouettes, tubes, mirroring)
    materials.js          fabric / leather / metal / paint / plastic / glass /
                          crystal / wood / emissive material factory with
                          procedural weave, grain, brushed-metal textures
    humanoid.js           rig scaffolding: named joints, modeled head and face,
                          articulated hands, sculpted boots, weapon grip solve
    silhouette.js         costume vocabulary: belts, straps, collars, pauldrons,
                          capes, cloth panels, skirts, knee/shin guards, chains
  characters/             one module per fighter (permanent roster)
    rift.js  volt.js  bastion.js  bloom.js  frost.js  shade.js
    index.js              roster registry
  weapons/                one module per weapon
    riftblade.js  stormpistols.js  quakebreaker.js
    petalbloom.js  glacierlance.js  umbralfangs.js
tools/
  audit.mjs               headless build + rig/proportion/triangle validation
  render.mjs              CPU preview renders (front/side/back/hero/weapon)
  sheet.mjs               contact-sheet compositor for the preview renders
```

### Rig-ready hierarchy

Every character uses the same named joint contract, so a future rig/animation
stage can target it directly:

```
ROOT
└─ hips
   ├─ spine → chest → neck → head
   │    ├─ shoulder.L → elbow.L → wrist.L → hand.L → weaponMount.L
   │    └─ shoulder.R → elbow.R → wrist.R → hand.R → weaponMount.R
   ├─ hip.L → knee.L → ankle.L → foot.L
   └─ hip.R → knee.R → ankle.R → foot.R
```

Weapons are parented to `weaponMount.R` (or both mounts for dual wield) and their
grips are solved so the modeled fist wraps the shaft. Weapons are built along
their own local axis and can be detached, duplicated or re-parented.

### Material families

Cloth is matte woven canvas with procedural bump; leather is grained; metals are
brushed with low roughness; armor uses clear-coated painted alloy; boots and
trims use rubber/plastic; energy cores, runes and eyes are emissive and are the
only surfaces that bloom. Crystal and glass use physical transmission with
attenuation, so they read as translucent rather than plastic.

## Validation

```bash
npm run audit      # builds all six models headlessly, checks rig joints,
                   # finite vertices, materials, proportions, weapon size
npm run previews   # CPU-renders front/side/back/hero/weapon sheets to /tmp/preview
npm run build      # production web build
```

`npm run audit` must report `All six models built cleanly.`

## Reference sheet

![Roster QA sheet](docs/preview/roster-sheet.png)

Offline CPU-raster QA contact sheet (front / side / back / hero per fighter). It exists to check
silhouette, proportion and palette only — it ignores transparency, metalness and bloom, so the
real app is always the reference for material quality.

![Face study](docs/preview/faces.png)

Faces are built from few, confident shapes — two skull volumes, one button nose, one eye shape per
side (white + iris + pupil + single highlight), one bold brow, one drawn mouth line. Identity comes
from brow angle, mouth curve and headwear, not from stacked micro-detail.

## Stage scope

Included: character design, 3D modeling, weapons, materials, presentation and
model export.
Explicitly not included in this stage: animation, movement, camera systems,
gameplay, maps, menus.

The roster files under `src/characters/` and `src/weapons/` are the **permanent
roster** for the next development stage — treat them as source of truth.
