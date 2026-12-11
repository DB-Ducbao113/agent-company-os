---
name: 3d-character-artist
description: Model and art-direct original editable 3D humanoids or creatures for games, product mascots, cinematics and virtual worlds. Use for character silhouette, proportion/anatomy references, face/eyes, hair and grooming, costumes and props, material/UV design, front-side-back turnaround views and verified model provenance; pair with 3d-character-rigger for skeleton, skin weights and facial movement.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

`ui-ux-design` Gate 3 owns the character brief; QA Gate 7 checks the result.

# 3D character artist — sculpt, materials, identity and design fidelity

**Not interchangeable with** `3d-environment-artist` (rooms),
`3d-reconstruction-specialist` (repair/import provided assets),
`3d-character-rigger` (skeleton/animation), or `direct-video` (creative shot
story). A user asking to build a new humanoid needs a character brief and a
character-artist specialization; a user asking to retarget a supplied humanoid
may need only reconstruction + rigging, not a new original model.

## Mandatory inputs

1. Subject: human/stylized human/animal/creature, age bracket if necessary,
   illustration versus measured anatomical realism. Do not infer a real
   individual's identity or build an unauthorized replica of a private person.
2. Visual style: proportions, reference turnaround, silhouette, facial
   language, clothing and accessory layer requirements. Disclose assumed
   proportions rather than representing procedural art as real measurements.
3. Target: still images, Blender film, GLB/Three.js/Unity/Unreal, mobile tier,
   intended character height, polygon/texture budgets and LOD strategy.
4. Rigging handoff: neutral pose, symmetric vertex construction, consistent
   mirror naming, topology at joints, detached/skin-bound accessories, facial
   morph groups and source mesh history.
5. Rights: every downloaded mesh, scanned face, stock photo, hair/skin
   texture, motion reference, font and clothing logo needs provenance/license
   before reuse or redistribution. Publicly visible ≠ public domain.

## Model process

- Sculpt body/head and face from a reference-backed proportional skeleton;
  inspect front/profile/back and 3/4 orthographic-like views, not hero alone.
- Favor edge loops surrounding the mouth, eyelids and major joints if
  deformation is required; eliminate nonmanifold artifacts, backface issues,
  floating geometry and intersecting cloth at poses before calling ready.
- Design hair as carefully authored geometry/curves or licensed groomed
  assets. Procedural clumps are appropriate for stylized figures but not
  evidence of strand grooming or physics simulation.
- Document surface rendering: albedo/base color, physically plausible
  roughness, subsurface scattering where relevant, normal/height and
  anisotropy where supported; exporter may require texture baking.
- Keep source `.blend` editable and glTF/GLB separately audited. Verify
  exact target-device lighting and shader compatibility; a Blender EEVEE
  screenshot is not evidence of Three.js parity or 60fps game readiness.

## Locally executed original demonstration

[`scripts/build_nova.py`](scripts/build_nova.py) creates **NOVA-07**, a
non-photoreal original near-future field navigator, in Blender 5.3 without
asset downloads or installed third-party add-ons:

```sh
blender -b --factory-startup --python-exit-code 3 \
  --python skills-it/skills/3d-character-artist/scripts/build_nova.py -- \
  --output /absolute/review/NOVA-base.blend \
  --manifest /absolute/review/base-manifest.json
```

The generator creates a complete humanoid costume/face/hair/props/studio,
23 authored FK armature bones, **125 skinned meshes** and **10 eye morph
meshes** after V4 owner corrections. Archived V3 evidence remains at
127 meshes and 8 morphs. The companion `3d-character-rigger/scripts/animate_nova.py` adds
independently keyed gesture/motion and exports a character-only GLB.
[`scripts/render_nova_review.py`](scripts/render_nova_review.py) renders
eight distinct real EEVEE views (hero, greeting, portrait, profile, back,
equipment, blink and reopened eyes) from the saved scene, never overwriting
existing images. V4 removes the two spherical cheek defects, centers the
earpiece and shows an open → closed → reopened blink.

**Verified demo limits:** this is a *stylized* sculpt with procedural hair
clumps, simplified facial and hand anatomy and material colors. It does NOT
claim scan-level skin, full FACS facial controls, realistic strand hair,
simulation-ready clothing, 4K texture atlases, facial likeness to a real
person or AAA film/game production readiness. Any such need must be a
separately scoped skill upgrade and QA test.

## Sources

- [Blender 5.3 — Animation and Rigging](https://docs.blender.org/manual/en/latest/animation/)
- [Blender 5.3 — Shape Keys](https://docs.blender.org/manual/en/5.3/animation/shape_keys/workflow.html)
- [Khronos glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html)
- [Blender glTF export](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)
