# A1-PROTO-001-GUARD — source identity qua Chrome thật

| Trường | Giá trị |
|---|---|
| Owner / status / stage | Codex / PASS / W8; W9 RUNTIME chờ CONTROL |
| Dependencies | ENVELOPE, SITE001, QA-INFRA001 PASS; không JOBS/CONTROL |
| Source | SDD03v0.5 và audit-protocol appendix0.5 §8.4 |
| Resume | W3; contract W1; thiếu browser W4 giữ đúng lớp BLOCKED |

W0/W1 đã review API scripting/documentIds, runtime native BrowserDocumentId32hex, actual Chrome harness và source guard seam. Tách adapter identity khỏi controller/wiring; không mở quyền trên browser profile người dùng.

Allowlist: extension/audit/source-guard.js; qa/test_source_guard.py; qa/artifacts/source-guard-report.json. Temporary project/profile/fixture source do test sở hữu được tạo và cleanup với absolute path checks; không sửa manifest thật, helper, background, DB, protocol, docs/workflow. Copy runtime bytes giữ nguyên, manifest fixture chỉ thêm http://127.0.0.1/* required grant. Không cài thêm package hoặc dùng profile cá nhân.

Implementation exact theo [§8.4](../../sdd/contracts/audit-protocol-v1.md#84-guard-chrome-source-identity-adapter-độc-lập). Native optional grant/deny vẫn NOT_VERIFIED; fixture manifest grant chỉ cho identity/scripting QA. Không auto request/remove browser permission hoặc mở all_urls.

Checks: explicit/active selection; main frame và BrowserDocumentId exact; cùng URL reload đổi ID khiến binding cũ bị reject; iframe không nhận làm main source; port/window/origin mismatch; invalid/missing tab/restricted URL; ungranted localhost Chrome thực chặn; abort trước/during await và late result bị bỏ; fixed errors không raw URL/canary/Chrome message; no import/constructor side effect; không network/DOM/style/media writes ngoài minimal location probe. Compare tested runtime source hashes với originals; record manifest diff và cleanup kể cả fail. W4→clean→fix→W7 final source; không gọi fallback success để che source mismatch.

W8 chỉ adapter identity. RUNTIME integration, registration/autorun/native permission UI và product acceptance còn riêng.

## W5 independent review — quay W6/W3

[BUG-01](../bugs/A1-PROTO-001-GUARD-BUG-01.md) abort fence và [BUG-02](../bugs/A1-PROTO-001-GUARD-BUG-02.md) tabclosed classification đã tái hiện; owner đang fix. Run35PASS không đủW8; history39PASS/2FAIL giữ trong report. Hai regression phải PASS nguồn cuối, rồi clean/recheck/rootW8.

## W8 — PASS source identity adapter, 2026-11-27

BUG01/02 đã sửa, có exact regressions và CLOSED. Final `python -B qa/test_source_guard.py`:41/41 PASS (28 deterministic,11 native Chromium158.0.8127.18, syntax vàcleanup). Prior35PASS/intermediate40PASS1FAIL/39PASS2FAIL giữ report. W5 scoped clean, W7 finalhashes unchanged; root source review +3 độc lập probes PASS,6 source fingerprints +copy inventory khớp,§8.4 hash không đổi sau CONTROL-only amendment.

- source-guard.js SHA256 `4fb6a60ed97e7fbc11271e9aecbde33849813874fea5dfa30a86f7d4f19ce3b3`.
- test_source_guard.py SHA256 `9d0690fa8b59e65a0f6bcddfea2e8a7d7b02cace480905cbbf3c2df024f6e4e6`.
- [Report](../../../qa/artifacts/source-guard-report.json) SHA256 `12c8a86782e87c857b9d551fb69972f57979f2a1b10de3566bddcd12e1f21464`.
- Fixture project giữ22 runtime files copy,21 files byte-identical; manifest copy chỉ thêm required127.0.0.1 hostgrant, exact text+semantic diff trong report. Original manifest722e1750…, tested d377e60e…; originalChangedSinceCopy rỗng, browser/profile/fixture cleanup true, không raw canary.
- DOCUMENT_REVIEWED/IMPLEMENTED/CHECK_PASS/CLEAN_PASS PASS scopeadapter. BROWSER_VERIFIED PASS native source/scripting với declarative loopbackfixture; optional permission prompt/production autorun/CONTROL-RUNTIME/user acceptance chưa xác minh.
- W9 RUNTIME chờ CONTROL PASS. Modulekhôngdominventory/style/media/context/fetch; parent PROTO vẫn IN_PROGRESS. Status/log updates không thay runtime nguồn đã kiểm.
