# Theo dõi mục tiêu phát triển Rebuild Lens

Nguồn phạm vi là tệp mục tiêu người dùng cung cấp ngày 2026-11-27. Bảng này giữ toàn bộ đích sản phẩm và nối các gate theo [task board](TASKS.md) và [roadmap](../sdd/README.md).

| Kết quả cần đạt | Bằng chứng để chốt | Trạng thái 2026-11-27 |
|---|---|---|
| Chọn vùng, trang hoặc luồng và liệt kê mọi thành phần cùng mức đích | Case hỗn hợp có inventory đủ, trạng thái rõ cho vùng thiếu quyền và vùng trọng yếu | Capture vùng/trang và quét có giới hạn đã chạy. Phân nhóm theo mức đích, frame và luồng nhiều bước còn mở. |
| Thu hình, cấu trúc, style, tài nguyên, trạng thái và tương tác theo quyền | Capture và observation có provenance, giới hạn nguồn và mốc thời gian | A1 quét/lưu và A2 quan sát, ghi mốc ảnh, metadata frame video và lưu phiên đã chạy trên Chromium. Readiness capture v2, nhiều trạng thái và QA video adaptive còn mở. |
| Tái dựng HTML/CSS/SVG, responsive và UX nhiều trạng thái | Dự án chạy được, viewport nguồn và trung gian, kịch bản bàn phím/cảm ứng và trạng thái bắt buộc đạt | Replay tĩnh demo Xưởng Mực desktop/mobile, hai palette và file HTML local đã đạt 99,83–99,97% pixel khớp. Có ca font/blob/pseudo/padding/rem đạt 99,53–99,64%. Dự án chỉnh sửa, tương tác và các viewport/trang khác còn mở. |
| Tái dựng dashboard, chart, graph và Canvas bằng adapter riêng | So dữ liệu và cấu trúc độc lập với kết quả render, label dữ liệu quan sát/suy luận/mẫu | Còn mở |
| Tái dựng WebGL và 3D tương tác | So camera, material, ánh sáng, mốc animation và thao tác theo kịch bản | Còn mở |
| Thành phần nhúng và trang hỗn hợp | Fixture iframe/Shadow DOM/worker/unsupported có kiểm quyền, bằng chứng và giới hạn rõ | Còn mở |
| Chạy, đối chiếu và sửa có mục tiêu | Source/candidate, overlay hoặc diff, vùng sai khác, so camera/lựa chọn khi có, phiên bản và giới hạn lượt/chi phí/thời gian | Có diff và lưu duyệt theo cặp mốc motion. Pairing tĩnh, annotation, repair pack và vòng sửa theo viewport còn mở. |
| Xuất dự án và báo cáo có thể phát triển tiếp | Build, chạy, thay nội dung hoặc dữ liệu, kiểm tra quyền riêng tư trước xuất, hướng dẫn và thiếu sót theo vùng | Studio xuất gói phân tích kèm mốc. Gói capture v1 dùng tài nguyên định danh bằng SHA-256. Dự án chỉnh sửa, adapter tái dựng và acceptance còn mở. |
| Benchmark và cổng phát hành theo từng nhóm | Fixture ổn định đủ nhóm, holdout, số liệu hiệu năng, ảnh và tương tác, đánh giá thời gian sửa so với luồng hiện tại | Có benchmark quét A1 trên bốn fixture. Benchmark các nhóm còn lại, holdout và cổng phát hành còn mở. |

Mỗi gate cần evidence đúng phạm vi. Các kết quả hình ảnh, tương tác và khả năng chỉnh sửa được chốt riêng cho từng thành phần trọng yếu. Mục tiêu sản phẩm chỉ hoàn thành khi các yêu cầu đã chọn đạt và có căn cứ nghiệm thu.

## Thử với người dùng mới

Ca đầu tiên sau Xưởng Mực là [Trạm Xưởng](../../qa/fixtures/mixed-dashboard/README.md). Dashboard có bảng/biểu đồ, sơ đồ Canvas 2D và mô hình WebGL. Mã bản dựng chỉnh được và chạy độc lập. Dùng cùng một bộ thao tác để kiểm dữ liệu, responsive và cảnh 3D. [Task MIXED-DASHBOARD](tasks/MIXED-DASHBOARD.md).

Đã thử ngoài fixture với [biểu đồ Canvas từ Apache ECharts Handbook](tasks/EXTERNAL-CANVAS-CHART.md). Ca này kiểm được dữ liệu công khai, ảnh và hover. Gói capture có hướng dẫn Canvas để người dựng biết cần lấy số liệu từ đâu và ghi phần ước lượng thế nào.

[Ca Utah Teapot](tasks/EXTERNAL-WEBGL.md) mở rộng sang một cảnh WebGL thật có thao tác kéo và zoom. Bài thực hành cho người mới có sẵn thao tác lặp lại, ba cặp ảnh và gói đánh giá.

Luồng người mới cần trả lời được ba câu ngay trong UI:

1. **Tool thu được gì?** Hiện ảnh, trạng thái và viewport đã chụp. Cảnh Canvas/3D cần ghi mốc, và Studio chỉ rõ cách mở luồng quan sát khi so ảnh tĩnh bị giới hạn.
2. **AI có đủ dữ liệu để dựng gì?** Brief cho biết số liệu nào đọc được, thao tác nào đã quan sát, phần nào cần người dùng bổ sung. Nếu thiếu model hoặc chart data, người dùng chọn cung cấp dữ liệu có quyền sử dụng hoặc dựng xấp xỉ từ ảnh.
3. **Bản dựng còn lệch ở đâu?** Báo riêng mức khớp ảnh, khớp dữ liệu và khớp tương tác. Cho xuất gói sửa với việc tiếp theo cụ thể và lưu lại phạm vi đã duyệt.

### Mốc thử kín đề xuất

- Dùng Trạm Xưởng cho luồng thử có đủ dashboard, biểu đồ, Canvas và WebGL. Có thể tiếp tục với ECharts hoặc Utah Teapot để thử nguồn ngoài. Dành ít nhất một trang do người thử chọn, có quyền kiểm tra và chưa từng dùng khi phát triển, để đo khả năng áp dụng trên trang mới.
- Cho 5 người mới tự cài, mở demo, chọn vùng, xuất gói và mở báo cáo cặp đầu. Mục tiêu thử ban đầu là 4/5 người hoàn tất trong 15 phút mà không cần nhắc. Đo thời gian và số lần cần trợ giúp theo từng bước để ưu tiên sửa UI/UX.
- Trước khi chia sẻ rộng, kiểm từ gói cài sạch trên Chrome và Edge, tối thiểu có điều hướng bàn phím, giải thích cấp quyền, xử lý ảnh một phần và thu hồi quyền. Giữ demo chạy local và mẫu báo cáo dễ hiểu ngay trong hướng dẫn. Các chỉ số trên là tiêu chí thử, chưa có kết quả pilot.
