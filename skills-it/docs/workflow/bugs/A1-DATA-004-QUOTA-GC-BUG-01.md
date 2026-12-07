# DATA004-QUOTA-GC BUG01 — reusing a damaged resource

| Field | Value |
|---|---|
| Status / owner | CLOSED / Codex |
| Stage | W5 review → W3 fix → W7 native recheck |
| Scope | Resource repository and quota test Q05 |
| Evidence | Previous and final runs in qa/artifacts/storage-quota-report.json |

The first implementation used the stored digest key, MIME and size to decide reuse. A corrupted stored Blob with the same size and MIME could still be attached. Review identified this gap even though the first suite passed.

The writer now verifies any existing Blob before reuse. The final transaction still checks occupancy, size and MIME. Concurrent writers verify every new Blob before adding it, and GC removes complete rows under the same write lock. Q05 seeds a same-size corrupted Blob, checks `HASH_MISMATCH` on both read and attachment admission, and confirms there is no new attachment. Final native suite passed.
