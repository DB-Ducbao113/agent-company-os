# Spatial modelling, room QA and realtime export contract

## Required brief inputs

| Field | Example / validation |
| --- | --- |
| Source dimensions | Width/depth/height in meters; survey source if claimed exact |
| Interior type | Residential room, stage, exhibition, garage or showroom |
| Door/window apertures | Position, width, height, sill, open/closed status |
| Interaction | Fixed-camera film, orbiting model, playable walkthrough or XR |
| Fidelity | Blockout, mid-poly, close-up hero or physically accurate |
| Camera views | Interior/wide, door, window, top, side and clearance detail |
| Output | `.blend`, `.glb` or `.gltf`, stills, material/texture manifest |
| Asset rights | Creator, file origin, license link, modification permission |

The room helper intentionally creates a **blockout**. Its materials, glass
preview, placeholder sofa and table cannot be represented as complete
architectural finish, correct glass refraction or physical light simulation.

## Geometry and camera invariants

- Blender scene uses `METRIC`, `scale_length=1`; transforms are applied to
  procedural mesh cubes to avoid export surprises. Keep the scene origin and
  up-axis documented. glTF importers often convert Blender Z-up to glTF Y-up;
  verify real dimensions after reimport rather than assuming object matrices.
- Wall openings have deliberate **sill and header** pieces. The door path
  must not be blocked by props or camera rigs; the model viewer must not
  accidentally collide with an invisible wall where the doorway is shown.
- Multi-room buildings require room graph, stairs, floors, collision mesh,
  light bakes and streaming; this helper is a single room, not a building BIM
  system. If accuracy matters, use source CAD/drawings and specialist review.
- For photoreal deliverables use physically grounded materials, UVs, proper
  exposure, light samples, geometric detail and source-backed reference
  comparison. Do not judge photorealism from a Workbench viewport render.

## Realtime delivery considerations

- Prefer shared/instanced geometry for repeated furniture, ceiling panels
  and decor. Geometry Nodes instances and authored assets may export
  differently; run an export-then-import check against the intended engine.
- Use LOD levels and actual frame-time measurements before defining a final
  triangle/texture budget. Device classes and scene lighting effects can
  dominate cost; no universal fixed budget is proven by Blender alone.
- Check missing textures, `KHR_*` extension support, texture compression,
  occlusion culling, oversized shadow maps, render target resolution and
  transparency sorting in the browser (especially Safari and mobile).
- Document baked data and licenses. Repackaging downloaded HDRIs or texture
  atlases into a public ZIP requires redistribution permission, not merely a
  website allowing you to download them.

## Sources

- [Blender Geometry Nodes Instances](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/instances.html)
- [Blender glTF support](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)
- [glTF 2.0 Specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html)
- [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html)
