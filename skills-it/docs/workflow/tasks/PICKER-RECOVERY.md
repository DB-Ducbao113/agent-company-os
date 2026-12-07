# PICKER-RECOVERY — Báo độ phủ ảnh và chọn lại tại chỗ

| Mục | Giá trị |
|---|---|
| Trạng thái | PASS kỹ thuật · W9 theo dõi pilot |
| Phụ thuộc | [PICKER-PARENT](PICKER-PARENT.md), [PUBLIC-WEB-REMEDIATION](PUBLIC-WEB-REMEDIATION.md) |
| Nguồn | [SDD 05](../../sdd/05-dom-css-and-layout.md), [06-TC-02/06](../../sdd/06-screenshot-and-consistency.md) |
| Phạm vi | Picker trong `extension/capture.js`, hướng dẫn sử dụng, nhật ký, bảng công việc và kiểm thử picker/capture hiện có |

## W0–W2

- Bảng WAI 390 px chọn đúng vùng nhưng ảnh chỉ chụp được phần nằm trong khung nhìn. Picker báo điều này trước thao tác chụp và cập nhật khi vùng nằm lại trọn khung.
- Khi vùng vượt giới hạn 1.000 phần tử hoặc 32 MiB, picker hiện nguyên nhân và giữ lựa chọn. Có thể dùng ↓ từ phần tử con ban đầu hoặc trỏ lại vào vùng nhỏ hơn rồi chụp trong cùng phiên. Giữ nguyên giới hạn snapshot và quy tắc ảnh một viewport. Mã lỗi còn lại giữ luồng hiện tại.
- Ma trận lần đầu phát hiện click ảnh có thể lưu thẻ liên kết nhận focus. Fixture tái hiện lỗi trước sửa. Click lấy phần tử đích của cú bấm, hoặc khối cha đã chọn rõ bằng phím ↑. Kiểm lại ảnh Commons và video trong player.
- Kiểm biên fixture, cảnh báo trước khi chụp, phục hồi bằng click/phím, dọn overlay và quyền mặc định qua toolbar. Kiểm đúng hai bảng HTTPS trên cả desktop và mobile, rồi chạy lại benchmark 36 URL ở hai khung nhìn và các hồi quy capture liên quan. Lưu kết quả mới bên cạnh baseline.

## W6 — Click chọn nhầm liên kết

Chromium trên Windows, 1440 × 900. Rê lên ảnh trong liên kết, xác nhận picker hiện `img`, rồi click. Trước bản sửa, bản chụp lưu `a`. Sự kiện `focusin` chạy trước `click` và đổi ứng viên sang liên kết. Cùng kiểu sai lệch xuất hiện ở Commons và Video React. [Fixture báo lỗi trước sửa](../../../qa/artifacts/picker-recovery/click-repro-before-fix.json).

Quay lại W3 tại `extension/capture.js`. Chỉ ưu tiên ứng viên cha khi người dùng đã chọn nó bằng ↑ và điểm bấm vẫn nằm trong vùng cha. Phục hồi W4 với fixture ảnh lồng trong liên kết, fixture click trong khối cha và ma trận 36 URL hai khung nhìn. Bằng chứng trước sửa nằm ở `benchmark/` và `before-click-fix/`.

## W4–W8 — Kết quả trên nguồn cuối

- Năm kiểm fixture picker đạt, gồm click ảnh trong liên kết, click vùng cha đã chọn và cập nhật độ phủ khi cuộn. Readiness 9/9, Capture Pack 15/15 và sáu nhóm Capture Remediation đạt. Hai fixture giới hạn 1.000 phần tử và 32 MiB xuất được vùng nhỏ hơn trong cùng phiên. [Picker](../../../qa/artifacts/picker-recovery/report.json) · [Remediation](../../../qa/artifacts/picker-recovery/remediation.json).
- Commons và Video React chọn đúng và xuất ảnh trọn vùng ở cả 1440 và 390 px. Dashboard, SVG, Chart.js, ECharts và các ca WebGL trong ma trận xuất ảnh trọn vùng ở hai khung nhìn. [Ma trận click 72 ca](../../../qa/artifacts/picker-recovery/benchmark-final/report.json).
- Áp dụng kết quả thử lại bằng picker mới cho đúng 12 ca không click trực tiếp được. Tổng trên 72 ca là 64 ảnh trọn vùng, 2 ảnh một phần, 3 ZIP chẩn đoán, 2 giới hạn với bảng Wikipedia và 1 lỗi đối chiếu metadata video. Bảng Wikipedia cho chọn lại một hàng trong cùng phiên, ảnh trọn hàng ở desktop và ảnh một phần ở 390 px. [Ma trận có bước chọn lại](../../../qa/artifacts/picker-recovery/matrix-with-picker.json) · [Thông báo WAI](../../../qa/artifacts/picker-recovery/wai-table-390-picker.png) · [Thông báo Wikipedia](../../../qa/artifacts/picker-recovery/chemical-elements-390-picker.png).
- Video W3C 390 px lệch metadata ở bước Page Analysis của ma trận. Phép thử riêng chụp và xuất video đạt ở cả hai khung nhìn. [Kiểm riêng Capture](../../../qa/artifacts/picker-recovery/video-capture-only/report.json).
- Gói cài hiện tại đạt tám kịch bản toolbar Chrome/Edge ở DPR 2 trong lượt chạy lại. Lượt đầu Chrome chưa hiện picker ở ca Wikipedia. Giữ kết quả lượt đầu. [Toolbar](../../../qa/artifacts/picker-recovery/native-report.json) · [Lượt đầu](../../../qa/artifacts/picker-recovery/native-first-report.json).
- Kiểm toàn bộ 81 ZIP chụp cùng CRC, PNG hash và replay offline, 0 yêu cầu HTTP/HTTPS. [73 ZIP Chromium](../../../qa/artifacts/picker-recovery/offline-replay.json) · [8 ZIP toolbar](../../../qa/artifacts/picker-recovery/native-offline-replay.json). [Gói cài local 0.1.0](../../../qa/artifacts/picker-recovery/rebuild-lens-local-0.1.0.zip) · [Biên nhận](../../../qa/artifacts/picker-recovery/local-install-check.json).

## W9

Pilot người dùng mới và mức độ phù hợp cho tái dựng vùng lớn ở từng viewport vẫn cần đánh giá riêng.
