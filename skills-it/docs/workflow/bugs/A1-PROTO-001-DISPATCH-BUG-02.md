# A1-PROTO-001-DISPATCH-BUG-02 — Child import test có cú pháp async arrow sai

| Trường | Giá trị |
|---|---|
| Owner task / owner | A1-PROTO-001-DISPATCH / Codex |
| Phát hiện tại | W4 đầu tiên, 2026-11-27 |
| Trạng thái | CLOSED sau W4/W5/W7 và root review |
| Mức ảnh hưởng | Bắt buộc trước W8 DISPATCH |
| Nguồn / SDD | Protocol appendix §5/8.3; initial report13PASS/2FAIL trong previousRuns |
| Môi trường | Node24.21.0, deterministic controller/capability doubles |
| Return / blockedAt / resume | W6→W3; không blocker môi trường; W3 fix xong, W9 next |
| Resume condition | Syntax PASS, failing case và suite PASS trên nguồn cuối |
| Task phụ thuộc bị giữ | RUNTIME và parent PROTO tới DISPATCH W8; nhánh độc lập không giữ |

## Reproduction và root cause

C14 child Node script dùng async arrow trả object thiếu ngoặc; harness FAIL trước khi kiểm import boundary. Bằng chứng ban đầu được giữ tại previousRuns của qa/artifacts/audit-router-report.json, không xóa failure.

## Fix, clean và closure

Sửa cú pháp harness theo ngữ nghĩa object expression; giữ expected import-isolation, không sửa golden. Final syntax2/2 và suite15/15 PASS; W5 review không có debug/mã thừa ngoài scope, W7 hashes khớp nguồn cuối. Root đã review router/output boundary và5 source fingerprints; report SHA2563437602cfadb849a909c631d13136364905d1ae8e9b6a6ba554fe60634c6e93c. Runtime router916e00e1fd2f8e25d92471d19b2422eaecf3d051091911d81b198522a9e11026, test91b19d22c87c494c3349415d8658490893402db041177b8e352437412c73fc6c. Closure chỉ dispatcher thuần, không Chrome authority hoặc business/domain integrity.
