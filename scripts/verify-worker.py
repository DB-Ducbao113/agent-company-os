"""Fail-closed worker preflight over a fresh, adapter-produced observation.

Usage: python scripts/verify-worker.py observation.json --task ID --dispatch ID
       --worker ID --expect running|completed

This validates recorded observations, not a live service. The host adapter must
query the worker tool and write the snapshot; workers cannot certify themselves.
"""
import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import sys

OBSERVATION_MAX_AGE = 120
PROGRESS_MAX_AGE = 300
FUTURE_TOLERANCE = 10


def timestamp(value):
    if not isinstance(value, str):
        raise ValueError("timestamp is missing or not a string")
    value = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if value.tzinfo is None or value.utcoffset().total_seconds() != 0:
        raise ValueError("timestamps must include UTC timezone")
    return value


def validate(path, task, dispatch, worker, expected, now=None):
    """Return all failures without exposing raw worker output."""
    errors = []
    now = now or datetime.now(timezone.utc)
    try:
        path = Path(path).resolve()
        with path.open("rb") as stream:
            record_bytes = stream.read(524289)
        if len(record_bytes) > 524288:
            raise ValueError("observation record exceeds 512 KiB")
        record = json.loads(record_bytes)
        if type(record.get("schema_version")) is not int or record["schema_version"] != 1:
            errors.append("unsupported observation schema")
        for key, value in (("task_id", task), ("dispatch_id", dispatch), ("worker_id", worker)):
            if not value or record.get(key) != value:
                errors.append(f"{key} does not match the dispatch assignment")
        if expected not in ("running", "completed") or record.get("status") != expected:
            errors.append("worker status does not satisfy the requested action")
        if not isinstance(record.get("adapter"), str) or not record["adapter"].strip():
            errors.append("adapter identity is missing")
        observed = timestamp(record.get("observed_at"))
        age = (now - observed).total_seconds()
        if age > OBSERVATION_MAX_AGE or age < -FUTURE_TOLERANCE:
            errors.append("worker observation is expired or future-dated")
        if expected == "running":
            progress = timestamp(record.get("last_progress_at"))
            if not -FUTURE_TOLERANCE <= (now - progress).total_seconds() <= PROGRESS_MAX_AGE:
                errors.append("worker progress/heartbeat is expired or future-dated")
            if (progress - observed).total_seconds() > FUTURE_TOLERANCE:
                errors.append("progress timestamp is newer than the observation")
        evidence = record.get("evidence", {})
        raw_path = (path.parent / evidence["path"]).resolve()
        if not raw_path.is_relative_to(path.parent):
            raise ValueError("worker evidence must remain in the task observation directory")
        with raw_path.open("rb") as stream:
            raw = stream.read(2097153)
        if not raw or len(raw) > 2097152:
            raise ValueError("worker evidence is empty or exceeds 2 MiB")
        if hashlib.sha256(raw).hexdigest() != evidence.get("sha256"):
            errors.append("worker evidence digest mismatch")
        snapshot = json.loads(raw)
        if type(snapshot.get("schema_version")) is not int or snapshot["schema_version"] != 1:
            errors.append("unsupported snapshot schema")
        keys = ("schema_version", "worker_id", "task_id", "dispatch_id", "adapter", "status", "observed_at")
        if expected == "running":
            keys += ("last_progress_at",)
        if any(snapshot.get(key) != record.get(key) for key in keys):
            errors.append("snapshot identity, status or timestamps differ from the record")
        if not isinstance(snapshot.get("raw"), dict) or not snapshot["raw"]:
            errors.append("raw tool response is missing")
    except (OSError, ValueError, TypeError, KeyError, AttributeError) as exc:
        errors.append(f"invalid or unavailable worker observation: {type(exc).__name__}")
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("observation")
    parser.add_argument("--task", required=True)
    parser.add_argument("--dispatch", required=True)
    parser.add_argument("--worker", required=True)
    parser.add_argument("--expect", choices=("running", "completed"), required=True)
    args = parser.parse_args()
    errors = validate(args.observation, args.task, args.dispatch, args.worker, args.expect)
    print(json.dumps({"decision": "BLOCKED" if errors else "ELIGIBLE", "errors": errors}))
    return bool(errors)


if __name__ == "__main__":
    sys.exit(main())
