# DATA004-GUARDS BUG01 — native QA fixture corrections

| Field | Value |
|---|---|
| Status / owner | CLOSED / Codex |
| Found / stage | 2026-11-27 / W4 → W6 → W3 QA |
| Affected | DATA004-GUARDS; parent remains IN_PROGRESS |
| Evidence | source-retention-report previousRuns, initial 33 PASS / 2 FAIL |
| Scope | qa/test_source_retention.py and this bug/tracking |
| Resume | W7 completed, 45/45 PASS; no remaining QA blocker |

G15 expected terminal job to release capture, actual AUDIT_RECORD_INVALID: fixture had JOB_INTERRUPTED.retryable=true, while normative protocol and production validator require false. Correct fixture to false; do not relax production validator.

G21 expected JOB_INTERRUPTED after native multi-delete rollback; wrapper aborted synchronously while the production loop was still queueing more requests, causing a separate TransactionInactiveError. Schedule native abort in the second deletion request's real success callback, after all delete requests are queued. This tests pending transaction rollback without injecting an unrelated enqueue-after-abort exception. Preserve initial run and label injection explicitly. Recheck rollback of all records and pointer preservation on final source.

Closed after 35/35 corrected run and final expanded 45/45 run. Initial 33/2 evidence remains in previousRuns. Production job validation and expected protocol semantics were preserved. Native rollback, safe errors, pointer preservation and profile cleanup passed. Quota injection remains labeled; no claim of actual disk exhaustion.
