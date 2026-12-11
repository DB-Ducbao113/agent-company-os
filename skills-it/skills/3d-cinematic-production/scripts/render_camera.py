"""Render a Blender source scene to numbered frames or MP4, fail closed."""

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path


def parse_args(argv):
    parser = argparse.ArgumentParser(description="Render a bounded camera sequence")
    parser.add_argument("--scene", type=Path, required=True, help="absolute .blend file")
    parser.add_argument("--camera", help="optional named source-scene camera (does not alter .blend)")
    parser.add_argument("--output-dir", type=Path, required=True)
    parser.add_argument("--start", type=int, default=1)
    parser.add_argument("--end", type=int, default=4)
    parser.add_argument("--fps", type=int, default=24)
    parser.add_argument("--resolution", default="320x180")
    parser.add_argument("--format", choices=("PNG", "MP4"), default="PNG")
    parser.add_argument("--engine", choices=("WORKBENCH", "EEVEE", "CYCLES"), default="WORKBENCH")
    return parser.parse_args(argv[argv.index("--") + 1:] if "--" in argv else [])


def preflight(args):
    if not args.scene.is_absolute() or args.scene.suffix.lower() != ".blend":
        raise ValueError("--scene must be an absolute .blend path")
    if not args.scene.is_file():
        raise ValueError("--scene does not exist")
    if not args.output_dir.is_absolute() or not args.output_dir.parent.is_dir():
        raise ValueError("--output-dir must be absolute and its parent must exist")
    if args.output_dir.exists():
        raise FileExistsError("Refusing existing output directory: " + str(args.output_dir))
    if not 1 <= args.start <= args.end or args.end - args.start + 1 > 240:
        raise ValueError("frame range must contain 1..240 frames")
    if not 1 <= args.fps <= 120:
        raise ValueError("fps must be 1..120")
    match = re.fullmatch(r"(\d+)x(\d+)", args.resolution)
    if match is None:
        raise ValueError("--resolution must be WIDTHxHEIGHT")
    width, height = map(int, match.groups())
    if not 64 <= width <= 3840 or not 64 <= height <= 2160:
        raise ValueError("resolution outside 64..3840 x 64..2160")
    return width, height


def sha256(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def render(args, width, height, bpy):
    bpy.ops.wm.open_mainfile(filepath=str(args.scene))
    scene = bpy.context.scene
    if args.camera:
        selected_camera = bpy.data.objects.get(args.camera)
        if selected_camera is None or selected_camera.type != "CAMERA":
            raise ValueError("Named camera not found or not a CAMERA: " + args.camera)
        scene.camera = selected_camera
    if scene.camera is None:
        raise ValueError("scene has no active camera")
    if args.start < scene.frame_start or args.end > scene.frame_end:
        raise ValueError("requested range exceeds the source scene frame range")
    scene.frame_start, scene.frame_end = args.start, args.end
    scene.render.fps = args.fps
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    engines = {"WORKBENCH": "BLENDER_WORKBENCH", "EEVEE": "BLENDER_EEVEE_NEXT",
               "CYCLES": "CYCLES"}
    if args.engine == "EEVEE":
        # Blender 4.2/5.x changed the enum from BLENDER_EEVEE_NEXT to BLENDER_EEVEE.
        engine_ids = {item.identifier for item in
                      scene.render.bl_rna.properties["engine"].enum_items}
        engines["EEVEE"] = "BLENDER_EEVEE" if "BLENDER_EEVEE" in engine_ids else "BLENDER_EEVEE_NEXT"
    scene.render.engine = engines[args.engine]

    if args.format == "PNG":
        scene.render.image_settings.file_format = "PNG"
        scene.render.filepath = str(args.output_dir / "frame_")
    else:
        try:
            scene.render.image_settings.file_format = "FFMPEG"
        except (TypeError, ValueError) as exc:
            raise RuntimeError(
                "This Blender build does not support FFmpeg video output; "
                "render PNG frames and encode with an available, verified external encoder"
            ) from exc
        scene.render.ffmpeg.format = "MPEG4"
        scene.render.ffmpeg.codec = "H264"
        scene.render.filepath = str(args.output_dir / "clip_")
    args.output_dir.mkdir()
    bpy.ops.render.render(animation=True)

    if args.format == "PNG":
        produced = [args.output_dir / f"frame_{index:04d}.png"
                    for index in range(args.start, args.end + 1)]
        missing = [str(path) for path in produced if not path.is_file() or path.stat().st_size == 0]
        if missing:
            raise RuntimeError("Missing or empty rendered frames: " + ", ".join(missing))
    else:
        produced = list(args.output_dir.glob("clip_*.mp4"))
        if len(produced) != 1 or produced[0].stat().st_size == 0:
            raise RuntimeError("Missing, empty or ambiguous MP4 output")

    result = {
        "state": "RENDERED_NOT_VISUALLY_APPROVED",
        "source_sha256": sha256(args.scene),
        "camera": scene.camera.name,
        "range": [args.start, args.end],
        "fps": args.fps,
        "expected_duration_seconds": round((args.end - args.start + 1) / args.fps, 6),
        "resolution": [width, height],
        "engine": args.engine,
        "format": args.format,
        "files": [{"name": p.name, "bytes": p.stat().st_size,
                   "sha256": sha256(p)} for p in produced],
    }
    manifest = args.output_dir / "render-manifest.json"
    manifest.write_text(json.dumps(result, indent=2) + "\n")
    print("CINEMATIC_RENDER_RESULT=" + json.dumps(result, sort_keys=True))


def main():
    args = parse_args(sys.argv)
    width, height = preflight(args)
    import bpy
    render(args, width, height, bpy)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, RuntimeError) as exc:
        print("CINEMATIC_RENDER_ERROR=" + str(exc), file=sys.stderr)
        raise SystemExit(2) from exc
