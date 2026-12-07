# REBUILD-BRIEF-MEASUREMENTS — Số đo từng phần tử trong rebuild.md

| Mục | Giá trị |
|---|---|
| Trạng thái | PASS kỹ thuật |
| Phụ thuộc | Capture Pack, Capture v2 và Group Pack |
| Nguồn | [SDD 05](../../sdd/05-dom-css-and-layout.md), [SDD 09](../../sdd/09-ai-handoff.md) |
| Phạm vi | Hướng dẫn xuất ZIP và sao chép, hướng dẫn gói nhóm, fixture đo giao diện, kiểm hồi quy và gói cài |

Ghi hình học của mỗi node, tọa độ viewport, độ lệch theo vùng và cha, cùng số đo CSS cho bố cục, box model, chữ, đường viền, hiệu ứng và overflow. Giữ độ chính xác số từ Capture, định danh liên kết `capture.json`, tài nguyên, pseudo-element và ancestor. Nhóm những tập CSS trùng nhau để brief dễ đọc. Giữ dữ liệu từ trang trong vùng dữ liệu và dùng `capture.json` cho văn bản, thuộc tính và CSS đầy đủ. Kiểm nav 300 px và phần tử con, hai viewport, ảnh một phần, v1/v2, gói nhóm và ZIP offline.

## W4–W8 — Kết quả

- Studio xuất nav **300 × 180,5 CSS px** ở viewport 1440 px. Brief ghi x/y `24,24`, width CSS `300px`, `border-box`, padding trái `16.5px`, `row-gap:12px`, `column-gap:10px`, font `14px`, line-height `20px`. Ở viewport 320 px, số đo thực tế là `272px`. Khi PNG một phần, brief giữ cả kích thước vùng chọn và phạm vi crop. Ba fixture xác minh 4.416 giá trị CSS, gồm pseudo-element 8 × 8 px và bo góc 3 px. [Brief đã xuất](../../../qa/artifacts/rebuild-brief-measurements/rebuild.md) · [ZIP nav 300 px](../../../qa/artifacts/rebuild-brief-measurements/desktop-300.zip) · [Fixture](../../../qa/artifacts/rebuild-brief-measurements/report.json).
- 7/7 ZIP Tabler, Plotly và React Flow mở offline. Bảng `rebuild.md` khớp 626 node và 115.733 giá trị CSS từ `capture.json`. Có desktop, mobile và một trạng thái kéo nút của React Flow. [Kiểm số đo](../../../qa/artifacts/rebuild-brief-measurements/live-final/measurements.json) · [Kiểm offline](../../../qa/artifacts/rebuild-brief-measurements/live-final/offline.json).
- Sao chép hướng dẫn và xuất ZIP cho cùng brief khi bản chụp nav dùng replay cấu trúc. Brief cấp bộ tham chiếu ghi đường dẫn `rebuild.md` của từng snapshot theo phiên bản đã lưu. Group Pack 4/4, Capture Pack 15/15 trên mã cuối. Lượt đầu của Capture Pack gặp `INTERNAL_ERROR` khi lưu MHTML và đạt trong lượt chạy lại. [Group Pack](../../../qa/artifacts/rebuild-brief-measurements/regressions-final/group-pack-report.json) · [Capture Pack](../../../qa/artifacts/rebuild-brief-measurements/regressions-final/capture-pack-report.json).
- Chromium profile sạch mở được gói local. Byte của module trong ZIP khớp workspace. [Gói cài 0.1.0](../../../qa/artifacts/rebuild-brief-measurements/final/rebuild-lens-local-0.1.0.zip) · [Biên nhận](../../../qa/artifacts/rebuild-brief-measurements/final/local-install-check.json).

## W6 — Kiểm pseudo-element

Capture v2 lưu `pseudos.before.styles`, Capture v1 lưu `pseudo["::before"]`. Bộ xuất đọc cả hai dạng. Để kiểm width 8 px ổn định, fixture cố định flex cho pseudo-element sau khi trình duyệt đo 0 px do flex-shrink. Kiểm lại sau khi cố định cho kết quả 8 px trong cả `capture.json` và brief.
