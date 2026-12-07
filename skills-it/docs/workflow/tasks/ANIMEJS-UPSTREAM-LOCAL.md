# ANIMEJS-UPSTREAM-LOCAL

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật, W9 bàn giao bản engine và bộ ví dụ công khai. |
| Phụ thuộc | Kho công khai `juliangarnier/anime` có giấy phép MIT, Git, Node.js và Playwright. |
| Phạm vi | Kiểm các phần công khai trên animejs.com, lấy bản mã nguồn chính thức có giấy phép và chạy bộ ví dụ đi kèm trên loopback. |
| Allowlist | `animejs-upstream/`, báo cáo kiểm tại `qa/artifacts/animejs-upstream-local/`, task board và execution log. |
| Đầu vào và đầu ra | Bản tag Anime.js v5.0.0, thư mục mã nguồn đầy đủ của bản đó, bộ ví dụ chạy từ bản build trên máy và đường dẫn localhost. |
| Kiểm tra | Kiểm giấy phép và hash tag, build từ mã nguồn, mở danh mục và chạy ví dụ từ localhost bằng Playwright. Ghi yêu cầu tài nguyên từ xa nếu có. |
| Điều kiện đạt | Bản tag gốc và giấy phép có thể xem trong workspace. Một số ví dụ tiêu biểu trong danh mục chạy và đáp ứng thao tác trong Chrome. |
| Bằng chứng | [Báo cáo và lệnh chạy lại](../../../qa/artifacts/animejs-upstream-local/report.md) · [36 tuyến và kiểm tương tác](../../../qa/artifacts/animejs-upstream-local/results.json) |
| resumeStage | W9, bộ ví dụ đang chạy tại `http://127.0.0.1:4182/`. |
