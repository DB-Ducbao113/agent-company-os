# M1-REPLAY-FIDELITY-BUG-01

| Trường | Giá trị |
|---|---|
| Task | [M1-REPLAY-FIDELITY](../tasks/M1-REPLAY-FIDELITY.md) |
| Status | CLOSED, final Chromium và regression PASS |
| Chủ sở hữu nguyên nhân | W3 capture.js, background.js và Studio label |
| Trigger | Capture demo Xưởng Mực, xem Bản dựng HTML |

Ảnh người dùng gửi có khối minh họa trống. Studio ghi scale 69% bằng nhãn dễ nhầm với độ khớp. Nguồn baseline thay URL ảnh ngoài thành placeholder trước khi người dùng nhúng. Root body nằm trong wrapper nên HTML parser bỏ thẻ body và computed styles của nó. Font-size root html cho rem cũng thiếu.

Baseline [report](../../../qa/artifacts/replay-baseline-report.json) ghi native pixel khớp desktop hồng 82,5935%, desktop vàng 72,1330%, mobile hồng 79,9776%, mobile vàng 73,3684%. Ngưỡng RGB >16 và phép tính giữ nguyên ở lần sửa.

Sửa collector nhúng tài nguyên cùng nguồn/blob, giữ body bằng div đo được và html font-size. Nhãn hiển thị ghi rõ Thu phóng. Local file probe xác nhận canvas tainted và source fetch bị chặn. Worker bổ sung đọc ảnh local qua file permission và đối chiếu browser documentId cùng document.images. Các ảnh baseline/reference/replay/diff được giữ trong qa/artifacts.

Harness từng thiếu all_urls cho captureVisibleTab, stdout Windows không mã hóa được tiếng Việt và wait_for_function gặp CSP unsafe-eval. Manifest chỉ đổi trong bản sao fixture, output console dùng ASCII escape và chờ bằng locator assertion. Đường kiểm production cùng metric/golden giữ nguyên. Capture-pack cần chạy quyền escalated để ghi report cũ bị sandbox chặn, lượt có quyền đã PASS 8/8.
