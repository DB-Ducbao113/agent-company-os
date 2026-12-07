# A1-PROTO-001-RUNTIME-BUG-05 — fallback khởi tạo bỏ qua sender/parser boundary

| Trường | Giá trị |
|---|---|
| Owner / status | RUNTIME source / CLOSED, 2026-11-27 W8 |
| Phát hiện | W5 source review sau native30/30 PASS |
| SDD / contract | Protocol0.9 §1/8.3 classify/authorize trước trả errors; requestId UUID được giữ đúng |
| Return / resume | W6→W3 assembly/background + QA fault cases; W4→W5→W7 |
| Evidence tác động | Native30PASS còn xác nhận đường bình thường nguồn cũ; nguồn sửa cần recheck |

Background catch constructionfailure trả auditFailure trực tiếp, chưa qua classifier/parser và trả requestIdnull dù input hợp lệ. Không lộ bí mật nhưng sai closed-boundary/precedence. Sửa runtimefactory catch synchronous dependency-constructionfailure thành controller không handlers, vẫn trả real router. Router phânloại/validate/authorize rồi trả OPERATION_NOT_READY; giữUUID hợp lệ. Background luôn dùngrouter, synchronouslistener không bị throw ở lỗi dependency construction.

Regression DI01–03 dùng actualfactory/router với storage:null và synthetic senders ghi rõ: validUI→NOT_READY +exactrequestId, unauthorized→UNAUTHORIZED_SENDER, malformedauthorized→BAD_MESSAGE; productionnative27cases/restarts/legacy11 vẫn phải qua. Không dùng DI làm rawsenderproof. CLOSED sau nguồn cuối và W7.

W7/W8: final33/33 PASS (27native,3synthetic-dependencyfault,3infra), legacy11/11. SourceStable/ownedprofile+fixture+serverscleanup=true;16inputs vàtoànruntimecopy hashes match, manifestonlygrant. Runtime `490a05871264121b53b322bcebf838787a2ad5433f0d3d19129e7b0963e010f4`; background `fdf97f3e57f0de71b7040641a6010cc6a3281cd884c538903bccff2acdcb1826`; QA `ce84f7d54d5b0f7e9e1c05585e9edf0eec68bca4eff5ab33c26f4859021d7d9d`; report `457f8582a0b7ee9f03c5a0bcf038f65b23c0523eac16f7201ce32e38c70f178d`. Root clean/source review đủ, failurehistorygiữ. Đóng trong scopeRUNTIME; chưaSITEprompt/productiondetector/productacceptance.
