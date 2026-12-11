"""Create a self-contained offline review ZIP for the original MONOLITH demo.

No external source/media/download dependencies. The video source PNG frames
remain in the task's QA evidence folder, not silently embedded in the review.
"""

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED


SHOTS = ("hero", "product", "lounge", "material", "architecture")
FILES = (
    "review.html", "monolith-showroom-v3.blend", "monolith-showroom-v3.glb",
    "monolith-cinematic-4s-v3.mp4", "monolith-contact-sheet-v3.png",
    "scene-v3-manifest.json", "independent-mechanical-audit-v2.json",
    "stills-v3/review-manifest.json",
    *(f"stills-v3/{name}.png" for name in SHOTS),
)
SOURCES = {
    "sources/build_showroom.py": "skills-it/skills/3d-environment-artist/scripts/build_showroom.py",
    "sources/render_showroom_review.py": "skills-it/skills/3d-cinematic-production/scripts/render_showroom_review.py",
    "sources/render_camera.py": "skills-it/skills/3d-cinematic-production/scripts/render_camera.py",
    "sources/encode_frames_macos.swift": "skills-it/skills/3d-cinematic-production/scripts/encode_frames_macos.swift",
    "sources/verify_video_macos.swift": "skills-it/skills/3d-cinematic-production/scripts/verify_video_macos.swift",
    "sources/audit_gallery.py": "skills-it/skills/3d-scene-qa/scripts/audit_gallery.py",
}


def sha(blob):
    return hashlib.sha256(blob).hexdigest()


def prepare(root, repo):
    if not root.is_dir() or not repo.is_dir():
        raise ValueError("Missing review root or repository source")
    for name in FILES:
        if not (root / name).is_file():
            raise ValueError("Missing review asset: " + name)
    for target, source in SOURCES.items():
        if not (repo / source).is_file():
            raise ValueError("Missing reproducible source: " + source)

    html = (root / "review.html").read_text(encoding="utf-8")
    for required in ("stills-v3/hero.png", "monolith-showroom-v3.blend",
                     "monolith-showroom-v3.glb", "monolith-cinematic-4s-v3.mp4"):
        if required not in html:
            raise ValueError("Review page has broken reference to " + required)
    if "http://" in html or "https://" in html:
        raise ValueError("Review page must be offline and network-free")

    contents = {name: (root / name).read_bytes() for name in FILES}
    scene = json.loads(contents["scene-v3-manifest.json"])
    scene["source"] = "monolith-showroom-v3.blend"
    scene["glb"] = "monolith-showroom-v3.glb"
    contents["scene-v3-manifest.json"] = (json.dumps(scene, indent=2) + "\n").encode()
    for target, source in SOURCES.items():
        contents[target] = (repo / source).read_bytes()
    documentation = """# MONOLITH / SPATIAL ATELIER 08 — 3D ART REVIEW V3

Open `review.html` in your local browser. This is an offline review page, not
a remote website. Use the five camera buttons, play the H.264 MP4, zoom into
the 1280×720 stills, and export a JSON feedback file with ratings and notes.

`monolith-showroom-v3.blend`: editable Blender 5.x source scene.
`monolith-showroom-v3.glb`: exported static/model/camera/animation data.
`monolith-cinematic-4s-v3.mp4`: 4 seconds, 24 fps, H.264, 768×432, silent.
`monolith-contact-sheet-v3.png`: five-angle review montage.
`sources/`: original reproducible source scripts (Blender + macOS Swift).

Scope: 10×14×4.6 m stylized showroom, 388 Blender objects, 19 authored
materials, six cameras and five exported animation tracks. The building
geometry is an original illustrated concept, not a BIM/safety drawing.
Textures are simple Principled/geometry materials. No third-party assets,
sound files or downloaded HDRIs are bundled. No online calls are made.

This is an engineering+art demonstration awaiting owner visual assessment:
the source, GLB, stills, frame hashes and decoded H.264 have been checked;
photorealism, mobile WebGL appearance, construction engineering, sound and
formal independent design approval have not been established.

Rendered 96 individual source PNGs and raw logs remain in the original
local task-owned `_qa/atelier-review/cinematic-frames-v3` (not in this ZIP).
"""
    contents["README.md"] = documentation.encode("utf-8")
    return contents


def package(contents, dest):
    if not dest.is_absolute() or dest.suffix.lower() != ".zip" or not dest.parent.is_dir():
        raise ValueError("Output needs an absolute .zip path with existing parent")
    if dest.exists():
        raise FileExistsError("Refusing to overwrite " + str(dest))
    with ZipFile(dest, "w", compression=ZIP_DEFLATED, compresslevel=6) as zipfile:
        for name, blob in sorted(contents.items()):
            if Path(name).is_absolute() or ".." in Path(name).parts:
                raise ValueError("Unsafe archive path: " + name)
            info = ZipInfo(filename=name, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            zipfile.writestr(info, blob, compress_type=ZIP_DEFLATED, compresslevel=6)
    return {"state": "OFFLINE_ART_REVIEW_PACKAGE_BUILT_NOT_APPROVED",
            "archive": str(dest), "sha256": sha(dest.read_bytes()),
            "bytes": dest.stat().st_size, "entries": len(contents),
            "source_included": True, "user_review_pending": True}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--review-root", required=True, type=Path)
    p.add_argument("--repository", required=True, type=Path)
    p.add_argument("--output", required=True, type=Path)
    args = p.parse_args()
    result = package(prepare(args.review_root, args.repository), args.output)
    print("SHOWROOM_PACKAGE_RESULT=" + json.dumps(result, sort_keys=True))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, FileExistsError, json.JSONDecodeError) as error:
        print("SHOWROOM_PACKAGE_ERROR=" + str(error), file=sys.stderr)
        raise SystemExit(2) from error
