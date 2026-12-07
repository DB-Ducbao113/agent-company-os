# MCP-LAYER-MOTION — Đo chuyển động từng lớp khi cuộn

## W0–W2

- Mục tiêu là để agent đọc được lớp ghim, lớp đi theo luồng cuộn và lớp dịch chuyển theo tỷ lệ khác, kèm số đo và độ lặp lại khi đổi chiều. Phụ thuộc [MCP-SCROLL-VIDEO](MCP-SCROLL-VIDEO.md) đã PASS kỹ thuật và bộ lấy mẫu của [SDD 16 v0.2, mục 2.4–2.5 và 16-TC-03](../../sdd/16-animation-and-motion-observation.md). Phạm vi đánh giá theo mốc của [SDD 18 v0.3, mục 2.3](../../sdd/18-recommendations-and-motion-qa.md).
- Phạm vi gồm tài liệu Rebuild Lens, reader MCP, fixture và kiểm thử. Đọc Observation Pack v1 hiện có, giữ nguyên exporter, giao thức và quyền Chrome. Dùng mẫu rect và transform thụ động từ track được chọn, ghép với mốc cuộn có cùng đồng hồ nguồn.
- Điều kiện nhận là ZIP thật ghi từ Chromium ở desktop và mobile, đo đúng lớp ghim, trôi theo trang và hai lớp có dịch chuyển khác nhau. Kiểm ca chuyển động theo thời gian ở chỗ cuộn đứng yên. Bảo toàn API video, ảnh và ZIP phiên cũ. Số đo chỉ mô tả khoảng quan sát.
- READY / W3. `resumeStage` W4 sau khi kiểm tra reader qua stdio.

## W3–W7

- `read_observation` trả `scrollGeometry` theo node. Reader ghép marker và mẫu rect theo đồng hồ nguồn, yêu cầu cửa sổ ổn định, cùng viewport và ít nhất ba vị trí lặp ở hai chiều. Kết quả gồm rect hai chiều, tỷ lệ dịch chuyển dọc khi phù hợp, độ lệch giữa hai chiều và trạng thái thiếu bằng chứng cho từng lớp.
- Chromium 158.0.8127.18 xuất bốn ZIP. Có hai viewport 1.440 × 900 và 390 × 844, một phiên mobile với `prefers-reduced-motion` và một phiên chọn một target ngay trong Studio. Mỗi phiên có 10 mốc ở năm vị trí lặp trong khoảng 0–720 CSS px. Đối chiếu với `getBoundingClientRect()` đọc riêng trong Chromium có sai số lớn nhất 0 CSS px ở các lớp đủ mẫu. [Báo cáo Chromium](../../../qa/artifacts/mcp-layer-motion/browser-report.json) · [Kết quả stdio theo từng lớp](../../../qa/artifacts/mcp-layer-motion/mcp-report.json)
- Hai lượt chạy trước PASS dừng lần lượt ở bước đọc ID và chờ chunk. Lượt cuối dùng cửa sổ quan sát 30 giây, chờ chunk trước khi cuộn và kiểm tra cả nút bắt đầu trong Studio. Giữ báo cáo các lượt dừng. [Lượt đầu](../../../qa/artifacts/mcp-layer-motion/browser-first-run.json) · [Lượt Studio đầu](../../../qa/artifacts/mcp-layer-motion/browser-studio-first-run.json)
- W4/W6. Cấu hình account Codex hiện tại thiếu `rebuild_lens` khi kiểm lại, dù inbox và kho vẫn còn. Phục hồi từ CLI bằng đúng server, inbox và kho đã dùng. Quay W4 và gọi qua Codex app-server với cấu hình account, không dùng override. Phiên trả đủ 10 mốc qua hai trang, đúng ID, SHA-256 ZIP và tỷ lệ từng lớp. Tool ảnh trả PNG đúng byte theo checkpoint của gói video. [Biên nhận sau phục hồi](../../../qa/artifacts/mcp-layer-motion/registered-restoration.json)
- W5/W7. Kiểm cú pháp Python của reader, server và harness. Kiểm lại stdio trên bốn ZIP lớp, bốn ZIP video và các ca ZIP nhiều phiên, liên kết sai, hash PNG sai, video đứng yên và renderer chưa xác định. Sáu nhóm kiểm Snapshot/Repair cũ đạt. [Hồi quy Observation](../../../qa/artifacts/mcp-scroll-video/mcp-report.json) · [Hồi quy Snapshot/Repair](../../../qa/artifacts/rebuild-lens-mcp/protocol.json)

## W8–W9

**PASS kỹ thuật** trong phạm vi bốn phiên Chromium và gói mẫu qua cấu hình Codex thật. Lớp ghim có tỷ lệ 0, lớp cuộn thường −1 và lớp dịch chuyển chậm −0,35 CSS px trên mỗi CSS px cuộn. Lớp có tỷ lệ biến thiên giữ rect từng mốc. Lớp chạy theo thời gian khi cuộn đứng yên trả `insufficient-evidence`. Ba lớp chuyển động theo hiệu ứng trở về tỷ lệ −1 ở fixture bật reduced motion.

Studio chọn một target mỗi phiên. `scrollGeometry` dùng dữ liệu từng track khi ZIP chứa nhiều target. Kết quả chỉ mô tả hình học trong khoảng đã đo. Đã đóng bước kỹ thuật. Lượt dùng thử Rebuild Lens của người dùng vẫn ở W9 theo [task bàn giao](REBUILD-LENS-MCP.md#qa-bổ-sung-trước-khi-dùng-thử).
