# MCP-SCROLL-VIDEO — Quan sát hero tua video theo cuộn

Owner Codex. Phạm vi Windows, MCP local, một fixture do dự án tạo. Phụ thuộc REBUILD-LENS-MCP và A2-OBS đã đạt kỹ thuật. Nguồn là [SDD 16](../../sdd/16-animation-and-motion-observation.md), [SDD 17](../../sdd/17-3d-and-renderer-analysis.md) và exporter Observation Pack v1.

## W0–W2

- Mục tiêu là agent truy ra lớp video, lớp DOM, tọa độ cuộn và thời điểm video từ bằng chứng. Ghép hai chiều theo mốc và báo tương quan theo phạm vi đo. Mốc chữ dùng đồng hồ của document. Checkpoint PNG dùng giới hạn ảnh hiện có; các ảnh còn lại trong QA là screenshot riêng của browser runner.
- Allowlist gồm reader MCP, hướng dẫn agent, fixture và kiểm thử mới, tài liệu/bằng chứng task. Giữ collection thụ động. QA lái thao tác trên fixture riêng. Gói nhiều phiên giữ ID và phân tích tương ứng.
- Điều kiện nhận là đọc qua MCP một Observation Pack thật, xuất được timestamp/scroll và PNG xác minh, kiểm mismatch từ ZIP. Dùng video và giao diện riêng để chụp hai chiều 0%, 25%, 50%, 75%, 100%. Chạy bản dựng riêng và kiểm sai số thời gian, lớp hiển thị, desktop/mobile. Dữ kiện về media không đủ để đặt tên renderer.
- READY / W3. `resumeStage` W4 sau khi triển khai reader và dựng fixture.

## W3–W7

- Reader `read_observation` đọc định danh phiên, liên kết analysis, bằng chứng layout, media metadata và các mốc. Quan hệ cuộn–video báo tương quan từ các vị trí có lặp hai chiều. `get_observation_checkpoint_image` kiểm SHA-256 PNG đã ghi trong mốc.
- W6 kiểm thử dùng dữ liệu phiên sau lưu vì API đặt mốc trả ID, tài nguyên và giới hạn. Server HTTP fixture không hỗ trợ tua WebM ở lần đầu, `seekable` dừng ở 0 dù bytes đã buffer. Fixture chuyển phát từ Blob local. Gói cũ giữ làm ca âm cho hiện tượng cuộn mà media time đứng yên. [Lỗi API kiểm thử](../../../qa/artifacts/mcp-scroll-video/reference-first-run.json) · [Lỗi tua từ server fixture](../../../qa/artifacts/mcp-scroll-video/reference-video-not-seekable.json)
- Từ ZIP nguồn 1440 × 900, MCP trả vùng cuộn 0–1.800 CSS px, mốc 0, 0,9375, 1,875, 2,8125 và 3,75 giây ở cả hai chiều. Đo một vùng 2.700 CSS px, khung sticky 900 CSS px, video `object-fit: cover` và tiêu đề DOM riêng. Dùng số đo đó dựng bản React/TypeScript/CSS. [Dữ liệu gọi MCP của nguồn](../../../qa/artifacts/mcp-scroll-video/mcp-reference.json)
- W6 Vite build thành công nhưng fixture chạy ở đường dẫn con. Assets dùng đường dẫn gốc khiến bản dựng không mount trong lượt QA đầu. Dùng base tương đối để phục vụ gói tại `/candidate/`. [Lượt đầu so với bản dựng](../../../qa/artifacts/mcp-scroll-video/browser-first-run.json)

## W8–W9

- PASS Chromium 158 trên viewport 1.440 × 900 và 390 × 844. Mỗi viewport có 10 lần đối chiếu PNG ở năm vị trí khi cuộn xuống rồi lên. Cả 20 ảnh bản dựng trùng nguồn và sai số thời điểm video lớn nhất là 0 giây tại các mốc. TypeScript và production build đạt. [Báo cáo browser](../../../qa/artifacts/mcp-scroll-video/browser-report.json) · [Ảnh bản dựng tại 50%](../../../qa/artifacts/mcp-scroll-video/1440/candidate/down-050.png)
- PASS MCP stdio với bốn ZIP do extension xuất. Tất cả trả đúng quan hệ cuộn và thời điểm video theo viewport. Kiểm thêm phân trang, gói nhiều phiên, quan hệ analysis sai, PNG có hash sai, video đứng yên và WebGL chưa xác định renderer. Sáu nhóm kiểm hồi quy MCP cũ đạt. [QA MCP](../../../qa/artifacts/mcp-scroll-video/mcp-report.json) · [Hồi quy](../../../qa/artifacts/mcp-scroll-video/regression/protocol.json)
- Hai tool được gọi thành công từ cấu hình Codex đang dùng. Inbox có gói `qa-scroll-video-5fae5ee857fb.zip` để agent đọc lại. [Biên nhận Codex](../../../qa/artifacts/mcp-scroll-video/registered-motion.json)
- Các phiên báo `VIDEO_FRAME_NOT_OBSERVED` vì fixture giữ video ở trạng thái pause rồi tua bằng cuộn. MCP dùng media time tại các mốc và ảnh mốc có trong ZIP. Browser runner chụp ảnh riêng ở đủ 10 mốc mỗi viewport để đối chiếu.
- W9 đóng kỹ thuật cho fixture video tua theo cuộn. Kết quả áp dụng ở các viewport và mốc đã kiểm. [Mã bản dựng React](../../../mcp-server/demo/scroll-video/main.tsx)
