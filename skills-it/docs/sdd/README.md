# Skills IT — roadmap SDD

Ngày cập nhật: 2026-11-26 (Asia/Bangkok).

Đây là bộ đặc tả phát triển Skills IT thành công cụ **phân tích cách thiết kế trang, video và chuyển động → đề xuất cách dựng → bàn giao AI ngoài → kiểm chứng bản dựng**. Nhánh capture tĩnh tiếp tục hỗ trợ chọn section → thu dữ liệu → xuất gói → dựng lại → đối chiếu → gửi yêu cầu sửa.

Roadmap và các lựa chọn sản phẩm bên dưới đã được thống nhất trong phiên làm việc. **Đã soạn chi tiết đủ 18/18 chương**, mỗi chương có yêu cầu, luồng xử lý, hợp đồng, lỗi/phục hồi, test case và công việc triển khai. Tất cả ở trạng thái **bản thảo để review**; trạng thái tài liệu không phải trạng thái triển khai hoặc nghiệm thu sản phẩm. Chương 13 được đặc tả trước nhưng vẫn thuộc mốc M4 sau M3.

Quy trình thực hiện từng task nằm tại [workflow WF-01](../workflow/README.md), với [task board](../workflow/TASKS.md) và [nhật ký bằng chứng](../workflow/EXECUTION_LOG.md). Workflow quy định đọc/review → chia task → làm/check/clean → sửa tại đúng bước → PASS theo phạm vi → next; tạo tài liệu chưa qua cổng runtime.

## 1. Các lựa chọn đã chốt

| ID | Quyết định |
|---|---|
| D-01 | Ưu tiên dùng cá nhân, chạy local, cài extension thủ công. Chrome là trình duyệt nghiệm thu đầu tiên; Edge cần bằng chứng riêng. |
| D-02 | Đơn vị chính là một section/component do người dùng chọn. |
| D-03 | Extension thu dữ liệu và xuất gói cho coding AI bên ngoài; người dùng chủ động chuyển dữ liệu. |
| D-04 | Brief yêu cầu AI tạo React + TypeScript + CSS riêng, có component có thể chỉnh sửa. |
| D-05 | Người dùng mở bản dựng ở localhost và dùng cùng extension chụp section tương ứng để đối chiếu. |
| D-06 | Bản đầu hoàn thiện một section tại một viewport và một trạng thái cụ thể. Responsive thuộc mốc tiếp theo. |
| D-07 | Section vượt viewport vẫn được xuất với nhãn chụp một phần; chưa nghiệm thu toàn section bằng ảnh đó. |
| D-08 | Người dùng nghiệm thu bằng checklist và duyệt ảnh. Diff và chỉ số pixel là bằng chứng hỗ trợ. |
| D-09 | Extension tiếp tục dùng Manifest V3, JavaScript mô-đun, IndexedDB và Studio hiện tại. |
| D-10 | Hợp đồng dữ liệu có version, đọc được capture v1; capture đang dùng trong đối chiếu được bảo vệ khỏi dọn tự động. |
| D-11 | Tự quét nhẹ khi truy cập website do người dùng bật quyền; không autorun mọi site sau cài đặt. |
| D-12 | Observation motion là thao tác chủ động, mặc định 30 giây/tối đa 60 giây, có target/gaps/limits và Stop. |
| D-13 | Mỗi claim có evidence/tier measured, observed, inferred hoặc unknown; không phần trăm tin cậy chưa hiệu chỉnh. |
| D-14 | Media phân biệt CSS/intrinsic/frame dimensions; canvas không tự thành WebGL/Three.js, video cảnh 3D không tự thành scene realtime. |
| D-15 | Đề xuất local có version/assumptions/missingInputs; AI ngoài chỉ nhận gói do người dùng chủ động gửi. |
| D-16 | Không auto tải/quay video 4K/model, điều khiển trang hoặc hook MAIN/debugger trong nhánh A1/A2. |
| D-17 | Static review, MotionAssessment và responsive group có scope/cổng duyệt riêng; không auto duyệt từ pixel metric. |

## 2. Danh sách chương và thứ tự phụ thuộc

Các liên kết bên dưới mở SDD chi tiết. “Bản thảo” nghĩa là nội dung đã được viết để review, không có nghĩa là yêu cầu đã được code. Chương 03 là nguồn chuẩn protocol; chương 04 là nguồn chuẩn dữ liệu/lưu trữ; chương 10 là nguồn chuẩn thuật toán pixel.

| Chương | Nội dung và đầu ra cần chốt | Tệp | Phụ thuộc | Trạng thái tài liệu |
|---|---|---|---|---|
| 01 | Định nghĩa sản phẩm, hiện trạng, phạm vi hỗ trợ; tiêu chí capture dùng được, so sánh hợp lệ và bản dựng đạt yêu cầu | [01-product-and-success-criteria.md](01-product-and-success-criteria.md) | — | Bản thảo v0.3 |
| 02 | Luồng người dùng từ chọn vùng đến sửa; trạng thái chờ, hủy, lỗi và thử lại | [02-user-flow.md](02-user-flow.md) | 01 | Bản thảo v0.2 |
| 03 | Kiến trúc popup/content script/service worker/Studio, quyền và thông điệp, an toàn và vòng đời tác vụ | [03-architecture-and-permissions.md](03-architecture-and-permissions.md) | 01–02 | Bản thảo v0.5 |
| 04 | Capture, node, Asset, Comparison, ReviewReport; version, tương thích v1, lưu/xóa và bảo vệ dữ liệu đang dùng | [04-data-and-storage.md](04-data-and-storage.md) | 01–03 | Bản thảo v0.8 |
| 05 | Thu DOM/CSS, geometry, typography, pseudo-element và ancestor; mức hỗ trợ và dữ liệu thiếu | [05-dom-css-and-layout.md](05-dom-css-and-layout.md) | 01–04 | Bản thảo v0.2 |
| 06 | Screenshot đồng nhất với lần đo; readiness của font/ảnh, viewport, DPR, zoom, scroll, crop và nội dung động | [06-screenshot-and-consistency.md](06-screenshot-and-consistency.md) | 01–05 | Bản thảo v0.3 |
| 07 | Ảnh, SVG, font, URL tương đối, quyền, dung lượng; mapping tài nguyên và nguyên nhân thất bại | [07-assets-and-fonts.md](07-assets-and-fonts.md) | 01–06 | Bản thảo v0.2 |
| 08 | Replay an toàn và Studio kiểm tra ảnh, dữ liệu, tài nguyên, cảnh báo trước khi xuất | [08-replay-and-studio.md](08-replay-and-studio.md) | 01–07 | Bản thảo v0.2 |
| 09 | Hợp đồng ZIP, thư mục tài nguyên và brief React + TS + CSS; phân biệt số đo với suy luận | [09-ai-handoff.md](09-ai-handoff.md) | 01–08 | Bản thảo v0.2 |
| 10 | Ghép capture gốc/bản dựng, kiểm tra điều kiện, xem cạnh nhau, overlay và diff giữ tỷ lệ thực | [10-pairing-and-comparison.md](10-pairing-and-comparison.md) | 01–09 | Bản thảo v0.2 |
| 11 | Ghi lỗi, đánh dấu vùng, ưu tiên sửa, lưu lần đối chiếu và xuất brief sửa cho AI | [11-review-and-repair-loop.md](11-review-and-repair-loop.md) | 01–10 | v0.3, duyệt và hai vòng fixture đã qua Chromium |
| 12 | QA extension thật, regression, bằng chứng, nghiệm thu, hướng dẫn cài và phục hồi lỗi local | [12-qa-and-local-delivery.md](12-qa-and-local-delivery.md) | 01–11 | Bản thảo v0.2 |
| 13 | Gom cùng section ở nhiều viewport và trạng thái chụp riêng; bộ tham chiếu responsive | [13-responsive-and-states.md](13-responsive-and-states.md) | Hoàn thành mốc M3 | Bản thảo v0.3; triển khai M4 |
| 14 | Auto scan theo site, coverage, evidence tiers, hiệu năng và lifecycle | [14-page-design-analysis.md](14-page-design-analysis.md) | Nền 03–04, phối hợp 15–18 | Bản thảo v0.3; A1 |
| 15 | Video/media metadata, bằng chứng kích thước 4K và nguồn runtime/stream | [15-media-and-video-analysis.md](15-media-and-video-analysis.md) | 04, 14, 16 | Bản thảo v0.1; A1/A2 |
| 16 | CSS/WAAPI/keyframes/timing, bounded observation, scroll/hover và checkpoints | [16-animation-and-motion-observation.md](16-animation-and-motion-observation.md) | 03–04, 14–15 | Bản thảo v0.2; A1/A2 |
| 17 | CSS3D/canvas/WebGL/WebGPU/scene hints, attribution và giới hạn | [17-3d-and-renderer-analysis.md](17-3d-and-renderer-analysis.md) | 04, 14–16 | v0.3, có bằng chứng renderer và phạm vi A1/A2 |
| 18 | Local recommendations, analysis pack, MotionAssessment và temporal QA | [18-recommendations-and-motion-qa.md](18-recommendations-and-motion-qa.md) | 04, 09–12, 14–17 | v0.3, có QA local và biên nhận A3 theo mốc |

Hợp đồng legacy adapter: [Legacy CaptureView v1](contracts/legacy-capture-view-v1.md). Hợp đồng exact cho module A1 đầu tiên: [PageAnalysis v1](contracts/page-analysis-v1.md); [review matrix và ranh giới A1/A2](../workflow/reviews/A1-REV-001.md). Review tài liệu không đổi trạng thái runtime.

## 3. Các mốc thực hiện

| Mốc | Công việc | Điều kiện kết thúc |
|---|---|---|
| M0 — chốt nền tảng | Viết/review chương 01–04; ghi baseline và thử luồng prototype trong Chrome thật | Có phạm vi, luồng, trách nhiệm module và hợp đồng dữ liệu; kết quả thử browser được ghi đúng là đạt/thất bại/chưa xác minh |
| M1 — capture và bàn giao đáng tin cậy | Viết rồi triển khai chương 05–09 cùng kiểm thử liên quan | Gói của một section đủ ảnh, số đo, tài nguyên và giới hạn để AI dựng; lỗi thiếu dữ liệu được thể hiện rõ |
| M2 — vòng so và sửa | Viết rồi triển khai chương 10–11 | Ghép được bản gốc với bản dựng localhost; xác minh điều kiện, xem overlay/diff và xuất yêu cầu sửa |
| M3 — nghiệm thu bản đầu | Hoàn thiện chương 12 và chạy toàn luồng | Đạt checklist chương 01, có bằng chứng browser và review ảnh; lưu các giới hạn còn lại |
| M4 — responsive | Viết rồi triển khai chương 13 | Đối chiếu được cùng section theo từng viewport/trạng thái, sau khi M3 đã đạt |
| A1 — ưu tiên hiện tại | Auto page inventory, media/CSS/API animation/depth evidence và đề xuất local | Site policy/nguồn/unit/tier/coverage và budget có test; report đầu tiên dùng được không cần API AI |
| A2 — quan sát motion | Phiên chủ động, renderer hints, checkpoints và analysis pack | Không can thiệp trang; timestamp/gaps/resources/limitations và export đúng |
| A3 — nghiệm thu nhánh phân tích | Dựng localhost từ analysis pack, MotionAssessment có scope, QA negative/performance/browser | Người dùng duyệt mốc/đặc tính đã xem; không claim toàn timeline hoặc engine/source chưa xác minh |

**Thứ tự ưu tiên mới:** nền quyền/contracts 03–04 → A1 14–15 + phần discovery 16–17 + rules 18 → A2 observation/export → A3 QA. Có thể tiếp tục capture M1–M3 song song; A1 không chờ responsive M4. Viết đủ 18 chương chưa hoàn thành bất kỳ cổng runtime nào.

Kiểm thử đi cùng mỗi chương. Chương 12 tổng hợp bằng chứng và kiểm tra toàn luồng, không phải thời điểm bắt đầu QA.

## 4. Hiện trạng đã kiểm tra

- Mã nguồn 0.1.0 có picker, thu DOM/computed CSS/geometry, một số pseudo-element, ngữ cảnh ancestor, screenshot crop, nhúng tài nguyên theo quyền, replay tĩnh, Studio và ZIP.
- Chạy lại `node qa/test_integration.mjs` từ thư mục dự án ngày 2026-11-26: **11/11 đạt**. Báo cáo ở [qa/artifacts/integration-report.json](../../qa/artifacts/integration-report.json).
- Các kiểm tra dùng browser API doubles và kiểm tra ZIP bằng Python; chưa chứng minh DOM/layout, quyền Chrome thật, download thật hoặc độ giống hình ảnh.
- M2 đã triển khai ghép ảnh tĩnh, ReviewReport và vòng sửa. M4 đã kiểm Bộ tham chiếu qua sáu tổ hợp khung nhìn/trạng thái. A1–A3 đã triển khai quét, lưu phân tích, phiên quan sát, ảnh mốc, ZIP và đánh giá cặp mốc. [Bảng trạng thái triển khai](../workflow/TASKS.md)
- Chương 17–18 có ma trận ca renderer, quyền, ZIP và benchmark. Nghiệm thu A3 Xưởng Mực áp dụng cho mốc Vàng nghệ 220 ms, 1440 × 900 CSS px, zoom 100%. [Báo cáo chương 17–18](../workflow/tasks/CH17-18-ADDITIONAL-QA.md) · [Biên nhận A3](../workflow/tasks/A3-HANDOFF.md)
- Bản chụp v1 từ Studio có gói tài nguyên riêng, SHA-256 và ZIP chẩn đoán. MHTML tải riêng. Xem kết quả Chromium và các điều kiện nghiệm thu qua [task board](../workflow/TASKS.md).

## 5. Quy ước viết và sử dụng SDD

1. Dùng [_TEMPLATE.md](_TEMPLATE.md) cho từng chương; viết tiếng Việt, giữ tên API/type và ví dụ code bằng tiếng Anh.
2. Mỗi yêu cầu và test case có ID để chương sau dẫn chiếu; định nghĩa sản phẩm ở chương 01 là nguồn tham chiếu chung.
3. Phân biệt **hiện trạng**, **yêu cầu đích**, **bằng chứng kiểm tra** và **quyết định sản phẩm**. Việc tạo tài liệu không cập nhật trạng thái runtime thành đã triển khai.
4. Sau khi đặc tả một chương rõ ràng, triển khai theo phụ thuộc của mốc, kiểm tra và lưu kết quả. Không tự suy ra chủ sở hữu đã duyệt ảnh từ kết quả test.
5. Thay đổi phạm vi hoặc quyết định D-* phải được ghi vào lịch sử thay đổi của chương liên quan và cập nhật roadmap này.
6. Dùng [WF-01](../workflow/README.md) để đi qua W0–W9. Mỗi task có nguồn SDD, dependency, allowlist, acceptance/check plan và evidence; gặp lỗi phải ghi bug/resumeStage. Clean không xóa evidence hoặc dữ liệu người dùng. Task nền đổi thì đánh STALE phần phụ thuộc; PASS task không suy ra milestone/user acceptance.

Hợp đồng đích `Capture`, `Asset`, `Comparison`, `ReviewReport`, nhóm M4 `CaptureGroup` và nhánh A `PageAnalysis`, `Evidence`, `DesignFinding`, `RebuildRecommendation`, `ObservationSession`, `MotionAssessment` được định nghĩa tại chương 04. Chương 09 quy định snapshot pack, chương 10 quy định analysis, chương 11 quy định repair pack. Chương 01 chốt ý nghĩa và yêu cầu tối thiểu; chưa có API mới được triển khai bởi việc viết bộ SDD.

Quyền tùy chọn được xin từ thao tác người dùng theo [Chrome Permissions](https://developer.chrome.com/docs/extensions/reference/api/permissions). E2E dùng Chromium persistent context theo [Playwright Chrome extensions](https://playwright.dev/docs/chrome-extensions), đồng thời kiểm tra cài thủ công Chrome và checkpoint native permissions. Nguồn chính thức đã được đối chiếu khi viết chương 03/12; khi thay browser/Playwright major cần đối chiếu lại.

## 6. Mặc định kỹ thuật của bản thảo

- Capture mới schema v2 bất biến, resource theo SHA-256; v1 dùng adapter chỉ đọc, không đoán metadata thiếu.
- Protocol và job/lease ở chương 03, hợp đồng và retention ở chương 04; không để từng chương tự đặt tên message/field khác.
- Readiness 5 giây, node/message/asset/local budget ở chương 04–07; ZIP 128 MiB/2.000 entry ở chương 09; diff 8.000.000 pixel và recipe ở chương 10. Đây là chính sách thiết kế đích cần kiểm chứng khi triển khai, không phải quota Chrome hoặc thông số đã benchmark.
- Replay preview/export tự chứa và chặn mạng; file assets riêng để React sử dụng. Chụp thiếu ảnh có diagnostic pack riêng; integrity failure không được đổi nhãn để tiếp tục như dữ liệu hợp lệ.
- Comparison, report accepted và group revision giữ lịch sử; thay bằng chứng tạo phiên mới. Metric không tự duyệt.

Bộ 18 chương sẵn để review và chuyển thành công việc WORK-* theo hai nhánh. Ưu tiên hiện tại là A1→A2→A3 ở chương 14–18 sau nền 03–04; luồng capture/so/sửa tĩnh 05–12 vẫn giữ hợp đồng và responsive chương 13 sau M3. DB v3 bổ sung audit stores, không ghi đè Capture v1/v2 hoặc biến static review thành motion review.

Các mặc định mới: auto scan 5.000 node/200 style candidates; observation 50 target/10Hz/30–60s; JSON session 8 MiB, tối đa 3 PNG crop/8 MiB; analysis 1 MiB. Tất cả là budget thiết kế cần benchmark, chưa phải thông số đã được chứng minh. Xem chương 14–18 để biết nguồn evidence và giới hạn.


DATA003 đã có [repository contract](contracts/analysis-repository-v1.md) và [receipt61/61](../workflow/tasks/A1-DATA-003.md). Đây là nền lưu/đọc PageAnalysis bất biến; production Save và bảo vệ nguồn sau commit vẫn chờ DATA004, detector/UI A1 chưa hoàn tất.
