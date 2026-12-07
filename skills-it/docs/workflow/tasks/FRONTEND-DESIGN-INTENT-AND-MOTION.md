# Ý tưởng thiết kế và phối hợp chuyển động frontend

| Mục | Giá trị |
| --- | --- |
| Phạm vi | Mở rộng skill frontend để diễn giải ý muốn thành ý tưởng, chọn tham chiếu theo câu hỏi, tổng hợp hướng sáng tạo và phối hợp animation với transition. |
| Phụ thuộc | Taste, Skill Creator, Rebuild Lens Frontend, GSAP và hướng dẫn đo motion SDD 18. |
| Allowlist | Tài liệu skill frontend và bản cài Codex tương ứng, fixture cục bộ, hồ sơ workflow. |
| Điều kiện đạt | Skill có thứ tự ra quyết định, ví dụ thuộc dự án, vai trò/state của mỗi lớp motion và ca kiểm khi đổi ý hoặc giảm chuyển động. |
| Kiểm tra | Trình kiểm skill và đường dẫn, Chrome Playwright kiểm fixture phối hợp CSS transition với GSAP timeline. |
| Kết quả | Chốt câu ý định, chọn hướng từ chi tiết riêng của dự án rồi mới tìm mẫu để giải câu hỏi thiết kế. Có ví dụ F1 và cách phân vai cho mỗi lớp animation/transition. |
| resumeStage | W9. PASS kỹ thuật cho skill và fixture cục bộ. |

Chrome Playwright kiểm trên fixture cụm phanh tự viết. Nút có CSS transition và đổi trạng thái truy cập ngay khi bấm. GSAP tách đĩa trước khi hiện chú thích, đảo chiều từ pose hiện tại khi người dùng đổi ý, và giữ đúng trạng thái/focus khi đóng bằng Escape. Ở 390 px với reduced motion, nút và model thử chuyển thẳng tới pose đích, không tràn ngang. Ba tệp khớp SHA-256 giữa repo và skill đã cài.

[Quy trình thiết kế và motion](../../../skills/frontend-reconstruction-specialist/references/design-intent-and-choreography.md)
