# Giao diện Side Panel gọn

## W0–W2

- Yêu cầu là build lại giao diện panel tích hợp thành bố cục sạch, ít chữ. Nguồn hiện hành là luồng Side Panel đã kiểm ở task NATIVE-SIDE-PANEL và SDD 08.
- Owner là Codex. Allowlist gồm markup, CSS và mã hiển thị của Studio, kiểm thử Side Panel, hướng dẫn sử dụng và hồ sơ bàn giao. Bắt đầu W3 sau khi rà ảnh nguồn và đường thao tác.
- Lúc chụp ưu tiên tên trang, trạng thái quyền và hai nút chụp. Lúc xem ưu tiên ảnh, kích thước và ZIP. So sánh, bộ tham chiếu, sao chép hướng dẫn và thông số vẫn có điểm mở trong panel.
- Kiểm Chrome thật trên gói cuối với số tab giữ nguyên, bàn phím mở/đóng mục Công cụ, chụp và tải ZIP, chuyển chế độ xem, trạng thái thiếu quyền, bố cục tại panel hẹp và các đường dùng Studio hiện có.

## W3–W7

- Màn hình chụp dùng tên trang, địa chỉ, trạng thái quyền và hai nút **Chọn vùng**, **Chụp trang**. Tiêu đề màn hình và hướng dẫn thao tác vẫn có cho trình đọc màn hình. **Bản chụp gần nhất** xuất hiện sau khi có dữ liệu và trỏ đúng bản mới nhất khi đang xem lại một bản cũ.
- Bản chụp mới mở ở **Ảnh**. **Tải ZIP** ở cạnh tên trang, phía trên ảnh. Kích thước, nhãn ảnh một phần và cảnh báo cần xử lý nằm cùng vùng xem. HTML, Dữ liệu, Chi tiết bản chụp và các hành động trong Công cụ dùng các đường Studio hiện có.
- W6 kiểm tra thao tác Enter trên Chrome thật. Lượt đầu gửi `rawKeyDown`, Chrome không kích hoạt `summary`. Harness chuyển Enter sang `keyDown` kèm ký tự xuống dòng và kiểm lại thao tác mở, Tab vào mục và Esc trả focus. [Lượt đầu](../../../qa/artifacts/studio-compact-panel/failed-keyboard-first-run.json)
- Capture Pack dừng ở `SAVE_MHTML` với `INTERNAL_ERROR` trong Chromium headless. Tái hiện cùng bước trên gói trước khi chỉnh giao diện. Chạy lại với cửa sổ Chromium hiện trên cùng nguồn cuối, đạt 15/15. [Lượt headless](../../../qa/artifacts/studio-compact-panel/capture-pack-first-run.json) · [Gói đối chiếu](../../../qa/artifacts/studio-compact-panel/capture-pack-baseline.json) · [Lượt có cửa sổ](../../../qa/artifacts/capture-pack-report.json)
- W5/W7 rà markup, styles và route trong phạm vi panel. Kiểm syntax hai module JS, ảnh trước/sau, tập file và SHA-256 trong ZIP so với nguồn. Gói kiểm dùng profile riêng. [Kiểm gói](../../../qa/artifacts/studio-compact-panel/release-check.json)

## W8–W9

- **PASS kỹ thuật.** Chrome 158.0.8127.88 qua 10 ca trên gói cuối ở panel 360 CSS px, gồm hộp thoại từ chối và cấp quyền thật, hủy chọn vùng, chụp vùng và trang, mở lại bản gần nhất, chuyển Ảnh/HTML/Dữ liệu, mở Chi tiết, So sánh và Bộ tham chiếu. Tab nguồn giữ nguyên và ảnh PNG trong ZIP trùng SHA-256 của bản chụp. [Báo cáo Chrome](../../../qa/artifacts/studio-compact-panel/report.json)
- Hồi quy Studio Replay qua 5 nhóm và Group Studio qua 4 ca. Detector tĩnh báo cảnh báo chữ nhỏ và tương phản trong các kiểu dùng chung của Studio. Ảnh kiểm chứng phản ánh CSS riêng của panel ở ba trạng thái. [Studio Replay](../../../qa/artifacts/studio-reference-replay/report.json)
- [Gói cài](../../../qa/artifacts/studio-compact-panel/rebuild-lens-local-0.1.0.zip) · [Màn hình chụp](../../../qa/artifacts/studio-compact-panel/panel-setup.png) · [Xem bản chụp](../../../qa/artifacts/studio-compact-panel/panel-reference.png) · [Trạng thái đổi tab](../../../qa/artifacts/studio-compact-panel/panel-inactive.png)
- Duyệt giao diện của người dùng đang chờ. `resumeStage` là W9 nếu có phản hồi về bố cục hoặc câu chữ.
