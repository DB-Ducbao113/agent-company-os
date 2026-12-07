# A1-PROTO-001-RUNTIME-BUG-01 — fixture dùng sai record kind

| Trường | Giá trị |
|---|---|
| Owner / status | RUNTIME QA / CLOSED, 2026-11-27 W8 |
| Phát hiện / nguồn | 2026-11-27 W4 đầu7PASS/2FAIL; RT05 ERROR_CODE_OPERATION_NOT_READY |
| SDD / hợp đồng | Protocol0.9 payload AuditRecord kind=analysis; page-analysis là job.kind |
| Return / resume | W6→W3 harness, rồi W4→W5→W7 |
| Dependency giữ | RUNTIME/parentPROTO chưa PASS; foundation code không đổi |
| Resume condition | Missing-capability requests hợp lệ trả NOT_READY, toàn native suite pass/cleanup/fingerprints |

Fixture GET/LIST/DELETE_AUDIT_RECORD dùng page-analysis nên validator trả BAD_MESSAGE trước registry. Sửa chỉ fixture kind sang analysis; giữ expected OPERATION_NOT_READY và kiểm zero writes. Không đổi protocol/runtime để chấp nhận kind sai. Giữ failure history trong audit-runtime-report.json. CLOSED sau nguồn cuối và W7.

W7/W8: final33/33 PASS (27native,3synthetic-dependencyfault,3infra), legacy11/11. SourceStable/ownedprofile+fixture+serverscleanup=true;16inputs vàtoànruntimecopy hashes match, manifestonlygrant. Runtime `490a05871264121b53b322bcebf838787a2ad5433f0d3d19129e7b0963e010f4`; background `fdf97f3e57f0de71b7040641a6010cc6a3281cd884c538903bccff2acdcb1826`; QA `ce84f7d54d5b0f7e9e1c05585e9edf0eec68bca4eff5ab33c26f4859021d7d9d`; report `457f8582a0b7ee9f03c5a0bcf038f65b23c0523eac16f7201ce32e38c70f178d`. Root clean/source review đủ, failurehistorygiữ. Đóng trong scopeRUNTIME; chưaSITEprompt/productiondetector/productacceptance.
