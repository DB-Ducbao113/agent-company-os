---
name: 3d-scene-qa
description: Independently evaluate 3D geometry and environment scenes, interactive models and rendered animations for scale, topology, materials, camera continuity, render correctness, glTF export parity, licensing, accessibility and device performance. Use for release-quality 3D room, product scene, flythrough or cinematic acceptance at QA Gate 7.
---

> Agent Company OS unified policy: this is a specialist owned by `qa-tester` (Gate 7). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# 3D scene QA — independent environment and cinematic evaluation

This skill is an independent checker, **not the same execution** as the
artist/renderer that authored the model. Use the real source and exported
artifact hashes, camera frames, platform and scene brief; the worker must not
invent rendered output, decode success, performance data or review approval.

## Verification matrix

1. **Model geometry:** verify declared meter scale and axis, dimensions and
   nonzero face areas, missing normals/UVs, degenerate triangles, manifold
   constraints where applicable, transform/pivot parity and overlap/occlusion.
   A quick glTF structural audit is **not** watertightness or lighting proof.
2. **Room and interaction:** check door/window clearance, visibility from
   required views, furniture collisions, ceiling/wall occlusion, nav path,
   camera inside/outside walls and lighting artifacts. Use different cameras
   including top/front/side/interior, not only the composition hero angle.
3. **Materials and asset integrity:** compare Blender/Unreal source to actual
   Three.js/target-engine loading; validate texture availability, UV seams,
   roughness/metallic intent, normal maps, transparency, extension support,
   external-asset copyright and redistribution status.
4. **Motion and video:** check requested fps, frame count, duration, missing
   or black frames, camera clipping, jitter, motion path, cuts, reflections,
   audio sync and final encoded video. At least inspect first, middle,
   transition and last frames; play the complete clip with sound at speed.
5. **Performance and safety:** record measured device, resolution, frame times,
   GPU/CPU load, memory, GLB and texture sizes, mobile/browser fallbacks,
   `prefers-reduced-motion` and WebGL context loss. Never infer 60fps from an
   offline Blender render or a powerful desktop alone.
6. **Acceptance:** map every criterion to exact evidence files/revision.
   Classify `PASS`, `FAIL`, `BLOCKED` and `NOT_RUN` separately and supply
   reproducible defects to Developer/artist. Gate 7 retains final verification
   authority; a screenshot set cannot prove interactive behavior.

Use [the independently graded 3D scenario matrix](references/scenario-matrix.md)
for the requested artifact class and reproduce visual defects with hashes.

For the local `MONOLITH` evaluation scene, the no-network
[`scripts/audit_gallery.py`](scripts/audit_gallery.py) checks the actual
GLB's exported cameras/sculpture animation, all five shot files and 96 frame
hashes, plus the H.264/MP4 decoder receipt. It deliberately reports
`...USER_VISUAL_APPROVAL_PENDING`: machine-readable geometry and media checks
cannot establish realistic material response, artistic composition, physical
safe passage, mobile GPU performance or owner signoff.

For a **rigged character**, use the original
[`scripts/audit_nova.py`](scripts/audit_nova.py) on an actual Blender source
and its glTF export: it checks per-vertex normalization, armature links,
pose bone movement and mesh deformation, Blink shape-key activation, glTF
`skins`, `inverseBindMatrices`, `JOINTS_0`/`WEIGHTS_0`, morph targets and
animation channels. It separately checks seven original rendered stills,
the 96-frame manifest and a native decoded H.264 MP4 receipt. A successful
mechanical audit is **not** human art approval, physically realistic anatomy,
robust IK/retargeting or mobile/browser game-readiness.

For owner feedback on the humanoid, run `audit_nova.py --revision v4`
to assert the removed cheek spheres, earpiece alignment to the ear center,
angular right elbow, and Blink closed at frame 14 / reopened at 17 and 96.
`--revision v3` continues to validate the archived original artifacts.

For the softer chibi character alternatives, run
[`scripts/audit_chibi.py`](scripts/audit_chibi.py) with `--style plush` or
`--style collectible`. It validates the actual Blender-evaluated shape-key
geometry (not potentially stale `mesh.vertices`), every weight group, the
23-bone deforming armature, a non-occluding wave, reopened Blink, eight
checksummed EEVEE views and the exported GLB skin/animation channels. The
macOS H.264 decoder independently verifies an encoded movie. Passing this
check does **not** grant visual art approval or establish mobile WebGL FPS.

Use the existing `3d-reconstruction-specialist/scripts/inspect_gltf.py` for
structural inventory when appropriate. For browser loading use Three.js
`GLTFLoader` in the actual target application and the official Khronos glTF
validator. Do not add another duplicate GLB inspector to this skill.

**References:** [Khronos glTF specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html),
[Khronos runtime guidance](https://www.khronos.org/gltf/),
[Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html),
[Blender animation rendering](https://docs.blender.org/manual/en/latest/render/output/animation.html).
