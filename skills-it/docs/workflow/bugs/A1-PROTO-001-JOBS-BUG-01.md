# A1-PROTO-001-JOBS-BUG-01 — Scope không tương thích và initiating receipt thiếu ràng buộc

| Trường | Giá trị |
|---|---|
| Owner task / owner | A1-PROTO-001-JOBS / Codex |
| Phát hiện tại | Root W5 review, 2026-11-27 |
| Trạng thái | CLOSED, 2026-11-27; W1/W3 fix và W4/W5/W7/W8 đủ |
| Mức ảnh hưởng | Bắt buộc sửa trước W8 và CONTROL |
| SDD / REQ / TC | SDD03/04; PageAnalysis v0.2 Scope; protocol appendix §4/8.1; JOBS scope/actor checks |
| Nguồn lỗi | jobs.js 03dded92f25e32e666b79cb3d7b737b432f4d8955c553d6b7bc9dcb2d6401af0; appendix0.5 80cd1a0eea144c68abcd132c68187156a54cee3994e76e431f3e90ce066e8f52 |
| Môi trường | Windows, static source/oracle review sau real Chromium IndexedDB W4 |
| Return stage | W1 sửa shorthand hợp đồng, W3 sửa code/harness |
| blockedAtStage / resumeStage | Không có blocker môi trường; W5 dừng, resume W3 sau source amendment |
| Resume condition | Dùng appendix0.6; test đúng canonical Scope và initiating receipt |
| Task phụ thuộc bị giữ | CONTROL/RUNTIME và parent PROTO; 43PASS cũ không chứng minh compatibility Scope |

## Tái hiện và bằng chứng gốc

PageAnalysis validator và contract v0.2 yêu cầu scope.mode=page-inventory (regionNodeKey null), hoặc selected-region với key. jobs.js validateJob nhận page và từ chối page-inventory; test dùng cùng literal sai. Ngoài ra create nhận manual queued với initiating ANALYSIS_HELLO nếu actor content khớp, dù flow manual phải được UI START reserve trước. Run43PASS tại qa/artifacts/audit-jobs-report.json là kết quả kiểm lớp repository theo fixture cũ, không là bằng chứng interoperability; phải giữ trong previousRuns.

## Nguyên nhân và sửa tại nguồn

Appendix0.5 dùng shorthand page trái nguồn PageAnalysis. Root chốt0.6: closed Scope chính xác và create provenance manual→START/autorun→HELLO. Không đổi envelope, DB schema hoặc DATA001. Implementation/harness thuộc JOBS allowlist; DISPATCH vốn dùng page-inventory giữ nguyên và recheck với source mới.

## Kiểm lại và đóng

Bổ sung canonical page-inventory roundtrip, selected-region immutable, reject literal page, reject manual+HELLO và autorun+START khi create; vẫn cho manual HELLO transition hợp lệ. Chạy affected43 groups cùng regressions mới trên IndexedDB thật; giữ failure/history, clean và verify hashes. Chỉ CLOSED sau final report và root W8. CONTROL/RUNTIME tiếp tục chờ.

## Closure

Run cuối44/44 native IDB PASS, canonical union + initiating operation regression đạt. Root review mapping/oracle và4 independent scope/projection probes PASS; source hashes khớp report4a368d28… đã ghi trong card. Evidence43PASS trước vẫn giữ previousRuns. Không còn compatibility blocker này; CONTROL có thể review/triển khai theo dependency của card. Parent PROTO chưa PASS.
