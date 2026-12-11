# Vanaclashx — Art Direction Bible (Stage 01)

## 1. The look

A stylized, readable fighting-game roster built from chunky, rounded forms.
Silhouettes are designed to be identifiable at fighting-game distance; materials
are designed to hold up in an inspectable 3/4 close-up.

**Design pillars**

1. **Silhouette first.** Each fighter has one dominant shape idea (spiked crown,
   swept crest, slab shoulders, petal cloud, ice spire, hooded spike) plus one
   counter-shape (weapon, cape, coat tail, skirt) that breaks the outline.
2. **Chunky, not blocky.** Every form is a rounded, slightly tapered volume.
   No flat Roblox bricks, no unmodified cubes, no default humanoid template.
3. **Exaggerated extremities.** Hands and footwear are deliberately oversized;
   heads are larger than realistic; weapons are larger than the character.
4. **Layer everything.** Clothing reads as layers: undershirt → vest → jacket →
   harness → belt → tails. Armor reads as plates bolted over padding.
5. **Glow is a material, not a filter.** Emissive surfaces are small, purposeful
   and localized: eyes, energy cores, edge filaments, runes, chamber interiors.

## 2. Shared construction standards

Every character model contains:

- a simplified modeled head: one cranium volume, one tapered jaw, single-piece
  ears, a soft button nose, graphic eyes (white shape + iris + pupil + one
  highlight), bold brows and a single drawn mouth line. No lid, lash, socket or
  lip plates — the face stays legible at thumbnail size and in profile;
- individualized hair: base mass, silhouette-defining strands or shards,
  fringe, sideburns/nape, accessories;
- torso with individualized clothing layers and closure details;
- arms with shoulder, elbow and wrist pivots; hands modeled with palm, knuckle
  ridge, four two-joint fingers, a thumb and nails; gloves, cuffs and plating;
- legs with hip, knee and ankle pivots, layered trousers/wraps, knee and shin
  guards;
- footwear with outsole, welt, upper, toe box, toe cap, heel counter, collar,
  tongue, laces/straps and hardware;
- unique accessories (goggles, earrings, crystals, flowers, chains, badges…);
- a weapon modeled as a separate object with its own grip, guard, detailing and
  emissive components.

## 3. Archetype sheet

| Fighter | Shape idea | Counter-shape | Face | Hair | Weapon language |
|---|---|---|---|---|---|
| Rift | spiked crown + oversized asymmetric jacket | massive hooked cleaver | sharp eyes, smirk, cheek scar, ear hardware | messy violet spikes, long fringe | machined, exposed core, cyan edge |
| Volt | stacked sportswear + high-tops | twin pistols held wide | bright grin, freckles, goggles | swept cream crest, shaved sides, blue streak | compact, coil chambers, muzzle brakes |
| Bastion | slab shoulders + apron mass | maul above the shoulder | square jaw, scowl, scar, welding goggles | shaved sides, high flat-top | cast industrial maul, orange plasma |
| Bloom | petal cloud head + flared skirt | tall flower staff | soft smile, freckles, blush | cherry-pink curls, leaves, flower crown | living wood, layered petals, dew |
| Frost | tall coat + ice spire | long crystal lance | cool smirk, frost mark, sharp liner | crystalline crown, silver streaks | silver ferrules, transmissive crystal |
| Shade | hooded spike + half-cape | twin crescents | glowing eyes, cloth mask | dark strands escaping hood | blackened steel, magenta edge, amethyst |

## 4. Palettes

Each palette is anchored by one saturated hero color, one deep neutral, one
metal and one emissive accent, with a supporting mid-tone so forms separate.

- **RIFT** `#6c3fd0` · `#17131f` · `#4fdcff` · `#a682ff`
- **VOLT** `#ffcf33` · `#f5f7fb` · `#2a8cff` · `#23262f`
- **BASTION** `#c4392f` · `#33363e` · `#ff8a2b` · `#8b929e`
- **BLOOM** `#ff7fc0` · `#4fbf6a` · `#fff4fa` · `#7a4b2c`
- **FROST** `#a8e6ff` · `#f2fbff` · `#b9c4d4` · `#4a7fb5`
- **SHADE** `#0f0d14` · `#2c1a40` · `#c74bff` · `#7b5b9e`

## 5. Material rules

| Family | Use | Roughness | Notes |
|---|---|---|---|
| Woven fabric | jackets, tees, coats, skirts | 0.86–0.95 | procedural weave bump, never shiny |
| Leather | belts, straps, gloves, boots | 0.52–0.72 | grain bump, slight sheen |
| Brushed metal | blades, plates, ferrules | 0.18–0.38 | low roughness, environment reflections |
| Painted alloy | armor, weapon shells | 0.3–0.5 | clear coat, metalness ≈ 0.3 |
| Molded plastic | petals, accents, visors | 0.2–0.35 | clear coat, no metalness |
| Rubber | soles, grips, cables | 0.95 | matte, dark |
| Glass | lenses, canisters, dew | 0.03–0.08 | transmission, thickness, attenuation |
| Crystal | shards, spear head, gems | 0.1–0.16 | transmission + iridescence |
| Emissive | cores, edges, eyes, runes | — | bloom-thresholded, used sparingly |

## 6. Presentation

- Neutral studio: cool gradient cyclorama, dark tapered stage disc with a subtle
  glowing rim, soft contact shadow.
- Three-point lighting plus two colored rims sampled from each character palette.
- ACES tone mapping, subtle bloom only on emissive materials.
- Camera presets: front (0°), side (90°), back (180°), three-quarter (−35°),
  weapon detail.
- Poses are static and readable: weapon in hand, arms clear of the torso,
  no animation systems present.

## 7. Do / don't

- **Do** vary proportions aggressively between characters.
- **Do** keep faces readable with clear light/dark separation around the eyes.
- **Do** build faces from few, confident shapes: two skull volumes, one nose,
  one eye shape per side, one brow, one mouth line. Character identity comes from
  brows, mouth curve and headwear — not from stacked micro-detail.
- **Don't** add eyelid plates, lash strips, brows-as-slabs, lip volumes, nostrils
  or freckle speckle. If a feature needs more than one shape, cut it.
- **Do** add layered hardware: rivets, stitching, buckles, vents, cables.
- **Do** keep emissive areas small and meaningful.
- **Don't** reuse one body with different accessories.
- **Don't** make everything glossy plastic; cloth must read as cloth.
- **Don't** add gameplay, animation, maps or menus in this stage.
