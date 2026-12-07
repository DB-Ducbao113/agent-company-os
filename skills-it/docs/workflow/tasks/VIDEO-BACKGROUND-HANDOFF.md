# VIDEO-BACKGROUND-HANDOFF

| Mục | Giá trị |
| --- | --- |
| Trạng thái | W8 PASS kỹ thuật và W9 bàn giao. |
| Phụ thuộc | [Afterlight dùng footage](LIQUID-GLASS-FOOTAGE.md), [SDD 15](../../sdd/15-media-and-video-analysis.md) và các brief Capture Pack, Observation Pack. |
| Phạm vi | Bàn giao cách chọn, chuẩn bị và ghép video nền cho coding agent qua brief của extension. |
| Allowlist | `extension/scene-motion-brief.js`, `extension/capture-pack.js`, `extension/observation-export.js`, hướng dẫn dự án và người dùng, hồ sơ workflow và các kiểm tra xuất brief liên quan. |
| Đầu vào và đầu ra | Phần tử video trong capture hoặc bằng chứng metadata video trong bản phân tích. Mục hướng dẫn trong `rebuild.md` của hai gói xuất. |
| Kiểm tra | Xuất brief cho video nằm trong vùng chọn, video có metadata từ phân tích và vùng tĩnh đối chứng. Kiểm giới hạn nhận diện độ phân giải, lớp HTML, chế độ giảm chuyển động và điều kiện dùng dịch vụ tạo video trong nội dung bàn giao. |
| Điều kiện đạt | Brief có quy trình chọn footage, render 3D hoặc tạo bằng Flow, cách kiểm chuyển động thật và khung hình video. Extension chỉ xuất hướng dẫn. |
| Bằng chứng | [Capture Pack và clipboard trên Chromium](../../../qa/artifacts/rebuild-brief-measurements/report.json) · [Observation Pack, ca J12](../../../qa/artifacts/observation-journal-report.json). MCP stdio đọc được phần hướng dẫn ngay trong lần gọi `get_capture_brief` đầu tiên với ZIP video. |
| resumeStage | W9, áp dụng quy trình khi người dùng yêu cầu một clip cụ thể. |
