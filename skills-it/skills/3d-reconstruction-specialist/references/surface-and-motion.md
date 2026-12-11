# Surface, render, and motion refinement

## Diagnose by symptoms

| Symptom | Check | First change to try |
| --- | --- | --- |
| Curved silhouettes expose polygon edges | Disable textures and inspect close silhouettes while rotating | Increase visible curve segments or subdivide selectively, based on screen size and required close views. |
| Silhouette is sound but highlights break or ripple across flat faces | Compare grazing-light views; inspect normals, sharp edges, and split UV/normal vertices | Check face orientation/shading. Use smooth normals for curves, split normals/creases for sharp edges, and weighted normals for flat-to-bevel transitions where appropriate. |
| Edges are too sharp to catch light | Inspect edge highlights from two angles | Add geometric bevels to rounded edges. Select by edge or weight, preserve tight contact edges, and check radius against part dimensions. |
| Visible seams or inverted normal-map shading | Toggle maps, rotate lights, inspect textures/UVs | Check seams, tangents, normal-map orientation, and color spaces. Base color needs its appropriate color space; normal and roughness maps are data. |
| Jagged, unstable edges or shimmering materials | Compare CSS canvas size with backing size, then change views slowly and compare frames | Check DPR, antialiasing, mipmaps, shadows, and post-processing before adding polygons. Measure performance with each change enabled/disabled. |
| Rotation, dragging, or scrolling stutters | Record input, camera/root transforms, and frame intervals together | Check competing transform writers, pivots, frame timing, and asset updates during interaction. Use delta time or a stable timeline clock and maintain sensible speed across render rates. |

[Blender Bevel Modifier](https://docs.blender.org/manual/en/dev/modeling/modifiers/generate/bevel.html) | [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)

## Choose techniques by surface

- **Mechanical/product models:** establish dimensions and assembly axes first. Give rounded edges actual geometry, preserving flat faces and mating edges. Add small bevels to reveal boundaries in light. Rotate fully to find broken highlights or bulging planes.
- **Organic geometry:** stabilize silhouette and topology flow first. Use subdivision for continuous curves with support loops/creases where shape must hold. Check pinching at loop intersections and bent rig poses. Retopologize or bake detail when deriving realtime meshes from high-poly sources.
- **Multi-mesh scenes:** preserve pivots, names, and motion order. Assess silhouettes and contacts in assembled/separated poses. Optimize meshes, materials, textures, LOD, or instancing at measured cost centers. Recheck compressed exports for lost bevels, seams, or displaced small details caused by quantization.

## Before/after comparisons

1. Capture the main view, a close highlight view, and the opposite surface. Lock camera, scale, lights, exposure, and resolution. Inspect under neutral lighting/background, then recheck in the final scene.
2. For web work, inspect the actual canvas on desktop and a meaningful mobile configuration. Measure renderer draw calls/triangles when accessible. Label rAF measurements as callback intervals; use traces to distinguish CPU/GPU bottlenecks when needed. Match viewport, DPR, scene, and phase across measurements.
3. Test starting, stopping, reversing, and rapid input changes. Preserve the final outcome in reduced-motion mode. For multipart objects check contacts, separation distances, and each group's rotation direction.
4. Reopen the export in the target renderer. Record format, scale, axes, texture/decoder requirements, actual clips, and before/after metrics relevant to the defect.
