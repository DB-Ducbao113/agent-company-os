# A1-DATA-004-GUARDS — immutable source lifetime guards

| Field | Value |
|---|---|
| Owner / milestone | Codex / A1 |
| Status / stage | PASS / W8–W9 |
| Sources | SDD04v0.8 §2.3/3.13, 04-REQ-05, 04-TC-04/05/12/13; source-guards-v1 0.1 |
| Dependencies | DATA001, DATA002 and DATA003 PASS; PROTO jobs validator PASS |
| blockedAtStage | None |
| Resume / nextAction | QUOTA-GC W1; parent DATA004 stays IN_PROGRESS |
| Bugs | BUG01 CLOSED after final 45/45 native recheck |

## W0–W1 review

Read db.js put/prune, DATA003 final source fence, PageAnalysis validator, job validator, SDD04 and DATA004 handoff. Existing overwrite/prune has no source lifetime guards. Current Observation/MotionAssessment and M records lack complete runtime validators; fail closed on populated stores, never build a permissive projection. Current page-analysis jobs have no source fields; validate terminal jobs and conservatively hold active jobs. Every saved analysis pins its capture and lineage sources even if it is itself unreferenced. No cascade.

Reviewed normative contract: [source guards](../../sdd/contracts/source-guards-v1.md). Structural validation and conservative retention do not claim hash-valid reads. Source/hash validation remains DATA003. This child does not enable production capabilities.

## W2 scope, acceptance and recovery

Allowlist: extension/db.js; new extension/audit/source-retention.js; new qa/test_source_retention.py and qa/artifacts/source-retention-report.json; qa/test_audit_repository.py dependency fingerprint only; this card, parent DATA004, DATA004-QUOTA-GC card, SDD04 contract/link/status, TASKS and EXECUTION_LOG. Preserve all unrelated files. No Git exists: record source baseline hashes before edits and final report hashes. Do not reset or delete user data/profiles/captures.

Evidence-only allowance for required regressions: existing repository/migration/jobs/runtime/smoke/integration reports and helper-produced fixtures/archives/popup screenshot under qa/artifacts; new source-retention-final-receipt.json, BUG01. No unrelated runtime/QA logic edits. DATA003 QA only repins db.js and adds transitive guard/jobs/protocol inputs and frozen hashes; its 61 test oracles remain unchanged.

Implement guards for legacy overwrite/prune and internal capture/analysis delete and analysis retention. Read/decide/write in one all-source transaction. Validate detached input before await. Safe fixed errors, deterministic retention, bounds and cleanup. Unknown schema/store data blocks destruction. Raw IndexedDB writes are outside the API; no guard can protect against a caller bypassing the repository.

Checks: native Chromium/IndexedDB isolated profile; referenced and unreferenced overwrite/delete/prune; canonical equal replay, private-byte mutation, no input mutation, lineage/cycles/missing sources, opaque stores and invalid/future data, active/terminal jobs, no cascade, keep/date/tie boundaries, request abort rollback, fixed errors/privacy, concurrent save against delete/prune/overwrite with real digest barriers, connection closure and owned profile cleanup. Regression: DATA003 61 checks after explicit db.js repin; DATA002 migration/legacy suite; legacy integration/smoke as affected. No visual/product/user acceptance inferred.

Failure: create bug card, preserve report history, W6→W1 for contract or W3 for implementation/harness. W5 review scopes/side effects; after source changes rerun affected checks at W7. W8 only after all chosen checks pass on fingerprinted final sources. DATA004 parent stays IN_PROGRESS until quota/GC child passes.

## W3–W9 evidence

W3 implemented db.js and source-retention.js, syntax PASS. First W4 33 PASS/2 FAIL; BUG01 records incorrect terminal retryability and abort injection timing. Corrected fixtures gave 35/35 PASS with cleanup/source stability. W5 review added open-error hygiene, malformed admission dates and stronger final-source-digest/final-add races plus real byte/count bounds; W4 expanded run ongoing. Final source hashes will be pinned in native report. Browser/product/user acceptance is distinct from these native repository checks.

## W5 Clean 2 → W7 → W8 final receipt

Final native GUARDS **45/45 PASS** (42 domain + 3 infrastructure), Chromium 158.0.8127.18, real IndexedDB/WebCrypto. Includes early digest and post-preflight source-digest delete/overwrite/prune, raw-private-byte fence, parent deletion, native final-add lock ordering, 8 concurrent save/delete runs, real 10,000/10,001 record boundary, 64 MiB graph rejection using 70 valid near-MiB analyses, exact 40 MiB legacy acceptance/next-byte rejection, abort rollback, fixed open/quota/revoked errors, no network and unblocked DB deletion. No resource deletion or production capability activation.

Regressions on final runtime: DATA003 **61/61**, DATA002 **39/39**, JOBS **44/44**, RUNTIME **33/33** with actual worker restart, extension smoke **13/13 + 36 browser assertions**, Node integration **11/11** with explicit API doubles. Native profiles/servers/temp cleanup verified. GUARDS rerun after DATA003 QA dependency repin: 45/45, sourcesStable=true. All previous failure runs retained in GUARDS history.

Clean review: only two runtime files, new QA, DATA003 fingerprint metadata and declared docs/artifacts changed; no schema/manifest/background/router/popup/Studio/validator/job implementation edits. No debug, dependencies, broad cleanup or user DB/profile access. Listeners in race harness restored in finally, digest timer cleared, all native connections closed. Empty temporary QA resources are owned by helper and cleanup verified. No additional source edits after final checks.

Source SHA256 db.js `0d08619138d033d72efc132bbc5a286976976d934e9a12312f090173f2c320d3`; guard `0533618ee1b8f4a461924ea0093ec8fcc4954fed61cc40c2a50c64c4c68de2fc`. Complete input/output hashes and final evidence verification are in qa/artifacts/source-retention-report.json and source-retention-final-receipt.json. Tracking/receipts are excluded from product fingerprints.

DOCUMENT_REVIEWED/IMPLEMENTED/CHECK_PASS/CLEAN_PASS: PASS for this profile. BROWSER_VERIFIED: native repository behavior only, no visual/product acceptance. USER_ACCEPTED: not claimed. Unknown M/A2 schemas and active jobs/drafts conservatively block destruction until their adapters exist. This child does not establish quota admission, resource GC, production Save/UI, permission prompts, detectors or full DATA004 completion.
