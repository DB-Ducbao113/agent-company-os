"""Safely encode a verified Blender PNG manifest with an external FFmpeg binary."""

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys


def digest(path):
    with path.open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()


def load_frames(folder, dest, fps):
    if not folder.is_absolute() or not folder.is_dir():
        raise ValueError("--frames-dir must be an existing absolute directory")
    if not dest.is_absolute() or dest.suffix.lower() != ".mp4":
        raise ValueError("--output must be an absolute .mp4 path")
    if dest.exists():
        raise FileExistsError("Refusing to overwrite: " + str(dest))
    if not dest.parent.is_dir():
        raise ValueError("Destination parent directory must already exist")
    if not 1 <= fps <= 120:
        raise ValueError("fps must be in 1..120")
    manifest = folder / "render-manifest.json"
    if not manifest.is_file():
        raise ValueError("Missing source render-manifest.json")
    values = json.loads(manifest.read_text(encoding="utf-8"))
    frames = values.get("files")
    if not isinstance(frames, list) or not frames or values.get("format") != "PNG":
        raise ValueError("Only verified PNG render manifests can be encoded")
    start, end = values.get("range", [None, None])
    if not all(type(v) is int for v in (start, end)) or end - start + 1 != len(frames):
        raise ValueError("Manifest frame range/count mismatch")
    if fps != values.get("fps"):
        raise ValueError("Encoding fps must equal source manifest fps")
    for index, item in enumerate(frames, start):
        expected = f"frame_{index:04d}.png"
        if not isinstance(item, dict) or item.get("name") != expected:
            raise ValueError("Non-contiguous or unsafe frame name")
        path = folder / expected
        if not path.is_file() or path.stat().st_size != item.get("bytes"):
            raise ValueError("Missing or changed frame: " + expected)
        if digest(path) != item.get("sha256"):
            raise ValueError("Frame checksum mismatch: " + expected)
    return start, end, values


def encode(folder, dest, start, end, fps, ffmpeg):
    command = [ffmpeg, "-hide_banner", "-nostdin", "-loglevel", "error", "-n",
               "-framerate", str(fps), "-start_number", str(start),
               "-i", str(folder / "frame_%04d.png"), "-frames:v", str(end - start + 1),
               "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
               "-movflags", "+faststart", str(dest)]
    completed = subprocess.run(command, capture_output=True, text=True, timeout=180)
    if completed.returncode:
        raise RuntimeError("FFmpeg rejected input or encoding: " + completed.stderr[-300:])
    if not dest.is_file() or dest.stat().st_size <= 16:
        raise RuntimeError("Encoder returned success but no valid output file")
    with dest.open("rb") as stream:
        stream.seek(4)
        if stream.read(4) != b"ftyp":
            raise RuntimeError("Output is not a recognizable MP4 container")
    return completed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--frames-dir", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--fps", type=int, required=True)
    args = parser.parse_args()
    start, end, manifest = load_frames(args.frames_dir, args.output, args.fps)
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("FFmpeg binary is not available on PATH; PNG frames remain valid")
    encode(args.frames_dir, args.output, start, end, args.fps, ffmpeg)
    print("ENCODE_RESULT=" + json.dumps({
        "state": "ENCODED_NOT_VISUALLY_APPROVED",
        "input_manifest_sha256": digest(args.frames_dir / "render-manifest.json"),
        "source_camera": manifest.get("camera"),
        "output": str(args.output), "output_sha256": digest(args.output),
        "expected_duration_seconds": (end - start + 1) / args.fps,
        "frames": end - start + 1, "fps": args.fps,
        "metadata_probe": "NOT_RUN", "full_playback_review": "NOT_RUN",
    }, sort_keys=True))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, RuntimeError, subprocess.TimeoutExpired,
            json.JSONDecodeError) as error:
        print("ENCODE_ERROR=" + str(error), file=sys.stderr)
        sys.exit(2)
