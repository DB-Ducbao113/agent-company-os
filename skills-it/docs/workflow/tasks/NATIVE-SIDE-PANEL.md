# Studio trong panel bên của trình duyệt

## W0–W2

- Yêu cầu hiện hành giữ trang nguồn ở tab đang xem. Quản lý quyền, chụp, xem kết quả và tải ZIP trong panel extension. Luồng mở tab Studio của task trước cần được thay tại điểm vào trên toolbar.
- Phụ thuộc gồm capture và Studio của SDD 03/08, Chrome Side Panel và activeTab. Tái sử dụng Studio và renderer. Chỉ áp dụng thay đổi bố cục cho ngữ cảnh panel.
- Owner là Codex. Allowlist gồm manifest, worker và module workspace, router/markup/styles Studio, nút ảnh mốc ở Studio, kiểm tra liên quan, tài liệu cài và workflow. Bắt đầu ở W3 sau review.
- Điều kiện nhận gồm toolbar thật mở Side Panel, giữ số tab và URL nguồn khi cấp quyền, chọn vùng, hủy, chụp, quét, xem và tải ZIP. Khi tab hiện tại khác nguồn đã chọn, vô hiệu chụp đến khi người dùng bấm extension ở tab mới. Chụp phải giữ đúng viewport đang thấy khi panel mở.
- Kiểm tra Chrome profile sạch, thao tác tại panel hẹp, cấp/từ chối từ hộp thoại thật, đổi và đóng nguồn, ZIP kiểm SHA-256 và smoke các đường dùng cũ.

## W3–W7

- Biểu tượng Rebuild Lens mở Chrome Side Panel bằng thao tác toolbar. Panel dùng renderer Studio và nhận kết quả qua trạng thái phiên của cửa sổ. Trước khi chụp, worker xác nhận tab đang hoạt động cùng document được chọn. Khi tab khác đang ở phía trước, panel yêu cầu người dùng chọn nguồn mới bằng toolbar.
- Nút **Dừng chọn vùng** và Esc dọn overlay của picker. Ảnh mốc quan sát có nút trong panel phân tích. Gói cài mô tả sự thay đổi viewport khi mở panel.
- W6 chỉnh nhận diện ngữ cảnh panel vì Chrome gửi `windowId: -1` trong danh sách ngữ cảnh. Window ID được đọc từ giao diện panel thuộc extension. Kiểm đếm tab với `chrome.tabs.query` để loại target DevTools nội bộ và kiểm độ rộng còn lại sau thanh cuộn của panel.
- Chỉnh phần xem kết quả ở panel hẹp, bao gồm vùng ảnh vừa nội dung, nút xuống hàng và tab xem có thể ngắt dòng.

## W8–W9

- **PASS 7 ca Chrome 158 trên gói cuối.** Kiểm số tab khi mở panel, chọn/hủy, xem ảnh và HTML, tải ZIP, chụp trang, quét, từ chối/cấp/tắt quyền và đổi/đóng nguồn. Ảnh PNG trong ZIP khớp SHA-256 của bản chụp. Fixture thu hẹp từ 1.487 xuống 1.102 CSS px khi mở panel 360 CSS px, và ZIP ghi width 1.102. [Báo cáo Chrome](../../../qa/artifacts/studio-native-panel/report.json)
- Hồi quy Capture Pack qua 15 ca, Group Studio qua bốn ca, Studio Replay qua năm nhóm và audit protocol qua 12 ca. Kiểm ZIP đối chiếu từng tệp với mã nguồn, SHA-256 và quyền mặc định. Việc duyệt của người dùng vẫn là bước riêng.
- [Gói cài](../../../qa/artifacts/studio-native-panel/rebuild-lens-local-0.1.0.zip) · [Ảnh panel lúc chọn thao tác](../../../qa/artifacts/studio-native-panel/panel-setup.png) · [Ảnh kết quả](../../../qa/artifacts/studio-native-panel/panel-reference.png) · [Kiểm gói](../../../qa/artifacts/studio-native-panel/release-check.json)
