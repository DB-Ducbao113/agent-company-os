# A1-PROTO-001-CONTROL-BUG-11 — fixture retry chưa qua throttle3s

| Trường | Giá trị |
|---|---|
| Owner / status | CONTROL CORE / CLOSED, 2026-11-27 W8 |
| Phát hiện tại | W4, 2026-11-27; native CORE lần đầu50PASS/2FAIL |
| SDD / nguồn | Protocol0.9 §8.2; CORE SHA2569fb8b015b4ae78627be2f539af66cc9080d3919b0f71841dbaee423f527d1823 |
| Mức ảnh hưởng | Bắt buộc trước CONTROL W8; RUNTIME giữ WAITING_DEPENDENCY |
| Return / resume | W6→W3 code/harness, W4→W5→W7 |
| Blocker môi trường | Không; root tiếp quản đúng allowlist khi worker không tiếp tục được |
| Resume condition | Tái hiện và regression PASS trên nguồn cuối, clean/fingerprint/history hợp lệ |

CTRL-C09-B trên CORE9fb8b015… giữ FAIL ANALYSIS_THROTTLED: fixture START/cancel/START cùng thời điểm0 dù JOBS có manual throttle3s. Đây là harness chronology sai, không phải lỗi pin/session và không nới throttle runtime.

Sửa W3 chỉ qa/test_audit_control.py: advance deterministic clock3000ms sau cancel trước START thứhai. Giữ expected generation2, autoCount0, first accepted documentSessionId và contiguous-null-history. Không sửa golden/expected hoặc code admission. Chạy lại C09-B và toàn CORE suite; giữ lần50PASS/2FAIL trong previousRuns.

Evidence gốc: [CORE report](../../../qa/artifacts/audit-control-report.json). CLOSED chỉ sau W7/source review.

W7/W8: final CORE52/52 PASS (48domain), gồm CTRL-C09-B; SESSION27/27 còn hiệu lực. Root clean/scoped review và9 source fingerprints+contract hợp lệ, sourceStable/cleanup=true, không unhandled rejection. Final CORE SHA256 `bedd089befc9619c05094f11d737b5c214573ad58b3098848d543798d9438687`; report `fbb83980a258759484ff95ccd2e945875e3c300ad6cca05d101f07efd6d288dc`. Giữ failure history; đóng lỗi trong scope CONTROL, không gắn productionruntime/permission/restart PASS.
