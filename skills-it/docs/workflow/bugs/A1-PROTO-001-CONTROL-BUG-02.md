# A1-PROTO-001-CONTROL-BUG-02 — Waiter timeout làm mất tail mutex

| Trường | Giá trị |
|---|---|
| Owner / status | CONTROL CORE / CLOSED, 2026-11-27 W8 |
| Ngày / nguồn | 2026-11-27; protocol0.8 §6/8.2, control.js đang W3 |
| Môi trường / evidence | Independent source review/probe; chưa CORE native W4 |
| Mức ảnh hưởng | Bắt buộc trước CONTROL W8 và RUNTIME |
| Return / blockedAt / resume | W6→W3; không blocker môi trường; fix→W4→W5→W7 |
| Resume condition | Exact regression, history/cleanup/fingerprints trên nguồn cuối |

Actual: A đang giữ lock; B chờ rồi timeout và xóa map trước tailA settle, nên C vào đồng thời với A. Exact-source Node repro QA xác nhận.

Fix/check: Chỉ xóa identity-matched entry khi full tail settle; C05 ba operation A/B/C kiểm exclusion và không cleanup job của A. Không tạo số case FAIL giả khi finding từ review; chỉ root CLOSED sau final evidence. Parent vẫn IN_PROGRESS.

W7/W8: final CORE52/52 PASS (48domain), gồm CTRL-C05-B/C; SESSION27/27 còn hiệu lực. Root clean/scoped review và9 source fingerprints+contract hợp lệ, sourceStable/cleanup=true, không unhandled rejection. Final CORE SHA256 `bedd089befc9619c05094f11d737b5c214573ad58b3098848d543798d9438687`; report `fbb83980a258759484ff95ccd2e945875e3c300ad6cca05d101f07efd6d288dc`. Giữ failure history; đóng lỗi trong scope CONTROL, không gắn productionruntime/permission/restart PASS.
