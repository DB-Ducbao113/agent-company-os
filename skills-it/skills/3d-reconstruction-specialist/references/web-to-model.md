# Extracting 3D assets and scenes

## Find each layer's source

1. Classify visible layers: WebGL/WebGPU meshes, CSS 3D, rendered video, sprites, or composites. Inspect DOM and Network/Sources before and after opening the region. With Capture/Observation Packs, use Rebuild Lens MCP for the correct image, brief, or checkpoint. Canvas dimensions describe the drawing surface only; verify contents through loaders, requests, or scene evidence.
2. Record actual URLs, triggers, status, byte counts, and SHA-256 for authorized models/dependencies. Compare `extensionsRequired` with the loader. Track Draco, Meshopt, KTX2, and WASM where used. Preserve relative `.bin`/texture paths for multi-file glTF. For layered video record posters, crops, and duration. Verify complete resources using metadata and actual renders.
3. Use `inspect_gltf.py` to inventory packaged scenes, nodes, mesh instancing, primitives, materials, textures, skins, and animations. Count accessor triangles before runtime draw-call measurement. Load compressed data with matching decoders and confirm mesh loading. [Khronos glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) | [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html)
4. Distinguish rendered images, standalone models, runtime geometry, and bundled data. For large Base64 blocks in already-loaded files, inspect decoded magic bytes and structure. `WebAssembly.validate()` can confirm WASM format without executing the module. Renderer/loader presence proves rendering capability; report original models/textures only after confirming corresponding files/payloads within opened scenes.

## Separate model, scene, and controller

| Target | Required evidence |
| --- | --- |
| Model | Dimensions/axes, meshes/parts, hierarchy, local transforms, pivots, material slots, UVs, skins, morphs, and clips. Accessor AABBs use primitive coordinates; recheck world bounds after node transforms. |
| Scene | Camera/projection, up axis, lighting, HDRI, tone mapping, exposure, shadows, post-processing, and aspect ratio. Separate embedded materials from code-assigned runtime materials. |
| Motion | Embedded clips, code timelines, scroll progress, pointer/drag, autoplay, and stationary phases. Measure canvas rect, object orientation/size/position, and component separation independently. |
| Renderer fallback | Images/video appearing when WebGL or assets are unavailable. Compare two stationary frames, a transition checkpoint, and reverse playback to identify actual rendered regions. |

For scroll scenes, traverse both directions at matching actual coordinates and record continuous video when easing/inertia matters. Crop for detail comparison and retain full-screen views for layout. For drag, hold scroll fixed and compare matching inputs. If no clip exists, inspect JS/GPU scenes to verify runtime animation. Combine with `frontend-reconstruction-specialist` for whole-page capture or UI states.

## Rebuild Lens workspace example

The local animejs.com `engine.glb` is a Draco-compressed glTF 2.0 model with 22 meshes and 32,643 accessor triangles. All 22 primitives declare normals and UV0. File inventory reports zero materials and embedded clips. Home scroll scenes show color, orientation changes, and component separation in the browser. Inspect the running renderer/timeline to supplement file evidence.
