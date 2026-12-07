# A1-SITE-003 — đăng ký và nạp bootstrap theo policy

| Trường | Giá trị |
|---|---|
| Owner / stage | Codex / PASS W8–W9 |
| Phụ thuộc | SITE001 policy, SITE002 grant/deny và PROTO foundation PASS |
| Nguồn | SDD03 03-WORK-05, SDD14 §2.1 và 14-TC-02/03 |
| Resume | SITE004 W0–W2 cho revoke, teardown và reconciliation còn lại |

## W0–W2

Đọc worker runtime, policy receipt, source guard và luồng ANALYSIS_HELLO. HELLO phân tích hiện tại tạo job và giữ generation. SITE003 dùng kết nối bootstrap chỉ đọc theo hợp đồng bổ sung [site-bootstrap-v1](../../sdd/contracts/site-bootstrap-v1.md). Nó dùng cùng kiểm tra MessageSender và binding tài liệu. Không sửa envelope hay quyền của các route audit hiện có.

Chrome dùng match pattern của scheme và hostname, có thể phủ nhiều cổng. Policy chính xác theo origin tiếp tục là cổng quyền. Các origin hợp lệ cùng host dùng chung registration ID. Đăng ký native dùng document_idle, ISOLATED, main frame và lưu qua lần chạy sau. Mở lại worker phục hồi registration thiếu. Khi bật site, các tab mở đang khớp exact origin nhận bootstrap theo documentId đã kiểm. Tắt origin cuối có thể tháo registration dùng chung. Xử lý revoke và teardown script đang sống thuộc SITE004.

Allowlist: new audit/site-registration.js, audit/site-bootstrap.js, existing audit/runtime.js, audit/site-control.js, background.js, related audit/prototype test bridges, new qa/test_site_registration.py and receipt, tracking and source contract. Không sửa manifest, scanner, popup/Studio hoặc dữ liệu người dùng.

W4 kiểm native Chromium với copy manifest chỉ cấp quyền loopback. Kiểm cấu hình thật, same host khác port, iframe, tab đang mở, preload/reload, worker restart, trùng bootstrap, không job/storage lịch sử, revoke/no-grant guard và disable giữ site cùng host. Nêu phần Chrome permission setup của harness. Hồi quy runtime/legacy sau source cuối, ghi cleanup và hashes.

## W3–W9 kết quả

Worker bảo đảm registration trước khi commit bật site. Worker nạp bootstrap vào tài liệu đúng origin đang mở bằng documentId. Bootstrap dùng isolated world và cờ theo document để tránh nạp trùng. HELLO chỉ đọc qua port có tên cố định. Worker dùng MessageSender, policy, Chrome permission và source guard trước khi trả kết quả. Luồng này không tạo job hoặc đọc DOM.

**8/8 PASS trên Chromium 158.0.8127.18**. Đã kiểm cấu hình registration native, tab đang mở, iframe, khác port, reload, nạp trùng, khôi phục registration bị thiếu sau restart worker, chia sẻ registration khi hai port cùng bật, gỡ khi tắt origin cuối và giữ registration ID khác. Ca registration cấu hình lạ từ chối bật, giữ profile đăng ký cũ và hoàn tất receipt thất bại. [Báo cáo SITE003](../../../qa/artifacts/site-registration-report.json)

Hồi quy runtime **33/33**, site permission tự động **13/13**, legacy integration **11/11** và smoke **13/13 + 36 browser assertions**. Ảnh QA cũ của popup thuộc SITE002. Harness SITE003 dùng manifest copy với quyền loopback bắt buộc. Manifest sản phẩm giữ nguyên. Popup grant/deny thật đã được kiểm ở SITE002. Đợt này không xin lại quyền người dùng. Dọn profile/fixture và fingerprint nguồn đều đạt.

Giới hạn: luồng đăng ký và HELLO đã sẵn sàng. Teardown tài liệu sau revoke/disable/navigation và rà chính sách cũ thuộc SITE004. Không kích hoạt scanner, observation hay Save UI.
