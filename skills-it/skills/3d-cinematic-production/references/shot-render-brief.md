# 3D cinematic shot, camera and output contract

## Shot ledger — one row per actual take

| ID | Frames inclusive | Shot purpose | Camera source/target | Transition | Risk | QA |
| --- | --- | --- | --- | --- | --- | --- |
| SHOT-01 | 1–72 at 24 fps (3.0 s) | Establish the room | Fixed start, smooth dolly | Cut | clipping and exposure shift | Sample frames + full playback |

Duration of an inclusive frame range is `(end - start + 1) / fps`. Use
integer timecodes consistently and verify timestamp continuity after encode.
Separate shot and edit boundaries if a cut is outside Blender, and record
whether a soundtrack is expected; silent footage must not be labelled as a
finished film when sound is required.

## Frame-first workflow

1. Save the source `.blend` or Unreal Sequencer revision and an approved
   camera/keyframe shot list. Check original materials and lighting rights.
2. Render 2–4 animatic frames at low resolution, compare beginning/end
   framing and camera velocities. Continue with all frames only after a visual
   sample is acceptable.
3. Render a sequential frame collection, with known format (PNG or EXR),
   frame start/end, color space and alpha settings. Verify each file.
4. If `ffmpeg` is actually installed and permitted, an **example** external
   encoder command from frame 1 at 24 fps is:

   ```sh
   ffmpeg -framerate 24 -start_number 1 -i 'frame_%04d.png' \
     -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart movie.mp4
   ```

   This command is NOT automatically executed by the Blender helper. A
   separate verified encoder, explicit destination and playback/metadata QA
   remain necessary. Do not state that a PNG sequence is an MP4. Some Blender
   builds expose no usable `FFMPEG` output despite documentation support;
   report unsupported builds as a concrete blocker.
   The provided `../scripts/encode_frames.py` checks the render manifest and
   every frame checksum before calling an already installed FFmpeg binary;
   it refuses existing output and records `full_playback_review: NOT_RUN`.
5. Inspect final duration, real video resolution, codec, rotation metadata,
   sample frames, full playback at normal speed, compression artifacts and
   audio. Require distinct visual QA, not the renderer's own `SUCCESS` text.

## Risk and design controls

- Perspective cut / focus: determine object and camera path relative to the
  occupied space. Dolly motion into a wall is a failure despite a smooth
  Bézier curve.
- Motion blur and depth of field: choose deliberately from intended film
  speed/subject and avoid frame-to-frame changes from unset keyframes.
- Color management: pin view transform, look, display/view exposure and
  mastering colorspace; a bright low-quality viewport is not a reference
  for physically based production rendering.
- Continuity: preserve model transforms, character IDs and prop contact,
  camera lens changes, lighting key directions and sound cues across shots.
- Scope: `direct-video` owns direction; this skill owns the 3D technical
  render. Escalate any re-storyboarding to Gate 3 before production changes.

## References

- [Blender animation output](https://docs.blender.org/manual/en/latest/render/output/animation.html)
- [Blender video formats](https://docs.blender.org/manual/en/latest/files/media/video_formats.html)
- [Unreal Movie Render Queue](https://dev.epicgames.com/documentation/unreal-engine/movie-render-pipeline-in-unreal-engine)
- [FFmpeg sequence input](https://www.ffmpeg.org/faq.html)
