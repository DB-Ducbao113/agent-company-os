# A1-PROTO-001-GUARD-BUG-01 — Bound probe khởi động sau abort

| Trường | Giá trị |
|---|---|
| Owner task / owner | A1-PROTO-001-GUARD / Codex |
| Phát hiện | Independent root-team W5 source review, 2026-11-27 |
| Trạng thái | CLOSED, 2026-11-27; final source/check/clean/recheck đủ |
| Mức ảnh hưởng | Bắt buộc trước GUARD W8/RUNTIME |
| SDD / source | Audit protocol §8.4; sourceguard SHA50135dfacc1132cf40484be5ff4e7453e4eb786d2df5521cc2503a371f707d9b |
| Môi trường | Node doubles tái hiện độc lập; owner thêm deterministic cases vào native Chromium harness |
| Return / blockedAt / resume | W6→W3; không blocker môi trường, resume W3 fix rồi W4→W5→W7 |
| Resume condition | Exact failing case và regression suite PASS trên final source |
| Task phụ thuộc giữ | RUNTIME/parent; CONTROL planning/DI test có thể độc lập, không claim guard authority |

Expected: Không gọi Chrome dependency mới sau signal abort. Actual: Nested microtask abort giữa readTab và bound executeScript vẫn bắt đầu probe; trả JOB_INTERRUPTED sau khi đã gọi API.

Independent review đã gửi repro cho owner; report giữ run35PASS và intermediate40PASS/1FAIL, run tái hiện39PASS/2FAIL. Fix dự kiến: Check abort ngay trước bound call và sau nested await boundaries; exact microtask regression. Không đổi expected để xanh. Evidence source-guard-report.json; chưa CLOSED trước final hashes/clean/recheck/rootW8.

## Closure W8

Report cuối41/41 PASS:28 deterministic,11 native Chromium,syntax vàcleanup. Root xem sourcefix và3 probes độc lập PASS (nested-await abort, tabclosed classification, identity projection privacy), xác minh6 fingerprints/manifestdiff/copy hashes và§8.4 hash1124b480… không đổi dù CONTROL lên0.7. Lịch sử35PASS,40PASS1FAIL,39PASS2FAIL còn giữ. Root đóng BUG cùng GUARD W8; không suy native permission prompt/autorun đã đạt.
