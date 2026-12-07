# A2-RENDERER-QA — kiểm detector thụ động trong isolated world

| Trường | Giá trị |
|---|---|
| Status / Resume | PASS kỹ thuật trong fixture / W9 |
| Nguồn | SDD 17-TC-01/02/03/07/08/09, SDD 18 và A1 detector |
| Phụ thuộc | A1-SCAN-001 và detector CSS/canvas đã có fixture Chromium |
| Allowlist | Harness fixture, danh sách mục tiêu Studio, báo cáo và tracking |

Dùng fixture có CSS perspective, canvas 2D/WebGL và tín hiệu thư viện giả. Trong đúng isolated world của scanner, gắn bộ đếm API có thể thay đổi trạng thái trang hoặc đọc pixel. Thử positive control trên phần tử tạm, reset bộ đếm, chạy scanner thật và kiểm 0 lần gọi. Xác nhận cấp bằng chứng và đề xuất không gán engine cho canvas.

W2 bổ sung ca 17-TC-08. Chọn canvas đã đo trực tiếp trong Studio, đánh dấu hai mốc ảnh ở hai trạng thái do fixture đổi pixel. Capture chỉ qua nút đánh dấu mốc. Giữ DOM geometry và tier renderer unknown, xác minh hai PNG khác nhau và gói giữ đúng bằng chứng.

W4–W7. C10 positive control gọi bảy API trong isolated world, scanner thật ghi 0 ở cả bảy bộ đếm. Hai canvas giữ `RENDERER_UNKNOWN`, CSS perspective giữ là số đo và kết luận rebuild tham chiếu bằng chứng. J14 chọn canvas, lấy hai PNG có SHA-256 khác và geometry như nhau, xuất đúng hai ảnh và giữ giới hạn renderer trong findings. Hai lỗi harness đã sửa và giữ lịch sử, gồm biến observer gọi nhầm tên và hình học chỉ có trong session/ZIP. [Collector 11/11](../../../qa/artifacts/a2-renderer-qa-report.json) · [Journal 14/14](../../../qa/artifacts/a2-video-source-events-report.json).

W8 đạt trong fixture CSS/2D/WebGL và checkpoint Canvas2D. Các fixture renderer/biên vùng khác cần bằng chứng riêng. W9 nối [ca adaptive stream](A2-VIDEO-ADAPTIVE-QA.md) và giữ nghiệm thu A3 ngoài fixture theo phạm vi bản dựng thực tế.
