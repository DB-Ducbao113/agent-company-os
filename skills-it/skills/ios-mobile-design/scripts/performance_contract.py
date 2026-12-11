#!/usr/bin/env python3
"""Compare paired rendering measurements; never certify synthetic data as device evidence."""
import argparse
import hashlib
import json
import math
import statistics
from pathlib import Path

MATCH = ("device", "os", "refresh_hz", "mode", "scenario", "duration_s",
         "input_sha256", "renderer", "thermal_state", "network_profile",
         "brightness_percent")
LIMITS = {"peak_ram_mb": .10, "cold_start_ms": .05, "energy_mwh": .10}
REQUIRED_FRAMES = 300

def positive(value):
    return type(value) in (int, float) and math.isfinite(value) and value > 0

def percentile(values, p):
    ordered = sorted(values)
    return ordered[max(0, math.ceil(len(ordered) * p) - 1)]

def frame_summary(frames, hz):
    budget = 1_000_000 / hz
    if not isinstance(frames, list) or len(frames) < REQUIRED_FRAMES:
        raise ValueError(f"at least {REQUIRED_FRAMES} frames required")
    for f in frames:
        if not all(type(f[k]) in (int, float) and math.isfinite(f[k]) and f[k] >= 0
                   for k in ("build_us", "raster_us", "total_span_us")):
            raise ValueError("invalid frame timing")
    stages = {k: [f[k] for f in frames] for k in ("build_us", "raster_us", "total_span_us")}
    return {
        "count": len(frames),
        "budget_ms": budget / 1000,
        "over_budget_rate": sum(max(f["build_us"], f["raster_us"]) > budget for f in frames) / len(frames),
        **{key: {"p50_ms": percentile(v, .5) / 1000,
                 "p95_ms": percentile(v, .95) / 1000,
                 "p99_ms": percentile(v, .99) / 1000,
                 "max_ms": max(v) / 1000}
           for key, v in stages.items()},
    }

def compare(doc):
    findings = []
    def add(rule, status, detail):
        findings.append({"rule": rule, "status": status, "detail": detail})
    groups = [doc["baseline"], doc["candidate"]]
    meta = [g["metadata"] for g in groups]
    for field in MATCH:
        if any(field not in m or m[field] in (None, "") for m in meta):
            add("match/" + field, "NOT_VERIFIED", "required metadata absent")
        else:
            add("match/" + field, "PASS" if meta[0][field] == meta[1][field] else "FAIL",
                [m[field] for m in meta])
    for m in meta:
        if not positive(m.get("refresh_hz")) or not positive(m.get("duration_s")):
            raise ValueError("positive refresh_hz and duration_s required")
        if not isinstance(m.get("commit"), str) or not m["commit"].strip():
            raise ValueError("commit required")
        digest = m.get("input_sha256", "")
        if len(digest) != 64 or any(c not in "0123456789abcdefABCDEF" for c in digest):
            raise ValueError("valid input_sha256 required")
        if m.get("mode") not in ("profile", "release"):
            add("build_mode", "FAIL", "debug/non-release-style measurement")
    real = doc.get("evidence_kind") == "physical_device" and all(m.get("physical_device") is True for m in meta)
    add("physical_evidence", "PASS" if real else "NOT_VERIFIED",
        "metadata attestation only; device logs must be reviewed" if real else "synthetic/simulator/missing device evidence")
    summaries = []
    for group, m in zip(groups, meta):
        runs = group["runs"]
        if len(runs) < 3:
            add("repeat_count", "FAIL", "at least three runs per build")
        if not runs:
            raise ValueError("no runs")
        if len({r["id"] for r in runs}) != len(runs):
            raise ValueError("duplicate run IDs")
        summaries.append([frame_summary(r["frames"], m["refresh_hz"]) for r in runs])
    for i, s in enumerate(summaries[1]):
        good = s["over_budget_rate"] < .01 and all(
            s[k]["p95_ms"] <= s["budget_ms"] for k in ("build_us", "raster_us"))
        add("candidate_frame_budget", "PASS" if good else "FAIL",
            {"run": groups[1]["runs"][i]["id"], "over_budget_rate": s["over_budget_rate"],
             "budget_ms": s["budget_ms"]})
    for key, limit in LIMITS.items():
        values = [[r.get(key) for r in g["runs"]] for g in groups]
        if not all(positive(v) for group in values for v in group):
            add(key, "NOT_VERIFIED", "positive measurements required on every run")
            continue
        baseline, candidate = [statistics.median(x) for x in values]
        delta = candidate / baseline - 1
        add(key, "PASS" if delta <= limit else "FAIL",
            {"baseline_median": baseline, "candidate_median": candidate,
             "relative_change": delta, "proposed_limit": limit})
    runs = [r for g in groups for r in g["runs"]]
    if not all(type(r.get("sensor_expected")) is int and r["sensor_expected"] > 0 and
               type(r.get("sensor_received")) is int and r["sensor_received"] >= 0
               for r in runs):
        add("sensor_parity", "NOT_VERIFIED", "positive expected count and received count required")
    else:
        add("sensor_parity", "PASS" if all(r["sensor_expected"] == r["sensor_received"] for r in runs)
            and len({r["sensor_expected"] for r in runs}) == 1 else "FAIL",
            "exact count parity on same replay input; ordering/sequence validation separate")
    digests = [r.get("workout_digest") for r in runs]
    if not all(isinstance(d, str) and len(d) == 64 and all(c in "0123456789abcdefABCDEF" for c in d) for d in digests):
        add("workout_parity", "NOT_VERIFIED", "canonical metric digest missing")
    else:
        add("workout_parity", "PASS" if len(set(d.lower() for d in digests)) == 1 else "FAIL",
            "canonical workout metric hashes; review tolerance policy and source separately")
    for flag in ("memory_leak_checked", "memory_leak_absent"):
        vals = [r.get(flag) for r in groups[1]["runs"]]
        status = "NOT_VERIFIED" if any(type(v) is not bool for v in vals) else ("PASS" if all(vals) else "FAIL")
        add(flag, status, "requires separate memory trace evidence")
    counts = {s: sum(f["status"] == s for f in findings) for s in ("PASS", "FAIL", "NOT_VERIFIED")}
    verdict = "FAIL" if counts["FAIL"] else "NOT_VERIFIED" if counts["NOT_VERIFIED"] else "PASS"
    return {"verdict": verdict, "counts": counts, "findings": findings,
            "baseline_frames": summaries[0], "candidate_frames": summaries[1],
            "scope": "FrameTiming stage over-budget proxy, not actual display jank/FPS; physical device and other metrics require trace evidence."}

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("input", type=Path)
    p.add_argument("--output", type=Path, required=True)
    args = p.parse_args()
    result = compare(json.loads(args.input.read_text()))
    args.output.write_text(json.dumps(result, indent=2) + "\n")
    print(json.dumps({"verdict": result["verdict"], "counts": result["counts"]}))
    return {"PASS": 0, "FAIL": 1, "NOT_VERIFIED": 2}[result["verdict"]]

if __name__ == "__main__":
    raise SystemExit(main())
