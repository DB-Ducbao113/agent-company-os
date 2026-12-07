# Skill đạo diễn video và CSS transition

| Mục | Giá trị |
| --- | --- |
| Phạm vi | Tạo skill `direct-video` dùng cho đạo diễn, tạo shot, dựng và duyệt video. Bổ sung quy trình đo và tái tạo CSS transition vào skill frontend. |
| Phụ thuộc | Skill Creator, quy trình UX đã có, ca EP01 được ghi nhận, FFmpeg và Chrome Playwright cục bộ. SDD 18, mục 2.3, dùng làm căn cứ tách đo motion khỏi ảnh tĩnh. |
| Allowlist | `skills/direct-video/`, entrypoint và tài liệu UX trong `skills/frontend-reconstruction-specialist/`, bản cài Codex tương ứng và hồ sơ workflow. |
| Điều kiện đạt | Skill dẫn được từ beat kịch bản đến shot, chọn phương pháp tạo và kiểm đúng take ở bản ghép. Workflow CSS đo được transition thật, các pha đóng/mở/đảo chiều, focus và reduced motion. |
| Kiểm tra | Trình kiểm skill và tham chiếu, helper đọc frame trên fixture CFR/VFR, Chrome thật kiểm nút mở/đóng panel. Đối chiếu byte giữa repo và bản cài. |
| Kết quả | Hai skill đã qua trình kiểm cấu trúc. Khớp SHA-256 giữa repo và bản cài Codex cho năm tệp đạo diễn và ba tệp frontend mới hoặc sửa. |
| resumeStage | W9. PASS kỹ thuật trên fixture và trình duyệt. |

## Kết quả kiểm

- **Video.** FFmpeg tạo một video 320 × 180 chạy 10 fps và một video có các đoạn nhảy timestamp, bắt đầu ở PTS lớn hơn 0. Helper chọn đúng chỉ số theo timestamp ở cả hai. PNG của cùng frame gốc khớp SHA-256. Các ca chỉ số vượt phạm vi, timestamp ngoài clip và thư mục đầu ra đã tồn tại trả lỗi. Phần kiểm dùng fixture cục bộ.
- **CSS transition.** Chrome Playwright đọc riêng opacity 480 ms và transform 360 ms có delay 40 ms, nhận transition trên `::before` và bắt `transitioncancel` khi bấm đảo chiều. Bản test kiểm cả phím Tab, Escape, focus trả về trigger và trạng thái mở/đóng tức thời khi reduced motion.

[Skill đạo diễn](../../../skills/direct-video/SKILL.md) · [CSS transition](../../../skills/frontend-reconstruction-specialist/references/css-transitions.md)
