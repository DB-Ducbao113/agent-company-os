# M3-XUONG-MUC-REVIEW-BUG-01 — văn bản chú thích bị dính

| Trường | Giá trị |
|---|---|
| Owner / phát hiện | Codex / W4 trên Chromium desktop |
| Status / resumeStage | CLOSED / W8 |
| Hợp đồng | VIS-02, nội dung chú thích khớp bản gốc |

Hai `span` trong `figcaption` vẫn cách nhau trên ảnh do flex, nhưng React bỏ khoảng trắng giữa hai phần khi đọc `textContent`. Probe desktop hồng phát hiện “giấyHồng” thay vì “giấy Hồng”, trong khi tọa độ và style bằng nhau. Quay W3, giữ một khoảng trắng thực giữa hai phần. Tiếp tục kiểm nội dung chữ và bốn cặp ảnh trên bản build mới. [Bằng chứng lỗi](../../../qa/artifacts/xuong-muc-review/initial-failure.json).

Probe văn bản, hình học và tài nguyên khớp ở cả bốn cặp trên build cuối. [Báo cáo kiểm](../../../qa/artifacts/xuong-muc-review/review-results.json).
