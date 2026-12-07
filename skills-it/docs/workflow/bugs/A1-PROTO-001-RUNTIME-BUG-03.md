# A1-PROTO-001-RUNTIME-BUG-03 — tìm tab qua URL bị Chrome che

| Trường | Giá trị |
|---|---|
| Owner / status | RUNTIME QA / CLOSED, 2026-11-27 W8 |
| Phát hiện | W4 lần3 26PASS/1FAIL HARNESS-COMPLETION sau RT23 |
| Return / resume | W6→W3 harness, W4→W5→W7 |
| Acceptance | Policy không cấp hostpermission; Chrome từ chối injection dù policy enabled |
| Dependency giữ | RUNTIME/parent chưa PASS; không xin thêm quyền tabs/localhost |

Fixture tìm tablocalhost qua tabs.query URL trong khi Chrome che URL chưa được cấpquyền, nên lookup throw trướcRT24. Sửa dùngID chrome.tabs.create, đợi complete hữu hạn, phânloại nativeinjection permissionrejection ngaytrongbrowser chỉxuấtboolean. Giữ containsfalse/blockedtrue/jobsunchanged, không thêmquyền.

RT14 actualworker global lost + durable/token/lease unchanged đã PASS nhưng summaryflag chỉsetcuối suite. Set ngay sauRT14 để lỗi sau không làm mất evidence đã quan sát; giữ history cũ. Một command sửa harness bị SyntaxError trước execution, không ghi file; lần chạy lại trên sourcechưađổi tái hiện26PASS/1FAIL, cũng giữ history. CLOSED sau fullnativechecks/clean.

W7/W8: final33/33 PASS (27native,3synthetic-dependencyfault,3infra), legacy11/11. SourceStable/ownedprofile+fixture+serverscleanup=true;16inputs vàtoànruntimecopy hashes match, manifestonlygrant. Runtime `490a05871264121b53b322bcebf838787a2ad5433f0d3d19129e7b0963e010f4`; background `fdf97f3e57f0de71b7040641a6010cc6a3281cd884c538903bccff2acdcb1826`; QA `ce84f7d54d5b0f7e9e1c05585e9edf0eec68bca4eff5ab33c26f4859021d7d9d`; report `457f8582a0b7ee9f03c5a0bcf038f65b23c0523eac16f7201ce32e38c70f178d`. Root clean/source review đủ, failurehistorygiữ. Đóng trong scopeRUNTIME; chưaSITEprompt/productiondetector/productacceptance.
