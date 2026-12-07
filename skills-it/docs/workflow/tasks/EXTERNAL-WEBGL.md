# EXTERNAL-WEBGL — Tái dựng và kiểm camera của một cảnh WebGL công khai

| Trường | Giá trị |
| --- | --- |
| Owner | Codex |
| Status / resumeStage | PASS kỹ thuật có phạm vi / W9 |
| Phụ thuộc | A2-CHECKPOINT, A3-REVIEW, MIXED-DASHBOARD, EXTERNAL-CANVAS-CHART |
| Phạm vi | `qa/fixtures/external-webgl/`, `qa/test_external_webgl.py`, `qa/artifacts/external-webgl/`, card, task board và execution log. |

## W0–W2

Chọn vùng WebGL trong demo Utah Teapot của three.js. Cảnh có hình học cố định, hỗ trợ kéo và cuộn, nguồn hình học công khai và có giấy phép. Bản dựng local dùng lại geometry và bộ điều khiển camera công khai có pin version. Giao diện điều khiển, phối cảnh và thiết lập vật liệu có thể sửa trong bản dựng. Chỉ so cảnh WebGL ở các trạng thái đã ghi. [Demo](https://threejs.org/examples/webgl_geometry_teapot.html) · [TeapotGeometry](https://threejs.org/docs/pages/TeapotGeometry.html) · [Giấy phép MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE)

| Check | Tiêu chí |
| --- | --- |
| EW01 | Chromium mở nguồn HTTPS, quét thấy Canvas và chụp mốc mặc định, sau kéo và sau cuộn bằng mã extension hiện hành. |
| EW02 | Bản dựng chạy localhost, dùng gói nguồn công khai có ghi provenance, thực hiện cùng chuỗi thao tác. Đổi trạng thái và reset có bằng chứng ảnh. |
| EW03 | Hai phiên có PNG đầy đủ, xác minh SHA-256 và xuất assessment ZIP. Studio vẫn báo pha chưa xác minh nếu tín hiệu camera chỉ là thao tác đã quan sát. Chẩn đoán QA chỉ so phạm vi cảnh không có overlay. |
| EW04 | Kiểm console, bàn phím, một viewport hẹp của bản dựng, profile sạch. Nếu thay đổi upstream làm ca không chạy thì ghi lỗi và bằng chứng thay vì tự thay mốc. |

## W6 → W1–W2 — Camera mobile và hướng dẫn đối chiếu

Ảnh đầu ở 390 px cho thấy cảnh local bị cắt mất quai và vòi trước khi thao tác. Điều chỉnh phối cảnh của bản dựng theo tỷ lệ Canvas và kiểm rìa ảnh ở mốc mặc định. Thêm hướng dẫn tại `extension/studio-motion-review.js` khi preview thiếu tín hiệu pha. Hướng dẫn nói cách ghi thao tác và trạng thái trong Ghi chú để người khác lặp lại. Giữ điều kiện nghiệp vụ, schema và cổng duyệt. Kiểm câu hướng dẫn ở cả ba mốc rồi chạy hồi quy A3 với mốc có pha đo được.

## W3–W8 — Kết quả

- Chromium 158 mở trang HTTPS và ứng viên loopback. Quét thấy đúng một Canvas ở mỗi trang. Studio lưu hai phiên, mỗi phiên ba mốc gồm góc mặc định, kéo phải 72 px, cuộn lên 120 px. Tất cả có PNG đầy đủ. Gói ZIP bảo toàn SHA-256 của 6 ảnh.
- Hai trang dùng hình học Utah Teapot, OrbitControls và vật liệu thiết lập từ mã nguồn công khai. Bản dựng tự tổ chức trình xem và bổ sung nút bàn phím. Ở 1280 × 800, vùng cảnh bỏ phần UI có 0/869.538 pixel sai khác ở từng mốc. Vùng đo loại dải trên y < 100 và khung điều khiển bên phải từ x = 1018 ở y < 201. Kết quả giới hạn ở ba mốc, cùng Chromium và tài sản nguồn đã biết. [Báo cáo](../../../qa/artifacts/external-webgl/report.json).
- Studio xem cạnh nhau và hướng dẫn ghi thao tác. Assessment lưu ba cặp ở mức tham khảo `PHASE_UNCONFIRMED`, vì ảnh và thao tác không cung cấp pha camera được đo. Kiểm ZIP và giữ quyết định `needs-evidence`. [ZIP đánh giá](../../../qa/artifacts/external-webgl/teapot-assessment.zip).
- Bản dựng tại 390 × 844 hiển thị trọn quai và vòi sau khi điều chỉnh phối cảnh. Enter ở nút xoay và zoom thay đổi nội dung ảnh. Reset trả về đúng ảnh ban đầu. Kiểm không tràn ngang và không có lỗi JS ở hai trang. [Ảnh mobile](../../../qa/artifacts/external-webgl/candidate-mobile.png).
- [Gói cài local hiện hành](../../../qa/artifacts/external-webgl/rebuild-lens-local-0.1.0.zip) đã qua kiểm Chromium trên profile sạch. [Biên nhận](../../../qa/artifacts/external-webgl/local-install-check.json).
- Hồi quy quan sát đạt 16/16, gồm lưu ảnh mốc, tính sai khác đối với cặp đủ tín hiệu pha, duyệt theo phạm vi và xuất gói giữ lịch sử. [Báo cáo hồi quy](../../../qa/artifacts/observation-journal-report.json).

## W9

Nối [bài thực hành Utah Teapot](../../../qa/fixtures/external-webgl/README.md) vào README tiếng Việt. Còn phần thử với người dùng mới và kiểm nguồn WebGL thiếu thông số hình học hoặc camera công khai.
