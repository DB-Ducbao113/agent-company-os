"""Render five reproducible EEVEE editorial views of an existing Blender gallery.

The source .blend is never overwritten; archive existing outputs rather than
silently replacing review evidence. This renderer does not certify quality.
"""

import argparse
import hashlib
import json
import sys
from pathlib import Path


SHOTS = {
    "hero": "CAM_HERO",
    "product": "CAM_PRODUCT",
    "lounge": "CAM_LOUNGE",
    "material": "CAM_MATERIAL",
    "architecture": "CAM_ARCHITECTURE",
}


def args(argv):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--scene", type=Path, required=True)
    p.add_argument("--output-dir", type=Path, required=True)
    p.add_argument("--width", type=int, default=1280)
    p.add_argument("--height", type=int, default=720)
    p.add_argument("--shots", nargs="+", choices=sorted(SHOTS), default=list(SHOTS))
    return p.parse_args(argv[argv.index("--") + 1:] if "--" in argv else [])


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def verify(options):
    if not options.scene.is_absolute() or options.scene.suffix.lower() != ".blend":
        raise ValueError("--scene must be an absolute .blend file")
    if not options.scene.is_file():
        raise ValueError("Scene does not exist")
    if not options.output_dir.is_absolute() or options.output_dir.exists():
        raise ValueError("output-dir must be absolute and must not already exist")
    if not options.output_dir.parent.is_dir():
        raise ValueError("output-dir parent must already exist")
    if not 320 <= options.width <= 3840 or not 180 <= options.height <= 2160:
        raise ValueError("width/height outside safe range")
    if len(options.shots) != len(set(options.shots)):
        raise ValueError("duplicate shots are forbidden")


def main():
    options = args(sys.argv)
    verify(options)
    import bpy

    bpy.ops.wm.open_mainfile(filepath=str(options.scene))
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = options.width
    scene.render.resolution_y = options.height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.frame_set(1)
    for shot, name in SHOTS.items():
        if shot in options.shots and (name not in bpy.data.objects or
                                     bpy.data.objects[name].type != "CAMERA"):
            raise ValueError(f"Missing requested camera: {name}")
    options.output_dir.mkdir()
    images = []
    for shot in options.shots:
        scene.camera = bpy.data.objects[SHOTS[shot]]
        visibility_override = []
        if shot == "architecture":
            # Documented camera-only architectural cutaway, source remains intact.
            for prefix in ("A05_East_Structure", "A06_Ceiling_Field",
                           "W11_East_Microcement_Field", "W12_Window_Frame",
                           "W13_Window_Glass", "W14_Transom", "W15_Glazing_Rail",
                           "W16_Recess_LED", "W17_Window_Seat_Stone",
                           "C01_Acoustic", "C02_Suspended", "C03_Linear",
                           "C04_Warm_Perimeter"):
                for obj in bpy.data.objects:
                    if obj.name.startswith(prefix) and not obj.hide_render:
                        obj.hide_render = True
                        visibility_override.append(obj)
        dest = options.output_dir / f"{shot}.png"
        scene.render.filepath = str(dest)
        try:
            bpy.ops.render.render(write_still=True)
        finally:
            for obj in visibility_override:
                obj.hide_render = False
        if not dest.is_file() or dest.stat().st_size < 4096:
            raise RuntimeError(f"Missing/empty render: {shot}")
        images.append({"shot": shot, "camera": scene.camera.name,
                       "filename": dest.name, "width": options.width,
                       "height": options.height, "bytes": dest.stat().st_size,
                       "sha256": sha(dest),
                       "architectural_cutaway": shot == "architecture"})
    record = {"state": "RENDERED_FOR_USER_VISUAL_REVIEW_NOT_APPROVED",
              "engine": "BLENDER_EEVEE", "scene_sha256": sha(options.scene),
              "fps": scene.render.fps, "images": images}
    (options.output_dir / "review-manifest.json").write_text(json.dumps(record, indent=2) + "\n")
    print("SHOWROOM_REVIEW_RESULT=" + json.dumps(record, sort_keys=True))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, RuntimeError) as error:
        print("SHOWROOM_REVIEW_ERROR=" + str(error), file=sys.stderr)
        sys.exit(2)
