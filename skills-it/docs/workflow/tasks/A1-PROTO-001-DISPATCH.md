# A1-PROTO-001-DISPATCH — audit routing thuần

| Trường | Giá trị |
|---|---|
| Owner / status / stage | Codex / PASS / W8; W9 RUNTIME chờ CONTROL/GUARD |
| Parent / dependencies | PROTO001; ENVELOPE PASS; controller interface đã review |
| Nguồn | Audit protocol appendix0.4 §1–4/8.3; source03v0.5 |
| Resume | W3; mâu thuẫn contract về W1 |

## W0–W2

Tách pure dispatcher khỏi Chrome integration để kiểm độc lập, không vượt JOBS/CONTROL gates. Allowlist: extension/audit/router.js; qa/test_audit_router.mjs; qa/artifacts/audit-router-report.json. Không background/sourceGuard/protocol/DB/controller/manifest/docs edits. Chưa nối vào app; RUNTIME card phải kiểm actual raw MessageSender và worker lifecycle sau.

Interface/route map/registry/ready/error/output policy exact ở [appendix §8.3](../../sdd/contracts/audit-protocol-v1.md#83-dispatch-thuần-và-runtime-integration). Context snapshot deep frozen, không raw sender hoặc legacy fallback. Domain output semantics phải do owner kiểm; child này không fake Site/Save hoặc gọi business data QA đã PASS.

## Check plan

- Route đúng tất cả controller/capability types; capabilities không override admin/controller methods; absent handler NOT_READY và zero operation calls/writes.
- Wrong UI/content role, malformed audit/protocolVersion, A2 unsupported sau sender classification; input getter không chạy, error requestId/path an toàn. Legacy request không được fallback qua dispatcher.
- Deferred ready/invoke ordering; ready rejection không unhandled và trả safe error. Caller/handler mutation không đổi snapshot/fingerprint sau await.
- Success wrapper/type-result/public field sets, unsafe result/getter/blob/oversize bị chặn; fixed known/unknown errors không leak raw canary. PageAnalysis/summary integrity riêng ghi rõ chưa thuộc dispatch doubles.
- Import/helper không Chrome/DOM/DB/network/clock/random; independent fingerprints/oracles cho request/route observations, không expected tạo từ chính route map production.
- Syntax→W4→clean→fix nếu có→W7 nguồn cuối; report counts/hashes/history. Root W8 chỉ PASS routing thuần, không real Chrome authority hoặc parent.

## W8 — PASS dispatcher thuần, 2026-11-27

W4 đầu13/15 FAIL đã đi W6→W3: [BUG-01](../bugs/A1-PROTO-001-DISPATCH-BUG-01.md) relation mode/trigger và [BUG-02](../bugs/A1-PROTO-001-DISPATCH-BUG-02.md) harness arrow syntax, đều CLOSED. W4 cuối syntax2/2 và Node suite15/15 PASS; W5 clean/remove unused import, bổ sung negative Scope/getter/UTF8/no-fallback, W7 đúng source cuối. Root review router và5 fingerprints/report, không tìm blocker mới.

- router.js SHA256 `916e00e1fd2f8e25d92471d19b2422eaecf3d051091911d81b198522a9e11026`.
- test_audit_router.mjs SHA256 `91b19d22c87c494c3349415d8658490893402db041177b8e352437412c73fc6c`.
- [Report](../../../qa/artifacts/audit-router-report.json) SHA256 `3437602cfadb849a909c631d13136364905d1ae8e9b6a6ba554fe60634c6e93c`; previousRuns giữ13/15.
- `node qa/test_audit_router.mjs`, Node24.21.0; constructor capabilities registry closed; unknown trusted top-level options không được thực thi, không có legacy fallback.
- BROWSER_VERIFIED: NOT_APPLICABLE cho module thuần; không Chrome/source/permission/IDB/restart proof. Handler doubles không xác minh PageAnalysis/Summary/domain integrity; owner phải validate trước register.
- DOCUMENT_REVIEWED/IMPLEMENTED/CHECK_PASS/CLEAN_PASS: PASS scope này. USER_ACCEPTED: chưa duyệt sản phẩm. Status/card/log mutations sau W8 không thay runtime/QA; report ghi fingerprint card lúc check trước status update.
- W9 RUNTIME vẫn WAITING_DEPENDENCY CONTROL/GUARD; parent PROTO IN_PROGRESS.
