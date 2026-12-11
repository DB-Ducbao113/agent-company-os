---
name: 3d-environment-artist
description: Create dimensioned, editable 3D rooms, interiors, buildings, exhibitions, garages and procedural environment scenes. Use for real-scale spatial layout, modular architecture, furniture/blocking, materials, lighting and camera-ready Blender scenes or glTF exports; preserve source dimensions, asset licenses and navigation clearance.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# 3D environment artist — rooms and spatial environments

**Boundary:** UI/UX Gate 3 controls concept, story, references and prototype.
This skill produces the **actual environment** at Gate 5. For image-derived
geometry, scans, vehicle imports, UV repair or existing 3D model adaptation,
use [`3d-reconstruction-specialist`](../3d-reconstruction-specialist/SKILL.md)
instead. For cinematic rendering use
[`3d-cinematic-production`](../3d-cinematic-production/SKILL.md); for independent
geometry and performance QA use the QA-owned skill.

## Production workflow

1. **Measure first.** Record units (meters by default), scale, origin,
   axis convention and physical dimensions (length, width, height, wall
   thickness, door/window dimensions, safety clearance). Treat reference
   images as proportions unless a scale reference is supplied; label
   guessed dimensions as assumptions.
2. **Build a readable scene graph.** Separate `Architecture`, `Furniture`,
   `Lights`, `Cameras` and optional environment FX in named collections.
   Model room envelope, deliberate wall openings, trim/floor, materials,
   collision/clearance zones and only the assets required by the brief.
   Prefer linked/instanced repeated assets and Geometry Nodes for procedural
   variation. Prevent duplicate geometry at same face, negative scale,
   nonmanifold seams where watertightness is required and floating props.
3. **Stage lighting and views.** Establish practical/key/fill light ratios,
   camera height, lens/FOV, interior exposure, shadows and reflections.
   Render a clay/blockout proof before spending time on high-poly detail.
4. **Plan asset delivery.** Keep `.blend` as an editable source and export a
   separate `.glb`/`.gltf` when runtime integration requires it. Track
   modifiers, material parity, UVs, relative paths, textures, mesh counts,
   triangle counts, units and orientation. Blender-only procedural shaders
   may need PBR baking before glTF export. Use external glTF validation and
   a target renderer, not only successful exporter exit status.
5. **QA spatial behavior.** Compare measured bounding boxes with design,
   inspect all door/window openings and cross-sections, collision and path
   clearance, camera clipping, face winding and normal direction, leaks at
   corners, furniture pivots and light bleeding. Render labeled angles
   including top/front/side/interior and a tight closeup.
6. **Rights and reproducibility.** Record license, creator, origin and
   redistribution status for EVERY imported model, texture or HDRI. A public
   download is not an unrestricted license. Do not fetch assets from other
   sites or distribute private models without authority.

For dimension and export details read [room and realtime delivery](references/room-and-realtime-delivery.md).

## Verified reusable Blender room generator

The original, dependency-free Blender Python script in
[`scripts/build_room.py`](scripts/build_room.py) builds a dimensioned modular
interior with a doorway, window, furniture placeholders, lights, a keyed
camera and optional local GLB/preview. It does **not** recreate an exact
photoreal room or invent architectural survey accuracy.

```sh
blender --background --factory-startup --python-exit-code 2 --python \
  skills-it/skills/3d-environment-artist/scripts/build_room.py -- \
  --width 6 --depth 8 --height 3.2 \
  --output /absolute/authorized/location/room.blend
```

By default outputs must not already exist, and the script does not load or
download external models. Run its smoke in a disposable QA root. Input
dimensions are strictly validated. Output `.blend` is editable and supplies
the scene for the cinematics skill; new production assets require visual QA.

## Detailed architectural-art demonstration (review-grade)

For a substantially more detailed **stylized** showroom, use the original
[`scripts/build_showroom.py`](scripts/build_showroom.py): a 10 × 14 × 4.6 m
editorial gallery with modular wall cladding, ceiling battens, custom
exhibition sculpture, a lounge, foliage, wayfinding, six cameras, controlled
lighting and an animated dolly. The scene generates its own geometry and
Principled materials without downloading textures or third-party models.

```sh
blender --background --factory-startup --python-exit-code 3 \
  --python skills-it/skills/3d-environment-artist/scripts/build_showroom.py -- \
  --output /absolute/review/monolith.blend \
  --glb /absolute/review/monolith.glb \
  --manifest /absolute/review/scene.json
```

The `.blend` and exported `.glb` can differ in Blender-specific procedural
features; inspect the exported GLB, preserve the source and run in-engine QA
before representing web playback as verified. The scene is a visual art demo,
not a building survey, CAD/BIM deliverable, physically accurate glass system,
or a photoreal architectural commission.

### Deliverables

Provide a room/scene brief with units and measured constraints; editable
source; architecture collection map; camera and lighting manifest; provenance
ledger; export list; baseline and revised screenshots; performance budgets
and deviations. Record what is blocked by unavailable renderer/GPU/third-party
asset or missing dimensions.

### References

- [Blender geometry nodes and procedural modelling](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/introduction.html)
- [Blender glTF export](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)
- [Blender Python API](https://docs.blender.org/api/current/)
- [Khronos glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html)
- [Creative Commons BY 4.0 attribution](https://creativecommons.org/licenses/by/4.0/deed.en)
