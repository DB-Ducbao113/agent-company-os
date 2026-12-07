# SITE004 BUG01 — thử nghiệm thu hồi với manifest fixture

| Trường | Giá trị |
|---|---|
| Trạng thái | CLOSED |
| Found | W4 native L04 |
| Resume | W7 PASS, không còn blocker |
| Evidence | qa/artifacts/site-lifecycle-report.json |

Disable exact origin, navigation và startup đã PASS. L04 chưa đạt khi chuyển quyền loopback của fixture từ required sang optional để kiểm thu hồi native. Xác định điểm lỗi trên cửa sổ QA tách biệt trước khi kết luận runtime. Giữ lần lỗi và không thay native revoke bằng quyền mô phỏng.

Extension nạp từ command line không mở lại được ngay sau runtime.reload. Fixture cuối đóng Chromium rồi mở lại cùng profile riêng với manifest optional. Ca BFCache chuyển từ đợi load sang quan sát trang đã trở lại vì BFCache chỉ phát pageshow. Sửa lỗi cú pháp nhánh lấy service worker. Lần kiểm cuối 4/4 PASS và ghi nhận BFCache thật, thu hồi quyền native và hồ sơ thử nghiệm đã dọn. Báo cáo giữ các lần lỗi.
