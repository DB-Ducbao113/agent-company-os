# MIXED-DASHBOARD — Tái dựng một dashboard có Canvas và WebGL

| Trường | Giá trị |
| --- | --- |
| Owner | Codex |
| Status / resumeStage | PASS kỹ thuật trong fixture / W9 |
| Nguồn | [Mục tiêu sản phẩm](../PRODUCT_GOAL.md), [SDD 17 §2.4](../../sdd/17-3d-and-renderer-analysis.md), [SDD 18 §5](../../sdd/18-recommendations-and-motion-qa.md) |
| Phụ thuộc | M1 Capture v2, M2 ghép cặp và gói sửa, M4 kiểm responsive, A2 bằng chứng canvas |
| Phạm vi file | `qa/fixtures/mixed-dashboard/`, `qa/test_mixed_dashboard.py`, `qa/artifacts/mixed-dashboard/`, card này, task board, execution log, PRODUCT_GOAL, README_VI. Mở rộng UI trong mục W6 → W1–W2 bên dưới. |

## W0–W2

Dùng một website nội bộ mô phỏng bảng điện xưởng để kiểm đầu cuối với dữ liệu biết trước. Câu hỏi của dashboard là tải điện nào nổi bật trong ca. Dùng bố cục sổ đo tông trung tính, cột tải nổi bật và sơ đồ mặt bằng gắn với bộ lọc. Hai trang của ca kiểm dùng tài sản gốc của dự án, font hệ thống và chỉ cần loopback. [Ví dụ biểu đồ Chart.js](https://www.chartjs.org/docs/latest/samples/bar/vertical.html) · [Ví dụ cảnh WebGL three.js](https://threejs.org/examples/#webgl_geometry_cube).

Chụp vùng nhìn thấy trong Chromium, xuất ZIP thật từ Studio, ghi dữ liệu đọc được và các thao tác lặp lại. Dựng dự án độc lập từ gói chụp và quan sát. Chỉ coi số liệu đọc từ UI, trạng thái thao tác và pixel là bằng chứng. Kích thước hình học, vật liệu và cấu hình camera 3D do người dựng suy ra. Tách bằng chứng từng bề mặt trước khi đề xuất làm adapter tổng quát.

| Check | Điều kiện |
| --- | --- |
| MIX-C01 | Trang nguồn chạy qua HTTP, có DOM chart, Canvas 2D và cảnh WebGL hoạt động. Xuất ZIP capture v2 và PNG Studio. |
| MIX-C02 | Bản dựng tự chạy, số tổng khớp bảng dữ liệu, lọc ca đổi chart, chọn khu vực đổi bản đồ, xoay và đặt lại thay đổi pixel đúng bề mặt. |
| MIX-C03 | Cùng viewport và trạng thái, tạo cặp Studio, đo sai khác từng vùng trong QA và xuất gói sửa nháp. Kiểm giao diện ở 1440, 768 và 390 CSS px. Lưu PNG mốc 5° và biên nhận so mốc từ Studio. |
| MIX-C04 | Ghi giới hạn, chỗ cần thao tác thủ công và tiêu chí thử với người mới trước khi dùng rộng rãi. |

## W6 → W1–W2: Hướng dẫn khi ảnh tĩnh có nội dung động

Ảnh toàn dashboard có Canvas luôn đi qua nhánh `uncertain` của Capture v2. Studio hạ cặp xuống mức tham khảo theo hợp đồng M2. Giữ nguyên điều kiện so sánh và dữ liệu. Bổ sung phạm vi riêng cho `extension/studio-comparison.js`: nếu cặp ở mức tham khảo vì Readiness và ảnh có dấu hiệu nội dung động, hiện hướng dẫn chụp riêng vùng tĩnh và đường đến Phân tích đã lưu để quan sát hai mốc tương ứng. Kiểm liên kết trong fixture hỗn hợp, và chạy hồi quy cặp tĩnh/gói sửa để giữ hành vi hiện có. Không gửi lệnh mở quyền website từ màn hình so sánh.

## W3–W8 — Kết quả ngày 2026-11-29

- Capture v2 và ZIP chụp nguồn qua Studio ở desktop và tablet. Harness đầu dùng quyền loopback nên API chụp màn hình từ popup giả lập từ chối. Lượt cuối dùng profile riêng và khai báo quyền tạm trong bản sao test để thay thao tác toolbar. Gói cài giữ manifest của workspace.
- Hai trang khớp số liệu và trạng thái ở 4 ca. Kiểm bàn phím với bảng số liệu, xoay và đặt lại. Lấy ảnh tại 1440, 768 và 390 CSS px. Trang điện thoại dài hơn viewport nên kiểm bố cục qua ảnh toàn trang của runner. Inspector không báo lỗi hoặc cảnh báo. Kiểm ảnh thấy bộ lọc, biểu đồ, sơ đồ và tủ điện hiển thị trong thứ tự đọc, không cuộn ngang.
- Kiểm 3 cặp Capture v2 và 3 ZIP gói sửa ở mức tham khảo. Studio có link hướng dẫn mới và đã kiểm điều hướng. Chẩn đoán từ PNG trong QA ghi Canvas 2D 0 pixel sai khác, chart 0–428 pixel sai khác, WebGL 11,52–14,60% pixel sai khác trong vùng ảnh cảnh. [Báo cáo](../../../qa/artifacts/mixed-dashboard/report.json) · [Gói sửa desktop](../../../qa/artifacts/mixed-dashboard/desktop-operated/repair.zip).
- Hai mốc 5° có ảnh đầy đủ, xem cạnh nhau và xuất ZIP đánh giá ngay trong Studio. Ở lần đầu harness đòi diff tại mốc, nhưng A3 xác minh pha bằng video hoặc Web Animations. Hai góc đã ghi bằng thao tác WebGL chỉ có ảnh và nhãn. Sau review hợp đồng, kiểm lại kết quả `reference-only`, `PHASE_UNCONFIRMED`, `needs-evidence` và SHA-256 hai ảnh. [ZIP mốc 5°](../../../qa/artifacts/mixed-dashboard/cabinet-checkpoint.zip).
- Hồi quy gói sửa đạt cả 4 nhóm Chromium. Giữ lịch sử lỗi thiết lập quyền, lần kiểm bị đổi fingerprint khi đang chỉnh hướng dẫn và kết quả kiểm lại theo đúng phạm vi. Phạm vi người dùng duyệt còn mở.
- Hồi quy Studio phân tích 8/8 đạt. [ZIP cài local](../../../qa/artifacts/mixed-dashboard/rebuild-lens-local-0.1.0.zip) được đóng từ mã hiện tại và qua smoke test Chromium profile sạch với quyền mặc định. [Biên nhận gói cài](../../../qa/artifacts/mixed-dashboard/local-install-check.json).

## W9 — Ca tiếp theo

Thử dashboard, Canvas và WebGL trên một trang mới có quyền kiểm tra. Ưu tiên đưa bằng chứng về bộ lọc, lựa chọn vùng, camera hoặc thời điểm vào bước ghép cặp dưới dạng trạng thái được người dùng xác nhận. Kiểm riêng nhãn suy luận, giới hạn chụp và giá trị chart. Dùng [mốc thử với người mới](../PRODUCT_GOAL.md#thử-với-người-dùng-mới) trước khi mở rộng phân phối.
