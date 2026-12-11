# Independent 3D QA matrix and failure evidence format

## Mandatory by intent

| Intent | Test | Evidence / cannot be substituted by |
| --- | --- | --- |
| Measured room | Dimensions and openings versus approved drawing, camera and colliders | Blender object sizes + screenshots; not just render file size |
| Exact reference reconstruction | Multi-view silhouette, seams, UV and pivot parity | Reference images + matching camera renders; not just GLB parser |
| 3D website | Desktop/mobile FPS, memory, context loss, pointer/touch, fallback, Reduce Motion | Real browser/device recording, timestamps and perf profile |
| Offline cinematic video | Inclusive frame count, frame-time metadata, camera motion, first-middle-last, audio and MP4 playback | Actual decoded output; not only JSON manifest |
| Public asset packaging | Texture/model source and distribution license verified | Provenance ledger with right to redistribute, not presence of a watermark |
| Authored humanoid/creature | Bone hierarchy and names, 0 unweighted vertices, weights sum to 1, real pose/skin deformation, morph/eye action and GLB skin/animation | Blender pose evaluation + glTF `skins`/`joints`/`targets`/`weights`; not an artistic screenshot |
| Character game/cinematic release | Shoulder/elbow/knee twist, no clothing intersections, foot contact/IK where specified, facial sync, LOD/skin/morph GPU cost | Target runtime and independent visual judge; not proof from a four-second procedural FK gesture |

## Failure report (example)

```text
Scene revision: <SHA / bundle ID>
Video or GLB artifact: <file and SHA>
Test environment: <Blender version, target browser/device/GPU>
Expected: <measurable frame/geometry/interaction condition>
Observed: <reproduction steps, frame/time, source files>
Impact: <severity and affected gate>
Result: FAIL / BLOCKED / NOT_RUN
Next action: <owning role and scope-limited correction>
```

Never mark `PASS` from a frame sequence alone when the brief requires a
compressed video. Never mark mobile performance `PASS` from a desktop GPU.
When a native engine or an independent reviewer cannot run, keep the
corresponding test `BLOCKED/NOT_RUN` and continue other testable scopes.

For macOS production evidence, `encode_frames_macos.swift` creates H.264
from verified Blender PNGs and `verify_video_macos.swift` validates metadata
plus three decoded frames. **These validate the encoded file**, not the
full cinematic's cuts, camera collisions, sound, realism, or user approval.
Visual inspection and artifact-source parity still require a distinct checker.
