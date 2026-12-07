# M3-XUONG-MUC-REVIEW — đối chiếu demo Xưởng Mực

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Status / resumeStage | USER_ACCEPTED trong phạm vi bốn cặp báo cáo Xưởng Mực / W9 M4-CAPTURE-GROUP |
| Nguồn | SDD 01 §2.2–2.3, 10–12, M2-REVIEW-LOOP |
| Phụ thuộc | Capture v2, ghép cặp, gói sửa và duyệt checklist đã qua fixture Chromium |
| Bản gốc | `demo-rebuild-lens/index.html` và hai ảnh mực có sẵn trong workspace (source demo đã được gỡ theo yêu cầu người dùng ngày 2026-12-07; lịch sử task còn nhưng các artifact links chưa được tìm thấy trong `qa/artifacts`) |
| Scope / allowlist | Bản dựng riêng `xuong-muc-rebuild/`, script kiểm tra, báo cáo và bằng chứng. Folder demo và bản dựng riêng đã được gỡ theo yêu cầu người dùng ngày 2026-12-07; extension source còn. Các file artifact được dẫn bên dưới hiện không có tại các đường dẫn đã lưu. |

Hai ảnh người dùng mở trước đó chỉ dùng tham khảo do chụp một phần và thiếu metadata. Bản dựng dùng React, TypeScript và CSS, giữ nội dung, trạng thái mặc định và thao tác đổi màu của demo hiện có. Chụp toàn `body` gồm header, tranh in và bộ chọn màu tại hai viewport đủ cao, với ảnh và nút của cùng màu.

| Check | Kết quả |
|---|---|
| C01 | Build Vite và TypeScript đạt. Bản gốc `127.0.0.1:8765`, bản dựng `127.0.0.1:8766`. |
| C02 | Capture v2 ổn định, không cắt vùng. Bốn cặp Studio đều đủ điều kiện, 0 pixel sai khác, MAE 0 và SHA-256 PNG bằng nhau ở từng cặp. |
| C03 | VIS-01…06 được kiểm và lưu trong bốn báo cáo. Đổi màu, ảnh, chú thích, trạng thái nút và giảm chuyển động đã kiểm. Bốn ZIP đủ 8 tệp, CRC hợp lệ. |
| C04 | Extension trong ZIP mở popup và Studio trên Chromium sạch bằng manifest nguyên bản. `npm ci` và build từ ZIP nguồn sinh `dist` giống từng byte. Hồi quy di trú DB 39/39. |

Viewport desktop 1536 × 900 có crop 1536 × 796 pixel. Viewport mobile 390 × 900 có crop 390 × 607 pixel. Mỗi viewport được chụp ở Hồng phấn và Vàng nghệ. Lỗi chú thích bị dính chữ đã sửa và kiểm lại ở cả bốn cặp. [Báo cáo xem ảnh](../../../qa/artifacts/xuong-muc-review/bao-cao.html) · [Số liệu và mã băm](../../../qa/artifacts/xuong-muc-review/review-results.json) · [Lỗi và kiểm lại](../bugs/M3-XUONG-MUC-REVIEW-BUG-01.md).

Lần chụp dùng profile Chromium cô lập với quyền screenshot chỉ có ở bản sao kiểm thử. Thiết lập toolbar và prompt quyền thủ công trong Chrome chưa được kiểm ở task này. Gói bàn giao dùng manifest nguyên bản và được kiểm mở trong profile sạch. [Kết quả kiểm gói](../../../qa/artifacts/xuong-muc-review/delivery-results.json) · [Hướng dẫn cài local](../../../INSTALL_LOCAL.md).

Bốn báo cáo Studio được xuất cùng checklist kỹ thuật. Người dùng xác nhận “duyệt qua bước tiếp theo”; quyết định được ghi qua cuộc trò chuyện và gắn SHA-256 của đúng bốn cặp desktop/mobile theo trạng thái màu. [Quyết định, ID và hash của bằng chứng](../../../qa/artifacts/xuong-muc-review/user-acceptance.json).

Kiểm toolbar và tải ZIP trên Chrome bằng đúng gói cài đã thực hiện trong bước [M3-CHROME-TOOLBAR](M3-CHROME-TOOLBAR.md).
