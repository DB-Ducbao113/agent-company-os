# A2-RENDERER-BOUNDARIES — OffscreenCanvas và ranh giới DOM

| Trường | Giá trị |
|---|---|
| Status / Resume | PASS kỹ thuật trong fixture Chromium / W9 |
| Nguồn | SDD 17-TC-05, 17-WORK-04 |
| Phụ thuộc | A2-RENDERER-QA và A1-SCAN-001 PASS |
| Allowlist | Fixture loopback, QA và tài liệu bằng chứng |

Fixture chuyển canvas hiển thị cho worker và tạo canvas riêng trong worker. Worker kiểm màu pixel đã vẽ trước khi báo sẵn sàng. Trang cũng có canvas bên trong iframe cùng origin, iframe khác origin, open shadow và closed shadow. Scanner thật phải ghi đúng một bề mặt ở main document, đánh renderer chưa xác định và giữ các lý do coverage ở ranh giới. Ground truth không dựa vào dữ liệu do scanner trả. Kiểm qua Chromium với profile tạm.

W4–W8. `python -B qa/test_renderer_boundaries.py` đạt trên Chromium 158.0.8127.18. Worker báo đúng kích thước và màu từ cả canvas đã chuyển giao lẫn canvas riêng. Scanner chỉ ghi backing size 319 × 147 của canvas hiển thị, renderer chưa xác định và coverage partial với đủ bốn ranh giới. Không có dữ liệu canary của vùng con trong bản phân tích. Biên nhận xác minh profile đã dọn và SHA-256 nguồn ổn định. [Báo cáo](../../../qa/artifacts/renderer-boundaries-report.json) · [HTML Standard](https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html).

W9. Bằng chứng bổ sung cho 17-TC-05. WebGPU cần fixture riêng (17-TC-02).
