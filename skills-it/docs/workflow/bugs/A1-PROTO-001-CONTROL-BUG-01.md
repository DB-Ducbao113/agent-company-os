# A1-PROTO-001-CONTROL-BUG-01 — Epoch late hook bị bỏ qua sau timeout

| Trường | Giá trị |
|---|---|
| Owner | CONTROL CORE / Codex |
| Phát hiện / môi trường | W3 source review, 2026-11-27; chưa native CORE W4 |
| Trạng thái | CLOSED, 2026-11-27 W8; final CORE52/52 và rootreview đã đủ |
| Source / REQ | Audit protocol §8.2.4; CORE lane control.js trong card CONTROL |
| Mức ảnh hưởng | Bắt buộc trước task W8, giữ parent RUNTIME gate |
| Return / blockedAt / resume | W6→W3; không blocker môi trường; W3 fix→W4→W5→W7 |
| Resume condition | Repro có expected độc lập đạt trên nguồn cuối, history/clean/fingerprints đủ |

Actual: Trong W3 makeEpoch.call catch đặt observed=true khi fence thắng; late dependency resolution sau đó không gọi onLate, post-await expiry có cùng gap. Root source review, owner đã xác nhận.

Fix/check: Owner sửa trước W4: consumed chỉ sau successful check, exact-once late callback cho fence-loss và post-await expiry; safeRef primitive checks/internal-output error cũng được làm rõ. Cần late-set/stage fault regressions trên nguồn cuối.

Chưa CLOSED trước final evidence và root review. Không có product acceptance từ source review hoặc test doubles.

W7/W8: final CORE52/52 PASS (48domain), gồm CTRL-C05-D/F; SESSION27/27 còn hiệu lực. Root clean/scoped review và9 source fingerprints+contract hợp lệ, sourceStable/cleanup=true, không unhandled rejection. Final CORE SHA256 `bedd089befc9619c05094f11d737b5c214573ad58b3098848d543798d9438687`; report `fbb83980a258759484ff95ccd2e945875e3c300ad6cca05d101f07efd6d288dc`. Giữ failure history; đóng lỗi trong scope CONTROL, không gắn productionruntime/permission/restart PASS.
