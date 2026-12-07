# Source guards v1 — DATA004 current-schema profile

Version 0.2, 2026-11-27. Normative supplement to [SDD04](../04-data-and-storage.md) §2.3/3.13. Version 0.2 adds the closed attachment profile and compact graph accounting. See [DATA004-GUARDS](../../workflow/tasks/A1-DATA-004-GUARDS.md) and [storage quota and GC](storage-quota-v1.md) for evidence and policy.

## Scope and safe rollout

Protect existing legacy captures and immutable PageAnalysis sources before production Save. No schema upgrade, message capability, UI, Observation/MotionAssessment CRUD or resource writer is introduced here. Quota/resource GC remains a separate DATA004 child; this profile alone does not pass DATA004 or enable Save.

`putCapture` takes a detached, bounded JSON snapshot before its first await. Only schemaVersion 1 is writable by this legacy API. Existing capture data is compared by canonical JSON including private replay and embedded bytes. Equal replay is allowed without inspecting unrelated sources. Changed existing data requires a complete guard scan; a referenced capture returns `CAPTURE_IN_USE`. New IDs cannot replace existing records. No derived Capture v2 is invented. Failure before commit leaves data and latestCaptureId unchanged; the existing post-commit convenience pointer remains outside IndexedDB.

`deleteCapture(id)` deletes only that capture; a missing ID returns false, a protected source throws `CAPTURE_IN_USE`. `deletePageAnalysis(id)` likewise returns a boolean or `AUDIT_IN_USE`; it never deletes captures or lineage parents. No message route is enabled by these repository primitives.

`pruneCaptures(keep=5)` and `prunePageAnalyses(keep=10)` preserve all referenced sources plus the newest `keep` unreferenced records. keep is an integer 0..1000; date order uses finite parsed createdAt, missing/null legacy dates sort oldest, ties use exact descending ID code units. Malformed non-null dates stop the operation. Eligibility is computed from the initial graph, without cascading newly unpinned parents in the same pass. Return `{deleted: number}`; blocked scans abort the entire operation.

## Reference graph and unsupported records

All destructive operations open one readwrite transaction over captures, analyses, resources, attachments, comparisons, reviews, groups, observations, motionAssessments, jobs and uiDrafts. The scan, decision and mutations run synchronously in IndexedDB callbacks, with no network/digest await. This overlaps DATA003 final save's analyses/captures transaction: either save wins and pins the source, or deletion/change wins and save fails its existing final source fence. Future writers MUST overlap the source stores in their final readwrite transaction too.

PageAnalysis uses the existing full structural validator, then pins captureRefs and derivedFromId. Every stored record pins its sources independently, so this covers transitive lineage without recursion or cascade. Missing lineage/capture targets, self-links and cycles block destructive operations. Hash verification remains the save/read repository's job; guards never discard a reference merely because its hash is suspect. An observationRef cannot be resolved by this profile and blocks destruction.

Only legacy Capture v1 has a current adapter. Non-null lineage on a legacy capture is unsupported; Capture v2 or unknown versions block destructive operations. Invalid record/key/date or malformed PageAnalysis gives `AUDIT_RECORD_INVALID`; future analysis/capture schema gives `AUDIT_UNSUPPORTED_SCHEMA`.

Jobs use the existing `publicAuditJob` validator. Current page-analysis jobs have no persisted capture/resource source fields. Queued or running jobs conservatively block destructive operations with `SOURCE_GRAPH_UNAVAILABLE`. Valid terminal jobs do not pin sources. Malformed jobs block deletion and lease expiry alone does not release a job.

An attachment matching the closed MHTML profile pins its capture and resource. A malformed attachment is an opaque barrier, and a missing target blocks the operation. Every valid CaptureGroup revision pins its reference captures. A malformed group or an unrecognized dependent row blocks the operation with `SOURCE_GRAPH_UNAVAILABLE`. `uiDrafts` remains opaque. Capture and analysis retention leave resource rows for the dedicated GC operation.

## Bounds, errors and lifecycle

Cursor scanning is bounded to 10,000 total graph records and 64 MiB of projected graph JSON. For analyses, the projection stores only ID, creation time, lineage parent and capture IDs after full structural validation. Recommendation and evidence payloads count toward the separate persisted metadata quota. Excess graph work gives `AUDIT_LIMIT_EXCEEDED` and no changes. Legacy input is strict JSON, max 40 MiB, depth 64 and 1,000,000 values. Accessors, toJSON, custom prototypes, cycles, undefined and nonfinite values are rejected without invocation. IDs are nonempty strings, at most 1024 UTF-8 bytes, without C0/DEL. Analysis IDs additionally satisfy the current UUID profile. Errors expose only a fixed code and message. A future DELETE_CAPTURE route must review its authorized reference-ID DTO under SDD04.

Fixed codes: BAD_MESSAGE, CAPTURE_IN_USE, AUDIT_IN_USE, AUDIT_RECORD_INVALID, AUDIT_UNSUPPORTED_SCHEMA, AUDIT_REF_MISSING, AUDIT_REF_CYCLE, SOURCE_GRAPH_UNAVAILABLE, AUDIT_LIMIT_EXCEEDED, STORAGE_LIMIT, JOB_INTERRUPTED, INTERNAL_ERROR. Native quota maps to STORAGE_LIMIT; native abort maps to JOB_INTERRUPTED; other errors map to INTERNAL_ERROR. Connections close on success/failure, and late rejected DB opens remain owned by database(). No schema migration, user data rewrite or pointer update happens on rejected guard operations.
