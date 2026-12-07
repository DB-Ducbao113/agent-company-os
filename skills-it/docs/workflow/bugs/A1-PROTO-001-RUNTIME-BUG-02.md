# A1-PROTO-001-RUNTIME-BUG-02 — fixture giả định iframe ID=1

| Trường | Giá trị |
|---|---|
| Owner / status | RUNTIME QA / CLOSED, 2026-11-27 W8 |
| Phát hiện | W4 lần2 14PASS/2FAIL, RT12 HARNESS_EXCEPTION trước nhận response |
| Return / resume | W6→W3 harness, rồi W4→W5→W7 |
| Source / acceptance | Native Chrome frameId là ID do browser cấp, không suy ra từ ordinal; main frame0, iframe phải bị từ chối |
| Dependency giữ | RUNTIME/parent chưa PASS; không đổi classifier |

Fixture gửi executeScript frameId1 cố định dù browser đã cấp ID khác. Sửa lấy frameId thật từ executeScript allFrames probe window!==top, chỉ giữ số ID trong memory. Expected UNAUTHORIZED_SENDER không đổi; không thêm quyền webNavigation hoặc sửa runtime để pass. Failure history giữ; CLOSED sau full native checks/clean.

W7/W8: final33/33 PASS (27native,3synthetic-dependencyfault,3infra), legacy11/11. SourceStable/ownedprofile+fixture+serverscleanup=true;16inputs vàtoànruntimecopy hashes match, manifestonlygrant. Runtime `490a05871264121b53b322bcebf838787a2ad5433f0d3d19129e7b0963e010f4`; background `fdf97f3e57f0de71b7040641a6010cc6a3281cd884c538903bccff2acdcb1826`; QA `ce84f7d54d5b0f7e9e1c05585e9edf0eec68bca4eff5ab33c26f4859021d7d9d`; report `457f8582a0b7ee9f03c5a0bcf038f65b23c0523eac16f7201ce32e38c70f178d`. Root clean/source review đủ, failurehistorygiữ. Đóng trong scopeRUNTIME; chưaSITEprompt/productiondetector/productacceptance.
