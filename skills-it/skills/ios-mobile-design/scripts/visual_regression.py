#!/usr/bin/env python3
"""Compare two approved, identically configured PNG captures. Never updates baselines."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageChops

def compare(reference, candidate, channel_tolerance=0, max_ratio=0.0, diff_path=None):
    if not 0 <= channel_tolerance <= 255 or not 0 <= max_ratio <= 1:
        raise ValueError("invalid tolerance")
    reference, candidate = Path(reference), Path(candidate)
    result = {"reference_sha256": hashlib.sha256(reference.read_bytes()).hexdigest(),
              "candidate_sha256": hashlib.sha256(candidate.read_bytes()).hexdigest(),
              "channel_tolerance": channel_tolerance, "max_changed_ratio": max_ratio}
    with Image.open(reference) as a0, Image.open(candidate) as b0:
        a, b = a0.convert("RGBA"), b0.convert("RGBA")
        result.update(reference_size=list(a.size), candidate_size=list(b.size))
        if a.size != b.size:
            return {**result, "status": "FAIL", "reason": "dimension_mismatch"}
        d = ImageChops.difference(a, b)
        channels = d.split()
        maximum = channels[0]
        for c in channels[1:]:
            maximum = ImageChops.lighter(maximum, c)
        mask = maximum.point(lambda x: 255 if x > channel_tolerance else 0)
        changed = mask.histogram()[255]
        ratio = changed / (a.width * a.height)
        bounds = mask.getbbox()
        if diff_path:
            p = Path(diff_path)
            p.parent.mkdir(parents=True, exist_ok=True)
            overlay = Image.new("RGBA", a.size, (255, 0, 255, 255))
            Image.composite(overlay, a, mask).save(p)
        return {**result, "status": "PASS" if ratio <= max_ratio else "FAIL",
                "changed_pixels": changed, "changed_ratio": ratio, "changed_bbox": bounds}

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("reference"); p.add_argument("candidate")
    p.add_argument("--channel-tolerance", type=int, default=0)
    p.add_argument("--max-changed-ratio", type=float, default=0.0)
    p.add_argument("--diff"); p.add_argument("--output", required=True)
    args = p.parse_args()
    result = compare(args.reference, args.candidate, args.channel_tolerance,
                     args.max_changed_ratio, args.diff)
    Path(args.output).write_text(json.dumps(result, indent=2)+"\n")
    print(json.dumps(result))
    return 0 if result["status"] == "PASS" else 1

if __name__ == "__main__":
    raise SystemExit(main())
