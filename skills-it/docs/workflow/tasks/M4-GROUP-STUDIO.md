# M4-GROUP-STUDIO — trình sửa và ma trận bộ tham chiếu

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Status / resumeStage | PASS kỹ thuật / W9 mở 13-WORK-03 ghép cặp theo revision |
| Nguồn | SDD 13 §2.1–2.3, 13-WORK-02 và hợp đồng CaptureGroup SDD 04 |
| Phụ thuộc | [M4-CAPTURE-GROUP](M4-CAPTURE-GROUP.md) PASS kỹ thuật |
| Scope / allowlist | Router/nav Studio, trình sửa và đọc ma trận, CSS Studio, kiểm Chromium và tracking. |

W0–W2 xác định Studio sẽ dùng repository đã có để tạo bộ từ ảnh đang mở hoặc từ danh sách. Trình sửa có ảnh nguồn, nhãn trạng thái, ghi chú chuẩn bị và cờ bắt buộc. Viewport hiển thị từ capture. Ảnh nguồn thay đổi dỡ xác nhận cùng vùng. Ô bắt buộc chưa có ảnh chặn lưu; ô tùy chọn trống được bỏ khỏi revision. Ma trận hiển thị thumbnail và tình trạng bằng chứng tại đúng revision. Phiên bản cũ chỉ đọc; lỗi lưu cạnh tranh giữ nội dung đang chỉnh để người dùng xem lại. Ghép cặp gắn revision, tổng hợp duyệt và xuất gói nhóm ở các bước sau.

| Check | Kết quả |
|---|---|
| C01 | PASS. Tạo từ capture và danh sách; xem metadata gốc, chặn ô bắt buộc trống và ô trùng, bỏ ô tùy chọn chưa gắn nguồn. |
| C02 | PASS. Sửa tạo revision mới, bản cũ chỉ đọc. Xung đột hai tab giữ nội dung nháp và cho mở phiên bản mới nhất. |
| C03 | PASS. Nguồn Capture v1 hiện nhãn tham khảo và thiếu trạng thái, ảnh partial hiện giới hạn riêng. Nguồn hỏng mất thumbnail và chặn lưu; các nguồn còn lại vẫn mở được. |
| C04 | PASS. Kiểm route và focus bàn phím, trình sửa và ma trận ở 390 px, xem lại ma trận desktop 1440 px và mở lại đúng revision sau tải lại. |

W4–W7 kiểm Chromium 158.0.8127.18 bằng Capture v2 thực, IndexedDB và profile tạm. W5 thu gọn trình sửa desktop, bỏ dòng viewport lặp trong ma trận và làm rõ điều hướng hiện hành. Kiểm lại 4/4 nhóm trên nguồn cuối. Hồi quy ghép cặp tĩnh 5/5, repair ZIP 4/4 và Phân tích Studio 8/8. Detector trên module và CSS mới trả danh sách rỗng. [Báo cáo và SHA-256](../../../qa/artifacts/group-studio-report.json).

Các ảnh từ fixture được tách profile và xác minh lại khi mở. [Trình sửa](../../../qa/artifacts/group-studio-editor.png) · [Ma trận desktop](../../../qa/artifacts/group-studio-desktop.png) · [Ma trận mobile](../../../qa/artifacts/group-studio-mobile.png).

W9 tiếp tục nối Comparison và trạng thái review vào từng mục của revision. Người dùng có thể tạo, chỉnh sửa và mở lịch sử bộ tham chiếu từ Studio ở bước hiện tại.
