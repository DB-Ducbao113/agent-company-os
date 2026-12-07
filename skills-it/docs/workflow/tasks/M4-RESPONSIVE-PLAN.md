# Kế hoạch M4 — bộ tham chiếu responsive theo viewport và trạng thái

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Status / resumeStage | PASS kỹ thuật / W9, nghiệm thu ngoài fixture theo phạm vi thực tế |
| Nguồn | SDD 04 §3.9–3.10, SDD 10–12 và [SDD 13 v0.3](../../sdd/13-responsive-and-states.md) |
| Phụ thuộc | M3 có bằng chứng chạy gói, review ảnh và quyết định đúng phạm vi |
| Scope | Lập kế hoạch `CaptureGroup`, matrix, ghép cặp theo revision và gói tham chiếu nhóm |
| Allowlist hiện tại | Task plan, board, nhật ký và kiểm tra fixture độc lập với triển khai nhóm |

M3 Xưởng Mực có bốn cặp độc lập đủ điều kiện. M4 sẽ gộp cùng section vào một bộ tham chiếu, giữ lịch sử qua mỗi lần đổi ảnh gốc hay mục bắt buộc. Mỗi ô trong matrix vẫn có quyết định riêng. [Bằng chứng M3](M3-XUONG-MUC-REVIEW.md).

## Thứ tự triển khai

| Bước | Công việc | Phụ thuộc | Điều kiện kiểm tra |
|---|---|---|---|
| 1 · 13-WORK-01 | [Repository `CaptureGroup`, guard lưu/xóa và giữ nguồn](M4-CAPTURE-GROUP.md) | M3, SDD 04 | PASS Chromium. Revision bất biến, hai tab báo xung đột, chặn trùng viewport/state, giữ refs của mọi revision khi prune/GC. |
| 2 · 13-WORK-02 | [Trình sửa và ma trận trong Studio](M4-GROUP-STUDIO.md) | Bước 1 | PASS Chromium. Viewport lấy từ Capture. Mỗi ô hiện ảnh gốc, trạng thái, yêu cầu bắt buộc và giới hạn; sửa tạo revision. |
| 3 · 13-WORK-03 | [Ghép cặp, lịch sử và tổng hợp duyệt](M4-GROUP-REVIEW.md) | Bước 1–2, M2 | PASS Chromium. Comparison gắn đúng `groupId`, `groupRevision` và `variantId`. Mọi mục bắt buộc cần report accepted đã chọn và cặp còn đủ điều kiện. |
| 4 · 13-WORK-04 | [Xuất ZIP nhóm và brief](M4-GROUP-PACK.md) | Bước 1–2, M1 ZIP | PASS. ZIP đầy đủ/subset gắn revision, ghi mục bắt buộc bị bỏ và giữ mapping. Chromium kiểm lỗi nguồn, Node kiểm các ngưỡng byte và entry. |
| 5 · 13-WORK-05 | [Kiểm extension thật và lưu bằng chứng](M4-RESPONSIVE-QA.md) | Bước 1–4 | PASS Chromium. Sáu cặp ảnh mới, thử sai viewport/session, nguồn hỏng, export, vòng sửa và thay baseline sau duyệt. |

## Kết quả review W1

- `groups` dùng key `[id, revision]` trong DB v3. Retention xử lý refs của mọi revision. Từ bước 3, repository xác minh bộ ba trường group và CaptureRef của mục trong giao dịch ghi. Cặp độc lập vẫn dùng ba giá trị `null`.
- Mọi thao tác ghi dùng hash của capture và revision mong đợi. Báo cáo cũ vẫn gắn đúng revision và cặp làm căn cứ khi người dùng mở lịch sử. Giữ nguyên hợp đồng cho các cặp được tạo từ M2/M3.
- Ô “Chưa có capture” là ô dự kiến trong trình sửa. Ô bắt buộc còn thiếu phải gắn ảnh nguồn trước khi lưu. Ô tùy chọn chưa gắn ảnh nằm ngoài phạm vi revision cho tới khi được thêm. Mỗi variant đã lưu luôn có một `CaptureRef`. Nếu nguồn đã lưu bị thiếu hoặc hỏng, matrix cảnh báo bằng chứng không xác minh được và chặn duyệt ô đó.
- Kết luận đã duyệt cần ít nhất một mục bắt buộc và mỗi mục phải có cặp comparable cùng report accepted của đúng revision. Nhóm toàn mục tùy chọn hiển thị phạm vi hiện có; tập rỗng không sinh quyết định duyệt.
- Dùng Xưởng Mực để thử hai trạng thái **Hồng phấn** và **Vàng nghệ**, trên 390 × 844, 768 × 1024 và 1440 × 900 CSS px. Kiểm sơ bộ trên Chrome cho thấy nội dung nằm trọn và hình học khớp ở cả sáu tổ hợp. Mỗi cặp khi triển khai vẫn được chụp riêng sau khi ổn định. [Kiểm fixture](M3-CHROME-TOOLBAR.md).

Đã kiểm repository, trình sửa, ma trận, ghép cặp theo revision và ZIP nhóm trong Studio sau nghiệm thu M3. QA ba khung nhìn và hai trạng thái đã qua Chromium trong fixture Xưởng Mực. Mục thao tác ngoài fixture theo kịch bản tester và quyết định của người kiểm.
