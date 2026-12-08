# Task board — Skills IT

| Thuộc tính | Giá trị |
|---|---|
| Cập nhật | 2026-12-07, Asia/Bangkok |
| Workflow | [WF-01](README.md) |
| Nguồn hiện hành | Báo cáo triển khai và kiểm tra tại [EXECUTION_LOG](EXECUTION_LOG.md) |
| Current stage | INFISICAL-SECURITY-GUIDANCE-001 at W2; Spec Kit Specify/Clarify/Plan/Tasks/Analyze complete, W3 blocked pending Security Gate 4 user PASS. |
| Runtime mới trong đợt này | Kiểm kê và lưu phân tích, quan sát chuyển động, marker/PNG, gói phân tích và so cặp mốc. |
| Kết quả bàn giao | [A3 Xưởng Mực](tasks/A3-HANDOFF.md) có gói đã duyệt, biên nhận và hai gói cài/mã nguồn. |

Board này triển khai thứ tự trong [roadmap](../sdd/README.md). DRAFT/WAITING_DEPENDENCY là kế hoạch, không phải công việc đã làm. Mỗi task khi được mở phải có card theo [_TASK_TEMPLATE](_TASK_TEMPLATE.md), hoặc đầy đủ trường tương đương trong nhật ký. Owner và allowlist cụ thể được chốt ở W2 trước sửa code.

## 1. Việc đang làm

| Task | Phạm vi | Phụ thuộc | Acceptance / evidence | Status |
|---|---|---|---|---|
| [INFISICAL-SECURITY-GUIDANCE-001](tasks/INFISICAL-SECURITY-GUIDANCE-001.md) | Extend the existing security skill with scoped Infisical guidance and one English eval case; documentation/evals only | Parent integration Gate 0 v2 PASS, Gate 2 PASS; Security Gate 4 user PASS before implementation | SDD `specs/007-infisical-security-guidance/`; spec verifier PASS, 8 REQ/5 SC, 5 tasks, Analyze clean after approved refinements | IN_PROGRESS — W2; implementation BLOCKED pending Gate 4 |

| [SKILL-CONTENT-ENGLISH-001](tasks/SKILL-CONTENT-ENGLISH-001.md) | Đảm bảo nội dung của sáu skill đã viết và bộ eval tương ứng đều bằng tiếng Anh | Không | 12 file đã review; 5 eval suite được dịch; JSON, language scan và diff check PASS | PASS — W9; behavior benchmark NOT_RUN |
| [SCIENTIFIC-ALGORITHM-SKILLS-001](tasks/SCIENTIFIC-ALGORITHM-SKILLS-001.md) | Thêm bốn specialist cho tìm nguồn, review phương pháp, chuyển thuật toán thành code và kiểm chứng model; đồng bộ routing | Không | SDD `specs/006-scientific-algorithm-skills/`; 13 FR, 6 SC, 8 acceptance scenarios; 16 eval cases; static checks PASS | PASS — W9; behavior benchmark, app tests and empirical validation NOT_RUN |
| [FLUTTER-MOBILE-SKILLS-001](tasks/FLUTTER-MOBILE-SKILLS-001.md) | Thêm specialist Flutter developer và mobile QA; đồng bộ dispatcher, role chain và routing matrix | Không | SDD `specs/005-flutter-mobile-skills/`; 7 FR, 4 SC, 6 acceptance scenarios; 8 eval cases; static links/routing/JSON checks PASS | PASS — W9; Flutter app/device tests and behavior benchmark NOT_RUN |
| [CHROME-DEVTOOLS-MCP-001](tasks/CHROME-DEVTOOLS-MCP-001.md) | Tích hợp Chrome DevTools MCP chính thức như executor live tùy chọn; giữ nguyên `rebuild_lens` artifacts; chỉ docs/evals | Frontend specialist, MCP Skills IT hiện có | SDD `specs/004-chrome-devtools-mcp/`; 8 FR, 5 SC; privacy profile và opt-out flags; CDM-C01–C05 | PASS — W9; behavior benchmark/live smoke test NOT_RUN |
| [SPECKIT-SETUP-001](tasks/SPECKIT-SETUP-001.md) | Khởi tạo GitHub Spec Kit SDD cho Skills IT theo official existing-project flow | DEV-ORCHESTRATOR-SPECKIT-001 PASS; user authorization cho baseline/setup | Baseline `51180a3d`; Spec Kit 1.3.2 Copilot init; constitution and generated files reviewed; C01–C05 PASS | PASS — W9 |
| [DEV-ORCHESTRATOR-SDD-001](tasks/DEV-ORCHESTRATOR-SDD-001.md) | Xác minh và hoàn tất điều phối Spec Kit SDD theo stage, readiness gate và recovery | SPECKIT-SETUP-001 C01–C05 PASS; DEV-ORCHESTRATOR-SPECKIT-001 PASS | Feature SDD `specs/001-mandatory-stage-orchestration/`; 11 FR, 5 SC; 7/7 tasks and artifact convergence PASS; behavior benchmark NOT_RUN | PASS — W9 |
| [DEV-ORCHESTRATOR-SPECKIT-001](tasks/DEV-ORCHESTRATOR-SPECKIT-001.md) | Bắt buộc Spec Kit SDD theo stage; không fallback; điều phối tiếp tục và không dừng cụt | DEV-ORCHESTRATOR-RESUME-001 PASS; AGENT-COMPANY-OS-MERGE-001 PASS | Official phases/review, readiness, bootstrap blocker; 12 evals/49 expectations; 5/5 hashes. Repo setup tách riêng | PASS — policy W9 |
| [AGENT-COMPANY-OS-MERGE-001](tasks/AGENT-COMPANY-OS-MERGE-001.md) | Hợp nhất governance/role routing Agent Company OS vào WF-01; thêm UI/UX và integration roles | DEV-ROLE-SKILLS-001 PASS; ROLE-SPECIALIST-NAMES-001 PASS | WF-01/role routing thống nhất; hai role mới và evals được bổ sung; 4/4 acceptance đạt; benchmark hành vi chưa chạy | PASS — W9 |
| [AGENT-COMPANY-SDD-ALIGN-001](tasks/AGENT-COMPANY-SDD-ALIGN-001.md) | Đồng bộ BA và role routing local với Spec Kit SDD bắt buộc; không sửa upstream | AGENT-COMPANY-OS-MERGE-001 PASS; DEV-ORCHESTRATOR-SDD-001 PASS | BA contract/evals và routing nêu Spec Kit ownership/readiness; 4/4 checks đạt; behavior benchmark NOT_RUN | PASS — W9 |
| [AGENT-COMPANY-AUTONOMY-001](tasks/AGENT-COMPANY-AUTONOMY-001.md) | Tự điều phối qua technical gates; không chờ user duyệt từng bước | AGENT-COMPANY-SDD-ALIGN-001 PASS; DEV-ORCHESTRATOR-SDD-001 PASS | Auto-advance/recovery policy và 2 eval cases; static checks đạt; behavior benchmark NOT_RUN | PASS — W9 |
| [ROLE-SPECIALIST-NAMES-001](tasks/ROLE-SPECIALIST-NAMES-001.md) | Đổi tên đầy đủ ba skill chuyên môn và đồng bộ frontmatter, evals, routing cùng references | DEV-ROLE-SKILLS-001 PASS | 3/3 name/eval suites đạt; references resolve; behavior benchmark chưa chạy | PASS — W9 |
| [IT-SKILLS-BRAND-RENAME-002](tasks/IT-SKILLS-BRAND-RENAME-002.md) | Đổi tên folder cha và branding hiển thị thành Skills IT; giữ technical identifiers | IT-SKILLS-RENAME-001 PASS | Branding/static checks đạt; outer folder còn bị khóa và chưa đổi tên | BLOCKED — W5 |
| [IT-SKILLS-RENAME-001](tasks/IT-SKILLS-RENAME-001.md) | Đổi tên gói thành `skills-it`, bỏ hai demo đã xác nhận và cập nhật đường dẫn vận hành | Không | Rename/remove và source checks đạt; M3 evidence được task lịch sử dẫn tới không có trong `qa/artifacts` | PASS — workspace organization |
| [DEV-ORCHESTRATOR-ERROR-LEARNING-001](tasks/DEV-ORCHESTRATOR-ERROR-LEARNING-001.md) | Ghi lỗi người dùng phát hiện vào bug register, giao đúng role và thêm cách chống tái diễn | DEV-ORCHESTRATOR-RESUME-001 PASS; `_BUG_TEMPLATE.md` | BUGS.md + bug card, owner/status/resume/regression rõ; 7 evals/27 expectations; behavior benchmark chưa chạy | PASS — quy trình |
| [DEV-ORCHESTRATOR-RESUME-001](tasks/DEV-ORCHESTRATOR-RESUME-001.md) | Bắt buộc agent tuân thủ hướng dẫn/WF-01 và resume đúng task sau compaction | DEV-ROLE-SKILLS-001 PASS | Dispatch/recovery contract; 5 evals hợp lệ; behavior benchmark chưa chạy | PASS — quy trình |
| [DEV-ROLE-SKILLS-001](tasks/DEV-ROLE-SKILLS-001.md) | Thêm bộ skill theo role dev, BA → SDD và dispatcher/orchestrator; giữ nguyên skill chuyên môn hiện có | WF-01; SKILL-EVALS-001 PASS | 9 role folders, 27 eval cases/104 expectations; links/routing hợp lệ; benchmark behavior chưa chạy | PASS — bộ role/eval |
| [SKILL-EVALS-001](tasks/SKILL-EVALS-001.md) | Tạo bộ eval hồi quy cho năm skill hiện có; chỉ sửa tài liệu và eval JSON | WF-01; năm SKILL.md hiện hành | 5 JSON hợp lệ, 15 ca, 55 expectations; benchmark hành vi chưa chạy | PASS — định nghĩa eval |
| WF-DOC-001 | Tạo workflow, failure routing, mẫu task/bug, board và chỉ dẫn repo; nối SDD | Yêu cầu người dùng hiện tại | Workflow có đường quay lại theo nguyên nhân, task nền không bị bỏ qua, link/ID/dependency hợp lệ; chỉ đổi docs | PASS |
| [M1-REPLAY-FIDELITY](tasks/M1-REPLAY-FIDELITY.md) | Tự nhúng ảnh/font cùng nguồn, blob, ảnh local đã xác minh; giữ body/rem và làm rõ scale | M1 legacy pack, screenshot fence, pixel engine | 7 ca native PNG đạt 99,53–99,97% pixel khớp, 5 checks policy; ZIP 8/8 và Node 11 + 5 golden | PASS kỹ thuật trong fixture; người dùng chưa duyệt |
| [M1-READINESS](tasks/M1-READINESS.md) | Cửa sổ quan sát font, ảnh và DOM đến hậu kiểm screenshot | M1 screenshot fence và legacy pack | 9/9 Chromium, kèm ZIP 8/8 và replay fidelity 7/7 | PASS kỹ thuật trong fixture |
| [M1-CAPTURE-V2](tasks/M1-CAPTURE-V2.md) | Snapshot có SHA-256, Blob cùng giao dịch, môi trường, nhúng dẫn xuất và lease theo phiên | M1 readiness, legacy pack, DATA004 | 15/15 Chromium cho capture/ZIP v1 và v2, replay fidelity 7/7 | PASS kỹ thuật trong fixture |
| [M2-STATIC-PAIR](tasks/M2-STATIC-PAIR.md) | Ghép ảnh gốc/bản dựng, lưu cặp bất biến, kiểm điều kiện, overlay và diff | Capture v2, M2-PIXELS | 5 nhóm Chromium, 5 golden pixel và 1 ca overlay | PASS kỹ thuật trong fixture |
| [M2-REPAIR-PACK](tasks/M2-REPAIR-PACK.md) | Khoanh vùng CSS, báo cáo theo phiên bản và ZIP từ nguồn xác minh lại | M2-STATIC-PAIR | 4 nhóm Chromium, ZIP 8/6 tệp và 50/100/200% | PASS kỹ thuật trong fixture |
| [M2-REVIEW-LOOP](tasks/M2-REVIEW-LOOP.md) | Duyệt checklist gắn đúng phiên bản và kiểm hai vòng sửa | M2-REPAIR-PACK | 4 nhóm Chromium, 3 cặp snapshot, hai vòng React/TS/CSS localhost | PASS kỹ thuật trong fixture |
| [M3-XUONG-MUC-REVIEW](tasks/M3-XUONG-MUC-REVIEW.md) | Dựng và đối chiếu Xưởng Mực, kiểm gói cài local | M2-REVIEW-LOOP | 4 cặp Capture v2, 0 pixel sai khác, kiểm gói sạch và xác nhận của người dùng | USER_ACCEPTED trong phạm vi bốn cặp |
| [M3-CHROME-TOOLBAR](tasks/M3-CHROME-TOOLBAR.md) | Kiểm gói bàn giao qua toolbar, activeTab, ZIP và restart | M3-XUONG-MUC-REVIEW | Chrome 158 đạt 6/6; cặp bổ sung tại 768 × 1024 đạt 0 pixel sai khác | PASS kỹ thuật |
| [M3-CHROME-OPTIONAL-PERMISSION](tasks/M3-CHROME-OPTIONAL-PERMISSION.md) | Kiểm quyền website loopback ở đúng gói local | M3-CHROME-TOOLBAR | Hộp thoại native Deny/Allow, API thu hồi và dọn đăng ký content script | PASS kỹ thuật |
| [M4-CAPTURE-GROUP](tasks/M4-CAPTURE-GROUP.md) | Repository nhóm lưu revision và bảo vệ nguồn | M3-XUONG-MUC-REVIEW | 5 nhóm Chromium, lưu cạnh tranh và bảo vệ ref qua prune/GC | PASS kỹ thuật |
| [M4-GROUP-STUDIO](tasks/M4-GROUP-STUDIO.md) | Tạo, sửa và mở lịch sử bộ tham chiếu trong Studio | M4-CAPTURE-GROUP | 4 nhóm Chromium, ảnh editor và ma trận desktop/mobile | PASS kỹ thuật |
| [M4-GROUP-REVIEW](tasks/M4-GROUP-REVIEW.md) | Ghép cặp, lựa chọn báo cáo và kết luận duyệt theo phiên bản | M4-GROUP-STUDIO, M2-STATIC-PAIR, M2-REVIEW-LOOP | 4 nhóm Chromium, ảnh ma trận 1440/768/390 px | PASS kỹ thuật |
| [M4-GROUP-PACK](tasks/M4-GROUP-PACK.md) | ZIP đúng phiên bản, chọn mục và brief tái dựng | M4-GROUP-STUDIO, M1-CAPTURE-V2 | 4 nhóm Chromium, 2 ZIP mẫu và kiểm ngưỡng byte/entry | PASS kỹ thuật |
| [M4-RESPONSIVE-QA](tasks/M4-RESPONSIVE-QA.md) | Kiểm sáu mục theo ba viewport và hai trạng thái | M4-GROUP-PACK, M4-GROUP-REVIEW | 6 cặp khớp pixel, một vòng sửa và ZIP | PASS kỹ thuật |
| [CAPTURE-BROWSER-ZOOM](tasks/CAPTURE-BROWSER-ZOOM.md) | Crop sát biên ở zoom phân số, tương thích ảnh cũ | M1-CAPTURE-V2, M2-STATIC-PAIR, M3-CHROME-TOOLBAR | Chrome/Edge 100% và 125%, Chromium DPR 2 | PASS kỹ thuật |
| [A2-VIDEO-SOURCE-EVENTS](tasks/A2-VIDEO-SOURCE-EVENTS.md) | Timeline sự kiện và đổi nguồn video | A2-VIDEO-FRAMES | J13 chuyển 720p → UHD, Studio, ZIP | PASS kỹ thuật với file local |
| [A2-VIDEO-ADAPTIVE-QA](tasks/A2-VIDEO-ADAPTIVE-QA.md) | Kiểm đổi độ phân giải trong một stream MediaSource | A2-VIDEO-SOURCE-EVENTS | J15 có hai kích thước frame và một source ordinal | PASS kỹ thuật trong fixture |
| [A2-STREAM-PLAYERS-QA](tasks/A2-STREAM-PLAYERS-QA.md) | Kiểm HLS/DASH và đổi rendition qua ABR | A2-VIDEO-ADAPTIVE-QA | hai player local đo 360p → 720p | PASS kỹ thuật trong fixture |
| [A2-OBS-LIFECYCLE-QA](tasks/A2-OBS-LIFECYCLE-QA.md) | Tab ẩn thật và benchmark | A2-OBS-CORE, A2-OBS-JOURNAL | 4/4 Chromium, 50 target/60 s | PASS kỹ thuật |
| [A2-RENDERER-QA](tasks/A2-RENDERER-QA.md) | Scanner thụ động và hai mốc canvas | A1-SCAN-001, A2-CHECKPOINT | C10 0/7 probe, J14 hash và ZIP | PASS kỹ thuật trong fixture |
| [A2-RENDERER-BOUNDARIES](tasks/A2-RENDERER-BOUNDARIES.md) | OffscreenCanvas worker, iframe và shadow DOM | A2-RENDERER-QA | Chromium giữ một main canvas, bốn ranh giới và renderer chưa xác định | PASS kỹ thuật trong fixture |
| [A3-HANDOFF](tasks/A3-HANDOFF.md) | ZIP đánh giá, sửa bất biến và bàn giao bản dựng | A3-REVIEW, A2-CHECKPOINT | J16, Xưởng Mực mốc 220 ms, gói cài và build sạch | PASS kỹ thuật, USER_ACCEPTED đúng phạm vi |
| [MIXED-DASHBOARD](tasks/MIXED-DASHBOARD.md) | Tái dựng dashboard Trạm Xưởng, chart, Canvas 2D và cảnh WebGL tương tác | M1–M2, M4, A2/A3 | 4 kịch bản, 3 cặp ảnh tham khảo, một gói xuất 2 ảnh mốc. Studio hướng dẫn khi ảnh tĩnh có nội dung động. | PASS kỹ thuật trên fixture. Kiểm trang mới và pilot còn mở |
| [EXTERNAL-CANVAS-CHART](tasks/EXTERNAL-CANVAS-CHART.md) | Capture v2 vùng Canvas từ trang HTTPS, chart chỉnh dữ liệu, hướng dẫn Canvas trong brief | M1–M2, MIXED-DASHBOARD | 2 viewport, 7 giá trị, hover/reset, 2 cặp tham khảo, ZIP cài sạch | PASS phạm vi ca ngoài |
| [EXTERNAL-WEBGL](tasks/EXTERNAL-WEBGL.md) | Tái dựng Utah Teapot có camera tương tác và hướng dẫn ghi trạng thái trong Studio | A2-CHECKPOINT, A3-REVIEW, EXTERNAL-CANVAS-CHART | 6 PNG, 3 cặp mốc, so vùng cảnh, trình xem responsive, nút bàn phím và gói cài sạch | PASS kỹ thuật ca ngoài. Pilot còn mở |
| [PUBLIC-WEB-MATRIX](tasks/PUBLIC-WEB-MATRIX.md) | Kiểm website công khai thuộc nhiều nhóm trong browser | Capture v2, ZIP, A1, hai ca dựng ngoài fixture | 15 ca, 12 URL, 14 ZIP và replay offline | 12 PASS, 3 LIMITED, đã ghi cách tái hiện |
| [PUBLIC-WEB-REMEDIATION](tasks/PUBLIC-WEB-REMEDIATION.md) | Xử lý báo lỗi kích thước vùng, cuộn khi chụp form và dịch chuyển thẻ sản phẩm | PUBLIC-WEB-MATRIX, Capture v2 | Fixture biên và ca đỏ, 5/5 mỗi nhóm, ma trận 15/15, ZIP và replay offline | PASS kỹ thuật đúng phạm vi. Gói local đã kiểm |
| [PUBLIC-WEB-HOLDOUT](tasks/PUBLIC-WEB-HOLDOUT.md) | Kiểm độ phủ trên trang mới, thử lại thao tác chọn và chạy toolbar mặc định | PUBLIC-WEB-REMEDIATION | 72 lượt chính, 31 lượt bổ sung, 59 replay offline | Đã đo. Điểm nghẽn chính là chọn vùng cha |
| [PICKER-PARENT](tasks/PICKER-PARENT.md) | Dùng phím chọn phần tử cha/con và kiểm lại ca không chọn trực tiếp được | PUBLIC-WEB-HOLDOUT, Capture v2 | 12 ca chọn đúng, 10 PNG, 2 giới hạn, 4 ca toolbar | PASS kỹ thuật, pilot còn mở |
| [PICKER-RECOVERY](tasks/PICKER-RECOVERY.md) | Báo độ phủ trước khi chụp, chọn lại tại chỗ, sửa click nhầm liên kết | PICKER-PARENT, PUBLIC-WEB-REMEDIATION | 72 ca, 12 lượt chọn lại, 8 ca toolbar và 81 replay offline | PASS kỹ thuật, pilot còn mở |
| [PUBLIC-WEB-PRACTICE](tasks/PUBLIC-WEB-PRACTICE.md) | Tự động mở, chọn, chụp, xuất ZIP và kiểm replay trên demo công khai | PICKER-RECOVERY, Capture Pack | 71 URL, 212 lượt, 108 ZIP offline, 57 phép kiểm renderer | PASS bộ chạy, replay WebGL/3D còn vấn đề |
| [DIFFICULT-WEB-REFERENCES](tasks/DIFFICULT-WEB-REFERENCES.md) | Thu thập nguồn WebGL, WebGPU, bản đồ và UI có thao tác trước/sau | PUBLIC-WEB-PRACTICE, PICKER-RECOVERY | 62 URL, 181 lượt, 87 PNG và 115 ZIP offline | PASS bộ tham chiếu, còn lỗi replay renderer |
| [REFERENCE-REPLAY-FALLBACK](tasks/REFERENCE-REPLAY-FALLBACK.md) | Khôi phục nội dung nhìn thấy trong replay ZIP độc lập bằng ảnh đã xác minh, kèm HTML cấu trúc | DIFFICULT-WEB-REFERENCES, Capture Pack | 25 ca cũ, 6 đối chứng, 16 ca live, Capture Pack và Group Pack | PASS kỹ thuật ảnh dự phòng |
| [STUDIO-REFERENCE-REPLAY](tasks/STUDIO-REFERENCE-REPLAY.md) | Hiện ảnh dự phòng và chuyển sang HTML cấu trúc trong Studio | REFERENCE-REPLAY-FALLBACK, Capture v2 | 5 nhóm fixture, 4 ca toolbar Chrome/Edge, cặp ảnh 390 px | PASS kỹ thuật |
| [REBUILD-BRIEF-MEASUREMENTS](tasks/REBUILD-BRIEF-MEASUREMENTS.md) | Ghi số đo từng node, liên kết CSS và tài nguyên ngay trong rebuild.md | Capture v2, Capture Pack, Group Pack | Nav 300/272 px, 7 ZIP live, 626 node và 115.733 giá trị CSS khớp | PASS kỹ thuật |

Nhật ký và kết quả thực tế ở [EXECUTION_LOG](EXECUTION_LOG.md). Không dùng PASS của task tài liệu để đổi trạng thái triển khai 18 SDD.

## 2. A1 — các task nhỏ theo phụ thuộc

Các task dưới đây được tách theo W0–W2. Kết quả A1 tích hợp dựa trên Chromium và fixture. Phụ thuộc là cạnh bắt buộc. Một nhóm WORK có thể sinh nhiều task.

| Task | Một đầu ra chính / scope dự kiến | Phụ thuộc | Acceptance tối thiểu và SDD/TC nguồn | Status |
|---|---|---|---|---|
| A1-REV-001 | Review luồng A1 và chốt phạm vi contracts/policy/analysis; ma trận REQ→task→check | WF-DOC-001 | Review 03–04/14–18, phân biệt hiện có/đích, xử lý mâu thuẫn ảnh hưởng A1; đọc runtime; chưa code | PASS |
| A1-DATA-001 | Validator/public projection/tagged codec/hash cho PageAnalysis và refs | A1-REV-001 | Fixture hợp lệ/sai schema, nonfinite/URL nhạy cảm, hash ổn định; 04-WORK-01/06, 04-TC-01/10/11 | PASS |
| A1-DATA-002 | Nâng cấu trúc IndexedDB từ v1 qua nền v2 tới v3, giữ adapter đọc v1 | A1-REV-001, A1-DATA-001 | DB thật/profile fixture giữ capture cũ, đủ stores/index, không tự viết lại capture; 04-WORK-02/07, 04-TC-10 | PASS |
| A1-PROTO-001 | Audit envelope/sender/token/job/receipt boundary và request idempotency | A1-DATA-001, A1-DATA-002 | Sai sender/origin/token/type bị từ chối, restart không tạo commit trùng; 03-WORK-01/02/05 và §3.3 | PASS foundation; xem child receipts |
| [A1-DATA-003](tasks/A1-DATA-003.md) | Repository save/get/list audit records bất biến và validate refs cùng transaction | A1-PROTO-001 | Source/hash phải tồn tại; trusted worker cấp ID/hash, repository verify bất biến; lỗi transaction không để record mồ côi; 04-WORK-08, 04-TC-10/13 | PASS:61 checks, repository primitive |
| [A1-DATA-004](tasks/A1-DATA-004.md) | Retention/delete/quota/GC theo schema hiện hành, bảo vệ nguồn có tham chiếu | A1-DATA-003 | Chặn xóa nguồn, race GC/commit, quota metadata và Blob, 04-WORK-03/08 và 04-TC-12 | PASS: GUARDS45/45, QUOTA-GC13/13. A2/M adapters còn mở. |
| A1-SITE-001 | SitePolicy exact-origin, chuẩn hóa URL và lưu bật/tắt | A1-REV-001 | Scheme/subdomain/port không bị lẫn; policy chưa bật không autorun; 14-WORK-01, 14-TC-01/02 | PASS |
| [A1-SITE-002](tasks/A1-SITE-002.md) | UI click xin quyền, grant/deny và commit policy đúng kết quả | A1-SITE-001, A1-PROTO-001 | Chrome thật grant/deny, giải thích phạm vi host, giữ policy khi deny, 14-TC-01/02 | PASS: 13 tự động, 3 native grant, 2 native denial |
| [A1-SITE-003](tasks/A1-SITE-003.md) | Register content script, HELLO guard và inject idempotent | A1-SITE-002 | Exact origin/main frame, restart/reload không nạp trùng, 03-WORK-05 và 14-TC-02/03 | PASS: 8 native Chromium |
| [A1-SITE-004](tasks/A1-SITE-004.md) | Disable/revoke/navigation teardown và restart reconciliation | A1-SITE-003 | Unregister kèm cleanup script đã inject; 14-TC-01/03/05 | PASS: 4/4 native, gồm revoke và BFCache |
| [A1-SCAN-001](tasks/A1-SCAN-001.md) | Inventory giới hạn, coverage, generation và stale/rescan | A1-SITE-004 | Budget 5.000/200, CPU/wall, debounce, boundary/partial và quyền | PASS các ca collector và worker fixture |
| A1-LAYOUT-001 | Layout/typography facts theo style whitelist, rect và region refs | A1-SCAN-001, A1-DATA-001 | Flex/grid/font/geometry trong ngân sách 200 style nodes | PASS fixture |
| A1-MEDIA-001 | Metadata video và phân loại kích thước theo bằng chứng | A1-SCAN-001, A1-DATA-001 | Tách CSS 4K khỏi video 4K đo từ kích thước nguồn | PASS fixture 720p/UHD |
| A1-MOTION-001 | Discovery CSS/WAAPI/keyframes/timing | A1-SCAN-001, A1-DATA-001 | Tách dữ kiện quan sát, giá trị đặc biệt và phần chưa biết | PASS fixture |
| A1-DEPTH-001 | CSS depth/canvas presence và hints có giới hạn | A1-SCAN-001, A1-DATA-001 | Giữ canvas/engine chưa xác định đúng tier | PASS fixture |
| [A1-RULE-001](tasks/A1-RULE-001.md) | Đề xuất local deterministic có evidence refs | A1-LAYOUT-001, A1-MEDIA-001, A1-MOTION-001, A1-DEPTH-001 | Cùng input/version cho kết quả ổn định | PASS fixture |
| [A1-VIEW-001](tasks/A1-VIEW-SAVE.md) | Studio analysis view và ephemeral lifecycle | A1-RULE-001, A1-PROTO-001 | Tier/coverage/limits và quota | PASS Studio 8/8 dùng chung với Save |
| [A1-SAVE-001](tasks/A1-VIEW-SAVE.md) | Lưu thủ công và mở lại từ lịch sử | A1-VIEW-001, A1-DATA-004 | Retention và read-back sau restart | PASS Studio 8/8 dùng chung với View |
| [A1-QA-001](tasks/A1-QA-001.md) | Kiểm tra A1 toàn luồng trên fixture và Chrome thật | A1-SAVE-001 | Grant/deny, revoke, restart và benchmark | PASS fixture, 24 lượt benchmark |

A1-DATA-002 tạo cấu trúc store cần dùng, không tự bao gồm toàn bộ tính năng Comparison/ReviewReport/Group của nhánh M. A1-PROTO-001 chỉ chốt phần job/protocol dùng ở A1; observation chunk/checkpoint là A2. Retention phải hiểu refs của các type đã khai báo dù UI tương ứng chưa có.

Scope file dự kiến: data/protocol qua `extension/db.js`, `extension/background.js` và module mới được chốt W2; site UI qua popup/manifest; scanner/detector qua content module mới; view qua Studio. Đây chưa phải allowlist được phép sửa của từng task. Mỗi task phải thu hẹp danh sách trước W3.

## A1-PROTO-001 child tasks — W2 refined

Parent chỉ PASS khi ENVELOPE/JOBS/CONTROL/DISPATCH/GUARD/RUNTIME đều PASS. Tách dependency theo hành vi thật, không bỏ gate database:

| Child | Scope | Dependencies | Status |
|---|---|---|---|
| [ENVELOPE](tasks/A1-PROTO-001-ENVELOPE.md) | Closed requests/senderclassification/errors/hash thuần | DATA001 PASS | PASS |
| [JOBS](tasks/A1-PROTO-001-JOBS.md) | Atomic durablejobs/receipts/publicprojection | DATA002, ENVELOPE | PASS:44 native IDB checks |
| [CONTROL](tasks/A1-PROTO-001-CONTROL.md) | Session grants/generation/leases/recovery | JOBS, ENVELOPE, DATA001 PASS | PASS:CORE52 + SESSION27 |
| [DISPATCH](tasks/A1-PROTO-001-DISPATCH.md) | Audit routing thuần theo controller interface | ENVELOPE PASS | PASS:15 Node checks |
| [GUARD](tasks/A1-PROTO-001-GUARD.md) | Chrome source identity adapter | ENVELOPE, SITE001, QA-INFRA PASS | PASS:41 checks,11 native |
| [RUNTIME](tasks/A1-PROTO-001-RUNTIME.md) | Background/controller/real MessageSender/restart wiring | GUARD, DISPATCH, JOBS, CONTROL | PASS:33 checks,27native +3DI +3infra |

## QA prerequisites chạy độc lập

| Task | Scope | Status / evidence |
|---|---|---|
| [QA-INFRA-001](tasks/QA-INFRA-001.md) | Persistent Chromium helper, extension load/popup và legacy browser harness | PASS:13wrapper +36legacy assertions; không A1-QA |
| [QA-FIXTURE-A1-001](tasks/QA-FIXTURE-A1-001.md) | Synthetic native layout/media/motion/depth/budget ground truth | PASS:19assertions,720p/UHD decodedbytes thật; không productiondetector |
| [QA-SENDER-A1-001](tasks/QA-SENDER-A1-001.md) | Raw native MessageSender classification preflight qua testobserver | PASS:8native+cleanup; không productionrouting/CSP |

## 3. Tiến độ sau A1

| Nhóm | Evidence và phần đang mở |
|---|---|
| [A2-OBS](tasks/A2-OBS-RUNTIME.md) | Start/pause/resume/stop/save và journal qua worker restart đã chạy. [Chuyển nguồn video](tasks/A2-VIDEO-SOURCE-EVENTS.md), [MediaSource](tasks/A2-VIDEO-ADAPTIVE-QA.md) và [tab ẩn/benchmark](tasks/A2-OBS-LIFECYCLE-QA.md) đã kiểm fixture. |
| [A2-CHECKPOINT và A2-EXPORT](tasks/A2-CHECKPOINT.md) | PNG crop, marker và analysis/session ZIP đã qua fixture Chromium. |
| [A2-RENDERER](tasks/A2-RENDERER-QA.md) | Chọn canvas trong phiên, ảnh mốc có hash khác khi pixel đổi. Fixture và detector thụ động đã kiểm, engine vẫn unknown. |
| [A3-REVIEW](tasks/A3-REVIEW.md) | Cặp mốc và lưu assessment bất biến đã chạy. [A3 Xưởng Mực](tasks/A3-HANDOFF.md) có gói đã duyệt cùng bản dựng localhost, phạm vi Vàng nghệ 220 ms. |
| [M1](tasks/M1-CAPTURE-V2.md) | Capture v2, ZIP v1/v2, readiness và lease screenshot đã kiểm trên Chromium. |
| [M2](tasks/M2-REVIEW-LOOP.md) | Ghép cặp tĩnh, gói sửa, duyệt bản dựng và hai vòng sửa đã kiểm trên fixture. |
| [M3](tasks/M3-XUONG-MUC-REVIEW.md) | Đã được người dùng duyệt trong phạm vi bốn cặp Xưởng Mực. Có bằng chứng gói local, toolbar, ZIP và quyền website loopback trên Chrome. |
| [M4](tasks/M4-RESPONSIVE-PLAN.md) | Repository, Studio, ghép cặp, ZIP và sáu tổ hợp Xưởng Mực đã đạt kiểm kỹ thuật. |

Không coi “A1-QA PASS” là M3 PASS hoặc A3 accepted-scoped. Nhánh khác chỉ chạy song song khi không phụ thuộc nguồn đang FAIL/STALE.

## 4. Card và nguồn review đang dùng

- [DEV-ORCHESTRATOR-ERROR-LEARNING-001](tasks/DEV-ORCHESTRATOR-ERROR-LEARNING-001.md). Ghi nhận lỗi người dùng phát hiện, phân công owner và hồi quy chống tái diễn.
- [DEV-ORCHESTRATOR-RESUME-001](tasks/DEV-ORCHESTRATOR-RESUME-001.md). Bắt buộc agent đọc hướng dẫn dự án và khôi phục đúng stage sau compaction.
- [DEV-ROLE-SKILLS-001](tasks/DEV-ROLE-SKILLS-001.md). Bộ role developer mới, gồm BA/SDD và dispatcher trung tâm.
- [SKILL-EVALS-001](tasks/SKILL-EVALS-001.md). Eval hồi quy cho năm skill cốt lõi trong `skills/`.
- [CLEANUP-ANIMEJS-LAYOUT](tasks/CLEANUP-ANIMEJS-LAYOUT.md). Dọn các dự án thử và QA. [Bản animejs.com đang giữ](../../animejs-site-local/README.md)
- [ANIMEJS-SITE-LOCAL](tasks/ANIMEJS-SITE-LOCAL.md). Các luồng frontend công khai tại cổng 4190. [Quy trình dùng lại](../../skills/frontend-reconstruction-specialist/references/local-frontend-rebuild.md)
- [REBUILD-LENS-3D-SKILL](tasks/REBUILD-LENS-3D-SKILL.md). Bóc tài sản 3D, chẩn đoán bề mặt, render và motion. Có quy trình kiểm cụm tháo lắp và thu ảnh nhiều góc để dựng livery. [Skill 3D](../../skills/3d-reconstruction-specialist/SKILL.md)
- [FP04RB-SOURCE-DETAIL](tasks/FP04RB-SOURCE-DETAIL.md). PASS kỹ thuật cho việc xuất mesh từ file Blender của Peter Kiss, xem cận trên localhost và kiểm lại 47 cụm tách lắp.
- [DIRECT-VIDEO-AND-CSS-TRANSITIONS](tasks/DIRECT-VIDEO-AND-CSS-TRANSITIONS.md). Đã cài skill đạo diễn và cập nhật skill frontend với CSS transition, gồm kiểm đảo chiều, focus và reduced motion.
- [VIDEO-CONTINUITY-AND-WEB-MOTION](tasks/VIDEO-CONTINUITY-AND-WEB-MOTION.md). Đã cài bản cập nhật continuity từng khung, motion frontend, Three.js và Anime.js, cùng đối chiếu phạm vi theo JD.
- [UPSTREAM-SKILL-INTEGRATION](tasks/UPSTREAM-SKILL-INTEGRATION.md). Đã cài UI/UX Pro Max, GSAP và Forma, nối quy trình với Taste và Rebuild Lens, kiểm luồng Forma → Three.js → GSAP.
- [FRONTEND-REFERENCE-SOURCES](tasks/FRONTEND-REFERENCE-SOURCES.md). Thêm sáu nguồn FE theo công việc, cập nhật Fontshare trong thư viện chữ và đồng bộ bản cài.
- [FRONTEND-REFERENCE-PATTERNS](tasks/FRONTEND-REFERENCE-PATTERNS.md). Phân tích sáu nguồn thành cách dựng motion, CTA, footer và chọn font, có ca kiểm trên Chrome.
- [FRONTEND-DESIGN-INTENT-AND-MOTION](tasks/FRONTEND-DESIGN-INTENT-AND-MOTION.md). Đi từ ý tưởng của dự án tới hướng thiết kế, tham chiếu theo câu hỏi và phối hợp animation/transition.
- [BACKEND-SYSTEM-DESIGN-SKILL](tasks/BACKEND-SYSTEM-DESIGN-SKILL.md). Đã cài skill thiết kế backend từ nghiệp vụ, API và ranh giới dữ liệu đến xử lý job, retry và vận hành.
- [BACKEND-DATABASE-DELIVERY-SECURITY](tasks/BACKEND-DATABASE-DELIVERY-SECURITY.md). Bổ sung database, phân phối tải, bảo vệ tài sản gốc và phòng thủ theo lớp.

### Lịch sử kiểm và thử nghiệm

Các card dưới đây ghi lại phạm vi và kết quả đã thực hiện trước khi dọn thư mục QA.

- [ANIMEJS-HOME-REBUILD](tasks/ANIMEJS-HOME-REBUILD.md). PASS kỹ thuật cho bản local Motion Lab, khảo sát DevTools nguồn và cờ `--devtools` trong helper và kế hoạch MCP. [Báo cáo](../../qa/artifacts/animejs-home-rebuild/report.md)
- [FASTENER-MOTION-STUDY](tasks/FASTENER-MOTION-STUDY.md). PASS kỹ thuật cho cảnh Threadworks toàn viewport chỉ có tiêu đề. Chrome kiểm đổi trục xoay trước khi tách, đảo chiều khi cuộn ngược, kéo sát mép, bàn phím và phần điều khiển mở từ chi tiết. [Bằng chứng](../../qa/artifacts/animejs-home-rebuild/fastener/hero-turn/results.json)
- [FASTENER-THREAD-MOTION](tasks/FASTENER-THREAD-MOTION.md). PASS kỹ thuật cho đai ốc xoay theo bước ren, dừng khi nhả ren và đi ngược quỹ đạo để lắp lại. [Kết quả đo](../../qa/artifacts/animejs-home-rebuild/fastener/thread-motion/results.json)
- [FASTENER-ASSEMBLY-REVIEW](tasks/FASTENER-ASSEMBLY-REVIEW.md). PASS kỹ thuật cho chuyển động riêng của cả ba chi tiết, thứ tự lắp/tháo và khoảng lề khung hình. [Kết quả đo](../../qa/artifacts/animejs-home-rebuild/fastener/assembly-review/results.json)
- [ANIMEJS-UPSTREAM-LOCAL](tasks/ANIMEJS-UPSTREAM-LOCAL.md). PASS kỹ thuật cho bản build engine v5.0.0 và 36 ví dụ chính thức ở localhost. [Báo cáo](../../qa/artifacts/animejs-upstream-local/report.md)
- [ANIMEJS-LOCAL-WEB](tasks/ANIMEJS-LOCAL-WEB.md). PASS kỹ thuật cho Home, Learn, Docs, Search và Editor của Motion Lab trên localhost. [Phân tích nguồn và bản chạy](../../qa/artifacts/animejs-local-web/report.md)
- [ANIMEJS-CAPTURE-REBUILD](tasks/ANIMEJS-CAPTURE-REBUILD.md). PASS kỹ thuật cho bản Motion Lab dựng theo Capture Pack và Observation Pack, gồm cảnh 3D toàn viewport, Search, Learn, Docs và Editor. [Bằng chứng Rebuild Lens và Chrome](../../qa/artifacts/animejs-capture-rebuild/report.md)
- [ANIMEJS-DEVTOOLS-SOURCE-REVIEW](tasks/ANIMEJS-DEVTOOLS-SOURCE-REVIEW.md). PASS khảo sát Console, Network và Sources trên bốn tuyến Anime.js, gồm Search và iframe Editor tải theo khung nhìn. [Báo cáo DevTools](../../qa/artifacts/animejs-local-web/console-review.md)
- [ANIMEJS-SOURCE-EXTRACTION](tasks/ANIMEJS-SOURCE-EXTRACTION.md). PASS kỹ thuật cho ZIP 48 tệp JS/CSS, 89 asset công khai, đối chiếu bảy capture và chạy ví dụ kèm Editor chính thức tại localhost. [ZIP JS/CSS](../../qa/artifacts/animejs-source-extraction/report.md) · [Gói asset](../../qa/artifacts/animejs-public-assets/report.md)
- [FRONTEND-FRAME-EXTRACTION](tasks/FRONTEND-FRAME-EXTRACTION.md). PASS kỹ thuật cho thu ảnh theo từng vị trí, DevTools và quy trình bóc frontend trong extension, MCP và skill. [Ảnh và clip kiểm Anime.js](../../qa/artifacts/frontend-frame-extraction/report.md) · [Quy trình crawl trong skill](../../skills/frontend-reconstruction-specialist/references/crawl-playwright.md)
- [ANIMEJS-INTERACTION-REBUILD](tasks/ANIMEJS-INTERACTION-REBUILD.md). PASS cho đo tương tác thật trên animejs.com và ghi quy trình UX vào extension, MCP, skill. Phục dựng nguyên website còn mở. [Kết quả đo](../../qa/artifacts/animejs-interaction-rebuild/report.md)
- [SCENE-MOTION-RECOGNITION](tasks/SCENE-MOTION-RECOGNITION.md). PASS cho hướng dẫn trong hai gói xuất, kế hoạch MCP và nhận diện layout canvas trên gói Threadworks từ Chrome. [Bằng chứng MCP](../../qa/artifacts/scene-motion-recognition/mcp.json)
- [LIQUID-GLASS-STUDY](tasks/LIQUID-GLASS-STUDY.md). PASS kỹ thuật cho Afterlight, một cảnh toàn viewport có thấu kính kéo được và hai chế độ quang học. [Khảo sát và kiểm](../../qa/artifacts/liquid-glass-study/report.md)
- [LIQUID-GLASS-MENU](tasks/LIQUID-GLASS-MENU.md). PASS kỹ thuật cho thanh khúc xạ, miếng kính chuyển chế độ và menu Studies của Afterlight. [Kết quả Chrome](../../qa/artifacts/liquid-glass-study/menu/results.json)
- [LIQUID-GLASS-MOTION](tasks/LIQUID-GLASS-MOTION.md). Bản thử shader trước khi chuyển sang video quay thật. [Kết quả Chrome của bản thử](../../qa/artifacts/liquid-glass-study/motion/results.json)
- [LIQUID-GLASS-FOOTAGE](tasks/LIQUID-GLASS-FOOTAGE.md). PASS kỹ thuật cho video sóng 4K, khúc xạ theo khung hình và bản 720p cho viewport hẹp. [Kết quả Chrome](../../qa/artifacts/liquid-glass-study/footage/results.json)
- [VIDEO-BACKGROUND-HANDOFF](tasks/VIDEO-BACKGROUND-HANDOFF.md). PASS kỹ thuật cho quy trình footage, Flow và render 3D trong Capture Pack và Observation Pack. [Hướng dẫn](COMPONENT-REBUILD.md#video-nền-và-kính-liquid-glass)
- [MOTIONSITES-FLOWER-VALLEY-SCOUT](tasks/MOTIONSITES-FLOWER-VALLEY-SCOUT.md). PASS khảo sát clip công khai và đối chiếu canvas Gladeye ở hai viewport. Mức khớp của bản dựng Flower Valley chờ nguồn tương tác. [Báo cáo](../../qa/artifacts/motionsites-3d-scout/report.md)
- [GOLDEN-OWL-CAREERS-REBUILD](tasks/GOLDEN-OWL-CAREERS-REBUILD.md). PASS kỹ thuật trên bản production. Người dùng xác nhận bản Careers ổn. [Báo cáo Playwright](../../qa/artifacts/golden-owl-careers/build-review/playwright-rebuild/report.md)
- [GOLDEN-OWL-HOME-REBUILD](tasks/GOLDEN-OWL-HOME-REBUILD.md). PASS kỹ thuật cho Home, sáu menu chính và 13 nhóm con. `resumeStage` W9 chờ duyệt hình ảnh. [Ảnh và kiểm tra Playwright](../../qa/artifacts/golden-owl-home/report.md)
- [COMPONENT-REBUILD-HANDOFF](tasks/COMPONENT-REBUILD-HANDOFF.md). PASS kỹ thuật cho hướng dẫn đối chiếu chữ, bố cục, hiệu ứng và trạng thái trong Capture Pack và MCP. [Quy trình component](COMPONENT-REBUILD.md)
- [COMPONENT-TYPOGRAPHY-REFERENCES](tasks/COMPONENT-TYPOGRAPHY-REFERENCES.md). PASS cho hai ví dụ chữ Teak và LocalCan cùng chỉ dẫn đo face render và fallback trong brief và MCP. [Ví dụ typography](COMPONENT-TYPOGRAPHY-REFERENCES.md)
- [COMPONENT-EXPRESSIVE-TYPE-REFERENCES](tasks/COMPONENT-EXPRESSIVE-TYPE-REFERENCES.md). PASS thư viện 17 tham chiếu cho swash, lettering, display và hiệu ứng chữ, kèm bốn mẫu tiếng Việt đã xác minh font render. [Thư viện](EXPRESSIVE-TYPOGRAPHY-LIBRARY.md)
- [CAPTURE-VISUAL-HANDOFF](tasks/CAPTURE-VISUAL-HANDOFF.md). PASS kỹ thuật cho brief lớp hiển thị, caption Studio, MCP và lệnh Playwright cuộn theo hai chiều. Đã chạy trên nguồn Careers và local.
- [GOLDEN-OWL-CAREERS-HANDOFF](tasks/GOLDEN-OWL-CAREERS-HANDOFF.md). PASS gói bàn giao phân tích trang tuyển dụng ở ba viewport, có ảnh layout, trạng thái tương tác, số đo và gói MCP.
- [MCP-LAYER-MOTION](tasks/MCP-LAYER-MOTION.md). PASS kỹ thuật đo rect theo từng lớp và hai chiều cuộn trên bốn phiên Chromium. Đã kiểm lại trên cấu hình Codex đang dùng sau khi khôi phục `rebuild_lens`.
- [MCP-SCROLL-VIDEO](tasks/MCP-SCROLL-VIDEO.md). PASS kỹ thuật benchmark hero video tua theo cuộn. Hai tool đọc Observation Pack đã qua cấu hình Codex thật, bản dựng khớp 20 ảnh ở hai viewport.
- [REBUILD-LENS-MCP](tasks/REBUILD-LENS-MCP.md). PASS kỹ thuật sau QA bổ sung gồm 14 ca MCP, 7 ca gửi Chrome và 9 ca Side Panel. Lượt thử Xưởng Mực qua ZIP, Codex và Studio đã có ảnh cạnh nhau và Repair Pack. Chờ người dùng xem cặp ở W9.
- [COMPACT-SIDE-PANEL](tasks/COMPACT-SIDE-PANEL.md). PASS kỹ thuật 10 ca Chrome 158 ở panel 360 CSS px. Gói cài và ảnh đã sẵn sàng cho người dùng xem.
- [NATIVE-SIDE-PANEL](tasks/NATIVE-SIDE-PANEL.md). PASS 7 ca Chrome cho luồng dùng panel trên tab nguồn, cấp quyền, chụp, xem và xuất ZIP.
- [STUDIO-CAPTURE-WORKSPACE](tasks/STUDIO-CAPTURE-WORKSPACE.md). Kết quả kỹ thuật của bản mở Studio trong tab riêng. Điểm vào toolbar hiện dùng Side Panel.

- [A1-REV-001](tasks/A1-REV-001.md): card thực thi review, acceptance/checks và allowlist.
- [Review matrix](reviews/A1-REV-001.md): hiện trạng source, requirement→task→checks, lỗi spec và cách đóng.
- [A1-DATA-001](tasks/A1-DATA-001.md): card module thuần, chỉ READY sau khi review PASS.
- [PageAnalysis v1](../sdd/contracts/page-analysis-v1.md): shape/profile/canonical/privacy exact của task đầu.

Chỉ task có card và điều kiện W1/W2 đạt mới READY. Các phần còn WAITING_DEPENDENCY phải review riêng sau khi nguồn đạt; không tự bắt đầu code vì đã có bảng.

- WORKSPACE-INTEGRATION-ENGLISH: English skill translation, Infisical guidance, complete source import, Orchestrator gate policy, and main publication. Evidence: [integration validation](../../../docs/INTEGRATION-VALIDATION.md).

- WEB-MOBILE-SPECIALISTS-008: eight English web/mobile specialist packages, routing and native-aware Mobile QA integrated; technical checks complete, published to main with successful GitHub CI. [Evidence](../../../docs/WEB-MOBILE-SPECIALISTS-VALIDATION.md).
