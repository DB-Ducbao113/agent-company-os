# Worker observation contract

The Orchestrator's host adapter queries the real worker tool, records the raw
response, and supplies normalized correlation fields. Workers do not write their
own health certificates. Keep files within the task observation directory and
redact secret values before persisting tool evidence.

`worker-tool.json` contains the fields below plus a nonempty `raw` object holding
the observed tool response. `worker.json` contains those same normalized fields
and `evidence` instead of `raw`:

```json
{
  "schema_version": 1,
  "worker_id": "worker-01",
  "task_id": "task-01",
  "dispatch_id": "attempt-01",
  "adapter": "host-worker-api",
  "status": "running",
  "observed_at": "2026-12-08T00:00:00Z",
  "last_progress_at": "2026-12-08T00:00:00Z",
  "evidence": {
    "path": "worker-tool.json",
    "sha256": "REPLACE_WITH_ACTUAL_SHA256_OF_WORKER_TOOL_JSON_BYTES"
  }
}
```

These example timestamps expire and are not health evidence. Compute the digest
from the actual bytes after writing the snapshot. For acceptance, query the tool
again and use `completed`; completion does not need a running heartbeat. A tool
that cannot establish assignment identity, fresh status, or running progress
cannot satisfy that precondition. Record UNKNOWN/BLOCKED and the recovery action.

Store assignment inputs and output digests, gate reports, independent review,
and the Orchestrator decision separately in the task ledger. This observation
format certifies none of those other prerequisites.
