# ANIMEJS-DEVTOOLS-SOURCE-REVIEW

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật cho khảo sát và W9 bàn giao. |
| Phụ thuộc | [Anime.js local web](ANIMEJS-LOCAL-WEB.md), Playwright và các tuyến công khai của animejs.com. |
| Phạm vi | Quét Console, Network và Sources của Home, Learn, Docs, Editor. Xác định bundle, mã client và source map được công bố. |
| Allowlist | Bằng chứng và báo cáo tại `qa/artifacts/animejs-local-web/`, task board và execution log. |
| Kiểm tra | Chrome DevTools Protocol ở phiên ẩn danh, báo lỗi Console, HTTP, script đã parse và source map được khai báo. Ghi số đo trong phạm vi mốc tải và thao tác đã thực hiện. |
| Điều kiện đạt | Có đường dẫn và bằng chứng đọc được các module công khai, kết luận có giới hạn về nguồn cần để chạy local. |
| Bằng chứng | [Báo cáo DevTools](../../../qa/artifacts/animejs-local-web/console-review.md) · [Số đo Console, Network, Sources](../../../qa/artifacts/animejs-local-web/console-review.json). |
| resumeStage | W9. Phân biệt tệp client công khai với đầu vào cần có để chạy dự án gốc. |
