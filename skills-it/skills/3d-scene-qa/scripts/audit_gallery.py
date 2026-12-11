"""Independent mechanical audit of a Blender showroom, GLB, rendered frames and MP4.

This validator intentionally cannot approve artistic quality, safety or WebGL
performance. It checks actual artifact bytes/hashes and decoded-video receipts.
"""

import argparse
import hashlib
import json
import math
import struct
import sys
from pathlib import Path


EXPECTED_SHOTS = ("hero", "product", "lounge", "material", "architecture")
EXPECTED_ANIMATIONS = ("CAM_CINEMATIC", "P06_Kinetic_Ring_00",
                       "P06_Kinetic_Ring_01", "P06_Kinetic_Ring_02",
                       "P07_Faceted_Precision_Core")


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def must(condition, reason):
    if not condition:
        raise ValueError(reason)


def load(root, name):
    path = root / name
    must(path.is_file(), f"missing artifact: {name}")
    return json.loads(path.read_text(encoding="utf-8"))


def inspect_glb(path):
    must(path.is_file(), "missing GLB")
    content = path.read_bytes()
    must(len(content) > 1024 and content[:4] == b"glTF", "not a binary glTF")
    version, length, chunk = struct.unpack_from("<III", content, 4)
    must(version == 2 and length == len(content), "invalid glTF 2.0 header/length")
    must(content[16:20] == b"JSON", "missing GLB JSON chunk")
    doc = json.loads(content[20:20 + chunk])
    must(doc.get("asset", {}).get("version") == "2.0", "incorrect glTF version")
    names = {n.get("name") for n in doc.get("nodes", [])}
    must({"W06_Identity_Main", "P07_Faceted_Precision_Core"} <= names,
         "essential sign or artwork missing from exported GLB")
    must(len(doc.get("cameras", [])) == 6, "GLB must contain all six review cameras")
    animations = {a.get("name") for a in doc.get("animations", [])}
    must(set(EXPECTED_ANIMATIONS) <= animations, "kinetic sculpture or camera animation missing")
    must(len(doc.get("meshes", [])) >= 350, "detailed geometry missing from GLB")
    must(len(doc.get("materials", [])) >= 15, "material export unexpectedly sparse")
    must(not doc.get("extensionsRequired"), "unapproved required GLB extension")
    must(not any(b.get("uri") for b in doc.get("buffers", [])), "external GLB buffer")
    must(not any(i.get("uri") for i in doc.get("images", [])), "external GLB image")
    return {"size_bytes": len(content), "sha256": sha(path),
            "meshes": len(doc["meshes"]), "cameras": len(doc["cameras"]),
            "materials": len(doc["materials"]),
            "animations": sorted(animations)}


def png_shape(path):
    with path.open("rb") as source:
        data = source.read(24)
    must(len(data) == 24 and data[:8] == b"\x89PNG\r\n\x1a\n", "invalid PNG: " + path.name)
    return struct.unpack(">II", data[16:24])


def validate_frames(root):
    base = root / "cinematic-frames-v3"
    report = load(base, "render-manifest.json")
    must(report.get("format") == "PNG" and report.get("camera") == "CAM_CINEMATIC",
         "wrong frame source or camera")
    must(report.get("range") == [1, 96] and report.get("fps") == 24,
         "unexpected frame range/fps")
    must(report.get("resolution") == [768, 432], "wrong cinematic resolution")
    must(math.isclose(report.get("expected_duration_seconds", 0), 4), "wrong duration")
    files = report.get("files")
    must(isinstance(files, list) and len(files) == 96, "missing camera frames")
    total = 0
    for index, entry in enumerate(files, 1):
        name = f"frame_{index:04d}.png"
        must(entry.get("name") == name, "missing/out-of-order frame: " + name)
        path = base / name
        must(path.is_file(), "frame missing: " + name)
        must(png_shape(path) == (768, 432), "frame shape mismatch: " + name)
        must(path.stat().st_size == entry.get("bytes"), "frame length mismatch: " + name)
        must(sha(path) == entry.get("sha256"), "frame hash mismatch: " + name)
        total += path.stat().st_size
    must(files[0]["sha256"] != files[-1]["sha256"], "no visible frame variation")
    return {"frames": len(files), "fps": 24, "seconds": 4,
            "input_bytes": total, "manifest_sha256": sha(base / "render-manifest.json")}


def validate_stills(root):
    base = root / "stills-v3"
    report = load(base, "review-manifest.json")
    shots = report.get("images")
    must([x.get("shot") for x in shots] == list(EXPECTED_SHOTS),
         "not all review angles present in the expected order")
    for item in shots:
        path = base / item["filename"]
        must(path.name == f"{item['shot']}.png" and path.is_file(), "missing still")
        must(png_shape(path) == (1280, 720), "wrong still resolution")
        must(path.stat().st_size == item["bytes"] and sha(path) == item["sha256"],
             "still bytes/checksum mismatch")
        must(item["architectural_cutaway"] == (item["shot"] == "architecture"),
             "architecture cutaway disclosure missing")
    return {"angles": len(shots), "resolution": [1280, 720],
            "manifest_sha256": sha(base / "review-manifest.json")}


def validate_video(root):
    movie = root / "monolith-cinematic-4s-v3.mp4"
    log = root / "video-verified-v3.log"
    must(movie.is_file() and movie.stat().st_size > 8192, "MP4 is missing or suspiciously small")
    with movie.open("rb") as stream:
        header = stream.read(8)
    must(header[4:8] == b"ftyp", "not an MP4 container")
    must(log.is_file(), "missing real AVFoundation decode receipt")
    text = log.read_text(encoding="utf-8")
    tag = "VIDEO_VERIFICATION_RESULT="
    must(tag in text, "missing successful video decoder output")
    record = json.loads(text.split(tag, 1)[1].strip())
    must(record.get("state") == "ACTUAL_MP4_VIDEO_DECODED_METADATA_PASS_VISUAL_REVIEW_PENDING",
         "video decoder did not report success")
    must(math.isclose(record["duration_seconds"], 4, abs_tol=.06), "MP4 duration incorrect")
    must(math.isclose(record["frame_rate"], 24, abs_tol=.1), "MP4 fps incorrect")
    must(record["width"] == 768 and record["height"] == 432 and record["video_tracks"] == 1,
         "MP4 track metadata mismatch")
    must(record.get("codec_fourcc") == "avc1", "MP4 video is not H.264")
    times = record["decoded_timestamps_seconds"]
    must(len(times) == 3 and times[0] < times[1] < times[2],
         "video sample decode timeline invalid")
    return {"duration_seconds": record["duration_seconds"], "fps": record["frame_rate"],
            "bytes": movie.stat().st_size, "sha256": sha(movie),
            "samples_decoded_seconds": times}


def audit(root):
    must(root.is_dir(), "review root does not exist")
    scene = load(root, "scene-v3-manifest.json")
    must(scene.get("room_meters") == [10, 14, 4.6], "room design dimensions changed")
    must(scene.get("objects", 0) >= 375, "scene geometry under expected detail")
    must(scene.get("materials", 0) >= 19 and len(scene.get("cameras", [])) == 6,
         "scene authored material/camera counts incomplete")
    must(scene.get("licensed_external_assets") == 0, "unexpected third-party asset")
    path = root / "monolith-showroom-v3.blend"
    must(path.is_file() and path.stat().st_size >= 100_000, "missing editable Blender project")
    results = {"state": "STRUCTURAL_AND_MEDIA_AUDIT_PASS_USER_VISUAL_APPROVAL_PENDING",
               "scene_sha256": sha(path),
               "scene_objects": scene["objects"],
               "blender_materials": scene["materials"],
               "glb": inspect_glb(root / "monolith-showroom-v3.glb"),
               "stills": validate_stills(root),
               "frames": validate_frames(root),
               "video": validate_video(root),
               "limitations": ["NO_INDEPENDENT_ARTISTIC_APPROVAL",
                               "NO_WEBGL_TARGET_RUNTIME_TEST",
                               "NO_STRUCTURAL_ENGINEERING_VALIDATION",
                               "NO_SOUNDTRACK_OR_AUDIO_REVIEW"]}
    return results


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--review-root", required=True, type=Path)
    p.add_argument("--output", type=Path)
    args = p.parse_args()
    report = audit(args.review_root)
    rendered = json.dumps(report, indent=2) + "\n"
    if args.output:
        must(args.output.is_absolute() and args.output.parent.is_dir(),
             "output path requires existing absolute parent")
        must(not args.output.exists(), "refusing to overwrite existing report")
        args.output.write_text(rendered, encoding="utf-8")
    print("GALLERY_AUDIT_RESULT=" + json.dumps(report, sort_keys=True))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, json.JSONDecodeError) as error:
        print("GALLERY_AUDIT_ERROR=" + str(error), file=sys.stderr)
        raise SystemExit(2) from error
