# A1-PROTO-001-CONTROL-BUG-06 — Running retry bị ràng buộc original grant TTL

| Trường | Giá trị |
|---|---|
| Owner / status | CONTROL CORE / CLOSED, 2026-11-27 W8 |
| Phát hiện / nguồn | Independent W3 review, 2026-11-27; protocol0.8 grantTTL wording/checkHello |
| Mức ảnh hưởng | Bắt buộc trước CORE W8/RUNTIME; SESSIONAPI không đổi |
| Return / resume | W6→W1 làm rõ nguồn, W3 sửa nhánh retry, W4/W5/W7 còn phải đạt |
| Environment / evidence | Source review; case fixedclocktimeline0/9/11/14, chưa CORE nativeW4 |
| Resume condition | Original/new-ID runningretry giữ cùngtoken+lease, expiryfirstconsume/tokenlease reject đúng |

STARTt0, grantdeadline10; acceptedHELLOt9 tạo tokenlease14. Runningretryt11 đang bị reject dù token còn hạn. Root W1 chốt appendix0.9:10s chỉ firstconsumption, consumedgrant retry không consume lại; actualtokenlease vẫn bắt buộc. Owner bỏ expirycheck ở runningretry, giữ queuedfirstconsumecheck. TerminalHELLO originalreceipt rule không đổi. QA sẽ kiểm timeline này và không chuyển failedreceipt thành success.

W7/W8: final CORE52/52 PASS (48domain), gồm CTRL-C03-E; SESSION27/27 còn hiệu lực. Root clean/scoped review và9 source fingerprints+contract hợp lệ, sourceStable/cleanup=true, không unhandled rejection. Final CORE SHA256 `bedd089befc9619c05094f11d737b5c214573ad58b3098848d543798d9438687`; report `fbb83980a258759484ff95ccd2e945875e3c300ad6cca05d101f07efd6d288dc`. Giữ failure history; đóng lỗi trong scope CONTROL, không gắn productionruntime/permission/restart PASS.
