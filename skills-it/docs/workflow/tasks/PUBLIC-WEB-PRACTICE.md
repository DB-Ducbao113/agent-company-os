# PUBLIC-WEB-PRACTICE — Thực hành tự động trên demo công khai

| Mục | Giá trị |
|---|---|
| Trạng thái | PASS bộ chạy kỹ thuật · W9 theo dõi điểm nghẽn |
| Phụ thuộc | [PICKER-RECOVERY](PICKER-RECOVERY.md), Capture v2 và Capture Pack |
| Nguồn | [SDD 06](../../sdd/06-screenshot-and-consistency.md), [SDD 12](../../sdd/12-qa-and-local-delivery.md), [SDD 17](../../sdd/17-3d-and-renderer-analysis.md) |
| Phạm vi | Danh mục demo và runner QA, ZIP và báo cáo, cập nhật bảng công việc và nhật ký |

## W0–W2

Mở URL demo HTTPS đã chọn trên Chromium thật ở 1440 × 900 và 390 × 844. Tìm đúng khối bằng selector, đặt con trỏ lên điểm nhìn thấy, dùng ↑ nếu cần rồi xác minh viền picker trước khi chụp. Lưu ảnh, HTML và dữ liệu từ luồng xuất ZIP của Studio. Ca thiếu mục, iframe, Shadow DOM, quá giới hạn, ảnh một phần hoặc ảnh chẩn đoán giữ lý do riêng. Mỗi tiến trình dùng profile riêng, ghi kết quả từng lượt và giữ bằng chứng để tiếp tục sau gián đoạn. Đọc lại tất cả ZIP bằng trình duyệt offline, xác nhận hash ảnh và đo pixel tham khảo khi ảnh đầy đủ có kích thước phù hợp. Chạy thêm trạng thái tương tác đối với demo có thao tác kiểm chứng được. Đối chiếu danh mục với benchmark cũ để ưu tiên URL mới.

## W3–W8 — Kết quả

| Đợt | Phạm vi | Kịch bản | ZIP mở offline |
|---|---|---:|---:|
| [1](../../../qa/artifacts/public-web-practice/round-1/report.json) | 54 URL ngoài benchmark 36 URL trước | 117 | 72 |
| [2](../../../qa/artifacts/public-web-practice/round-2/report.json) | Mở rộng renderer, thư viện UI và video. Thử lại ca có URL hoặc vùng đích đã xác minh | 46 | 24 |
| [3](../../../qa/artifacts/public-web-practice/round-3/report.json) | Kiểm lại Vega, Tabler, Highcharts và AdminLTE | 14 | 4 |
| [4](../../../qa/artifacts/public-web-practice/round-4/report.json) | Chọn khung chứa deck.gl và đợi canvas Babylon có điểm chọn | 8 | 8 |

Tổng 71 URL khác nhau, 185 kịch bản và 27 lần thử lại tự động. Có 94 ảnh trọn vùng, 12 ảnh một phần, 2 gói chẩn đoán, 17 ca iframe, 6 vùng quá giới hạn và 54 kết quả lỗi trong các đợt. Một ca có thể được thử lại ở đợt sau. Kiểm 108 ZIP bằng CRC, xác nhận hash cho PNG có trong gói và mở replay offline với 0 yêu cầu HTTP(S). [Tổng hợp](../../../qa/artifacts/public-web-practice/summary.json).

- Bảy thao tác có bằng chứng thay đổi trạng thái và PNG, gồm tick checkbox, đổi thứ tự bảng, mở hàng, đổi tab, mở accordion, zoom Leaflet và kéo xoay model-viewer. Trước lượt bổ sung, locator lọc theo `aria-expanded` hoặc `aria-selected` có thể trỏ sang nút khác sau click. Bản sửa theo dõi cùng phần tử và xác minh được cả accordion WAI lẫn tab GOV.UK.
- Chọn `#deckgl-wrapper` cho hai demo deck.gl có lớp tương tác phủ lên canvas. Đợi điểm chọn xuất hiện sau khi Babylon tải cảnh. Kiểm 8/8 ca trong đợt cuối trên hai kích thước.
- SVG Observable Rect có 3.142 phần tử con. Vega Weather và Rolling cũng vượt giới hạn snapshot. ECharts ở trang editor, p5.js và một số demo khác đi qua iframe. Các ca lỗi còn lại gồm URL trả lỗi hoặc giới hạn truy cập, khối đích chưa xuất hiện, hoặc trang che điểm chọn. Trong lượt 2 đã ghi nhận năm phản hồi HTTP 429. Fixture kiểm bộ chạy hiện tại tạm dừng host trả 429, tiếp tục host khác và đọc lại kết quả đã lưu khi tiếp tục.
- Kiểm thêm độ phủ nội dung trên replay cho 57 ảnh trọn vùng thuộc nhóm renderer. Mẫu 64 × 64 phát hiện 20 replay chỉ có một màu trong khi ảnh tham chiếu có nội dung, gồm 12/16 WebGL và 5/7 model-viewer. Phép đo dùng để phát hiện mất nội dung hình ảnh. [Kiểm renderer](../../../qa/artifacts/public-web-practice/renderer-audit.json) · [Three.js glTF nguồn](../../../qa/artifacts/public-web-practice/renderer-examples/three-gltf-reference.png) · [Replay](../../../qa/artifacts/public-web-practice/renderer-examples/three-gltf-replay.png).

Lần khởi động ban đầu dừng sau khi runner đọc trường `phase` đã được bộ xuất gói bỏ khỏi kết quả thành công. Kết quả từng ca vẫn còn trong `bootstrap-failure/`. Phần đọc trạng thái được sửa trước khi chạy bốn đợt trong bảng.

## Chạy lại

```powershell
python -B qa/run_public_web_practice.py --workers 6 --output qa/artifacts/public-web-practice/sweep-next
```

Danh mục mặc định hiện có 67 URL sau khi cập nhật URL và vùng đích. Có thể truyền `--catalog` hoặc `--case` để kiểm một tập riêng. Dùng cùng tham số và nguồn cho một thư mục kết quả đang chạy dở. Dùng thư mục mới khi thay mã hoặc danh mục. Bộ chạy QA dùng Chromium profile riêng với quyền host trong bản sao thử nghiệm. [Bộ chạy](../../../qa/run_public_web_practice.py) · [Danh mục](../../../qa/fixtures/public-web-practice.txt) · [Kiểm replay renderer](../../../qa/audit_public_web_replays.py).

## W9

Ưu tiên xử lý replay mất phần vẽ WebGL và nội dung 3D trong Shadow DOM. Bằng chứng gốc để theo dõi là các cặp ảnh có PNG trọn vùng và replay một màu ở cả hai viewport.
