---
name: 3d-cinematic-production
description: Produce reproducible camera-animated 3D cinematic sequences, scene flythroughs, product reveal films and rendered video from editable Blender or supported Unreal scenes. Use for shot cameras, keyframes, lighting continuity, frame sequences, encoding, duration, resolution, frame pacing and final video render verification.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# 3D cinematic production — rendered video / virtual camera

**Responsibility:** implements a 3D scene into actual **frames and media**.
[`direct-video`](../direct-video/SKILL.md) at UI/UX Gate 3 owns story,
shot intent, emotional beats, continuity and approved edit; this Gate 5 skill
owns scene cameras, animation rigs, lighting, output render, video codec and
frame-accurate quality. Use the 3D environment skill for room construction
and 3D reconstruction for adapting supplied meshes; do not duplicate them.

## Production pipeline

1. Record approved storyboard/shot list: `shot_id`, start/end timecode,
   frame rate, duration, cut points, motion arc, key lights, camera lens,
   depth of field, movement scale, focal subject and optional audio/safe area.
   Convert seconds to integer frame boundaries and check frame-count math.
2. Lock all scene source versions, geometry, textures/rights and scale. Plan
   animation with keyed camera rig, explicit look-at/subject target, ease
   curves and physically sensible acceleration. Ensure shutter, motion blur,
   exposure and frame interpolation do not change unpredictably between takes.
3. Produce a low-quality **animatic** (clay/Workbench) at reduced resolution.
   Review every shot at normal speed, not only hero stills. Check cut
   continuity, clipping, shadow changes, camera path collisions, visible
   geometry popping, texture flicker, prop rigging, timing and end-frame
   completeness before high-quality rendering.
4. Render **frame sequence first** when reproducibility/resume is important.
   Preserve output naming, exact frame range and color/exposure settings;
   validate that every frame exists, resolves and matches dimensions. Render
   image sequences to protected, task-owned QA paths. Encode to requested
   H.264/MP4, ProRes etc only with an available, licensed local encoder, and
   verify actual duration, sample frames, timestamps and audio. Source frames
   are evidence, not a successful movie by themselves.
5. For web 3D videos: size codecs appropriately, provide poster, `muted`
   autoplay eligibility, mobile fallbacks, accessibility/reduced-motion
   behavior and playback test on the target browser/device. For real-time
   3D use explicit GPU budgets and frame pacing; realtime capture is not
   equivalent to an offline frame render.
6. Use Blender's camera, NLA and render settings for offline scenes. Unreal
   **Sequencer + Movie Render Queue** is an alternative only when the
   required Unreal installation/project is actually available. Never claim
   access to external generation services or render farms.

For shot/timecode breakdown and optional external encoding, read
[the shot render brief](references/shot-render-brief.md).

## Portable render helper

Run `scripts/render_camera.py` with Blender in background mode. It loads an
**explicitly supplied** `.blend` through `--scene`, checks real camera and
frame ranges, and writes PNG frames or MP4 **when Blender's actual build
supports FFMPEG output** inside an approved output folder. On builds where
Blender rejects FFMPEG it fails closed with an actionable diagnostic; a PNG
sequence is not falsely described as an encoded MP4.
It performs no external network calls; outputs are non-overwriting unless
the caller explicitly opts in. The script checks frame inventory but **does
not automatically pass human visual, sound or device review**.

If this Blender build cannot encode MP4, keep the verified PNG frames and
run the original [`scripts/encode_frames.py`](scripts/encode_frames.py) using
an **already-installed** FFmpeg binary. It validates frame hashes and fps,
rejects overwrites and does not claim codec metadata/full playback QA without
actually running those checks. Never auto-install FFmpeg or external codecs.

**macOS alternative without FFmpeg:** use original
[`scripts/encode_frames_macos.swift`](scripts/encode_frames_macos.swift). It
validates the same render manifest, each PNG's SHA-256 and the actual resolution,
then creates H.264 MP4 using installed system AVFoundation. Run
[`scripts/verify_video_macos.swift`](scripts/verify_video_macos.swift) to
separately load track metadata and decode the first, middle and last frames.
Neither a successful encode nor the three sampled frames is a full human
playback or artistic continuity approval. This native fallback is **macOS
only**, with Swift/AVFoundation toolchain availability checked before use.

For a detailed editorial showroom such as `build_showroom.py`, use the
reproducible [`scripts/render_showroom_review.py`](scripts/render_showroom_review.py)
to render named EEVEE still cameras, then select `CAM_CINEMATIC` for a frame
sequence using `render_camera.py --camera CAM_CINEMATIC`. The architecture
still is clearly labelled as a **cutaway** that hides the roof/right wall
only in the review render; the stored original remains unmodified.

When preparing a self-contained owner preview, use
[`scripts/package_showroom_review.py`](scripts/package_showroom_review.py)
to package the five photos, real MP4, editable source, GLB, independent
mechanical report and original source scripts into a deterministic,
non-overwriting offline ZIP. The raw 96 PNG frames stay task-local for QA.

Example macOS encoding and decode verification:

```sh
swift skills-it/skills/3d-cinematic-production/scripts/encode_frames_macos.swift \
  --frames-dir /absolute/review/cinematic-frames --output /absolute/review/shot.mp4 --fps 24
swift skills-it/skills/3d-cinematic-production/scripts/verify_video_macos.swift \
  /absolute/review/shot.mp4
```

```sh
blender --background --factory-startup --python-exit-code 2 --python \
  skills-it/skills/3d-cinematic-production/scripts/render_camera.py -- \
  --scene /absolute/authorized/location/room.blend \
  --output-dir /absolute/authorized/location/frames \
  --start 1 --end 4 --format PNG --engine WORKBENCH
```

### Evidence and handoff

Provide source `.blend`/Unreal sequence, frame-range manifest, per-shot
render settings, sample contact sheet and video/frame-sequence output,
license ledger and verified file hashes. Report missing frames, codec
availability, duration mismatch, device/browser issues and unreviewed audio.
Route independent visual/motion QA to `3d-scene-qa` (Gate 7) and the final
storyboarding approval to `direct-video` (Gate 3).

### Primary sources

- [Blender rendering animations](https://docs.blender.org/manual/en/latest/render/output/animation.html)
- [Blender Dope Sheet and keyframes](https://docs.blender.org/manual/en/latest/editors/dope_sheet/introduction.html)
- [Blender supported video codecs](https://docs.blender.org/manual/en/latest/files/media/video_formats.html)
- [Epic Sequencer and cinematics](https://dev.epicgames.com/documentation/unreal-engine/cinematics-and-movie-making-in-unreal-engine)
- [Epic Movie Render Queue](https://dev.epicgames.com/documentation/unreal-engine/movie-render-pipeline-in-unreal-engine)
- [FFmpeg image-sequence encoding](https://ffmpeg.org/ffmpeg-all.html)
