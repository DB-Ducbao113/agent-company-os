# M2-REVIEW-LOOP-BUG-02 — fixture mở màn ghép cặp từ bản dựng

| Trường | Giá trị |
|---|---|
| Owner task / owner | M2-REVIEW-LOOP / Codex |
| Phát hiện | W4, 2026-11-27, Chromium 158.0.8127.18 |
| Status / resumeStage | CLOSED / W8 |
| SDD / TC | 12-TC-12 |

Sau khi chụp ứng viên đầu tiên, script bấm **So sánh** từ tab Studio đang mở bản dựng. Studio chọn bản đang xem vào ô **Bản gốc**, đúng với luồng hiện hành. `to_have_value` chờ ID ảnh gốc nên hết hạn, ô thực tế chứa ID ứng viên. [Báo cáo lỗi đầu tiên](../../../qa/artifacts/review-loop-initial-failure.json).

Quay W4, mở lại ảnh gốc đã chụp trước khi bấm **So sánh**. Giữ kiểm tra đúng ID baseline và ứng viên cho từng vòng.

Lần kế tiếp đã ghép đúng cặp. Script chờ `#repair-x` khi phần tọa độ thủ công còn đóng. Mở **Tọa độ vùng theo CSS pixel** trước khi nhập để kiểm thao tác như trong Studio. [Báo cáo lỗi thứ hai](../../../qa/artifacts/review-loop-coordinate-failure.json).

Nguồn cuối đạt ba cặp cùng ảnh gốc và đủ hai vòng sửa. [Báo cáo Chromium](../../../qa/artifacts/review-loop-report.json).
