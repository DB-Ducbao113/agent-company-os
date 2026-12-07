# Luồng thao tác trong Studio

## W0–W2

- Nguồn yêu cầu là luồng nút, quyền và sử dụng trong một tab Studio. SDD 03 quy định danh tính tab/document và quyền tối thiểu. SDD 08 sở hữu xem, so sánh và xuất bản chụp.
- Popup chuyển trang nguồn hiện tại vào Studio. Một tab Studio trong cửa sổ được dùng lại khi mở luồng, chọn vùng, chụp trang và xem kết quả phân tích. Quyền phân tích tùy chọn được quản lý trong Studio.
- Khung Studio sáng giữ bảng làm việc trắng, viền mảnh và màu thương hiệu. Tên trang nguồn cùng tình trạng quyền trả lời câu hỏi có thể thao tác ngay trên trang nào.
- Rủi ro chính gồm tab đổi trang, picker bị hủy hoặc đợi qua vòng đời service worker, người dùng từ chối quyền và chuyển tab giữa lúc chụp. Kiểm tra đúng tab, đúng document, kiểm tra quyền thật và không tạo bản ghi khi hủy.
- Nghiệm thu bằng Chromium thật với thao tác toolbar, chọn/hủy, ảnh chụp và ZIP, lựa chọn cấp quyền phân tích, các trường hợp tab thay đổi, và kiểm tra bố cục cùng bàn phím.

## W3

- Popup có nút mở Studio làm đường chính. Studio dùng lại tab đang có trong cửa sổ, hiển thị trang nguồn và quyền chụp, có hai cách chụp và phần phân tích. Kết quả, xuất ZIP và chụp tiếp đi qua cùng tab đó.
- Chụp dùng quyền tạm của toolbar. Phân tích tùy chọn gọi hộp thoại cấp quyền trực tiếp từ nút ở Studio. Picker Studio lưu token theo phiên trình duyệt và buộc khớp tab, cửa sổ, document, hạn dùng. Picker mở bằng thao tác nhanh cũ giữ vòng đời token trong worker.
- File runtime thuộc luồng này gồm `popup.*`, `studio.html`, `studio.js`, `studio-setup.*`, `capture-workspace.js`, `capture.js`, `background.js`, `audit/protocol.js` và `audit/popup-site.js`. `INSTALL_LOCAL.md` mô tả đường dùng mới. QA dùng fixture riêng, hồ sơ trình duyệt tạm và gói đã giải nén.

## W4–W9

- **PASS luồng Studio trên Chrome 158.** Tám ca chạy qua toolbar Chrome trên gói cài cuối. Có kiểm tra Esc, đổi nguồn, đóng nguồn, đổi document, cấp/từ chối quyền thực, quét, chụp, worker khởi động lại giữa lúc chọn vùng và đối chiếu SHA-256 của ảnh trong ZIP. Bàn phím và bố cục có ảnh ở 390, 768 và 1440 CSS px. [Báo cáo](../../../qa/artifacts/studio-capture-workspace/report.json).
- W6 sửa điều kiện popup sẵn sàng trước khi nhận click, ghim tab và cửa sổ từ popup và đồng bộ Studio khi nguồn đổi. Lỗi chồng chữ ở 390 px đã sửa và có kiểm tra khoảng cách giữa nhãn với nội dung. Các lượt QA nhận Cho phép ở bước kỳ vọng Từ chối và các lượt MHTML báo `INTERNAL_ERROR` được giữ trong thư mục bằng chứng.
- Hồi quy Capture Pack qua 15 ca ở lượt chạy lại, gồm MHTML và token picker cũ hết hiệu lực sau khi worker khởi động lại. Studio Replay qua 5 nhóm, Group Studio qua 4 nhóm, protocol audit qua 12 nhóm và quyền ở popup cũ qua 13 ca. [Capture Pack](../../../qa/artifacts/capture-pack-report.json) · [Quyền ở popup](../../../qa/artifacts/site-permission-report.json).
- Gói cài đã kiểm metadata, toàn vẹn từng tệp và mở trong hồ sơ Chromium sạch. Core giữ `activeTab`, `scripting` và `storage`. [Báo cáo đóng gói](../../../qa/artifacts/studio-capture-workspace/release-check.json) · [Gói cài](../../../qa/artifacts/studio-capture-workspace/rebuild-lens-local-0.1.0.zip).
