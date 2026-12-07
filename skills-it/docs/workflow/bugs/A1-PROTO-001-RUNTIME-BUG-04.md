# A1-PROTO-001-RUNTIME-BUG-04 — fixture chọn nhầm tab cùng URL

| Trường | Giá trị |
|---|---|
| Owner / status | RUNTIME QA / CLOSED, 2026-11-27 W8 |
| Phát hiện | W4 lần5 27PASS/1FAIL FRESH_HELLO_FAILED, sau RT24 |
| Return / resume | W6→W3 fixture identity, W4→W5→W7 |
| Acceptance | Case session-loss dùng document/tab mới độc lập, sau đó restart giữ counter/pin |
| Dependency giữ | RUNTIME/parent chưa PASS; controller/pin không nới |

Source review: fresh.goto cùng URL với web cũ; tab_id dùng tabs.query.find URL nên chọn tab cũ đã pin session. Fresh HELLO mới bị từ chối; report cũ chỉ ghi FRESH_HELLO_FAILED, không suy ra mãerror cụthể từ canary. Sửa freshURL có querycase riêng (origin không đổi), thêm assertion fresh_tab!=tab để chứng minh đúng đối tượng. Giữ expected newjob/session-loss→interrupted và counterkhôngreset. Không sửa runtimeauthority hoặc bỏ pincheck. CLOSED sau full native/check/clean.

W7/W8: final33/33 PASS (27native,3synthetic-dependencyfault,3infra), legacy11/11. SourceStable/ownedprofile+fixture+serverscleanup=true;16inputs vàtoànruntimecopy hashes match, manifestonlygrant. Runtime `490a05871264121b53b322bcebf838787a2ad5433f0d3d19129e7b0963e010f4`; background `fdf97f3e57f0de71b7040641a6010cc6a3281cd884c538903bccff2acdcb1826`; QA `ce84f7d54d5b0f7e9e1c05585e9edf0eec68bca4eff5ab33c26f4859021d7d9d`; report `457f8582a0b7ee9f03c5a0bcf038f65b23c0523eac16f7201ce32e38c70f178d`. Root clean/source review đủ, failurehistorygiữ. Đóng trong scopeRUNTIME; chưaSITEprompt/productiondetector/productacceptance.
