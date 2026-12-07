# Storage quota and resource GC for DB v3

Version 0.1. This profile extends SDD04 §2.3, §3.7 and §3.13 and the source guard contract. Evidence is tracked in [DATA004-QUOTA-GC](../../workflow/tasks/A1-DATA-004-QUOTA-GC.md).

## Audit metadata

The final new PageAnalysis write sums UTF-8 canonical JSON bytes of all persisted analyses plus the candidate. The sum must be at most 64 MiB. The transaction holds the analysis, capture, observation and motion assessment stores until commit. Existing-record replay adds zero bytes. Observation and motion assessment stores must be empty until their metadata schemas have supported writers and byte accounting. Their presence gives `AUDIT_UNSUPPORTED_SCHEMA` on a new save.

At the limit the repository returns `STORAGE_LIMIT`. Explicit export or deletion is the recovery path. A failed save performs no cleanup. The retention scan uses compact graph data so deleting recoverable data still works if a historical database exceeds the metadata budget. The DATA003 per-operation work limits and legacy inline capture policies still apply independently.

## Binary resources

- `addMhtmlAttachment(captureId, blob)` accepts a trusted producer's whole-page MHTML Blob, from one byte to 40 MiB. It labels the bytes `multipart/related`, hashes the original bytes with SHA-256, and creates a new attachment ID. Format detection is the caller's responsibility. The capture is a legacy v1 source and must still exist at commit.
- Resource is the closed SDD04 record `{id,mime,bytes,blob,createdAt}`. ID is lowercase SHA-256, size equals native Blob size, and MIME equals Blob type. The attachment is `{id,captureId,resourceId,kind:'mhtml',scope:'whole-page',createdAt}`. Dates use UTC ISO milliseconds. An attachment pins both source IDs. Reuse verifies pre-existing bytes before opening the final write transaction and checks size and MIME again under the lock. Concurrent writers can only add verified bytes under that digest and GC can only remove whole rows.
- Store inventory is scanned in the write transaction. The sum of distinct resource sizes must be at most 256 MiB. Under pressure, oldest unreferenced digests are selected first, breaking ties by ascending exact digest. The incoming digest is excluded. If there is insufficient eligible space, `STORAGE_LIMIT` aborts the operation. Deletions and both inserts share one transaction, including when the browser reports quota exhaustion. This profile does not count inline legacy captures as resource-store Blobs.
- `collectUnusedResources()` returns `{deleted,freedBytes}`. It verifies the source graph and resource inventory under the same write lock. An opaque dependent record, active job, unsupported version, broken source edge or malformed Resource prevents the sweep. Drafts remain a conservative barrier, including drafts that are keeping export sources. Resource digest verification is performed on read, after the transaction returns an immutable Blob snapshot. `readResource(id)` returns null for a missing record and `HASH_MISMATCH` for bytes inconsistent with the ID.

The repository APIs are internal. This profile covers the current PageAnalysis, Capture v1, MHTML attachment and Resource schemas. Wiring the legacy MHTML caller, export lease ownership, A2/M writers and Audit Save screens are separate work. Their writers and collectors must share source-store transactions before their reference shapes can participate in deletion.
