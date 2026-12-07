# GOLDEN-OWL-CAREERS-REBUILD

W0–W2. Owner thực thi là worker Codes trong task `task_dc4dcabb5bc8`. Phạm vi gồm `careers-rebuild/`, báo cáo và ảnh tại `qa/artifacts/golden-owl-careers/build-review/`, card này và nhật ký workflow. Task độc lập với runtime của extension. Phụ thuộc vào [gói bàn giao đã PASS](GOLDEN-OWL-CAREERS-HANDOFF.md) và các tài nguyên thương hiệu có trong scaffold. Đã đọc `00-START-HERE.md`, `measurements.json` và scaffold thiếu `src/styles.css`. Dùng SDD 10 v0.2 cho điều kiện ghép ảnh và SDD 12 v0.2 cho kiểm tra local.

W3. Hoàn thiện giao diện React, TypeScript và CSS trên scaffold. Kiểm tra đủ các khối, gallery, 12 việc làm, cookie, menu, anchor và form Job alert cục bộ. Điều kiện nhận là build production thành công và Chrome tại 1.440 × 900, 768 × 1.024 và 390 × 844 hiển thị đúng bố cục responsive. Thao tác bằng Chrome, đối chiếu tọa độ với số đo trong gói, ghi chênh lệch và bàn giao URL đang chạy. `resumeStage` W4. So sánh độc lập của coordinator và duyệt của người dùng diễn ra sau bước kỹ thuật.

W4/W6. Kiểm đầu cho thấy list desktop ngắn, gallery tablet bị thu theo padding, và footer mobile đến muộn sau Values. Giữ bản đo đầu, sửa CSS responsive tại W3, điều chỉnh banner và vùng tương tác của CTA. Giữ mốc anchor tiêu đề khoảng −77 px như ảnh nguồn. [Đo lượt đầu](../../../qa/artifacts/golden-owl-careers/build-review/initial-geometry.json)

W5/W7. Review asset, CSS, React state, focus và luồng form local. Production build thành công sau lần sửa cuối. Chrome 158 thật qua 3/3 viewport và thu 40 PNG. Thử từ chối/chấp nhận cookie, menu, anchor, chuyển trạng thái Job alert, email sai/giả, đóng bằng nút và Escape. Có 0 request ra ngoài trong lượt kiểm. Kiểm lại thấy hero source `changed`, nên ghi hình học và ảnh viewport ở mức tham chiếu. [Build log](../../../qa/artifacts/golden-owl-careers/build-review/npm-build.log) · [Chrome QA](../../../qa/artifacts/golden-owl-careers/build-review/chrome-final/report.json)

W8/W9. **PASS kỹ thuật** trong phạm vi trang Careers trên localhost. Preview cổng 4173 trả HTTP 200. Số đo còn lệch nhỏ và các quyết định khác về visual/cookie nằm trong [báo cáo bàn giao](../../../qa/artifacts/golden-owl-careers/build-review/report.md). `resumeStage` W9 cho đối chiếu độc lập và quyết định duyệt hình ảnh.

W9. Người dùng báo hero chưa đạt yêu cầu. Đã lưu ảnh và xác minh bản dựng thay gradient, hai SVG nền dù dữ liệu có trong gói. Trạng thái duyệt hero là **cần sửa**. [Lỗi và đề xuất hồi quy cho Rebuild Lens](../bugs/GOLDEN-OWL-HERO-VISUAL-REVIEW.md)

W2–W3. Mở lượt sửa giao diện và chuyển động theo yêu cầu người dùng. Allowlist là `careers-rebuild/src/`, bằng chứng mới trong `qa/artifacts/golden-owl-careers/build-review/` và các bản ghi workflow của task. Chuẩn là ảnh, asset và số đo trong handoff, bổ sung quan sát Chrome trang nguồn cho tương tác. Kiểm lại ba viewport và nhánh reduced motion. `resumeStage` W4 sau khi build bản sửa.

W4–W9. Production build đạt. Chrome 158 đạt 3/3 viewport và 6/6 ca chuyển động, gồm ba ca reduced motion. Sau khi thấy ảnh menu chụp giữa animation, chỉnh harness đợi trạng thái mở ổn định, chạy lại và đối chiếu hash mã nguồn. PNG và tám đoạn brief đọc lại qua Rebuild Lens MCP. Hai SVG nền khớp hash Capture Pack. Còn khác biệt về độ sáng một phần phụ đề hero tại 390 px. Chrome chạy kiểm bị chặn truy cập trang nguồn trực tiếp, nên timing chuyển động nguồn ngoài số đo Observation vẫn chưa được xác minh. `resumeStage` W9 để xem ảnh hero hoặc ghép cặp stable trong Studio. [Kết quả và ảnh đối chiếu](../../../qa/artifacts/golden-owl-careers/build-review/continuation/report.md)

Kiểm tiếp theo phản hồi desktop. Chrome đã mở trực tiếp nguồn và tái hiện lệch căn giữa header tại 1920 CSS px và 1510 CSS px/DPR 1,25. Crop hero trùng byte ở ba ca. Lượt wheel theo hai chiều ghi được opacity và rect thật của header nguồn cùng sai khác opacity local ở footer. Trạng thái duyệt desktop vẫn mở. [Phân tích desktop và chuyển động](../../../qa/artifacts/golden-owl-careers/build-review/continuation/desktop-review.md)

W2. Lượt dựng tiếp theo bằng Playwright dùng trên bản Careers hiện có. Sửa bề ngang và trạng thái cuộn của header cùng lớp hiển thị hero khi viewport hẹp. Phạm vi gồm `careers-rebuild/src/`, bằng chứng trong `qa/artifacts/golden-owl-careers/build-review/playwright-rebuild/` và các bản ghi workflow của task. Phụ thuộc gói bàn giao và ảnh/đo ở lượt desktop. Tiêu chí là hai mép header khớp mốc desktop rộng, lớp trang trí đúng thứ tự, header ẩn đúng ở footer, production build và các ca Playwright đều đạt. `resumeStage` W3.

W3–W7. Playwright mở trực tiếp nguồn và tái hiện lệch header, lớp SVG hero và menu tablet phủ toàn màn hình. Sửa bố cục cùng thứ tự hiển thị, cuộn và đóng menu, rồi đo lại sáu cấu hình. Header khớp pixel ở cả sáu. Hero khớp ở năm và lệch hai pixel mức 1 ở 1102 CSS px/DPR 1,25. Production build, ba ca hành vi và sáu ca chuyển động đạt. Xác nhận preview HTTP 200 trên cổng 4174.

W8–W9. PASS kỹ thuật. `resumeStage` W9 chờ duyệt hình ảnh của người dùng. [Báo cáo và ảnh đối chiếu](../../../qa/artifacts/golden-owl-careers/build-review/playwright-rebuild/report.md)

W9. Người dùng xác nhận bản Careers ổn và giao thêm trang Home cùng các menu con. [Task Home](GOLDEN-OWL-HOME-REBUILD.md)
