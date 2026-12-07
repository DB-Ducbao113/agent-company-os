# A1-DATA-004-QUOTA-GC — quota and resource lifecycle

| Field | Value |
|---|---|
| Owner / milestone | Codex / A1 |
| Status / stage | PASS / W8–W9, current DB v3 profile |
| Source | SDD04 §2.3/3.7/3.13; 04-REQ-05; 04-TC-04/05/12 |
| Dependencies | DATA004-GUARDS PASS45/45; DATA003 PASS61/61; SDD04 Resource and Attachment profiles reviewed |
| Resume / nextAction | W9 close DATA004 A1 storage scope. SITE002 requires its own review. |
| blockedAtStage | None |
| Allowlist | analysis-repository.js, source-retention.js, new audit/resource-repository.js, related contracts/SDD04/board/log/cards, source-retention and repository QA, new storage-quota QA and report, regression reports and scoped bug cards |

Must enforce total audit JSON 64 MiB separately from DATA003 work budget; 256 MiB unique binary resource budget and native quota. Cleanup must only remove eligible sources, retain baseline/lineage/active job/draft/export leases, and serialize source admission and GC in the final transaction. No destructive fallback or fake A2 CRUD. Review exact resource bytes/digest admission and transaction race oracles before W2. Native quota injection must be distinguished from actual disk exhaustion. Parent DATA004 and production Save remain gated until applicable admission/GC checks pass.

## W1/W2 current DB v3 profile

- Final new PageAnalysis commit sums canonical UTF-8 JSON of persisted analyses plus candidate inside the write transaction. Recover by explicit export/delete when full. Replay adds zero bytes. Unknown populated observation/assessment stores block admission until their schemas are supported. The retention scan keeps compact reference data and measures that graph independently so existing over-quota metadata can still be deleted.
- Resource repository creates immutable MHTML attachment and content-addressed Resource in one transaction. Closed attachment records pin both capture and digest. Reuse digest without replacing existing bytes. GC reads the source graph under the write lock. Only proven orphans are eligible. Any unresolved A2/M record, draft, or active job continues to block destructive scans. Legacy inline MHTML remains readable by existing code. The binary repository is a foundation for migrating that caller, and resource reads verify the digest without exposing Blob through messages.
- Validate input before opening a transaction. Check exact 256 MiB sum of unique Blob sizes. On app-budget pressure select oldest eligible digests, using ID ties. If insufficient, abort with STORAGE_LIMIT. Browser-quota failures abort the entire attachment/GC transaction. No automatic cleanup on metadata quota rejection.
- Verify real IndexedDB at the exact byte boundaries, replay and dedupe, missing/invalid references, current-schema pinning, unknown-schema barriers, stale or concurrent admission, native quota/abort rollback and cleanup. Rerun DATA003 and GUARDS and keep previous results. Reconfirm hashes for final sources. A2/M writers, legacy MHTML migration to attachments, and production Audit Save/UI remain downstream.

## W3–W8 result

The new PageAnalysis write enforces the 64 MiB metadata cap in its final transaction. Existing replay adds zero bytes. Explicit deletion can recover an over-quota database and preserves lineage.

The resource repository enforces the 256 MiB unique Blob cap, hashes bytes, and commits the attachment and resource together. Pressure cleanup chooses only proven orphans. Attachments pin the existing capture and Blob. GC checks that graph under the same write lock. Details are in the [storage quota contract](../../sdd/contracts/storage-quota-v1.md).

Native Chromium 158 passed **13/13** checks, including exact 64 MiB and 256 MiB totals, one-byte overage, concurrent metadata admission, active or opaque retention barriers, capture deletion during hashing, either GC/write ordering, and rollback of both cleanup and writes on an injected browser quota error. Actual browser storage exhaustion remains unverified. Report SHA256 `342a17ec80780fa6cc4a5940ab491713783a3f9b41f1afa90c3b26bcc4bf9a07`.

Clean review found [BUG01](../bugs/A1-DATA-004-QUOTA-GC-BUG-01.md). Final Q05 confirms corrupted pre-existing bytes cannot be reused. Regressions passed DATA003 61/61, GUARDS 45/45, RUNTIME 33/33 with worker restart, and extension smoke 13/13 plus 36 browser assertions. Source stability and isolated profile cleanup passed. Runtime edits are confined to the three audit files in the allowlist, with no schema or dependency changes. DATA003 expectations stayed the same. GUARDS G39 now verifies intentional recovery over the metadata cap.

The internal attachment API is available to downstream writers. Legacy MHTML attachment migration, export lease ownership, A2 checkpoint/M writers, production Audit Save/UI and detector acceptance remain open.
