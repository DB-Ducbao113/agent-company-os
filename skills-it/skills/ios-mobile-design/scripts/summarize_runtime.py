#!/usr/bin/env python3
"""Summarize actual collected frame callbacks without making a release verdict."""
import argparse
import json
import hashlib
from pathlib import Path
from performance_contract import frame_summary

def summarize(raw, nominal_hz):
    receipt = raw["mobile_kit"] if "mobile_kit" in raw else raw
    if receipt.get("evidence_kind") != "runtime_diagnostic":
        raise ValueError("expected runtime_diagnostic evidence")
    if len(receipt["runs"]) < 3:
        raise ValueError("three or more runs required")
    if nominal_hz <= 0:
        raise ValueError("positive nominal refresh required")
    if len({r["id"] for r in receipt["runs"]}) != len(receipt["runs"]):
        raise ValueError("duplicate run IDs")
    runs = [{"id": r["id"], "elapsed_ms": r["duration_ms"],
             **frame_summary(r["frames"], nominal_hz)} for r in receipt["runs"]]
    frames = [frame for r in receipt["runs"] for frame in r["frames"]]
    return {"platform": receipt["platform"], "os": receipt["os"],
            "mode": receipt["build_mode"], "scenario": receipt["scenario"],
            "nominal_hz": nominal_hz, "scope": "Diagnostic only; nominal budget, not measured display refresh, FPS, jank or paired baseline/candidate performance acceptance.",
            "acceptance": "NOT_VERIFIED", "state": receipt["state"],
            "runs": runs, "all_frames": frame_summary(frames, nominal_hz)}

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("receipt",type=Path); p.add_argument("--nominal-hz",type=float,required=True)
    p.add_argument("--output",type=Path,required=True)
    a=p.parse_args(); data=a.receipt.read_bytes()
    result=summarize(json.loads(data),a.nominal_hz)
    result["receipt_sha256"]=hashlib.sha256(data).hexdigest()
    a.output.write_text(json.dumps(result,indent=2)+"\n")
    print(json.dumps({k:v for k,v in result.items() if k!="runs"}))
if __name__=="__main__": main()
