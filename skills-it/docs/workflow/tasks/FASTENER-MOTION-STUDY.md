# FASTENER-MOTION-STUDY

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS cho bản toàn màn hình chỉ có tiêu đề và cảnh xoay đổi hướng. W9 bàn giao. |
| Phụ thuộc | [Khảo sát Anime.js](ANIMEJS-HOME-REBUILD.md) và nền local đã chạy |
| Phạm vi | Trang riêng có cụm bu-lông, vòng đệm, đai ốc 3D mô phỏng. Thiết kế nhận diện, chữ và bố cục riêng. |
| Allowlist | `animejs-rebuild/`, `qa/artifacts/animejs-home-rebuild/fastener/`, card, task board và nhật ký. |
| Kiểm tra | Chrome desktop/mobile, cuộn hai chiều, kéo, điều khiển bàn phím, chọn chi tiết, dùng slider và chế độ giảm chuyển động. |
| Sửa theo phản hồi | Cảnh toàn viewport chỉ hiện tiêu đề. Cụm bu-lông xoay đổi trục trước khi tách. Cuộn hai chiều và kéo nền tiếp tục điều khiển cảnh. |
| Điều kiện đạt | Người xem nhìn được ren và ba chi tiết, có trạng thái lắp và tách, hiểu vai trò mỗi chi tiết. Bản build có hai trang độc lập dẫn qua lại. |
| Bằng chứng | [Chrome trên bốn viewport](../../../qa/artifacts/animejs-home-rebuild/fastener/hero-turn/results.json). Mốc 26% hành trình cho thấy góc đổi trong khi độ tách vẫn là 0%. |
| resumeStage | W9. Người dùng duyệt cảnh toàn màn hình chỉ có tiêu đề và chuyển động đổi hướng. |
