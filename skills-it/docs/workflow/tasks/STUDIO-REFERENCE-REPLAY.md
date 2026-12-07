# STUDIO-REFERENCE-REPLAY — Xem ảnh dự phòng trong Studio

| Mục | Giá trị |
|---|---|
| Trạng thái | PASS kỹ thuật · W9 theo dõi replay renderer |
| Phụ thuộc | [REFERENCE-REPLAY-FALLBACK](REFERENCE-REPLAY-FALLBACK.md), đọc Capture v2 |
| Nguồn | [SDD 08](../../sdd/08-replay-and-studio.md), [SDD 09](../../sdd/09-ai-handoff.md) |
| Phạm vi | Tab Bản dựng HTML trong Studio, kiểm chung điều kiện ảnh tĩnh và kiểm thử native Chromium |

Dùng cùng phép kiểm PNG đã xác minh cho ZIP và Studio. Tab Bản dựng HTML hiện ảnh tĩnh có nhãn khi nguồn canvas hoặc model-viewer đủ điều kiện. Người xem chuyển qua lại với HTML cấu trúc tại chỗ. Lưu lựa chọn khi đổi tab trong bản chụp, đặt lại khi mở bản chụp khác. Trình xem mở bản chụp thông thường, ảnh một phần, chẩn đoán và bản cũ theo luồng hiện có. Kiểm điều hướng, bàn phím, ảnh/HTML offline, màn hình hẹp và hồi quy ZIP cũng như bộ tham chiếu.

## W4–W8 — Kết quả

- Năm nhóm fixture Chromium đạt. PNG trong Studio khớp byte với ảnh của bản chụp đã lưu. Có thể dùng Tab, Enter và Space để chuyển chế độ. Chuyển tab giữ lựa chọn, chuyển bản chụp cập nhật đúng ảnh và xóa ảnh cũ. Canvas 2D đang có hình, ảnh một phần, gói chẩn đoán và ID lỗi qua đúng nhánh. Studio kiểm offline với 0 yêu cầu HTTP(S). [Báo cáo](../../../qa/artifacts/studio-reference-replay/report.json).
- 4/4 ca tiến hành từ toolbar mặc định của Chrome và Edge bằng đúng gói cài mới. Three.js hiển thị ảnh tĩnh và cho quay lại cấu trúc. Chart.js ở 390 px mở HTML như thông thường. Cả bốn ZIP đã kiểm CRC, hash và mở offline. [Báo cáo toolbar](../../../qa/artifacts/studio-reference-replay/native/report.json).
- Đã xem [ảnh desktop](../../../qa/artifacts/studio-reference-replay/studio-reference-desktop.png), [ảnh tĩnh 390 px](../../../qa/artifacts/studio-reference-replay/studio-reference-mobile.png) và [HTML cấu trúc 390 px](../../../qa/artifacts/studio-reference-replay/studio-structure-mobile.png). Nút chuyển có vùng bấm ít nhất 44 px. Lượt dò đầu báo phần tử ảnh chưa có `src`. Chỉ tạo phần tử sau khi xác minh PNG đã giải quyết cảnh báo đó. Lượt cuối ghi nhận 40 cảnh báo giao diện đã có từ bản trước. [Dò thiết kế](../../../qa/artifacts/studio-reference-replay/design-review.json).
- Group Studio 4/4, Group Pack 4/4, Capture Pack 15/15. Đóng gói bản mới và kiểm trong profile Chromium sạch. [Group Studio](../../../qa/artifacts/studio-reference-replay/regressions-final/group-studio-report.json) · [Group Pack](../../../qa/artifacts/studio-reference-replay/regressions-final/group-pack-report.json) · [Capture Pack](../../../qa/artifacts/studio-reference-replay/regressions-final/capture-pack-report.json) · [Biên nhận gói](../../../qa/artifacts/studio-reference-replay/local-install-check.json).

[Gói local 0.1.0](../../../qa/artifacts/studio-reference-replay/rebuild-lens-local-0.1.0.zip) dùng cho kiểm thử. Ảnh tĩnh giữ khung hình đã ghi để đối chiếu. Tái dựng cảnh có chuyển động và tương tác cần thêm thông tin nguồn.
