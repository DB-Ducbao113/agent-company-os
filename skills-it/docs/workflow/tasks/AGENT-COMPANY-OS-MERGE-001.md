# AGENT-COMPANY-OS-MERGE-001 — Hợp nhất governance và developer roles

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | WF-01 — tài liệu và quy trình skill |
| Status / currentStage | PASS / W9 |
| SDD nguồn | Không áp dụng — chỉ hợp nhất quy trình/role skills, không đổi hợp đồng sản phẩm |
| Phụ thuộc | DEV-ROLE-SKILLS-001 PASS; ROLE-SPECIALIST-NAMES-001 PASS |
| blockedAtStage | Không |
| Resume stage / nextAction | Hoàn tất trong scope; behavior benchmark/fresh-session suite chưa chạy và là việc riêng nếu được yêu cầu |
| Bug liên quan | Không |

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: một bộ developer operating system thống nhất, có intake, spec, routing, role handoffs, checks và quyền quyết định rõ ràng.
- Nguồn ngoài: `DB-Ducbao113/agent-company-os`, version 3.6.4; đọc `AGENTS.md`, `README.md`, `workflow/MASTER-WORKFLOW.md`, `ROLE-CHAIN.md`, `ROUTING-MATRIX.md`, các skill điều phối/BA/architect/UI-UX/integration/security/QA/release, eval guide, Constitution và MIT license.
- Hiện trạng local: WF-01 W0–W9 và chín role mới đã có; thiếu role độc lập UI/UX và integration, thiếu routing matrix/role chain chung, coverage/spec-completeness/deep-work chưa được nối thành hệ.
- Mâu thuẫn đã giải quyết với người dùng: WF-01 là workflow canonical; không bê nguyên chuỗi tám gate. Các role governance được ánh xạ vào W0–W9.
- Quyền duyệt: không yêu cầu user PASS ở mọi bước kỹ thuật. Dừng để hỏi/duyệt tại quyết định sản phẩm/kiến trúc có ảnh hưởng lớn, chốt hướng demo UI, acceptance cần người dùng xác nhận, và release/hành động không đảo ngược.
- Mapping: orchestrator-intake→dev-orchestrator; BA→business-analyst; architect→solution-architect; UI/UX→ui-ux-designer; security→security-reviewer; developer→frontend/backend-developer; code-review→code-reviewer; integration→integration-engineer; QA→qa-engineer; release→docs-release-engineer. Specialist skills hiện có được giữ.
- Giới hạn nguồn ngoài: `PROJECT-PROFILE.md` không tồn tại trong repository được xem; không giả định profile của dự án đó là dữ liệu cho Skills IT.

## 2. W2: Phạm vi và cách làm

- Allowlist: `skills-it/AGENTS.md`, `README_VI.md`, `docs/sdd/_TEMPLATE.md`, `docs/workflow/README.md`, `_TASK_TEMPLATE.md`, `TASKS.md`, `EXECUTION_LOG.md`; task card; role SKILL/evals có liên quan; role-chain, routing, project-profile template, deep-work guide/plan, attribution/license notice.
- Ngoài phạm vi: runtime extension/MCP, sản phẩm SDD khác, cài/publish upstream skills, sửa Agent Company OS trên GitHub, đổi role specialist đã có, yêu cầu user duyệt mọi technical gate.
- Quy tắc hợp nhất: một workflow (WF-01); role outputs là artifacts trong scope/task record hiện hành; dùng evidence + coverage matrix; lỗi quay về owner; approval chỉ ở decision checkpoints nêu trên.
- Nguồn license: upstream MIT, copyright Nguyen Duc Bao 2026. Ghi rõ URL/version/nguồn và giữ notice/license; không nhập các external skill upstream chỉ được link trong index.
- Checkpoint: không có Git metadata. Lưu SHA-256 baseline riêng cho allowlist hiện hữu trước khi sửa; giữ inventory source và final fingerprints trong task evidence.
- Điều kiện dừng: nếu cần thay runtime, hệ thống phát hành, hay quyền/hosting dự án thì tách task mới.

## 3. Acceptance và check plan

| Check ID | Thiết lập, thao tác/lệnh | Expected độc lập | Lớp bằng chứng | Kết quả |
|---|---|---|---|---|
| ACOS-C01 | Kiểm tra task/role crosswalk, ROLE-CHAIN và ROUTING-MATRIX | Mỗi role có owner/input/output, routing trigger, dependency và lý do skip; không có hai workflow cạnh tranh | Docs review | PASS — mapping và trigger/skip nhất quán; WF-01 duy nhất |
| ACOS-C02 | Parse eval JSON, frontmatter và link nội bộ của role files | Skill names khớp folder, eval JSON hợp lệ, links resolve; hai role mới có ba eval cases mỗi role | Docs/schema/link | PASS — 16/16 frontmatter; 16 eval JSON hợp lệ, skill_name khớp; link files trong scope đạt; hai role mới 3 eval/role |
| ACOS-C03 | Rà WF-01, dispatcher, BA, QA và task template | Intake/zero-drop, measurable spec, module scope, coverage, failure/recheck, Deep Work và approval policy nhất quán | Docs review | PASS — WF-01, role contracts, templates và user decision checkpoints đồng bộ |
| ACOS-C04 | Rà attribution, license, README và repo guidance | Nguồn/version/MIT notice rõ; Skills IT specialist roles được giữ; không tuyên bố đã benchmark hoặc import external skills | Docs/inventory | PASS — attribution/version/commit/MIT rõ; specialist roles giữ nguyên; benchmark/import không bị tuyên bố |

## 4. W3–W7: Nhật ký thực thi

| Thời điểm | Stage | Fingerprint nguồn | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|---|---|
| 2026-12-07 | W0–W2 | Baseline SHA-256 trong manifest; upstream default branch commit `31b7785547b71415c815786861b79e68ea6fffc3` | Đọc và review workflow, role contracts, template, license; người dùng chọn unified WF-01 và decision-gate approvals | Không có |
| Tiếp phiên hiện tại | W3 | Baseline SHA-256 19 file; final manifest bao phủ source hiện hành | Hoàn thiện dispatcher recovery; bổ sung integration role + evals (bị thiếu khi khôi phục phiên), tạo UI/UX evals; đồng bộ handoff/WF-01 notes cho BA, architect, FE/BE, security, code review, QA và release | Không có; chuyển W4 |
| Tiếp phiên hiện tại | W4 | [Final manifest](AGENT-COMPANY-OS-MERGE-001.after.sha256) | ACOS-C01…C04 đạt; frontmatter/eval names/JSON/role links đạt. Full historical TASKS/EXECUTION_LOG scan có absent artifact refs đã tồn tại ngoài scope; không xóa hoặc sửa kỳ vọng. | Không có bug mới; chuyển W5 |
| Tiếp phiên hiện tại | W5 | 17 source files baseline + 10 source files bổ sung; task card/board/log/manifest excluded | Inventory/allowlist được rà; không có temp, secret hoặc resource teardown áp dụng. Giữ nguyên evidence/link lịch sử thiếu. | Clean PASS; chuyển W7 |
| Tiếp phiên hiện tại | W7 | [Final manifest](AGENT-COMPANY-OS-MERGE-001.after.sha256) | Recheck nguồn cuối: 27 hashes khớp; 16 skills, 16 eval JSON và 25 tài liệu Markdown trong scope; link scope đạt. | Không có bug cần quay lại; chuyển W8/W9 |

## 5. Clean 1 / Clean 2

- Review inventory và scope: PASS — 17 source files baseline + 10 source files bổ sung; task card/board/log/manifest excluded khỏi fingerprint.
- Debug/mã chết/format/duplication: không áp dụng.
- Listener/timer/job/resource teardown: không áp dụng.
- File tạm/dữ liệu nhạy cảm/thay đổi dư: không phát sinh file tạm, dữ liệu nhạy cảm hoặc thay đổi ngoài allowlist trong phiên task này.
- Evidence lỗi còn giữ ở: các link QA/artifact lịch sử trong EXECUTION_LOG.md/TASKS.md còn thiếu từ trước; giữ nguyên, không xóa hoặc sửa kỳ vọng. Link checker regex toàn file cũng nhận nhầm một lời gọi hàm trong code sample thành link Markdown.
- File đổi do clean và checks cần chạy lại: không có; các cập nhật task/log/board sau fingerprint không làm đổi source role/docs được kiểm.
- Kết quả clean: PASS — 17 source files baseline và 10 file source bổ sung đối chiếu theo allowlist; task card/board/log và manifest fingerprint được khai báo loại khỏi source hash.

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | PASS — upstream workflow/roles/license và local WF-01/role skills đã review |
| IMPLEMENTED | PASS — governance/role integration trong allowlist; không thay runtime |
| CHECK_PASS | PASS — ACOS-C01…C04 đạt theo đúng phạm vi; 16 skill frontmatter, 16 eval JSON, links thuộc scope |
| CLEAN_PASS | PASS — inventory/allowlist đối chiếu; source cuối có SHA-256 manifest |
| BROWSER_VERIFIED | NOT_APPLICABLE — không sửa browser/runtime |
| USER_ACCEPTED | Đã chốt architecture choice và approval policy; chưa đánh đồng với product acceptance |
| Fingerprint cuối | 27 source files: [AGENT-COMPANY-OS-MERGE-001.after.sha256](AGENT-COMPANY-OS-MERGE-001.after.sha256); task card/board/log/manifest excluded |
| Bug | Không có bug mới trong scope; legacy missing artifact links được giữ nguyên và ghi nhận ở Clean |
| Giới hạn | Chưa chạy behavior benchmark/fresh-session workflow suite; không cài/publish skills. Full historical log/board link scan còn các absent QA artifact references ngoài scope. |
| Task status | PASS / W9 — role/workflow integration verified; không hàm ý product acceptance |

## 7. W9: Handoff

- Task tiếp theo: không có trong scope hợp nhất; benchmark hành vi/fresh-session là việc riêng nếu được yêu cầu.
- Artifact phải giữ: role chain, routing matrix, hai role skills + evals, project profile template, deep-work guidance, attribution/license.
- Nếu chưa PASS: tiếp tục tại resumeStage đã ghi; không cài/publish skill hoặc sửa runtime.
