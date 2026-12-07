# A1-PROTO-001-JOBS — durable jobs và receipts

| Trường | Giá trị |
|---|---|
| Owner / status / stage | Codex / PASS / W8; W9 CONTROL |
| Parent / dependencies | A1-PROTO-001; DATA002 và ENVELOPE đã PASS |
| Nguồn | SDD03v0.5,04v0.7; Audit protocol v1 appendix0.6 §4/5/6/8.1 |
| Checks | PROTO-C03/06/09, phần durable của C04/07; CLEAN/C12 |
| Resume | Đã hoàn tất; W9 CONTROL review |

## W0–W2 đã chốt

Một đầu ra: repository jobs/receipts có validation, atomic writes và replay/CAS đúng. Chưa control/session hoặc router. API/patch/results/state matrix/retention đã chốt tại [appendix](../../sdd/contracts/audit-protocol-v1.md#81-jobs-api-và-transaction-đã-review). Không thêm schema/index hay async API trong transaction.

Allowlist: extension/audit/jobs.js; qa/test_audit_jobs.py; qa/artifacts/audit-jobs-report.json. Đọc database() đã PASS, dùng protocol.js cho errors khi cần. Không sửa db.js/protocol.js/background/spec/workflow; cần đổi nguồn thì báo root W1. Không fake Site/Save/Delete handler; jobless receipt chỉ là primitive transaction, không claim side effect ngoài DB đã atomic.

## Checks thực tế bắt buộc

- Real IndexedDB trong extension profile riêng qua helper: concurrent duplicate chỉ một job/receipt; tuple khác byte/type/actor hoặc ID collision không overwrite; abort rollback cả hai stores.
- Pending→terminal receipt finalize atomic; terminal replay; CAS mismatch không tạo receipt; retry HELLO ID mới dùng receipt-only giữ terminal job nguyên byte; receipt:null lifecycle transition đúng.
- Closed records/patch, state matrix, immutable fields, UTC/TTL/lease, actor/result type mapping; malformed input/stored records lỗi an toàn. Không token/grant/blob/raw page text trong durable records hoặc public projections.
- Public field sets có expected độc lập. list jobs paged không thiếu/trùng trên dữ liệu cố định. Hash/request tuple expected dùng Node/Python oracle, không lấy serializer production tạo expected.
- Expired active giữ, expired terminal dọn cùng receipts, unexpired receipt pin job, orphan giữ, dangling receipt lỗi; prune-vs-create/transition race không dangling. Jobless receipt CAS/replay và result variants đúng.
- Kết nối đóng sau cả lỗi; không leaked transaction/profile/server/pycache. Report có source hash, browser/runtime, failures cũ và cleanup. Không dùng IDB double để gọi real transaction PASS.

W4→clean→sửa nếu có→W7 trên nguồn cuối, root W8 đóng card. Chỉ repository PASS, không generation/source guard/permission/lifecycle/browser authority hoặc toàn A1.

## W1/W2 amendment trước ghi runtime — 2026-11-27

Chốt scope/autoCount trong binding, durable generation/count/one-active/throttle CAS ngay admission transaction, latest-job+initiating-receipt pin qua24h tới khi xác minh document gone, và AbortSignal fence cho pending writes. Không đổi DBschema/allowlist. Bổ sung oracle: session mất vẫn giữ high-water; scope immutable; hai admission stale cùng doc chỉ một thắng; latest pin và release có căn cứ; abort trước/open/duringTX rollback và đóng late connection. Root đã chốt appendix0.3, W3 tiếp tục; đây là sửa source trước implementation, không né gate.

## W5/W6 — scope conflict, 2026-11-27

[BUG-01](../bugs/A1-PROTO-001-JOBS-BUG-01.md) giữ task FAIL đến khi sửa/recheck. Root W1 chốt Scope page-inventory theo PageAnalysis v0.2 và initiating receipt manual→START, autorun→HELLO. Allowlist không đổi. Resume W3: sửa implementation và independent fixtures; accept canonical union, reject page literal và wrong initiating provenance. Giữ run43PASS trong history, không sửa expected thành dữ liệu sai hợp đồng để làm xanh. Sau đó W4→W5→W7→root W8.

## W8 — PASS repository, 2026-11-27

BUG-01 đã CLOSED: Scope page-inventory/selected-region và initiating operation đúng mode. W4 cuối 44/44 real Chromium IndexedDB PASS, cleanupVerified/sourcesStable true; report giữ43PASS cũ với source/compatibility limitation. W5 không còn bug; không sửa sau W4, W7 xác nhận cùng6 source hashes. Root review code/independent fixture C44, kiểm report fingerprints và4 independent scope/projection probes PASS. Không rerun nguyên suite khi clean không đổi source.

- Runtime: jobs.js `d8b403d400a9961a38ee0b36af610f1de4c3edff764b8d4196356e768a813f5c`.
- QA: test_audit_jobs.py `6e9fbcf75bebcfea5ce3aeb1d7fd033698f44a85f801dfe58a189b9c4e4eebcd`.
- Evidence: [audit-jobs-report.json](../../../qa/artifacts/audit-jobs-report.json), SHA256 `4a368d282bea6d7fa65f1894be9c95fa1030045b4c92f58b7254b9a89356bd42`.
- Môi trường: Chromium158.0.8127.18, Playwright1.65.1, Python3.14.7, Node24.21.0. Lệnh `python qa/test_audit_jobs.py`; syntax jobs.js PASS.
- DOCUMENT_REVIEWED/IMPLEMENTED/CHECK_PASS/CLEAN_PASS: PASS trong scope repository. BROWSER_VERIFIED: native IDB qua fixture extension, không toolbar/permission/source authority. USER_ACCEPTED: chưa nghiệm thu sản phẩm.
- Fingerprints không gồm log/board/receipt status cập nhật sau W8. CONTROL/session/sink/routing/restart của app còn task khác.
- W9: CONTROL W1/W2; chỉ mở W3 khi card và dependencies đủ, không coi parent PROTO đã PASS.
