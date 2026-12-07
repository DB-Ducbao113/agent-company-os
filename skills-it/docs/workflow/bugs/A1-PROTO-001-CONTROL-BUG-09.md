# A1-PROTO-001-CONTROL-BUG-09 — Queued grant timer hủy HELLO đã accepted

| Trường | Giá trị |
|---|---|
| Owner / status | CONTROL CORE / CLOSED, 2026-11-27 W8 |
| Ngày / nguồn | 2026-11-27; protocol0.9 §6/8.2, W3 source review |
| Mức ảnh hưởng | Bắt buộc trước CONTROL W8/RUNTIME |
| Environment | Readonly Node/deterministic dependency probes hoặc source review; chưa native CORE W4 |
| Return / resume | W6→W3 fix, rồi W4→W5→W7; không environmentblocker |
| Resume condition | Exactcase/regression PASS, sourcehashes/cleanup/history đủ, rootreview |

Actual: START0, HELLOaccepted9 tạo operationlease14 nhưng globalqueuedtimer10 còn sống khi bindingput chờ. Advance11/releaseput trả JOB_INTERRUPTED và jobinterrupted. Independent actualCORE74b8567a… deterministic probe xác nhận.

Fix/check: Khi acceptedconsume thay/disarm queuedtimer và arm runningcandidate deadline14 trong controlmemory; không fake DB state. Nativewrites/callerfailure vẫn có deadline/fresh cleanup. Regression bindingput qua original grantTTL. Không đổi schema/API hoặc các source đã PASS. Không tính source review thành native product PASS.

W7/W8: final CORE52/52 PASS (48domain), gồm CTRL-C05-H; SESSION27/27 còn hiệu lực. Root clean/scoped review và9 source fingerprints+contract hợp lệ, sourceStable/cleanup=true, không unhandled rejection. Final CORE SHA256 `bedd089befc9619c05094f11d737b5c214573ad58b3098848d543798d9438687`; report `fbb83980a258759484ff95ccd2e945875e3c300ad6cca05d101f07efd6d288dc`. Giữ failure history; đóng lỗi trong scope CONTROL, không gắn productionruntime/permission/restart PASS.
