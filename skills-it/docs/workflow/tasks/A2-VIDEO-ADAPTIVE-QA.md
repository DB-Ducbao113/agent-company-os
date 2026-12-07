# A2-VIDEO-ADAPTIVE-QA — thay độ phân giải trong cùng nguồn Media Source

| Trường | Giá trị |
|---|---|
| Status / Resume | PASS kỹ thuật trong fixture Media Source / W9 |
| Nguồn | SDD 15 §2.3–2.4, 15-TC-05 và 18-TC-03 |
| Phụ thuộc | A2-VIDEO-SOURCE-EVENTS |
| Allowlist | Fixture Chromium, báo cáo, tracking |

Fixture phục vụ hai đoạn VP9 local, người thử nối đoạn UHD vào MediaSource đang phát 720p. currentSrc giữ cùng một blob URL, độ phân giải và frame thật đổi. Kiểm timeline giữ hai kích thước, không ghi URL blob, không gán thay nguồn chỉ vì đổi độ phân giải và không tự gán HLS/DASH.

W4–W7. Lượt đầu dùng clip hai frame dành cho fixture metadata. Decoder đổi kích thước, nhưng clip quá thưa để sampler lưu frame 720p trước khi nối đoạn. Giữ lỗi `MSE_LOW_FRAME` trong lịch sử. Tạo hai fixture màu VP9 ở 12 fps, 3 giây mỗi đoạn và kiểm lại. Đây là dữ liệu thử local do FFmpeg sinh, test không cần FFmpeg khi chạy lại.

W8. J15 đạt Chromium 158.0.8127.18. Cùng một blob source có frame 1280 × 720 và 3840 × 2160, một source ordinal và sự kiện resize UHD. Blob URL vắng trong session đã lưu. Journal 15/15 cuối, profile tạm đã dọn, SHA-256 khớp. [Báo cáo và lịch sử](../../../qa/artifacts/a2-video-source-events-report.json).

W9. Độ phủ là thay rendition chủ động qua MediaSource trên fixture local. [Kiểm HLS/DASH qua player và ABR](A2-STREAM-PLAYERS-QA.md) đã chạy thêm trong Chromium.
