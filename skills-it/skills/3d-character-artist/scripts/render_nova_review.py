"""Render real Blender portrait, orthographic-like turnaround and expression poses.

All views use named authored cameras in the editable source; output is new-only.
"""

import argparse
import hashlib
import json
import sys
from pathlib import Path


SHOTS = {
    "hero": ("CAM_Hero", 1),
    "greeting": ("CAM_Hero", 49),
    "portrait": ("CAM_Portrait", 1),
    "profile": ("CAM_Profile", 1),
    "rear": ("CAM_Back", 1),
    "equipment": ("CAM_Equipment", 42),
    "blink": ("CAM_Portrait", 14),
    "reopen": ("CAM_Portrait", 17),
}


def parse(argv):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--scene", required=True, type=Path)
    p.add_argument("--output-dir", required=True, type=Path)
    p.add_argument("--resolution", type=int, default=960)
    p.add_argument("--shots", nargs="+", choices=SHOTS.keys(), default=list(SHOTS))
    return p.parse_args(argv[argv.index("--")+1:] if "--" in argv else [])


def digest(file):
    with file.open("rb") as f:
        return hashlib.file_digest(f,"sha256").hexdigest()


def main():
    args = parse(sys.argv)
    if not args.scene.is_absolute() or args.scene.suffix.lower()!='.blend' or not args.scene.is_file():
        raise ValueError("Expected existing absolute Blender source")
    if not args.output_dir.is_absolute() or not args.output_dir.parent.is_dir() or args.output_dir.exists():
        raise ValueError("Absolute new-only output directory required")
    if not 512 <= args.resolution <= 2048:
        raise ValueError("Review resolution must be 512..2048")
    if len(set(args.shots)) != len(args.shots):
        raise ValueError("Repeated shot names are not allowed")
    import bpy
    bpy.ops.wm.open_mainfile(filepath=str(args.scene))
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = args.resolution
    scene.render.resolution_y = args.resolution
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    for shot in args.shots:
        name,frame=SHOTS[shot]
        if name not in bpy.data.objects or bpy.data.objects[name].type != 'CAMERA':
            raise ValueError(f"Missing source camera: {name}")
        if not scene.frame_start<=frame<=scene.frame_end:
            raise ValueError(f"Scene frame unavailable for {shot}: {frame}")
    args.output_dir.mkdir()
    frames=[]
    for shot in args.shots:
        name,frame=SHOTS[shot]
        scene.frame_set(frame)
        scene.camera=bpy.data.objects[name]
        path=args.output_dir/f'{shot}.png'
        scene.render.filepath=str(path)
        bpy.ops.render.render(write_still=True)
        if not path.is_file() or path.stat().st_size<10000:
            raise RuntimeError('Missing/empty render '+shot)
        frames.append({'shot':shot,'camera':name,'frame':frame,'filename':path.name,
                       'resolution':[args.resolution,args.resolution],
                       'bytes':path.stat().st_size,'sha256':digest(path)})
    result={'state':'REAL_EEVEE_CHARACTER_STILLS_USER_REVIEW_PENDING',
            'source_sha256':digest(args.scene),'engine':'BLENDER_EEVEE',
            'images':frames}
    (args.output_dir/'render-manifest.json').write_text(json.dumps(result,indent=2)+'\n')
    print('NOVA_REVIEW_RESULT='+json.dumps(result,sort_keys=True))


if __name__=='__main__':
    try:main()
    except (OSError,ValueError,RuntimeError) as e:
        print('NOVA_REVIEW_ERROR='+str(e),file=sys.stderr)
        raise SystemExit(2) from e
