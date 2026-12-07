# Cài Skills IT từ gói local

1. Giải nén ZIP và giữ nguyên thư mục `extension/`.
2. Mở `chrome://extensions` trong Chrome, bật **Chế độ dành cho nhà phát triển** và chọn **Tải tiện ích đã giải nén**.
3. Chọn thư mục `extension/` chứa `manifest.json`. Ghim Skills IT từ trình đơn tiện ích để mở panel bên cạnh tab đang xem.

Manifest yêu cầu Chrome 116 trở lên. Gói đã được kiểm mở trong Chromium 158 bằng profile riêng. Extension chạy trực tiếp từ thư mục giải nén.

## Chụp và so sánh

- Mở trang nguồn rồi bấm Skills IT. Kiểm tra tên trang và trạng thái quyền trong panel bên. Bấm **Chọn vùng** để chọn trên trang hoặc **Chụp trang** để lấy cấu trúc và ảnh phần đang hiển thị. Để đổi nguồn, bấm Skills IT trên tab mới.
- Trình duyệt thu hẹp viewport của trang khi panel mở. Số đo và ảnh dùng viewport tại thời điểm chụp. Giữ cùng độ rộng panel khi đối chiếu hai bản chụp.
- Để lấy cả bảng hoặc card, trỏ vào một ô hoặc nút bên trong rồi nhấn **↑** tới khi khung bao đúng vùng. Nhấn **↓** để quay về vùng con, **Enter** hoặc click trong khung để chụp, **Esc** để hủy.
- Nếu picker báo ảnh chỉ lấy phần đang thấy, hãy cuộn vùng vừa khung hoặc chọn vùng nhỏ hơn để lấy ảnh trọn vẹn. Khi vượt giới hạn phần tử hoặc dữ liệu, có thể chọn vùng nhỏ hơn ngay trong picker đang mở.
- Dùng **Ảnh**, **HTML** và **Dữ liệu** để kiểm tra bản chụp trong panel. Bấm **Tải ZIP** cạnh tên trang để lưu bản chụp. Mở **Chi tiết bản chụp** để xem thông số, tài nguyên và giới hạn. Dùng **Bản chụp gần nhất** từ màn hình chụp để mở lại ảnh.
- Chạy bản dựng tại `localhost`, `127.0.0.1` hoặc `[::1]`. Chụp lại cùng vùng ở cùng trình duyệt, viewport, zoom và trạng thái.
- Trong **Công cụ**, chọn **So sánh** để ghép hai ảnh hoặc **Sao chép hướng dẫn AI** để lấy brief của bản chụp. Khi so sánh, xác nhận cùng vùng và trạng thái rồi chọn **Lưu cặp**. Khi cặp đủ điều kiện, dùng **Tính sai khác**, hoàn tất checklist, lưu báo cáo và xuất gói sửa. **Xác nhận duyệt bản dựng** ghi quyết định cho phiên bản đang mở.
- Trong **Bộ tham chiếu**, mở phiên bản cần bàn giao và chọn **Xuất ZIP bộ tham chiếu**. Danh sách cho chọn từng khung nhìn và trạng thái, đồng thời ghi số mục bắt buộc bị bỏ.

## Quan sát và duyệt chuyển động

- Lưu phân tích nguồn và bản dựng localhost. Chọn vùng hoặc hoạt ảnh cần xem trong **Quan sát chuyển động**. Lưu từng phiên cùng mốc tương ứng. Để có ảnh mốc, dùng **Đánh dấu kèm ảnh** trong panel phân tích khi đang xem tab nguồn.
- Mở một phiên đã lưu, chọn **Đối chiếu với phiên khác**, rồi chọn hai mốc và ghi hành vi đã xem. Studio hiển thị điều kiện khiến một cặp chỉ xem tham khảo.
- Dùng **Tải ZIP đánh giá** để giữ đúng hai phiên và bằng chứng. Dùng **Tạo bản sửa** để nối lịch sử. Sau khi xem bản dựng và giới hạn ở mốc, **Duyệt phạm vi này** ghi quyết định cho phạm vi đã nhập.

## Quyền và dữ liệu trên máy

- Quyền mặc định `activeTab`, `scripting`, `storage` và `sidePanel` phục vụ thao tác trên tab đang chọn, lưu dữ liệu cục bộ và mở panel bên. Mở **Phân tích trang** trong panel để quét hoặc chọn **Cấp quyền** cho website. Bạn có thể tắt phân tích ngay tại đó. Dùng **Kết thúc** trong Studio để dừng phiên quan sát đang chạy.
- Quyền `pageCapture` được hỏi riêng khi lưu MHTML toàn trang. MHTML có thể chứa thông tin ngoài vùng chọn. Xem lại ảnh và dữ liệu trước khi chia sẻ.
- Dữ liệu lưu gắn với hồ sơ trình duyệt và ID tiện ích. Khi cập nhật bản unpacked, giữ thư mục cài hiện tại rồi chọn **Tải lại** tại `chrome://extensions`. ZIP snapshot và ZIP sửa phục vụ xem lại bằng chứng và bàn giao. Khôi phục lịch sử từ ZIP chưa được hỗ trợ.

Nếu Studio báo **Chỉ xem tham khảo**, đọc lý do bên dưới trạng thái. Với ảnh chụp một phần hoặc thiếu metadata, chụp mới vùng đầy đủ trên cả hai tab. Khi cần báo lỗi, giữ ID bản chụp, phiên bản Chrome và thông báo hiển thị trong Studio.

`VERSION.txt` ghi phiên bản extension. `manifest.sha256` ghi mã băm của các tệp trong gói, gồm mã nguồn, biểu tượng, tài liệu cài và giấy phép.
