import copy
from datetime import datetime, timedelta, timezone
import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

SPEC = importlib.util.spec_from_file_location("worker_guard", Path(__file__).parents[1] / "verify-worker.py")
GUARD = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(GUARD)


class WorkerGuardTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.path = Path(self.directory.name) / "worker.json"
        self.now = datetime(2026, 12, 8, tzinfo=timezone.utc)
        self.record = {
            "schema_version": 1, "worker_id": "worker", "task_id": "task",
            "dispatch_id": "attempt", "adapter": "test-adapter", "status": "running",
            "observed_at": self.now.isoformat(), "last_progress_at": self.now.isoformat(),
        }

    def write(self, record=None, raw_changes=None):
        record = copy.deepcopy(record or self.record)
        snapshot = dict(record, raw={"status": record["status"]})
        snapshot.update(raw_changes or {})
        raw = json.dumps(snapshot).encode()
        (self.path.parent / "tool.json").write_bytes(raw)
        record["evidence"] = {"path": "tool.json", "sha256": hashlib.sha256(raw).hexdigest()}
        self.path.write_text(json.dumps(record), encoding="utf-8")
        return record

    def errors(self, expected="running", **kwargs):
        return GUARD.validate(self.path, kwargs.get("task", "task"), kwargs.get("dispatch", "attempt"),
                              kwargs.get("worker", "worker"), expected, now=self.now)

    def test_fresh_matching_running_observation_is_eligible(self):
        self.write()
        self.assertEqual(self.errors(), [])

    def test_old_attempt_task_or_worker_cannot_supply_result(self):
        self.write()
        for key in ("task", "dispatch", "worker"):
            with self.subTest(key=key):
                self.assertTrue(self.errors(**{key: "other"}))

    def test_expired_or_future_observation_is_blocked(self):
        for seconds in (-121, 11):
            record = dict(self.record, observed_at=(self.now + timedelta(seconds=seconds)).isoformat())
            self.write(record)
            self.assertTrue(self.errors())

    def test_stalled_progress_and_missing_progress_are_blocked(self):
        record = dict(self.record, last_progress_at=(self.now - timedelta(seconds=301)).isoformat())
        self.write(record)
        self.assertTrue(self.errors())
        record.pop("last_progress_at")
        self.write(record)
        self.assertTrue(self.errors())

    def test_completed_worker_needs_fresh_observation_but_no_heartbeat(self):
        record = dict(self.record, status="completed")
        record.pop("last_progress_at")
        self.write(record)
        self.assertEqual(self.errors("completed"), [])
        self.assertTrue(self.errors("running"))

    def test_unknown_failed_or_blocked_workers_are_rejected(self):
        for status in ("unknown", "failed", "blocked", "idle"):
            self.write(dict(self.record, status=status))
            self.assertTrue(self.errors())

    def test_modified_evidence_cannot_reuse_the_digest(self):
        self.write()
        (self.path.parent / "tool.json").write_text("{}")
        self.assertTrue(self.errors())

    def test_snapshot_mismatch_or_missing_raw_response_is_blocked(self):
        self.write(raw_changes={"dispatch_id": "old"})
        self.assertTrue(self.errors())
        self.write(raw_changes={"raw": {}})
        self.assertTrue(self.errors())

    def test_missing_malformed_and_incomplete_records_fail_closed(self):
        self.assertTrue(self.errors())
        for content in ("not json", "{}", "[]"):
            self.path.write_text(content)
            self.assertTrue(self.errors())

    def test_evidence_outside_task_directory_is_rejected(self):
        record = self.write()
        record["evidence"]["path"] = "../other-task/tool.json"
        self.path.write_text(json.dumps(record))
        self.assertTrue(self.errors())

    def test_unzoned_or_non_utc_timestamp_is_rejected(self):
        for value in ("2026-12-08T00:00:00", "2026-12-08T07:00:00+07:00"):
            self.write(dict(self.record, observed_at=value))
            self.assertTrue(self.errors())

    def test_boolean_schema_version_is_not_an_integer_version(self):
        self.write(dict(self.record, schema_version=True))
        self.assertTrue(self.errors())

    def test_boolean_snapshot_version_is_not_an_integer_version(self):
        self.write(raw_changes={"schema_version": True})
        self.assertTrue(self.errors())

    def test_oversized_record_or_evidence_is_rejected(self):
        self.path.write_bytes(b" " * 524289)
        self.assertTrue(self.errors())
        self.write()
        (self.path.parent / "tool.json").write_bytes(b" " * 2097153)
        self.assertTrue(self.errors())


if __name__ == "__main__":
    unittest.main()
