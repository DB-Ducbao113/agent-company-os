# PICKER-PARENT — Chọn cả khối bằng bàn phím

| Trường | Giá trị |
| --- | --- |
| Owner | Codex |
| Trạng thái | PASS kỹ thuật, W9 theo dõi pilot |
| Bằng chứng | [Benchmark 72 ca](PUBLIC-WEB-HOLDOUT.md) |
| Nguồn | [SDD 02, 02-TC-01](../../sdd/02-user-flow.md), [SDD 06, 06-TC-06](../../sdd/06-screenshot-and-consistency.md) |
| Phạm vi | `extension/capture.js`, hướng dẫn cài/dùng, `qa/test_picker_parent.py`, ảnh/gói/kết quả trong `qa/artifacts/picker-parent/`, bảng công việc và nhật ký |

## W0–W2

Picker hiện chỉ theo phần tử trên cùng tại con trỏ. Với bảng, card và accordion cần chọn phần tử cha trong cùng document. Dùng ↑ đi lên phần tử cha có hộp hiển thị, ↓ quay về phía phần tử bắt đầu, Enter hoặc click chụp và Esc hủy. Khi con trỏ còn ở trong một vùng đã mở rộng, giữ vùng đã chọn. Khi rời vùng, chọn lại theo con trỏ. Phím hướng dẫn phải nhìn thấy ở mọi vị trí cuộn. Dùng luồng token/lease và giới hạn Capture v2 hiện có. Picker vẫn lấy host ở ranh giới Shadow DOM. Modal đang che vùng cần được đóng bằng UI của trang.

- Kiểm fixture với thao tác cha/con, click trong vùng đã chọn, tab/focus, giới hạn root, nhánh `display:contents`, gỡ overlay, Esc, và trường hợp nguồn có handler cuộn/gửi form.
- Kiểm cả 12 ca khó chọn từ điểm chuẩn ở đúng URL, viewport và vùng đích. Bắt đầu bằng con trỏ tại phần tử dễ bấm rồi dùng phím. Ghi riêng kết quả đầy đủ, ảnh một phần, chỉ chẩn đoán, hoặc chặn đúng cổng. Nếu hộp thoại che nguồn, giữ kết quả trước khi đóng và ghi thao tác phục hồi.
- Kiểm lại capture pack, readiness và phần hồi quy công khai; đóng gói local khi mã cuối chạy trên profile sạch.

## W3–W8 — Kết quả

- Picker nhận Tab/focus, ↑, ↓, Enter, click và Esc. Bỏ qua ancestor có hộp 0 × 0, giữ vùng cha khi con trỏ còn bên trong, đổi vùng khi đi ra ngoài. Hướng dẫn nằm cuối khung nhìn. Xác nhận bằng phím/click yêu cầu sự kiện tin cậy từ trình duyệt. Fixture qua kiểm phím, vùng cha, nhánh `display:contents`, sự kiện tổng hợp, click trong vùng và hủy.
- Trong 12 ca cũ không chọn được root, 10 ca chọn đúng khối sau 1–3 lần ↑. Hai ca Shoelace chọn đúng sau khi đóng hộp thoại chào mừng. Kết quả có 9 PNG trọn vùng, 1 PNG một phần ở bảng WAI 390 px và 2 ca bảng Wikipedia vượt 1.000 phần tử. [Báo cáo 12 ca](../../../qa/artifacts/picker-parent/report.json).
- Kiểm thêm vùng nhỏ trên Wikipedia. Một hàng có PNG đầy đủ ở 1440 px và PNG một phần ở 390 px. [Báo cáo vùng nhỏ](../../../qa/artifacts/picker-parent/wikipedia-rows/report.json).
- Gói cài hiện hành đạt 4/4 qua toolbar Chrome/Edge tại DPR 2. Ca sách và bảng WAI bắt đầu từ phần tử con rồi dùng ↑, Enter. [Báo cáo toolbar](../../../qa/artifacts/picker-parent/native-report.json) · [Picker tại 390 px](../../../qa/artifacts/picker-parent/picker-on-390.png).
- 16 ZIP gồm lượt chụp tập trung, toolbar và hàng Wikipedia đạt CRC/hash PNG và mở replay offline với 0 request HTTP/HTTPS. [Kiểm offline](../../../qa/artifacts/picker-parent/offline-replay.json).
- [Gói local 0.1.0](../../../qa/artifacts/picker-parent/rebuild-lens-local-0.1.0.zip) khớp mã workspace, mở được trên profile sạch và cài theo quyền mặc định. [Biên nhận](../../../qa/artifacts/picker-parent/local-install-check.json).
- Readiness 9/9 và bộ hồi quy Capture Remediation đạt. Capture Pack 15/15 ở lượt chạy lại riêng. Lượt đầu dừng khi Chromium xuất MHTML với `INTERNAL_ERROR`. [Biên nhận lượt đầu](../../../qa/artifacts/picker-parent/first-capture-pack-report.json).

Ma trận 72 ca giữ nguyên làm mốc so. Pilot người dùng mới vẫn là phép đo riêng.
