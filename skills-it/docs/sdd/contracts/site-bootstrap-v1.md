# SITE003 bootstrap và đăng ký script

Phiên bản 1.0. Bổ sung [SDD03](../03-architecture-and-permissions.md) §3 và [SDD14](../14-page-design-analysis.md) §2.1.

- Worker tái dùng ID trong SitePolicy và match pattern từ SITE001. Mỗi scheme/hostname có tối đa một registration. Cấu hình gồm đúng file `audit/site-bootstrap.js`, main frame, document_idle, ISOLATED, persistAcrossSessions. Existing registration với cấu hình lạ cùng ID trả lỗi để tránh thay scope ngoài dự kiến. Bật site chỉ commit policy sau khi đã bảo đảm registration và kiểm quyền. Tắt origin cuối tháo đúng registration không còn dùng. Khởi động worker phục hồi các registration hợp lệ bị thiếu; thu dọn registration cũ do revoke và teardown tài liệu thuộc SITE004.
- Sau khi bật, worker warm up tối đa 24 tab hiện có cùng exact origin, ưu tiên active tab. Nó bỏ qua tab bị discard và incognito, kiểm quyền và browser documentId trước khi nạp. Navigation hoặc mất quyền có thể hủy warm up của tab. Registration tiếp tục áp dụng khi tài liệu tải lại. Fallback theo frameId khi nạp warm up bị cấm.
- Bootstrap là script classic trong isolated world. Nó giữ tối đa một lần HELLO thành công cho mỗi document. Trạng thái pending chặn chạy đồng thời. Nếu HELLO bị từ chối, bootstrap có thể kiểm lại khi được nạp sau thao tác bật. Không thu DOM, style, ảnh hoặc thông số trang.
- HELLO chỉ đọc dùng `chrome.runtime.connect({name:'rl-audit-bootstrap-hello-v1'})`. Không có payload và không giải thích message được gửi lên port. Worker dùng classifier đã có cho `port.sender`, yêu cầu active main-frame HTTP(S), kiểm policy theo exact origin và Chrome permission, kiểm tài liệu hiện tại qua source guard rồi kiểm lại policy/quyền. Kết quả gồm đúng `{authorized:boolean}`. Client đóng kết nối sau kết quả. Không cấp job, token, receipt, generation hoặc scan khi dùng port này. Luồng ANALYSIS_HELLO hiện tại giữ nguyên.

Bằng chứng thuộc [SITE003](../../workflow/tasks/A1-SITE-003.md).
