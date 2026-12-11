---
name: 3d-reconstruction-specialist
description: Extract, build, and refine 3D models from GLB, glTF, source files, images, or WebGL. Use for reference images and livery, geometry, materials, lighting, cameras, and 3D motion with Three.js, Anime.js, or clip rigs.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.


# Extracting and refining 3D models

1. Identify the deliverable, closest viewing distance, required scale/dimensions, and intended kind of smoothness. Distinguish model surfaces, render quality, and motion smoothness. Read [diagnosing and addressing each defect type](references/surface-and-motion.md).
2. Prefer supplied source files and models authorized for the agreed scope. For web references, read [extracting assets and 3D scenes](references/web-to-model.md). With only images or video, reconstruct evidenced views and label inferred geometry.
3. Establish baseline measurements: silhouette from main and close views, units/scale, mesh/material/rig, camera, lighting, and motion type. Use `scripts/inspect_gltf.py` for a quick GLB/glTF inventory. Manifest triangle, normal, and animation information is declared data; inspect the scene in a renderer before judging surface or motion quality.
4. Edit a working copy and retain the source as a baseline. Select changes from measured symptoms, treating mechanical edges, organic regions, and distant details separately. Preserve required dimensions, pivots, moving parts, UVs, and reusable materials. After exporting to another toolchain, reopen the exact export and verify decoders, materials, and scale.
5. Compare before/after using matching camera, lighting, exposure, viewport, and motion phase where possible. Check silhouettes, bevel highlights, seams, reflections while changing views, and rotation or scrolling in both directions. Measure realtime frame time in the tested environment and record device limitations. Deliver an editable model or requested target format with sufficient evidence.

For vehicles, machines, or assemblies, read [component, material, and LOD review](references/vehicle-models.md), including the Podium Effet de Sol F1 FP-04 RB example.

For realtime scenes with glTF clips, orbit, scroll, cameras, or timelines, use [Three.js and Anime.js](references/three-animejs.md).

For dimensioned mechanical details, threads, holes, fillets, or assembly clearance, use an available, authorized CAD capability and [CAD export to Three.js](references/forma-cad.md). `forma` is an optional external companion, not a registered dependency. Verify availability; otherwise use a suitable available CAD workflow or document the specific blocked operation. Do not claim unavailable tools were used.

For sharp reference images or livery work, read [multi-view image research and mapping onto 3D models](references/image-references-and-livery.md). Lock the exact vehicle version, inspect downloaded images at native size, and map colors/logos by component before applying them.

## Quick GLB/glTF inspection

From this skill directory, run Python 3.11 or later:

```powershell
python scripts/inspect_gltf.py path/to/model.glb
```

The script reads only the specified file and outputs JSON. Inventory nodes, primitives, normals, UVs, materials, animations, and external resources before opening Blender or a renderer.
