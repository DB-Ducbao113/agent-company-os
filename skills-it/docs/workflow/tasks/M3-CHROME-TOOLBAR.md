# M3-CHROME-TOOLBAR — kiểm gói cài qua toolbar Chrome

| Trường | Giá trị |
|---|---|
| Owner | Codex |
| Status / resumeStage | PASS kỹ thuật trên Chrome / W9 |
| Nguồn | SDD 03 activeTab, SDD 12-TC-01/03/07/09/14 |
| Phụ thuộc | Gói local đã qua profile Chromium sạch và Xưởng Mực đang chạy loopback |
| Scope / allowlist | Profile Chrome tạm, mã kiểm thử và bằng chứng. Dùng đúng manifest trong ZIP bàn giao. |

W0–W1 xác định khoảng trống sau đối chiếu Xưởng Mực. Lần chụp trước dùng quyền screenshot trong manifest fixture. Lần này dùng Chrome đã cài, nạp gói bằng `Extensions.loadUnpacked` và kích hoạt toolbar bằng `Extensions.triggerAction`. Profile tạm tách khỏi lịch sử người dùng. [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/tot/Extensions/).

| Check | Kết quả |
|---|---|
| C01 | PASS. ZIP và SHA-256 trùng gói bàn giao. Chrome dùng `activeTab`, `scripting`, `storage` và danh sách origin được cấp ban đầu rỗng. |
| C02 | PASS. Thử scripting trước toolbar bị từ chối. Kích hoạt toolbar và dùng nút **Ghi giao diện trang** tạo Capture v2 ổn định, vùng đầy đủ. |
| C03 | PASS. Điều hướng cùng tab từ `127.0.0.1` sang `localhost` làm mất quyền. Sau lần mở toolbar tiếp theo, bản dựng chụp thành công. Worker restart giữ SHA-256 capture và đúng báo cáo đã lưu. |
| C04 | PASS. Hai snapshot ZIP và gói sửa 8 tệp đọc được, CRC và SHA-256 PNG đúng. Cặp 768 × 1024 CSS px có crop 768 × 533 và 0 pixel sai khác. Báo cáo ở trạng thái `draft`. |

Chạy `python -B qa/test_chrome_toolbar_package.py` khi hai nguồn Xưởng Mực trên cổng 8765/8766 đang chạy. Chrome 158.0.8127.88 trả 6/6 kiểm tra, gồm kiểm sơ bộ phần hiển thị của fixture M4 ở 390 × 844, 768 × 1024 và 1440 × 900 CSS px với hai màu. Profile tạm đã dọn. [Báo cáo và hash](../../../qa/artifacts/chrome-toolbar-package/report.json) · [Snapshot gốc](../../../qa/artifacts/chrome-toolbar-package/reference-snapshot.zip) · [Snapshot bản dựng](../../../qa/artifacts/chrome-toolbar-package/candidate-snapshot.zip) · [Gói sửa](../../../qa/artifacts/chrome-toolbar-package/repair.zip).

Phạm vi task này là toolbar được điều khiển qua CDP. Các lựa chọn hộp thoại native và thu hồi quyền đã được kiểm riêng trên cùng gói. Cặp tablet là bằng chứng kỹ thuật bổ sung ngoài bốn cặp đã được người dùng xác nhận trong báo cáo chính. [Kiểm quyền website](M3-CHROME-OPTIONAL-PERMISSION.md) · [Nghiệm thu Xưởng Mực](M3-XUONG-MUC-REVIEW.md).
