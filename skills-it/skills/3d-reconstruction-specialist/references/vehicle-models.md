# Extracting and refining 3D vehicle models

## Identify the correct model for each mode

- Record route, state, viewport, and device settings. Use DevTools Network or Playwright to record the model URL actually loaded. Match loader, hash, and filename to supplied sources. Vehicles, people, and props may load separately. Repeat in close views and narrow viewports if context changes assets.
- Use `inspect_gltf.py` to inventory nodes, meshes, primitives, triangles, normals, UVs, materials, textures, compression extensions, skins, and clips. Check exports with the application's actual decoder and rendered images. If no clip is declared, locate application control of camera, part transforms, or materials.

## Preserve mechanical structure during mesh edits

- Match node IDs to component tables or disassembly configuration. Save hierarchy, rest transforms, pivots, confirmed axes, and units. Check both symmetric sides and rotation-axis signs. Use world bounds or contact points to verify wheel-floor contact, assembly gaps, and displaced geometry.
- Measure whole-vehicle and closest accessible views. Preserve tire, halo, wing, and aerodynamic-gap silhouettes. Use grazing lights and view rotation to distinguish polygon edges, normal-driven highlight breaks, and UV seams. Inspect `NORMAL` and `TEXCOORD_0` per primitive before editing normals/UVs. Material names are identifiers only.
- Rank component costs before reducing triangles. Prefer regions with little silhouette, highlight, or close-view impact. Compare LOD and full models with matching views, lighting, and target resolution. Preserve IDs and node relationships used by part selection, livery, or animation. Recheck material bindings because primitive/material order may change.

## Preserve livery, inner faces, and cameras during disassembly

- Compare paint/decal alignment across seams when assembled, separating, fully separated, and reassembled. For shared projected shaders, sample in assembled vehicle coordinates so patterns remain attached to moving parts. Include rest transforms for rotated/scaled parts. Check carbon surfaces under several lighting angles and both sides when exposed. Choose culling per material: prefer single-sided closed solids and separately inspect thin two-sided shells.
- Inspect camera ownership in every state. Test handover between scripted cameras, orbit, and component selection, zoom limits, and return behavior. Frame current-pose world bounds, accounting for aspect ratio, padding, and near/far planes. On narrow screens, measure whole-scene and single-vehicle framing separately.
- Compare matching views/viewports at assembled, separating, fully separated, reassembled, and post-orbit checkpoints. Check camera and individual component transform stability. Scene labels can change before camera motion ends. If transforms/progress are unavailable, inspect later frames to confirm every component actually returns. Check axes, ordering, overlap, seams, and canvas edges. Distinguish file inspection, observed renders, and measured frame time, specifying real devices or emulated configurations.

## FP-04 RB example from Podium Effet de Sol

| Observed GLB | Nodes | Accessor triangles | File size |
| --- | ---: | ---: | ---: |
| `fp04rb-engineering-v1.glb` | 47 | 359,084 | 9,966,120 bytes |
| `fp04rb-showroom-desktop.glb` | 136 | 230,242 | 5,534,176 bytes |
| `fp04rb-showroom-mobile.glb` | 136 | 120,156 | 3,330,168 bytes |

- Engineering contains all 47 configured disassembly IDs. The steering-wheel display and encoder assembly account for 69,048 triangles, approximately 19% of the vehicle. Every primitive in all three vehicle files declares normals and UV0, including the material named `Carbon Fiber (no UV)`.
- Both Showroom versions preserve names, hierarchy, and node-mesh bindings for 136 nodes. Mobile reduces triangles by 47.8% and file size by 39.8% versus desktop. All three vehicle files use Meshopt/WebP and contain zero embedded clips. `fp04rb-pit-crew-v1.glb` is a separate skinned character with four clips.
- The Engineering shader projects livery from assembled part positions. Its camera frames scene bounds and enables OrbitControls in the relevant interactive mode. Trace these choices in `engineeringPodiumLivery.ts`, `engineeringShotCamera.ts`, and `EngineeringDisassemblyStage.tsx` in that project.
- Chrome Playwright confirmed Engineering and desktop/mobile Showroom loaded the listed files. At emulated 390 x 844 CSS px, Overview clipped two vehicles at the edges while Inspect showed a close front-wing view. This verified browser loading/layout; real-phone GPU performance requires separate measurement.
- In Engineering, the separated-scene label appeared while the camera was still moving close to the body. A stable 1440 x 900 checkpoint showed wheels, wings, and body separated together. During reassembly, one frame reported `100% LOCKED` while the nose/front wing remained detached; a later capture showed them seated. Inspect actual canvas poses after reading UI status.
