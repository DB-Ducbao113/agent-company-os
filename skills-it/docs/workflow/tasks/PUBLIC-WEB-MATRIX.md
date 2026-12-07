# PUBLIC-WEB-MATRIX — Kiểm Rebuild Lens trên nhiều loại website công khai

| Trường | Giá trị |
| --- | --- |
| Owner | Codex |
| Status / resumeStage | Đã hoàn tất kiểm và ghi giới hạn / W9 |
| Phụ thuộc | Capture v2, ZIP, A1 quét, EXTERNAL-CANVAS-CHART, EXTERNAL-WEBGL |
| Phạm vi | `qa/test_public_web_matrix.py`, `qa/artifacts/public-web-matrix/`, card này, task board, execution log, mục tiêu sản phẩm |

## W0–W2

Chạy trang HTTPS thật trong Chromium với profile mới. Chọn nguồn ghi rõ URL và loại bề mặt trước khi chụp. Mỗi ca kiểm tối thiểu một chi tiết về DOM, dữ liệu media, thao tác hoặc giới hạn. Dùng Chromium trên máy hiện hành, có desktop và viewport hẹp. Chụp phần tử bằng công cụ picker khi điểm tương tác nằm đúng đối tượng. Với frame và bản đồ, chụp phần đang thấy qua luồng chụp trang. Giữ nguyên schema, runtime và giao diện của extension trong đợt kiểm này.

| Nhóm | Nguồn | Điều kiện |
| --- | --- | --- |
| Tài liệu | [MDN CSS Grid](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Basic_concepts) | Tiêu đề được chọn ở desktop và viewport 390 px. |
| Ảnh | [Wikipedia Golden Gate Bridge](https://en.wikipedia.org/wiki/Golden_Gate_Bridge) | Ảnh đã tải, PNG và trạng thái tài nguyên có bằng chứng. |
| Form và bàn phím | [W3C APG Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/examples/accordion/) | Enter mở đúng mục. Trường test chỉ nhận chuỗi synthetic, không submit. ZIP dạng văn bản không mang giá trị nhập. |
| Bản đồ | [Leaflet Quick Start](https://leafletjs.com/examples/quick-start/example.html) | Tương tác zoom và chụp lại. Báo tile ảnh đã tải hoặc còn thiếu. |
| Biểu đồ SVG | [Plotly Line Charts](https://plotly.com/javascript/line-charts/) | Dùng picker chọn khung SVG hiển thị, kiểm các đường. Chụp toàn trang cho ca đi qua cổng số phần tử. |
| Biểu đồ Canvas | [Chart.js Vertical Bar](https://www.chartjs.org/docs/latest/samples/bar/vertical.html) | Chọn Canvas và kiểm brief nêu giới hạn dữ liệu. |
| Media | [Video.js](https://videojs.org/) và [MDN WebM](https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm) | Đối chiếu độ phân giải intrinsic với dữ liệu quét. Thử W3C Video events ở bước chọn nguồn, nhưng video chưa trả metadata trong thời gian probe nên thay bằng Video.js. |
| Nhúng frame | [MDN iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) | Chụp host bên ngoài. Giữ ranh giới cho iframe nằm trong shadow DOM. |
| WebGL động | [three.js Cube](https://threejs.org/examples/webgl_geometry_cube.html) | Cảnh thực sự đổi hình, chụp Canvas, giữ trạng thái động. |
| Cửa hàng | [Tricentis Demo Web Shop](https://demowebshop.tricentis.com/) | Chọn một thẻ sản phẩm, kiểm ảnh và giá đã tải. |
| Dashboard | [Matomo Demo](https://demo.matomo.cloud/) | Đợi widget hiển thị và chụp tiêu đề widget. |

Mọi ZIP phải kiểm CRC, hash PNG và giới hạn replay. Lỗi tải website tách khỏi lỗi extension theo bước thực tế. Gói tham chiếu dùng cho QA local. Đợt này tập trung vào khả năng thu bằng chứng trên nhiều loại trang. Các ca tái dựng đã bàn giao được ghi ở task riêng. Hồi quy runtime chỉ cần nếu phát hiện lỗi và sửa nguồn trong scope mới.

## W4–W8 — Kết quả

Chromium 158 với profile sạch chạy **15 ca trên 12 URL công khai**. Kết quả cuối có **12 PASS và 3 LIMITED**. Hai ca nhập liệu và tài liệu cũng được chạy ở khung nhìn 390 CSS px. Có 12 PNG đạt kiểm hash và 14 ZIP đạt CRC, gồm hai ZIP chẩn đoán. Mở 14 file replay bằng Chromium offline và ghi 0 request HTTP/HTTPS. [Báo cáo ma trận](../../../qa/artifacts/public-web-matrix/report.json) · [Kiểm replay offline](../../../qa/artifacts/public-web-matrix/offline-replay.json)

| Bề mặt | Đã xác minh |
| --- | --- |
| MDN và Wikipedia | Hai tiêu đề MDN, gồm viewport hẹp. Ảnh Golden Gate Bridge có trong PNG. Tài nguyên ảnh Wikimedia được ghi `external`. |
| Leaflet | Zoom tải thêm tile đã giải mã. PNG có map, marker và lớp phủ. Readiness `changed`. |
| Plotly và Chart.js | Picker lấy riêng khung SVG Plotly và Canvas Chart.js. Gói Plotly giữ các phần tử SVG, gói Canvas ghi thêm giới hạn dữ liệu. |
| Video.js và MDN WebM | Kích thước quét khớp 960 × 540 ở cả hai nguồn. PNG ghi trạng thái video tại lúc chụp. |
| MDN iframe | PNG của host hiển thị. Quét ghi `SHADOW_ROOT_NOT_INSPECTED` cho nội dung iframe nằm trong shadow root. |
| three.js | Hai frame thực sự khác nhau. Quét khớp bộ đệm Canvas 1440 × 900. Bản chụp ghi readiness `uncertain`. |
| Matomo | Đợi 8 tiêu đề widget dựng xong. Picker và ZIP đạt với một tiêu đề widget. |

### Ba giới hạn ở lượt cuối

- **Plotly toàn trang.** Trang có 4.938 node phần tử trong body. Probe gọi chính hàm capture trong isolated world và nhận thông báo vượt giới hạn 1.000 phần tử. Qua nút chụp, Studio chỉ trả “Gói chụp không hợp lệ”. Cùng trang, chọn khung SVG bằng picker đạt và có ảnh 700 × 451. [Ảnh khung đã chọn](../../../qa/artifacts/public-web-matrix/plotly-svg/reference.png)
- **W3C Accordion.** Có lần scroll đổi giữa số đo và screenshot, tool chỉ xuất ZIP chẩn đoán. Lượt cuối desktop gặp giới hạn và 390 px đạt ảnh. Lượt kiểm trước cho kết quả ngược lại. Sau Enter, mục Billing Address mở đúng ở cả hai viewport. Giá trị synthetic vắng mặt trong JSON và replay của các ZIP. PNG vẫn là ảnh vùng hiển thị.
- **Thẻ sản phẩm Tricentis.** Trình duyệt hiển thị ảnh và giá. Tool ghi hình học đổi trong lúc chụp và chỉ xuất ZIP chẩn đoán. Kết quả lặp lại trong hai lượt.

Lượt đầu kiểm sai cấu trúc `assets.json` và giả định iframe nằm ở main DOM. Đã sửa harness theo dữ liệu thực. `python -B qa/test_public_web_matrix.py` chạy cả ma trận. Có thể truyền tên ca để chạy riêng. Kết quả `FINDINGS` trả exit code 1 và giữ bằng chứng của ca đạt.

[Kế hoạch xử lý từng giới hạn](PUBLIC-WEB-REMEDIATION.md)
