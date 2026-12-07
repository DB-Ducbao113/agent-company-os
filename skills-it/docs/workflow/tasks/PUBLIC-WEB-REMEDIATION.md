# Kế hoạch xử lý ba giới hạn khi chụp website công khai

| Trường | Giá trị |
| --- | --- |
| Owner | Codex |
| Gate | Ba lỗi trong phạm vi đã qua fixture và ma trận nguồn. Bằng chứng hồi quy và gói cài ở cuối card. |
| Bằng chứng | [Ma trận 15 ca](PUBLIC-WEB-MATRIX.md), [báo cáo Chromium](../../../qa/artifacts/public-web-matrix/report.json) |
| Hợp đồng | [Luồng phục hồi 02](../../sdd/02-user-flow.md), [giới hạn DOM 05](../../sdd/05-dom-css-and-layout.md), [tính nhất quán ảnh 06](../../sdd/06-screenshot-and-consistency.md) |

## LIM-01 — Plotly vượt giới hạn khi chụp cả trang

**Đã xác định**. Hàm chụp phát hiện vùng vượt ngưỡng 1.000 phần tử. Qua luồng chụp trang, lỗi này bị thu về thông báo “Gói chụp không hợp lệ”. Picker chọn riêng khung SVG vẫn xuất được ảnh.

1. Truyền mã lỗi nội bộ cho trường hợp vượt giới hạn từ content script qua worker đến popup. Hiển thị “Vùng vượt giới hạn 1.000 phần tử. Dùng Chọn một thành phần để chụp riêng biểu đồ hoặc section.” Dùng nội dung do extension định nghĩa.
2. Sau lỗi, nút **Chọn một thành phần** dùng được ngay trên tab nguồn. Giữ nguyên bản chụp gần nhất. Vùng quá lớn kết thúc trước khi tạo bản ghi hay ZIP mới.
3. Kiểm fixture 1.000/1.001 phần tử, lỗi khi chọn từ picker, khôi phục nút, dọn lease và mở lại gói cũ. Chạy lại Plotly theo hai đường là chụp cả trang và chọn khung SVG.

**Đạt khi**. Fixture 1.000 qua cổng đếm phần tử và vẫn chịu cổng dung lượng 32 MiB. Fixture 1.001 bị từ chối với thông báo rõ, gói trước còn mở được. Plotly toàn trang báo đúng giới hạn và khung biểu đồ vẫn xuất PNG/ZIP. Chụp nguyên trang dài là hạng mục riêng cần đặc tả ngân sách và phạm vi ảnh.

**Phạm vi dự kiến**. `capture.js`, `background.js`, nhánh thông báo `popup.js` khi cần, `qa/test_capture_pack.py`, ca Plotly trong ma trận. Áp dụng 05-TC-04 và 02-TC-08. Phụ thuộc Capture v2 và picker đã qua QA.

## LIM-02 — Form W3C thỉnh thoảng cuộn giữa lúc đo và chụp

**Đã quan sát**. Cờ `scrollChanged` xuất hiện luân phiên ở desktop và viewport 390 px. Chưa biết đó là cuộn thật, sự kiện cuộn đến muộn, container cha, hay thay đổi visual viewport khi trường nhận focus.

1. Tạo fixture accordion với thao tác Enter và trường giá trị synthetic. Ghi dấu thời điểm chọn, snapshot, trước và sau ảnh. Lấy `scrollX/Y`, vị trí cuộn container gần nhất, visual viewport và hộp vùng chọn. Ghi riêng sự kiện đến muộn, thay đổi tọa độ thực và thay đổi focus. Chạy cùng chuỗi trên W3C ở hai viewport.
2. Khi có ca đỏ lặp lại, sửa ở điểm gây sai khác. Với cuộn phát sinh ngay trước khi đo, bắt đầu snapshot sau một khoảng yên có timeout. Với sự kiện đến muộn, chỉ điều chỉnh cách phân loại sau khi fixture chứng minh tọa độ trang, container và visual viewport giữ nguyên trong cửa sổ tương ứng. Cuộn thật giữa snapshot và ảnh vẫn cho dữ liệu chẩn đoán.
3. Studio giải thích tín hiệu cuộn trong bản chẩn đoán và hướng dẫn đưa vùng vào khung, đợi cuộn dừng rồi chụp lại. Kiểm canary vắng mặt trong dữ liệu văn bản xuất. Mọi pixel đang hiển thị được kiểm theo chính sách ảnh tham chiếu hiện có.

**Đạt khi**. Fixture ổn định cho PNG trọn vùng trong 10/10 lần ở mỗi viewport. Ca cuộn thật sau snapshot luôn loại PNG lệch. W3C đạt 5/5 lần mỗi viewport sau cùng chuỗi thao tác, hoặc giữ trạng thái còn mở kèm trace nếu vẫn tái hiện. JSON và replay đạt kiểm canary.

**Phạm vi dự kiến**. `capture.js`, điểm kiểm ảnh trong `background.js`, lý do hiển thị trong `studio.js`, `qa/test_capture_readiness.py`, ca W3C trong ma trận. Áp dụng 05-TC-06/08 và 06-TC-04/06. Nếu chưa cô lập nguyên nhân, resume W1 với trace đã ghi.

## LIM-03 — Hộp thẻ sản phẩm Tricentis dịch chuyển khi chụp

**Đã quan sát**. Capture ghi `geometryChanged` trong hai lượt. Ảnh và giá đã hiển thị. Cần cô lập nguồn dịch chuyển.

1. Tạo fixture thẻ có ảnh giải mã muộn, font tải muộn và hàng cha thay chiều cao. Ghi bốn cạnh root và các ancestor ảnh hưởng bố cục theo thời điểm, trạng thái decode ảnh và font. Xác minh tín hiệu trên Tricentis khi trang vừa tải và khi đã ổn định.
2. Nếu hộp còn dịch chuyển trước snapshot, dùng điều kiện chờ chung từ LIM-02. Bắt đầu thử với khoảng yên 150 ms và ngân sách chờ thêm tối đa 600 ms trước snapshot. Điều chỉnh theo số đo fixture và ghi độ trễ ở ca ổn định. Nếu root đổi sau snapshot hoặc tiếp tục dịch chuyển tới timeout, giữ chẩn đoán và hướng dẫn chụp lại vùng ổn định.
3. Thử thẻ đủ trong viewport, thẻ sát biên, ảnh lỗi và dịch chuyển ở thời điểm screenshot. Đối chiếu bằng marker fixture và crop từ viewport thật. Kiểm native zoom 100%/125% để bắt lỗi quy đổi tọa độ.

**Đạt khi**. Fixture sau khi yên cho PNG đúng marker 10/10. Dịch chuyển trong lúc screenshot luôn giữ cờ đổi hình học, ảnh lệch bị loại. Tricentis có PNG trọn thẻ và ZIP hợp lệ 5/5 trên desktop, hoặc giữ trạng thái còn mở với lý do cụ thể.

**Phạm vi dự kiến**. Dùng chung nguồn với LIM-02, bổ sung fixture cho `qa/test_capture_readiness.py` và ca Tricentis. Chạy `qa/test_browser_zoom.py` để hồi quy. Áp dụng 06-TC-01/02/03/04. Có thể tái hiện độc lập, sửa sau khi chốt ranh giới chờ/đo với LIM-02.

## Thứ tự và cổng bàn giao

1. Chốt LIM-01 trước vì đã có nguyên nhân và đường phục hồi rõ. Tách ca “Plotly toàn trang bị từ chối đúng giới hạn” khỏi ca “chụp riêng biểu đồ thành công” trong báo cáo.
2. Thu trace LIM-02 và LIM-03 cùng đợt. Chốt một cơ chế chờ trước snapshot cho hai ca sau khi fixture xác định thời điểm phát sinh. Giữ kiểm tab, document, root, zoom và crop từ trước đến sau ảnh. Hết timeout hoặc người dùng đổi trạng thái có đường chẩn đoán rõ.
3. Chạy lại readiness, capture pack và browser zoom. Sau đó chạy lại 15 ca công khai và mở replay offline. Ghi riêng số ảnh hợp lệ, số chẩn đoán, lỗi mạng, mức giới hạn đúng và số lần thử. Đóng gói local sau khi mã cuối qua kiểm trên profile sạch.

Các mốc 10 và 5 lượt là tiêu chí nghiệm thu cho đợt sửa. Bằng chứng website công khai được ghi theo viewport và lần chạy.

## W4–W8 — Kết quả triển khai

- **LIM-01** truyền mã giới hạn từ content script qua worker đến popup. Picker cũng đưa cùng hướng dẫn. Fixture 1.001 bị từ chối, nút chọn vùng mở lại và gói trước vẫn đọc được. Fixture 1.000 qua cổng đếm rồi chạm cổng 32 MiB trong Chromium 158. Worker hiện thông báo riêng cho hai ngưỡng. Đây là hai giới hạn đồng thời. Plotly toàn trang báo đúng ngưỡng, phần SVG chọn riêng vẫn có PNG/ZIP. [Fixture](../../../qa/artifacts/public-web-remediation/readiness-fixtures.json) · [Ma trận cuối](../../../qa/artifacts/public-web-remediation/matrix-final/report.json)
- **LIM-02** trace trước sửa ghi 54 px cuộn sau focus, khoảng 132 ms sau khi mở cửa sổ quan sát và trước snapshot. **LIM-03** ghi root dịch khoảng 349 CSS px khi khu phía trên tăng chiều cao, ảnh thẻ đã giải mã. Cùng cơ chế dùng khoảng yên 150 ms để chốt số đo. Chờ thêm tối đa 600 ms trong ngân sách chuẩn bị 5 giây. Sau mốc snapshot, guard tiếp tục so tab, document, viewport, zoom, root và scroll. Studio ghi lý do rõ cho ZIP chẩn đoán. [Trace trước sửa](../../../qa/artifacts/public-web-remediation/baseline/focused-report.json)
- Hai viewport W3C và Tricentis đều đạt 5/5 trên lượt cuối có trace. Harness đưa vùng sản phẩm vào khung sau khi trang tải, tương ứng thao tác người dùng chờ trang rồi chọn thẻ. W3C vẫn kiểm canary vắng mặt trong JSON và replay. Thời gian chuẩn bị tới snapshot trung vị theo từng nhóm là 210–214 ms. [15 lượt kiểm trực tiếp](../../../qa/artifacts/public-web-remediation/live-final/focused-report.json)
- Fixture đạt 10/10 cho form tại mỗi viewport và 10/10 cho card. Kiểm layout không dừng, cuộn thực và đổi root giữa lúc chụp. Mã ghi đúng chẩn đoán và giữ ảnh lệch ngoài gói. [Hồi quy readiness](../../../qa/artifacts/capture-readiness-report.json) · [Kiểm dịch chuyển sau ảnh](../../../qa/artifacts/public-web-remediation/post-screenshot-layout.json)
- Ma trận cuối đạt 15/15, gồm một ca từ chối hợp lệ khi chụp toàn trang Plotly và 14 ca có ảnh. 14 replay mở offline, không có request HTTP/HTTPS. [Kiểm offline](../../../qa/artifacts/public-web-remediation/offline-replay.json)
- [Gói cài mới 0.1.0](../../../qa/artifacts/public-web-remediation/rebuild-lens-local-0.1.0.zip) khớp mã workspace và mở được trên Chromium profile sạch với quyền mặc định. [Biên nhận](../../../qa/artifacts/public-web-remediation/local-install-check.json)
- Capture pack 15/15 và zoom 100%/125% đạt trên Chrome và Edge trong lượt cuối. Một lượt capture pack dừng ở MHTML và một lượt Edge timeout khi chờ toolbar. Lượt chạy lại cùng mã đạt. [Capture pack](../../../qa/artifacts/capture-pack-report.json) · [Zoom](../../../qa/artifacts/browser-zoom-report.json)
