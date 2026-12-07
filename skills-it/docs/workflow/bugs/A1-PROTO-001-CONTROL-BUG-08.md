# A1-PROTO-001-CONTROL-BUG-08 — Error mapper gọi code getter

| Trường | Giá trị |
|---|---|
| Owner / status | CONTROL CORE / CLOSED, 2026-11-27 W8 |
| Ngày / nguồn | 2026-11-27; protocol0.9 §6/8.2, W3 source review |
| Mức ảnh hưởng | Bắt buộc trước CONTROL W8/RUNTIME |
| Environment | Readonly Node/deterministic dependency probes hoặc source review; chưa native CORE W4 |
| Return / resume | W6→W3 fix, rồi W4→W5→W7; không environmentblocker |
| Resume condition | Exactcase/regression PASS, sourcehashes/cleanup/history đủ, rootreview |

Actual: mapped(error) dùng error?.code nên arbitrary/inherited getter bị gọi dù message cuối đã generic. Source review xác định trướcW4.

Fix/check: Đọc own data descriptor code/path, map qua auditFailure cố định, không accessor/message/cause. Không đổi schema/API hoặc các source đã PASS. Không tính source review thành native product PASS.

W7/W8: final CORE52/52 PASS (48domain), gồm CTRL-C10-B; SESSION27/27 còn hiệu lực. Root clean/scoped review và9 source fingerprints+contract hợp lệ, sourceStable/cleanup=true, không unhandled rejection. Final CORE SHA256 `bedd089befc9619c05094f11d737b5c214573ad58b3098848d543798d9438687`; report `fbb83980a258759484ff95ccd2e945875e3c300ad6cca05d101f07efd6d288dc`. Giữ failure history; đóng lỗi trong scope CONTROL, không gắn productionruntime/permission/restart PASS.
