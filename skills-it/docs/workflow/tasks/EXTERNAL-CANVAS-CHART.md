# EXTERNAL-CANVAS-CHART — Đối chiếu một biểu đồ Canvas công khai

| Trường | Giá trị |
| --- | --- |
| Owner | Codex |
| Status / resumeStage | PASS kỹ thuật ca ngoài / W9 |
| Nguồn | [MIXED-DASHBOARD](MIXED-DASHBOARD.md), [Mục tiêu sản phẩm](../PRODUCT_GOAL.md), [SDD 18 §2.3](../../sdd/18-recommendations-and-motion-qa.md) |
| Phụ thuộc | Capture v2 picker, M2 tham khảo và gói sửa, MIXED-DASHBOARD |
| Phạm vi | `qa/fixtures/external-chart/`, `qa/test_external_chart.py`, `qa/artifacts/external-chart/`, card, task board, execution log và mục tiêu |

## W0–W2

Dùng biểu đồ đầu tiên trong [Apache ECharts Handbook](https://echarts.apache.org/handbook/en/how-to/chart-types/bar/basic-bar/) làm ca ngoài fixture tự viết. Đọc 7 số liệu từ ví dụ công khai. Đối chiếu nguồn trực tiếp HTTPS bằng Chromium và Canvas do trang chạy. Chụp Canvas qua picker của extension, lưu PNG, viewport và gói chụp trước khi làm ứng viên chạy ở localhost. Chỉ dựng vùng biểu đồ.

- C01: picker và ZIP trên nguồn thật, đủ vùng, crop và PNG có thể kiểm tra.
- C02: dữ liệu đầu vào được tách khỏi bộ render, giữ 7 giá trị và thứ tự, bản dựng có bảng đọc được bằng bàn phím. Kiểm tại 1440 và 1280 CSS px.
- C03: cặp nền lưu tham khảo trong Studio, xuất ZIP sửa, tính chẩn đoán ngoài gate tĩnh và ghi giới hạn. Bằng chứng giá trị thuộc tài liệu hiển thị công khai. Canvas capture chỉ đo hình học và ảnh, dữ liệu chuỗi không tự suy ra từ pixel.
- C04: nếu nguồn ngoài thay đổi hoặc không tải, giữ lỗi và resume tại W4. Không tự đổi trang hay số liệu để vượt check.

## W1–W2 bổ sung — Brief dành cho người dựng

Gói nguồn thực tế có PNG và phần tử Canvas, nhưng brief hiện dùng hướng dẫn đọc DOM/style tĩnh. Bổ sung allowlist `extension/capture-pack.js`: nếu selection hoặc inventory có Canvas, thêm hướng dẫn lấy số liệu từ bảng/tooltip hoặc tệp người dùng cung cấp, đánh dấu giá trị ước lượng, và ghi lại thao tác/trạng thái cần tái hiện. Nội dung dùng chuỗi cố định, giữ nguyên schema, hash capture, replay và cổng so sánh. Kiểm hai gói Capture v2 thực tế và hồi quy ZIP v1/v2.

## W3–W8 — Kết quả

- Chromium 158 chụp trực tiếp biểu đồ đầu tiên trên HTTPS bằng picker và xuất Capture v2. Sau lượt đầu phát hiện thao tác hover ở tâm làm đổi màu cột, nên lượt cuối chọn phần trống bên trong Canvas. Giữ đúng trang nguồn, hai viewport và thứ tự 7 giá trị.
- Bản dựng local dùng Canvas 2D, tách dữ liệu vào `readings.js`. Tại cả 1440 × 900 và 1280 × 900, bảng mở bằng phím Enter khớp cả 7 cặp ngày/giá trị. Rê chuột làm cột sáng lên và rời vùng trả đúng ảnh mặc định. [Bài thực hành](../../../qa/fixtures/external-chart/README.md).
- Hai cặp đều ở mức tham khảo trong Studio và xuất được ZIP gói sửa. Chẩn đoán riêng trong runner tính 6.288/237.900 và 6.499/210.000 pixel khác (2,64% và 3,09%). So trên phần giao hai crop do sai khác một pixel ở biên khi làm tròn. MAE RGB lần lượt 1,52 và 1,74 trên 255. [Báo cáo và thông số crop](../../../qa/artifacts/external-chart/report.json) · [Gói sửa 1440](../../../qa/artifacts/external-chart/1440/repair.zip).
- `rebuild.md` trong cả 4 ZIP nguồn/bản dựng có mục Canvas evidence. [Gói Capture v2 nguồn](../../../qa/artifacts/external-chart/1440/reference-capture.zip). [ZIP cài local](../../../qa/artifacts/external-chart/rebuild-lens-local-0.1.0.zip) qua kiểm cài sạch với quyền mặc định. [Biên nhận](../../../qa/artifacts/external-chart/local-install-check.json).
- Hồi quy `qa/test_capture_pack.py` cuối đạt 15/15 trên đúng mã bàn giao. Ba lần trước dừng ở MHTML với `INTERNAL_ERROR`, cũng từng gặp trong [kiểm Zoom](CAPTURE-BROWSER-ZOOM.md). Đối chiếu gói Trạm Xưởng xác nhận chênh lệch runtime chỉ ở brief. Baseline cũ đạt 15/15 khi chạy riêng. Giữ bằng chứng lỗi và ghi rõ nguyên nhân MHTML chưa xác định. [Lượt lỗi](../../../qa/artifacts/external-chart/capture-pack-first-failure.json) · [Lượt cuối](../../../qa/artifacts/capture-pack-report.json).

## W9 — Thử tiếp

Kiểm một trang WebGL tương tác mới với kịch bản xoay/camera được mô tả trước khi chụp. Tách thông tin người dùng xác nhận khỏi metadata engine tự đo. Kiểm brief bằng người mới trong pilot rồi dùng số liệu từng bước để ưu tiên đơn giản hóa Studio.
