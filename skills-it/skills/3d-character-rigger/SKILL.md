---
name: 3d-character-rigger
description: Rig and animate actual 3D characters using deforming armatures, joints, vertex-group skin weights, pose animation, facial shape keys and glTF skin/morph exports. Use for character gestures, walk/idle actions, facial blink, animation handoff and skeletal export/retarget feasibility; assess distortion at elbows/knees, weight normalization, action continuity and game/film runtime parity.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

Character appearance belongs to `3d-character-artist`, video belongs to
`3d-cinematic-production`; QA Gate 7 checks the real skin/animation result.

# 3D character rigger — joints, skinning, expressions and animation

## Rigging design and verification

1. **Rest pose and coordinate system:** document units, origin, bone names,
   hierarchy and joint orientation; make an explicit rest/T/A pose. Verify
   GLB Y-up conversions, inverse bind matrices and armature transforms.
2. **Real deformation:** body/cloth meshes must have an `ARMATURE` modifier,
   corresponding vertex-group weights and no unbound vertices; limbs need
   continuous weights around elbows/knees. One rigid transform per piece is
   acceptable for hard-surface armor, not as a substitute for organic skin.
3. **Facial controls:** shape keys/mesh morph targets for blink and other
   actual needed expressions; verify mesh topology parity and that weights
   change in imported GLB. An animation of camera alone is not a character
   animation. Avoid claiming FACS blendshapes unless controls actually exist.
4. **Movement:** manage clear animation naming and frames/fps, poses, foot
   contact, FK/IK decisions, cyclic actions, NLA where applicable. Render
   multiple pose extremes to detect elbows/knees collapse, detached props,
   foot slipping, penetration and asymmetry.
5. **Runtime:** export named glTF bones and `skins`, `JOINTS_0`, `WEIGHTS_0`,
   `inverseBindMatrices`, morph `targets` and `weights` animation channels.
   Verify actual weights/animation in JSON/buffer, not only a screenshot;
   test target Three.js/Unity/Unreal playback separately. Confirm LOD/texture
   budgets and retarget rules for production, not as generic claims.
6. **QA and accessibility:** `3d-scene-qa` reviews technical skinning and
   motion independently. A real-time character needs a reduce-motion/static
   fallback, platform frame metrics and licenses for any mocap source.

## Locally implemented original rig pipeline

The companion `../3d-character-artist/scripts/build_nova.py` creates an
editable stylized source with 23 bones, 125 armature-bound meshes and ten
eye Blink morphs in V4 (archived V3 was 127/8).
[`scripts/animate_nova.py`](scripts/animate_nova.py)
animates the actual pose bones and eye shape-key values to provide a short
**idle → look → salute → return** technical study and exports a
**character-only** GLB; studio props/cameras are intentionally not exported.

```sh
blender -b --factory-startup --python-exit-code 3 \
  --python skills-it/skills/3d-character-rigger/scripts/animate_nova.py -- \
  --scene /absolute/review/NOVA-base.blend \
  --output /absolute/review/NOVA-animated.blend \
  --glb /absolute/review/NOVA-rigged.glb \
  --manifest /absolute/review/rig-report.json
```

Film frames and MP4 use existing `3d-cinematic-production` scripts, not a
duplicate video pipeline. A real armature with positive `skins`/joint indices
and ten facial morph tracks was observed in the corrected Blender 5.3 V4 GLB.
V4's right elbow has a measured 75-degree fold, an independently keyed wrist,
and Blink open (frame 1) → closed (14) → reopened (17 and 96). The
simple FK wave/salute does **not** demonstrate a universal retargetable game
locomotion set, dynamic hair/collision, correct root motion or IK foot locking.
Treat it as a rigging capability baseline for owner review, not production.

For `character_style=chibi-plush` or `chibi-collectible`, the same original
23-bone deforming rig automatically uses a short action-camera path and a
small wave beside the face. The human-scale salute would put a newly enlarged
mitten across the face. The chibi gesture keeps the glTF `skins` and 10 Blink
morph channels; QA tests actual hand position and elbow angle. This remains
FK prototype motion, not production IK foot contact or mocap retargeting.

## Source manuals

- [Blender rig skinning and weight-parent caveats](https://docs.blender.org/manual/en/5.0/animation/armatures/skinning/parenting.html)
- [Blender 5.3 armature pose application](https://docs.blender.org/manual/en/latest/animation/armatures/posing/editing/apply.html)
- [Blender 5.3 shape keys workflow](https://docs.blender.org/manual/en/5.3/animation/shape_keys/workflow.html)
- [Khronos glTF 2.0 — skins, nodes and morph targets](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html)
