# M2-REVIEW-LOOP-BUG-01 — VM còn dùng danh sách import trước khi có duyệt

| Trường | Giá trị |
|---|---|
| Owner task / owner | M2-REVIEW-LOOP / Codex |
| Phát hiện | W4, 2026-11-27, Node v24.21.0 |
| Status / resumeStage | CLOSED / W8 |
| SDD / TC | SDD 03 `ACCEPT_REVIEW`, 11-TC-04 và 11-TC-05 |

`node qa/test_integration.mjs` dừng tại dòng 79 với `ERR_ASSERTION`. Chênh lệch là import `acceptReview` vừa được nối vào worker. VM cho phép đúng các import được khai báo tường minh và chỉ chạy logic legacy thuần. Quay W4 để bridge import bằng hàm báo lỗi nếu được gọi trong VM, giữ nguyên các ca legacy. Duyệt thật chạy qua worker và IndexedDB trong `qa/test_review_loop.py`.

Kiểm lại đạt 11/11 ca Node và các ca duyệt trong Chromium. [Báo cáo Chromium](../../../qa/artifacts/review-loop-report.json).
