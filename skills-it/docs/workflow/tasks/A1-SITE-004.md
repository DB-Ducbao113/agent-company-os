# A1-SITE-004 — vòng đời bootstrap và thu hồi quyền

| Trường | Giá trị |
|---|---|
| Stage | PASS W8–W9 |
| Dependencies | SITE002 grant/deny, SITE003 registration/HELLO và PROTO foundation PASS |
| Nguồn | SDD14 §2.1, §2.3, 14-TC-01/03/05 |
| Resume | A1-SCAN-001 |

## W0–W2

SITE003 đã tháo registration khi tắt origin cuối, nhưng script đã nạp vẫn giữ marker. Quyền bị thu hồi hoặc registration lỗi thời chưa được đối chiếu với policy sau worker restart. Site lifecycle bổ sung registry ephemeral trong `storage.session` để theo dõi tab, browser documentId và exact origin. Không lưu URL đầy đủ, DOM, nội dung hoặc lịch sử. Worker chỉ theo dõi tài liệu đã qua HELLO hợp lệ.

Disable phải dừng đúng tài liệu của origin đó trước khi trả thành công, không dừng cổng khác dùng chung host. Revoke phải dọn registration thuộc namespace và báo stop đến tài liệu đã nạp bằng documentId, không quay lại frame ID hoặc inject thêm khi mất quyền. Giữ policy để UI có thể phân biệt đã chọn site và quyền đã mất. Browser navigation tự dọn tài liệu đi qua pagehide và worker bỏ binding cũ; BFCache giữ đúng một lần gác pageshow để hỏi lại quyền trước khi hoạt động. Không có observer, timer hay scanner ở task này.

Restart dựng lại registration được phép, gỡ registration thuộc namespace không còn policy/quyền, giữ ID không liên quan và đối chiếu bindings trong session. Tự động đăng ký lại nếu quyền thực được cấp lại và người dùng vẫn giữ policy bật. Không tự xin quyền Chrome. Lifecycle không phát lệnh cancel job thay cho CONTROL.

Allowlist: extension/audit/site-lifecycle.js, site-registration.js, site-bootstrap.js, site-control.js, runtime.js; new qa/test_site_lifecycle.py and evidence; SITE003/PROTO affected regression reports; relevant contracts and workflow tracking. Không đổi manifest hoặc tệp người dùng.

W4 native checks: disable shared-port giữ sibling, revoke optional grant thật trong profile tách biệt, ngừng marker/listener trong tài liệu đã nạp, navigation/reload and inherited origins, restart reconciliation giữ ID ngoài scope, bootstrap reauth on BFCache restore nếu Chromium cho chạy. Regress SITE003, SITE002 automatic và audit runtime. Báo rõ lớp chưa xác minh.

Chromium 158.0.8127.18 **4/4 PASS**. L01 xác minh tắt đúng tài liệu và giữ cổng khác. L02 có BFCache thật, browser documentId giữ nguyên khi quay lại và bootstrap kiểm lại quyền. L03 khởi động lại worker và dọn registration lỗi thời. L04 dùng `permissions.remove()` thật, sau đó xác minh quyền mất, registration và marker không còn, policy người dùng được giữ. Fixture optional được tạo bằng cách khởi động Chromium cùng hồ sơ thử nghiệm sau khi chuyển permission loopback từ required sang optional. [Báo cáo SITE004](../../../qa/artifacts/site-lifecycle-report.json)

Hồi quy SITE003 8/8, runtime 33/33 và SITE002 automatic 13/13. BUG01 đóng sau khi sửa cách tải lại fixture và đồng bộ pageshow. Đợt này không cần người dùng cấp quyền. Production scanner và báo cáo tái dựng vẫn ở các gate sau.
