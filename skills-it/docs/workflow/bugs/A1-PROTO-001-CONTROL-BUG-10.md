# A1-PROTO-001-CONTROL-BUG-10 — dispose trả về trước cleanup nối tiếp

| Trường | Giá trị |
|---|---|
| Owner / status | CONTROL CORE / CLOSED, 2026-11-27 W8 |
| Phát hiện tại | W4, 2026-11-27; native CORE lần đầu50PASS/2FAIL |
| SDD / nguồn | Protocol0.9 §8.2; CORE SHA2569fb8b015b4ae78627be2f539af66cc9080d3919b0f71841dbaee423f527d1823 |
| Mức ảnh hưởng | Bắt buộc trước CONTROL W8; RUNTIME giữ WAITING_DEPENDENCY |
| Return / resume | W6→W3 code/harness, W4→W5→W7 |
| Blocker môi trường | Không; root tiếp quản đúng allowlist khi worker không tiếp tục được |
| Resume condition | Tái hiện và regression PASS trên nguồn cuối, clean/fingerprint/history hợp lệ |

CTRL-C05-G trên CORE9fb8b015… giữ FAIL NO_TIMERS_AFTER_DISPOSE expected0 actual1. Probe root tách riêng trên native IndexedDB/storage.session ghi timers [1,1,1] sau awaitdispose và hai lượt event loop; durable job đã interrupted, cleanup profile PASS. Đây là runtime lifecycle race, không đổi oracle.

Nguyên nhân: dispose chỉ await cleanup đầu tiên. run.catch sau invalidation gọi cleanup kèm receipt; nhánh đang có cleanup tạo promise nối tiếp ngoài map mà dispose không đợi. Fresh cleanup vẫn có timer sau khi dispose đã resolve. Sửa W3: theo dõi completion của epoch và mọi cleanup follow-up, đợi các operation đã invalidate đi qua finally trước khi drain cleanup hữu hạn. Late dependency vẫn fenced và exact-job cleanup riêng, không chờ promise ngoài treo mãi.

Regression bắt buộc: C05-G giữ nguyên timer0 sau awaitdispose và sau late delivery; toàn CORE suite, sourceStable/cleanup/unhandledrejection. Không đổi SESSION/API hoặc scope RUNTIME.

Evidence gốc: [CORE report](../../../qa/artifacts/audit-control-report.json). CLOSED chỉ sau W7/source review.

W7/W8: final CORE52/52 PASS (48domain), gồm CTRL-C05-G; SESSION27/27 còn hiệu lực. Root clean/scoped review và9 source fingerprints+contract hợp lệ, sourceStable/cleanup=true, không unhandled rejection. Final CORE SHA256 `bedd089befc9619c05094f11d737b5c214573ad58b3098848d543798d9438687`; report `fbb83980a258759484ff95ccd2e945875e3c300ad6cca05d101f07efd6d288dc`. Giữ failure history; đóng lỗi trong scope CONTROL, không gắn productionruntime/permission/restart PASS.
