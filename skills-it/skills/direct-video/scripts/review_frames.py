"""Extract full-frame PNGs and a timestamp manifest from a local review video."""

import argparse
from bisect import bisect_left, bisect_right
from fractions import Fraction
import hashlib
import json
from pathlib import Path
import subprocess


def offset(value):
    fields = value.split(":")
    try:
        if len(fields) > 3 or any(not part.isdecimal() for part in fields[:-1]):
            raise ValueError
        seconds = Fraction(fields[-1])
        if seconds < 0 or (len(fields) > 1 and seconds >= 60):
            raise ValueError
        if len(fields) == 3 and int(fields[1]) >= 60:
            raise ValueError
        for unit, part in enumerate(reversed(fields[:-1]), start=1):
            seconds += int(part) * 60 ** unit
        return seconds
    except (ValueError, ZeroDivisionError) as error:
        raise argparse.ArgumentTypeError("Use seconds, MM:SS.sss, or HH:MM:SS.sss") from error


def run(command):
    result = subprocess.run(command, capture_output=True, encoding="utf-8", errors="replace")
    if result.returncode:
        raise ValueError(f"{command[0]}: {result.stderr.strip()}")
    return result.stdout


def probe(source):
    info = json.loads(run([
        "ffprobe", "-v", "error", "-select_streams", "V:0", "-show_frames", "-show_streams",
        "-show_entries",
        "stream=index,codec_name,width,height,time_base,avg_frame_rate:frame=best_effort_timestamp,duration,pkt_duration",
        "-of", "json", str(source),
    ]))
    streams = info.get("streams", [])
    frames = info.get("frames", [])
    if not streams or not frames:
        raise ValueError("The file has no decodable video frames")
    if any("best_effort_timestamp" not in frame for frame in frames):
        raise ValueError("Missing frame timestamps in the selected video stream")
    timestamps = [int(frame["best_effort_timestamp"]) for frame in frames]
    if timestamps != sorted(timestamps):
        raise ValueError("Frame timestamps are out of presentation order")
    last_duration = int(frames[-1].get("duration", frames[-1].get("pkt_duration", 0)))
    return streams[0], timestamps, max(last_duration, 0)


def sha256(source):
    with source.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def frame_selector(indices):
    """Group contiguous indices so long spans fit in the FFmpeg command line."""
    ranges = []
    first = last = indices[0]
    for index in indices[1:]:
        if index != last + 1:
            ranges.append((first, last))
            first = index
        last = index
    ranges.append((first, last))
    return "+".join(
        f"eq(n\\,{first})" if first == last else f"between(n\\,{first}\\,{last})"
        for first, last in ranges
    )


def extract(args):
    source = args.video.resolve()
    if not source.is_file():
        raise ValueError(f"Expected a local video file: {source}")
    stream, timestamps, last_duration = probe(source)
    time_base = Fraction(stream["time_base"])
    offsets = [(timestamp - timestamps[0]) * time_base for timestamp in timestamps]
    video_end = offsets[-1] + last_duration * time_base

    def visible_frame(time):
        if time > offsets[-1] and time >= video_end:
            raise ValueError(f"Time {float(time):g}s is beyond the video frames")
        return bisect_right(offsets, time) - 1

    requests = []
    for time in args.at:
        requests.append({"requestedSeconds": str(time), "frame": visible_frame(time)})
    for index in args.frame:
        if not 0 <= index < len(timestamps):
            raise ValueError(f"Frame {index} is out of range (0–{len(timestamps) - 1})")
        requests.append({"requestedFrame": index, "frame": index})

    selected = set()
    for request in requests:
        index = request["frame"]
        start = max(0, index - args.context)
        end = min(len(timestamps), index + args.context + 1)
        selected.update(range(start, end))

    spans = []
    for start, end in args.span:
        if start >= end or end > video_end:
            raise ValueError("Each span needs START < END within the video")
        first = visible_frame(start)
        stop = bisect_left(offsets, end)
        spans.append({
            "startSeconds": str(start), "endSeconds": str(end),
            "firstFrame": first, "lastFrame": stop - 1,
        })
        selected.update(range(max(0, first - args.context), min(len(timestamps), stop + args.context)))

    destination = args.out.resolve()
    destination.mkdir(parents=True, exist_ok=False)
    indices = sorted(selected)
    expr = frame_selector(indices)
    run([
        "ffmpeg", "-v", "error", "-nostdin", "-i", str(source), "-map", "0:V:0",
        "-vf", f"select={expr}", "-fps_mode", "passthrough", "-frames:v", str(len(indices)),
        "-c:v", "png", "-start_number", "0", str(destination / "decoded-%08d.png"),
    ])
    files = sorted(destination.glob("decoded-*.png"))
    if len(files) != len(indices):
        raise ValueError(f"Decoded {len(files)} checkpoint images, expected {len(indices)}")

    evidence = []
    for image, index in zip(files, indices):
        filename = f"frame-{index:08d}.png"
        image.rename(destination / filename)
        evidence.append({
            "frame": index, "pts": timestamps[index], "secondsFromFirstFrame": str(offsets[index]),
            "file": filename,
        })
    manifest = {
        "source": str(source), "sha256": sha256(source), "stream": stream,
        "frameCount": len(timestamps), "requests": requests, "spans": spans, "frames": evidence,
    }
    (destination / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8",
    )
    print(f"Extracted {len(evidence)} frames to {destination}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("--at", type=offset, action="append", default=[])
    parser.add_argument("--frame", type=int, action="append", default=[])
    parser.add_argument("--span", type=offset, nargs=2, action="append", default=[], metavar=("START", "END"),
                        help="Every displayed frame in this time span, excluding END")
    parser.add_argument("--context", type=int, default=0, help="Include this many frames before and after")
    parser.add_argument("--out", type=Path, required=True, help="New directory for checkpoints")
    args = parser.parse_args()
    if not (args.at or args.frame or args.span) or args.context < 0:
        parser.error("Provide --at, --frame, or --span and a nonnegative --context")
    try:
        extract(args)
    except (KeyError, OSError, ValueError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
