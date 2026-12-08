# Nhật ký thực thi

Ghi kết quả thực tế theo [WF-01](README.md). Task board là vị trí xem thứ tự; nhật ký giữ evidence, bước đang dừng và cách tiếp tục. Không thay log lỗi bằng kết quả xanh về sau.

## INFISICAL-SECURITY-GUIDANCE-001 — Infisical guidance trong security skill hiện có

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-03-16 / Copilot |
| Status / currentStage | IN_PROGRESS / W2 — Spec Kit analysis complete; W3 blocked pending Security Gate 4 user PASS |
| Phạm vi | Một reference Infisical, trigger/link trong `web-asset-security-specialist`, một English eval; không có account, credential, app code, runtime integration, hoặc deployment |
| Spec Kit source | `specs/007-infisical-security-guidance/`; Spec Kit 1.3.2 Copilot integration; constitution v1.0.0 |
| Stage ledger | Specify PASS (`verify-spec.py`, 14 sections, Unmapped: 0); Clarify PASS; Plan PASS; Tasks PASS (5 ordered tasks); Analyze PASS (0 unresolved findings after user-approved task refinements); Implement BLOCKED at Gate 4; Converge PENDING |
| Gate 0 | Gate 0 v2 scope amendment approved by user on 2026-03-16; parent integration `STATUS.md` and `00-spec-and-routing.md` aligned |
| Checks / limits | Feature spec verifier PASS twice; Spec Kit prerequisites PASS; target skill/eval remain unchanged. Gate 4 security report and final feature checks are not yet run. |
| Resume / nextAction | Complete `tasks/2026-03-16-skills-it-integration/04-security.md`, run `verify-gate.py --gate security-engineer`, and request user Gate 4 verdict before implementation |

## SKILL-CONTENT-ENGLISH-001 — nội dung skill và eval bằng tiếng Anh

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-03-16 / Copilot |
| Status / currentStage | PASS / W9 — review, translation, checks and handoff complete |
| Spec Kit source | N/A — editorial correction only; no feature or runtime behavior change |
| Phạm vi | Review sáu `SKILL.md` và sáu `evals.json`; dịch phần tiếng Việt trong năm eval suite sang tiếng Anh |
| Kết quả triển khai | Tất cả nội dung skill/eval của Flutter, mobile QA và bốn specialist khoa học trong phạm vi đều bằng tiếng Anh |
| Checks / giới hạn | PASS — sáu JSON parse; scan ký tự tiếng Việt không có kết quả; `git diff --check` trên năm file đã sửa PASS. Behavior benchmark NOT_RUN |
| Fingerprint | [12-file SHA-256 manifest](tasks/SKILL-CONTENT-ENGLISH-001.sha256); task card/board/log/manifest excluded |
| Resume / nextAction | Không còn việc trong scope; áp dụng yêu cầu English-only cho nội dung skill mới |

## SCIENTIFIC-ALGORITHM-SKILLS-001 — bộ skill khoa học từ nguồn tới code

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — implementation, checks, clean, recheck, and convergence complete |
| Spec Kit source | `specs/006-scientific-algorithm-skills/`; Spec Kit 1.3.2, Copilot integration |
| Phạm vi | Bốn skill research/review/algorithm implementation/model validation; cập nhật dispatcher, role chain, routing matrix; không đổi app code/dependencies hoặc cài external skills |
| Phân tích / converge | PASS — 13 FR, 6 SC, 8 acceptance scenarios và 5 nguyên tắc constitution được đối chiếu; không còn coverage gap hay convergence task |
| Kết quả triển khai | Bốn skill specialist với 16 eval cases; quy định traceability, assumptions/units, equation-to-code explanation, independent test oracles và evidence classes; giữ nguyên Flutter/architecture/security/QA owners |
| Checks / giới hạn | PASS — JSON/unique IDs, frontmatter, scoped links, routing, task format, requirements coverage và whitespace. Behavior benchmark, Flutter app tests, empirical model validation và device checks NOT_RUN |
| Fingerprint | [18-file SHA-256 manifest](tasks/SCIENTIFIC-ALGORITHM-SKILLS-001.after.sha256); task card/board/log/manifest excluded |
| Resume / nextAction | Không còn việc trong scope; áp dụng role flow khi có nguồn/model và target app cụ thể, không suy ra AEKF variant từ acronym |

## FLUTTER-MOBILE-SKILLS-001 — thêm skill Flutter và mobile QA

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-03-16 / Copilot |
| Status / currentStage | PASS / W9 — implementation, checks, clean, recheck, and convergence complete |
| Spec Kit source | `specs/005-flutter-mobile-skills/`; Spec Kit 1.3.2, Copilot integration |
| Phạm vi | Thêm `flutter-developer` và `mobile-qa-engineer`; đồng bộ dispatcher, role chain và routing matrix; không đổi Flutter app, dependency, toolchain hoặc cấu hình người dùng |
| Phân tích / converge | PASS — 7 FR, 4 SC, 6 acceptance scenarios và 5 nguyên tắc constitution được đối chiếu; không còn coverage gap hay convergence task |
| Kết quả triển khai | Hai skill specialist và hai eval suite (4 cases mỗi skill) được thêm; mobile QA giữ riêng device/emulator/simulator evidence; Flutter Web-specific frontend đi theo role frontend hiện có; security/architecture/general QA ownership được giữ |
| Checks / giới hạn | PASS — JSON/unique IDs, frontmatter, scoped links, routing coverage, whitespace, task format và requirement coverage. Flutter app tests, emulator/simulator/device checks và behavior eval benchmark NOT_RUN; feature chỉ đổi docs/evals |
| Fingerprint | [13-file SHA-256 manifest](tasks/FLUTTER-MOBILE-SKILLS-001.after.sha256); task card/board/log/manifest excluded |
| Resume / nextAction | Không còn việc triển khai trong scope; chỉ chạy behavior benchmark hoặc target-project device verification khi môi trường phù hợp sẵn có |

## CHROME-DEVTOOLS-MCP-001 — hỗ trợ Chrome DevTools MCP tùy chọn

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — docs, evals, static checks, and convergence complete |
| Spec Kit source | `specs/004-chrome-devtools-mcp/`; Spec Kit 1.3.2, Copilot integration |
| Phạm vi | Frontend specialist dùng Chrome DevTools MCP làm live-browser executor tùy chọn nếu đã cấu hình; `rebuild_lens` tiếp tục sở hữu Capture/Comparison/Observation artifacts; giữ browser fallback |
| Kết quả triển khai | Thêm skill reference, setup Codex opt-in có profile tạm và telemetry opt-out, liên kết hai workflow frontend và thêm 3 eval cases. Không cài package hoặc sửa cấu hình client. |
| Analyze / converge | PASS — 8 FR, 5 SC và T001–T006 có coverage; 5 nguyên tắc constitution được đối chiếu; không có gap cần convergence task. |
| Checks | CDM-C01–C05 PASS; eval JSON 6 cases/6 unique IDs; 9/9 scoped links resolve; `git diff --check` PASS; 8 tài liệu mới không có trailing whitespace. |
| Fingerprint | [13-file SHA-256 manifest](tasks/CHROME-DEVTOOLS-MCP-001.after.sha256); task card/board/log/manifest excluded |
| Giới hạn / nextAction | Behavior benchmark và live-browser smoke test NOT_RUN; user có thể đăng ký server riêng nếu muốn. Không có thay đổi runtime/browser data. |

## AGENT-COMPANY-AUTONOMY-001 — tự điều phối qua technical gates

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — policy implementation, checks, and convergence complete |
| Spec Kit source | `specs/003-autonomous-gate-progression/`; constitution v1.0.0 |
| Kết quả review | Existing guidance already rejected per-stage user approval, but auto-advance/no-dispatch-only behavior lacked a focused evaluation. True product, visual, acceptance, and authorization checkpoints remain valid. |
| Implement | Clarified automatic technical gate progression, owner re-coordination, no dispatch-only completion, and user-question boundaries; added eval cases 13 and 14; aligned WF-01/role-chain/routing. |
| Checks / giới hạn | PASS — JSON 14 cases/58 expectations, unique IDs; auto-advance/recovery cases present; policy consistency, scoped links, clean/recheck pass. Behavior benchmark not run; compatible harness not found. |
| Fingerprint | [12-file SHA-256 manifest](tasks/AGENT-COMPANY-AUTONOMY-001.after.sha256); task card/board/log/manifest excluded |
| Resume / nextAction | No implementation work remains in this scope. Behavior benchmark/fresh-session suite remains NOT_RUN. |

## AGENT-COMPANY-SDD-ALIGN-001 — đồng bộ BA và role routing với Spec Kit SDD

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — local alignment, checks, and convergence complete |
| Spec Kit source | `specs/002-agent-company-os-speckit-sdd/`; constitution v1.0.0 |
| Implement | Updated BA feature SDD guidance/evals, role-chain ownership, and routing readiness; upstream Agent Company OS unchanged. |
| Checks / giới hạn | PASS — 4 BA evals, 4 unique IDs, 17 expectations; Spec Kit/no-fallback cases present; scoped Markdown links and `git diff --check` pass. Behavior benchmark not run; no compatible runner is present. |
| Fingerprint | [11-file SHA-256 manifest](tasks/AGENT-COMPANY-SDD-ALIGN-001.after.sha256); task card/board/log/manifest excluded |
| Resume / nextAction | No implementation work remains in this scope. Behavior benchmark/fresh-session suite remains NOT_RUN. |

## SPECKIT-SETUP-001 — khởi tạo Spec Kit trong Skills IT

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — setup, constitution, clean, and recheck complete |
| Discovery | Initial workspace lacked Git metadata and `.specify/`; user later authorized a local baseline and Spec Kit initialization |
| Nguồn review | [Spec Kit](https://github.com/github/spec-kit); [official existing-project setup](https://github.github.io/spec-kit/how-to/existing-projects.html) |
| Kết quả review | Baseline commit `51180a3d88461e6677c8ae7b1048bd1614150595`; Spec Kit 1.3.2 and Copilot integration initialized; generated files reviewed; constitution created with original ratification date marked TODO. |
| Approval | User authorized local baseline and Spec Kit initialization; no push. |
| Checks | C01–C05 PASS — CLI/integration, 21 generated manifest hashes, inventory, constitution, scoped links, evaluation JSON, ignore rules, and clean/recheck. |
| Giới hạn / nextAction | Setup is complete. Feature implementation and convergence remain tracked separately in `DEV-ORCHESTRATOR-SDD-001`; behavior benchmark is not run. |

## DEV-ORCHESTRATOR-SDD-001 — hoàn tất điều phối Spec Kit SDD theo stage

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — implementation, checks, and artifact convergence complete |
| Spec Kit source | `specs/001-mandatory-stage-orchestration/`; constitution v1.0.0 |
| Kết quả phân tích | 11 FR và 5 SC được map tới tasks; không có critical finding hoặc constitution conflict |
| Implement | T001–T007 hoàn tất: verified setup/ignore rules; audited policy; reconciled setup status; retained compliant readiness/recovery guidance; mapped eval coverage; updated handoff records. |
| Kết quả thay đổi | Root `.gitignore` now ignores local Python/tooling artifacts. Case 8 in `skills/dev-orchestrator/evals/evals.json` explicitly checks the stage ledger fields. Setup card and board now reflect PASS/W9. |
| Checks / giới hạn | PASS — 12 evals, 12 unique IDs, 50 expectations; 21 generated manifest hashes; scoped Markdown links and `git diff --check` pass. Converge found no artifact gaps. Behavior benchmark not run. |
| Fingerprint | [14-file SHA-256 manifest](tasks/DEV-ORCHESTRATOR-SDD-001.after.sha256); task cards/logs are receipts and excluded |
| Resume / nextAction | No implementation task remains in this SDD scope. Behavior benchmark/fresh-session suite remains NOT_RUN because no compatible runner is present. |

## DEV-ORCHESTRATOR-SPECKIT-001 — điều phối SDD theo stage và tiếp tục tới hoàn tất

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — stage contract, evals, checks và clean/recheck đạt |
| Phạm vi | Phát hiện Spec Kit/project workflow, phase ledger/readiness gate, re-coordinate khi SDD thiếu, và continuity khi blocker/context loss |
| Quyết định người dùng | Đã yêu cầu Spec Kit SDD bắt buộc, không phụ thuộc repo đã cài; thiếu thì điều phối setup, không dừng đột ngột |
| Kết quả review | WF-01 trước đó mô tả Spec Kit là conditional và fallback SDD chung; đã sửa theo clarification. Tại thời điểm policy task, repo chưa có `.specify`/Git baseline; setup sau đó được hoàn tất riêng. |
| Kết quả triển khai | Policy bắt buộc dùng Spec Kit, stages chính thức, review từng output, W2 readiness, no-fallback và continuity; setup thực tế tách trong SPECKIT-SETUP-001. Thêm 4 eval cases. |
| Check / clean / recheck | SPECKIT-ORCH-C01…C05 PASS; 12 evals/49 expectations; links và 5/5 hashes đạt; Clean/recheck PASS. [Fingerprint](tasks/DEV-ORCHESTRATOR-SPECKIT-001.after.sha256), [baseline](tasks/DEV-ORCHESTRATOR-SPECKIT-001.before.sha256). |
| Giới hạn / nextAction | Task policy vẫn PASS; setup ban đầu đã được giải quyết bởi SPECKIT-SETUP-001. Behavior benchmark/fresh-session suite chưa chạy; SDD follow-up đang ở DEV-ORCHESTRATOR-SDD-001. |

## AGENT-COMPANY-OS-MERGE-001 — hợp nhất governance và developer roles

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — W0–W7 hoàn tất, checks và clean/recheck đạt |
| Phạm vi | Agent Company OS 3.6.4 làm nguồn tham khảo; WF-01 là workflow canonical; thêm UI/UX và integration roles; giữ Skills IT specialists |
| Nguồn review | Upstream AGENTS/README, MASTER-WORKFLOW, ROLE-CHAIN, ROUTING-MATRIX, skill contracts, eval guide, Constitution, MIT license; local WF-01, task board/log, SDD template và roles |
| Quyết định người dùng | Một workflow WF-01; không yêu cầu duyệt từng gate kỹ thuật; user duyệt các quyết định lớn, hướng demo UI, acceptance cần user và release/hành động không đảo ngược |
| Kết quả review | Mô hình upstream có intake/spec/role handoffs/coverage/Deep Work rõ, nhưng chuỗi 8 gate và bắt buộc user PASS mỗi gate xung đột WF-01. Sẽ hợp nhất nguyên tắc vào W0–W9, không duy trì hai bộ gate song song. |
| Kết quả triển khai | WF-01 là chuẩn; role chain/routing, templates, profile/deep-work/attribution được nối. Đã bổ sung UI/UX và integration skill/eval suites; đồng bộ handoff với BA, architect, FE/BE, security, code review, QA, release và dispatcher recovery. |
| Check / clean / recheck | ACOS-C01…C04 PASS; 16/16 skill frontmatter, 16 eval JSON hợp lệ, links thuộc scope đạt; Clean/recheck PASS trên source cuối. Fingerprints: [after.sha256](tasks/AGENT-COMPANY-OS-MERGE-001.after.sha256), baseline: [before.sha256](tasks/AGENT-COMPANY-OS-MERGE-001.before.sha256). |
| Giới hạn / nextAction | PASS cho role/workflow integration. Full historical EXECUTION_LOG/TASKS link scan còn tham chiếu QA artifacts không hiện diện và một false positive trong code sample; đã để nguyên ngoài scope, không xóa evidence. Chưa chạy behavior benchmark/fresh-session suite; không cài/publish upstream skills hoặc sửa GitHub repo. |

## ROLE-SPECIALIST-NAMES-001 — đổi tên đầy đủ các skill chuyên môn

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — đổi tên, checks và recheck hoàn tất |
| Phạm vi | `rebuild-lens-frontend` → `frontend-reconstruction-specialist`; `rebuild-lens-3d` → `3d-reconstruction-specialist`; `rebuild-lens-security` → `web-asset-security-specialist` |
| Nguồn review | WF-01, DEV-ROLE-SKILLS-001, ba skill chuyên môn, evals, role routing và references hiện hành |
| Kết quả triển khai | Ba folder, frontmatter `name`, eval `skill_name`, dispatcher/developer-role links và tài liệu đang dùng đã được đồng bộ. Nội dung chuyên môn và branding sản phẩm Rebuild Lens được giữ nguyên. |
| Kết quả kiểm | ROLE-NAME-C01…C03 PASS: 3/3 folder/frontmatter/eval names đúng, 9 eval cases JSON hợp lệ, links tới thư mục mới resolve; không còn slug cũ trong skill library |
| Clean / recheck | Inventory cuối: 14 frontend, 10 3D, 5 security files. W4 phát hiện năm task-card links sai độ sâu; sửa bốn task cards, W7 xác nhận lại. [BUG-01](bugs/ROLE-SPECIALIST-NAMES-001-BUG-01.md) CLOSED |
| Giới hạn / nextAction | Chưa chạy behavior benchmark hoặc kiểm tra bản cài/publish. Dùng SHA-256 manifest trong [task card](tasks/ROLE-SPECIALIST-NAMES-001.md) cho sáu SKILL/eval files |
| History | DEV-ROLE-SKILLS-001, SKILL-EVALS-001 và các fingerprint cũ giữ identifiers/paths tại thời điểm ghi nhận; mapping hiện tại nằm trong card này. |

## IT-SKILLS-BRAND-RENAME-002 — đồng bộ tên folder ngoài và branding Skills IT

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | BLOCKED / W5 — Windows reports the outer folder is in use |
| Phạm vi | Đổi outer folder sang `Automation-AI-Skills`; giữ inner folder `skills-it`; đổi user-facing Rebuild Lens branding sang Skills IT |
| Nguồn review | WF-01, SDD 01/03, root/project `AGENTS.md`, extension manifest/UI, README và task board/log |
| Kết quả review | Branding cũ có trong manifest, popup/Studio, generated exports và current docs. MCP namespace, package names, DB/storage identifiers và lịch sử phải giữ nguyên. |
| Kết quả kiểm | Extension UI/MCP display surfaces không còn branding cũ; manifest JSON, changed JS syntax, HTML/Python parse và MCP import đạt; namespace/storage identifiers giữ nguyên |
| Clean / recheck | Branding/docs/path changes trong allowlist; current links đạt. Ba SDD links tới QA files hiện thiếu; không xóa/đổi expected để làm xanh. Parent move bị chặn, old path vẫn nguyên và destination chưa được tạo. |
| Giới hạn / nextAction | `Move-Item` báo folder đang được process khác sử dụng cả ở lần retry sau khi người dùng giải phóng folder. Old root vẫn còn, destination chưa tạo. Có thể session/workspace hiện tại đang giữ handle; đóng phiên và resume W5 từ `E:\`. Chưa thể PASS outer rename. |
| SHA-256 | 33 source/path files ghi trong [manifest](IT-SKILLS-BRAND-RENAME-002.sha256); task receipts được loại trừ |

## IT-SKILLS-RENAME-001 — chuẩn hóa tên gói skills IT và bỏ demo

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — đổi tên và bỏ hai demo đúng scope |
| Phạm vi | Đổi `Extension-v1` thành `skills-it`; xóa đúng `demo-rebuild-lens` và `xuong-muc-rebuild`; cập nhật hướng dẫn/path references |
| Nguồn review | Root `AGENTS.md`, `skills-it/AGENTS.md`, WF-01, task board/log, M3-XUONG-MUC-REVIEW |
| Kết quả review | Folder nguồn có app, skills và QA; hai demo là thư mục riêng. Người dùng xác nhận target rename và hai target xóa. Không có SDD sản phẩm áp dụng cho task tổ chức workspace. |
| Kết quả kiểm | `skills-it` tồn tại; old root và hai demo không còn; extension manifest, role skills, workflow và QA directory còn; activation path mới; links trong guides vận hành đã sửa hợp lệ |
| Clean / recheck | Rename/remove đúng allowlist, không xóa thêm folder. Source fingerprint manifest phía dưới; task receipt/board/log không nằm trong manifest |
| Giới hạn / nextAction | `qa/artifacts/fp04rb-source-detail` còn; các M3 evidence files được task lịch sử dẫn tới không có trong `qa/artifacts` khi kiểm. Task này không xóa chúng và không thể xác định khi nào chúng bị thiếu. |

### Source fingerprint manifest

| SHA-256 | File |
|---|---|
| `7fe8fe004d15b94b34a431354f40537be7c01ffe9905bbf3f065f7b8f472e9f3` | `../AGENTS.md` |
| `0f584f8df974c079fe81e65e61016c851d0636a2f7a6f338f19745459fddf501` | `AGENTS.md` |
| `78d247222a2e423c07c303ae6675e804ffc94453735fffc11f7373d157f6b384` | `skills/dev-orchestrator/SKILL.md` |
| `ad52f5d245f9f25a84a601d9edb48999963fb9ee77a36457375d7a657fb53492` | `skills/rebuild-lens-frontend/SKILL.md` |
| `96d60db2b277a43028a6920883bb8d70832012a26dc201b0165315c07ecf192b` | `skills/rebuild-lens-frontend/references/interaction-ux.md` |
| `34369b52f3c402e9c81d2d7397ad8e927715dc573ae34a8f9e3f4b99625ca2f9` | `animejs-site-local/README.md` |
| `e97a950a33e4872dc0a1b8620306dd857fd9bbfa46de9be462b8901d543c3f9d` | `mcp-server/.venv/Scripts/activate.bat` |
| `42a60776c0e9a1c87345c53491110494c9da167bef062baaf8c22c484bc8da2c` | `mcp-server/.venv/Scripts/activate` |
| `46958555beca8fbc4b45b25cb7d410664fe9c3f0ac803740610efa685cce1ccc` | `mcp-server/.venv/Scripts/activate.nu` |
| `52ffec548a15a82d2930a0a91a86b55b89e55d2285fe750ea26a20f6c8608b51` | `mcp-server/.venv/Scripts/activate.fish` |
| `1bd2615648e275ea1807643a84fa02d6c000591531fd99ca5dc6a7a718f8d23c` | `mcp-server/.venv/Scripts/activate.csh` |
| `ccce61338a71300678a57ee962b2d5d4cd0a29cb97a353ae50e97be7ce9c47d8` | `docs/workflow/tasks/M3-XUONG-MUC-REVIEW.md` |
| `5df6fbe5b4c3913207da783f583086a9bb2f493a513de97a0eafbb77a2cbcf8c` | `docs/workflow/tasks/DEV-ORCHESTRATOR-RESUME-001.md` |
| `428dfa66967c6c7d883130ab7c2213a59282d40fb00e4af4afc619710ae2bb` | `docs/workflow/tasks/CLEANUP-ANIMEJS-LAYOUT.md` |

## DEV-ORCHESTRATOR-ERROR-LEARNING-001 — ghi lỗi và phòng ngừa tái diễn

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — cập nhật dispatcher, evals và bug register |
| Phạm vi | Dispatcher, eval suite, `docs/workflow/BUGS.md` và hồ sơ task |
| Nguồn review | WF-01, `_BUG_TEMPLATE.md`, bug cards hiện hành |
| Kết quả review | Repo đã có bug cards chi tiết nhưng chưa có một register trung tâm để dispatcher ghi user-reported errors và theo dõi owner/regression |
| Kết quả kiểm | `BUGS.md`/template links hợp lệ; status OPEN và owner TRIAGE khớp template; 7 evals/27 expectations parse đúng |
| Clean / recheck | Thay đổi giới hạn đúng allowlist; bug cards lịch sử giữ nguyên, không backfill; SHA-256 ghi trong card |
| Giới hạn / nextAction | PASS cho quy trình và định nghĩa eval. Chưa có bug mới được log và chưa chạy agent behavior benchmark. |

## DEV-ORCHESTRATOR-RESUME-001 — quy trình agent và phục hồi compaction

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — cập nhật dispatcher và evals |
| Phạm vi | `skills/dev-orchestrator/SKILL.md`, evals và hồ sơ workflow |
| Nguồn review | `AGENTS.md`, WF-01, task board/log, DEV-ROLE-SKILLS-001 |
| Kết quả review | Dispatcher đã có task graph/resumeStage nhưng chưa yêu cầu worker tuân thủ hướng dẫn dự án hoặc recovery sequence sau context compaction |
| Kết quả kiểm | Frontmatter và links hợp lệ; 5 evals/19 expectations parse đúng; test cases cover dispatch contract và recovery |
| Clean / recheck | Scope chỉ gồm dispatcher, evals và hồ sơ task; SHA-256 ghi trong card. Không sửa role khác/runtime/browser. |
| Giới hạn / nextAction | PASS cho quy trình và định nghĩa eval. Chưa chạy agent handoff hay behavior benchmark. |

## DEV-ROLE-SKILLS-001 — bộ role developer và dispatcher

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — hoàn tất bộ role và eval definitions |
| Phạm vi | Thêm chín role skills trong `skills/`; giữ nguyên năm skill chuyên môn hiện có |
| Nguồn review | WF-01, SDD template, SDD 01, năm skill hiện có, SKILL-EVALS-001 |
| Kết quả review | Cần tách BA viết requirements/SDD khỏi kiến trúc và implementation; dispatcher giữ ownership, dependency, parallelism và gate |
| Kết quả kiểm | 9/9 frontmatter và link nội bộ hợp lệ; 9/9 eval JSON parse; 27 ca, 104 expectations; role routing và skill cũ được giữ nguyên |
| Clean / recheck | Chỉ có 9 role folders mới (mỗi folder `SKILL.md` và `evals/evals.json`) cùng hồ sơ task. SHA-256 manifest ghi trong card. Không sửa runtime/browser/capture/bản cài. |
| Giới hạn / nextAction | PASS cho bộ role và eval definitions. Chưa chạy with-skill/baseline hoặc description-trigger benchmark; không suy ra hiệu quả runtime từ cấu trúc. |

## SKILL-EVALS-001 — eval hồi quy cho các skill hiện có

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-12-07 / Copilot |
| Status / currentStage | PASS / W9 — hoàn tất định nghĩa eval |
| Phạm vi | Năm skill cốt lõi trong `skills/`; chỉ thêm eval và hồ sơ workflow |
| Nguồn review | Năm `SKILL.md`, WF-01, schema `evals.json` của Anthropic skill-creator |
| Kết quả review | Các skill đã có chỉ dẫn và ranh giới cụ thể; chưa thấy căn cứ để viết lại nội dung. Khoảng trống là thiếu eval hồi quy trong repo. |
| Kết quả kiểm | 5/5 JSON parse; tên skill khớp frontmatter; 3 eval/skill, ID duy nhất; 15 ca và 55 expectations được rà; link task board hợp lệ |
| Clean / recheck | Chỉ có 5 eval JSON mới và hồ sơ workflow trong allowlist. SHA-256 eval JSON được ghi trong task card. Không sửa runtime, capture, browser hoặc bản cài. |
| Giới hạn / nextAction | PASS cho định nghĩa eval và kiểm tài liệu. Chưa chạy with-skill/baseline hoặc description-trigger benchmark; không suy ra hiệu quả hành vi từ bộ test đã soạn. |

## WF-DOC-001 — thiết lập workflow

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-11-26, Asia/Bangkok / Codex |
| Status / currentStage | PASS / W9 — handoff, sau W8 PASS tài liệu |
| Phạm vi | Workflow, mẫu task/bug, board, chỉ dẫn repo và nối SDD |
| Runtime | Không sửa và không chạy kiểm thử runtime trong task tài liệu |
| Nguồn đã review | Roadmap 18 chương; SDD 03/04/12/14–18; template; qa/VALIDATION; bảng file hiện có |
| Review phát hiện | WORK tables 03/04 thiếu phần audit/DB v3; nhóm policy/scanner cần chia nhỏ |
| Xử lý | Bổ sung nhóm WORK audit; chia A1 thành các task nền → site → scan/detectors → rules/view/save → QA |
| Resume / nextAction | A1-REV-001 tại W0; review nền A1, chưa bắt đầu runtime |

### Check plan và kết quả

| Check | Expected | Kết quả |
|---|---|---|
| DOC-C01 | Workflow W0–W9, có đường lỗi về W1/W2/W3/W4 và BLOCKED | PASS — review chéo và sửa routing về saved resumeStage |
| DOC-C02 | Local links, headings, code fences, tables và IDs hợp lệ | PASS — 29 Markdown, 182 local links; checker UTF-8, không lỗi cấu trúc |
| DOC-C03 | Task dependencies tồn tại, không vòng; tách nền DB/protocol trước scanner | PASS — 19 task, 28 cạnh, không thiếu dependency hoặc vòng |
| DOC-C04 | SDD source/work tables/version/index nhất quán; clean/PASS/acceptance có giới hạn đúng | PASS — 03/04 v0.3, source refs hợp lệ; review không còn blocker |
| DOC-C05 | Chỉ thay đổi docs; không mất file hoặc thay runtime/QA | PASS — 11 file tài liệu; runtime và QA giữ nguyên SHA256 |

### Clean và recheck

Đã clean sau sửa: đối chiếu 5 file cũ bằng cách đảo đúng các edit dự kiến và so SHA256 với baseline, đều trùng ngoài phần đã sửa; rà format 6 tài liệu mới, không có thay đổi dư hoặc file bị xóa. Đồng bộ resume fields trong hai template và stage ở board/log. Recheck sau các sửa cuối đạt; không cần thay runtime hoặc xóa file. Evidence lịch sử trong qa/artifacts được giữ nguyên và không dùng làm kết quả chạy mới.

### Handoff

Sau task tài liệu: A1-REV-001, bắt đầu W0, phạm vi review A1. Chưa thực hiện triển khai A1. Browser/runtime/product acceptance vẫn chưa được chứng minh bởi task tài liệu.

### W4 → W6: lỗi phát hiện, giữ nguyên bằng chứng trước sửa

Lần kiểm tự động đầu: 29 Markdown, 182 local links, 19 task, 27 dependency edges; không broken link/cycle hoặc thay runtime. Checker báo thiếu W0–W9 và version/history 03/04 dù các dòng hiện diện: chưa chốt PASS, điều tra harness bên dưới. Review nội dung độc lập còn phát hiện hai lỗi workflow/task cần sửa.

#### BUG-WF-001 — quay sai bước sau blocker môi trường

| Trường | Thực tế |
|---|---|
| Owner / phát hiện | Codex, WF-DOC-001 / W4 review độc lập |
| Source trước sửa | docs/workflow/README.md SHA256 8b4c4b79ba940c15eb2a3e53464e849d8065f593f8b4de75995b6464fb4526cc |
| Repro / expected / actual | Bị chặn khi review W1; expected tiếp tục W1, bảng/Mermaid cũ đưa mọi trường hợp về W4 |
| Nguyên nhân / return | Quy tắc resume cứng; quay W1 sửa workflow, không phải sửa runtime |
| Tác động | Có thể bỏ qua review/implementation; chưa có task downstream đã triển khai |
| Fix / clean | Lưu blockedAtStage và resumeStage, phục hồi đúng bước; rà đồng bộ bảng/Mermaid/AGENTS |
| Trạng thái / kiểm lại | CLOSED — W4/W7 xác minh saved-stage routing; W5 clean và template đồng bộ |

#### BUG-WF-002 — migration thiếu dependency schema/codec

| Trường | Thực tế |
|---|---|
| Owner / phát hiện | Codex, WF-DOC-001 / W4 review độc lập |
| Source trước sửa | docs/workflow/TASKS.md SHA256 153aab424ce115eda6c8dc22d7009f44848ba48cfef31d5d046952a9caa69e41 |
| Repro / expected / actual | Chọn DATA-002 sau REV-001; expected schema DATA-001 đã PASS, board cũ chưa yêu cầu |
| Nguyên nhân / return | W2 thiếu cạnh so với 04-WORK-07→06; quay W2 |
| Tác động | DB task có thể chạy trước validator; chưa thực thi task A1 |
| Fix / clean | Thêm A1-DATA-001 vào dependencies; rà DAG và trace WORK |
| Trạng thái / kiểm lại | CLOSED — W4/W7 xác minh DATA-002→DATA-001, DAG 28 cạnh; W5 clean |

#### BUG-WF-003 — harness bị mất ký tự khi truyền Python qua PowerShell

| Trường | Thực tế |
|---|---|
| Owner / phát hiện | Codex, WF-DOC-001 / W4 tự động |
| Repro / expected / actual | So chuỗi Unicode stage/version trong script; expected dòng có thật được tìm thấy, actual báo 12 thiếu giả trong khi link/shape vẫn đạt |
| Source / nguyên nhân | Checker tạm trong phiên tool, chưa lưu vào repo; đường truyền stdin chưa đặt UTF-8 làm mất literal Unicode |
| Return / fix | W3 harness; đặt OutputEncoding và Console.OutputEncoding UTF-8 trước khi pipe; không sửa expected của tài liệu để làm xanh |
| Tác động | Kết quả checker đầu chưa đủ hợp lệ; không ảnh hưởng runtime |
| Trạng thái / kiểm lại | CLOSED — cùng checks qua UTF-8 tìm đúng stage/version; final clean/recheck không lỗi |

Không xóa kết quả fail gốc. Các lỗi trên chỉ được CLOSED sau kiểm lại nguồn cuối; A1-REV-001 chưa được tự bắt đầu.

### W8 PASS / W9 handoff — nguồn cuối và giới hạn

DOCUMENT_REVIEWED, CHECK_PASS và CLEAN_PASS đạt cho scope tài liệu. IMPLEMENTED chỉ là bộ workflow/board/templates/chỉ dẫn và nối SDD. BROWSER_VERIFIED, kiểm thử runtime và USER_ACCEPTED không áp dụng cho task này; trạng thái sản phẩm/browser vẫn chưa xác minh bởi task tài liệu. Không còn bug mở thuộc scope WF-DOC-001.

Fingerprint dưới đây bao gồm 10 file nội dung/board đã thay đổi, loại trừ EXECUTION_LOG.md là receipt chứa chính các hash. Thay đổi nội dung sau record này cần đánh giá lại bằng chứng liên quan; cập nhật trạng thái thuần túy không thay sản phẩm.

```json
{
  "AGENTS.md": "01ffa7f2b578442bccf027288ff30d7aacb234cc136d5d88f5374e323257c7cb",
  "README_VI.md": "fbb8ca5e26a6ed332c1148a0b33ba19688f30480554c36bef142f1af39738c35",
  "docs/sdd/03-architecture-and-permissions.md": "aa20d1ec2aa7ab6e02a3e1720d63b10b0c0098debc0d898ba03b4c96edf75d61",
  "docs/sdd/04-data-and-storage.md": "0caf2ad1203a5f59b902dd0367f7c71726c0a4543a4eecb82638aad3dc1e019a",
  "docs/sdd/README.md": "e67300d49d1c914501edb04a24b6b066bf886db66b1b0aee4157da27706388a2",
  "docs/sdd/_TEMPLATE.md": "7f2df3694b87c9ede38e38f8718c50404ec5304d5e48a174c1164c1e2e032e21",
  "docs/workflow/README.md": "726aca6efe984cbe92a420e83ad68986ab1caebeeaab06d6405a4f658146432b",
  "docs/workflow/TASKS.md": "3fc7fb5be491cd43682b6fcc6c746202c21c7638dafb336f6f77c06ee2aac950",
  "docs/workflow/_BUG_TEMPLATE.md": "c90d2e8a321104a51413db4c7a9f002a5b61e6f4091ad3649a02a8bb8bdb8f7d",
  "docs/workflow/_TASK_TEMPLATE.md": "ef11a72c6bb40b7d44e5172a2abc1b3c921f9e69402919ab061fd9398c40331d"
}
```

## A1-REV-001 — review nền A1

| Trường | Giá trị |
|---|---|
| Ngày / owner | 2026-11-26, Asia/Bangkok / Codex |
| Status / currentStage | PASS / W9 — handoff DATA-001 READY |
| Task card | [A1-REV-001](tasks/A1-REV-001.md) |
| Scope | Review contracts/runtime, matrix, sửa spec blockers và chuẩn bị DATA-001; không runtime |
| Phụ thuộc | WF-DOC-001 PASS tài liệu |
| Baseline | 56 file SHA256 trước task; không có Git |
| Resume / nextAction | A1-DATA-001 READY tại W3 theo card; review hiện tại đã PASS |

W0 đã xác minh root ổ E, đọc AGENTS/board/log và inventory runtime. W1 đang review độc lập ba nhánh; chưa có kết quả PASS mới.

### A1-REV-001 — W1/W6 → W2/W3 → W4

Review độc lập phát hiện 11 gap cụ thể, giữ expected/actual và return stage tại [review matrix](reviews/A1-REV-001.md). Đã sửa hợp đồng manual/autorun/generation, schema/canonical/privacy/refs, detector caps, QA realm/performance và phase ownership; hai lỗi re-review về property coverage và offset null cũng được sửa. Đây là sửa lỗi đặc tả, không phải lỗi runtime đã chạy tái hiện.

W2 bổ sung LAYOUT→RULE, giữ DATA-002 chờ DATA-001 và guard legacy put/prune trước Save; card DATA-001 có allowlist/check plan nhưng còn DRAFT chờ review PASS. W3 chỉ cập nhật docs/appendix, không đổi extension/QA. W4 đang kiểm links/IDs/DAG/versions/source claims và phạm vi thay đổi.

### A1-REV-001 — W4/W5/W7 → W8 PASS → W9

| Check | Kết quả thực tế |
|---|---|
| REV-C01 | PASS đọc source: runtime paths/line ranges và baseline SHA256 được lưu; không dùng đọc mã để claim Chrome chạy đúng |
| REV-C02 | PASS matrix: data/protocol/site/scan/layout/media/motion/depth/rules/view/save/QA có owner; A2/A3 tách riêng |
| REV-C03 | PASS tài liệu: 11 bug spec CLOSED theo scope; appendix/return shapes/property coverage/offset null đã chốt, DATA-001 đủ W1/W2 |
| REV-C04 | PASS: 33 Markdown, 217 local links, 20 task definitions và 31 dependency edges; không broken ref/cycle/version lệch |
| REV-C05 | PASS clean/recheck: 6 SDD khớp baseline ngoài các edit có chủ đích; 4 tài liệu mới sạch format; 13 file docs đổi, không mất file; runtime/QA giữ nguyên |

Clean đã review scope, source diff, unknown keys/privacy, template/card consistency và việc giữ evidence. Không xóa artifact hoặc tạo runtime test cho thay đổi Markdown. Sau các sửa cuối, recheck đạt cùng nguồn; không còn blocker contract cho module pure DATA-001. Các test case runtime mới chỉ là planned, chưa chạy.

DOCUMENT_REVIEWED/CHECK_PASS/CLEAN_PASS đạt cho task review; IMPLEMENTED chỉ là sửa đặc tả/card/matrix. BROWSER_VERIFIED và USER_ACCEPTED không áp dụng cho scope review, không được chuyển thành browser/product PASS. WF-DOC-001 vẫn là PASS workflow lịch sử: contract SDD đã có revision mới và được review lại ở task này, các hash cũ không được tái dùng để xác minh nội dung SDD hiện tại.

Board: A1-REV-001 PASS, A1-DATA-001 READY tại W3 với card allowlist/checks riêng. Chưa bắt đầu runtime trong task này. DATA-002 và các task sau vẫn WAITING_DEPENDENCY; sau khi nguồn PASS cần review card riêng, không tự suy READY. Next action: triển khai module PageAnalysis thuần theo DATA-001.

### A1-REV-001 — fingerprints và tập kiểm tra

Manifest output dưới đây loại trừ EXECUTION_LOG.md vì receipt chứa chính hash. SDD read-before là đầu vào W0; changed docs là nguồn cuối sau fix; runtime inventory được giữ nguyên. Không dùng digest cũ sau sửa nội dung.

```json
{
  "changedDocsFinal": {
    "docs/sdd/03-architecture-and-permissions.md": "2045a24cb2fcf7f563e797c10c7e722dcb36d6dd3e3ffd8181fd09836fb7f5f2",
    "docs/sdd/04-data-and-storage.md": "03d55ab04eabc914f8c581da5b4fed033a7d6868b803bfdb304a38162cd9d53b",
    "docs/sdd/14-page-design-analysis.md": "3c29577b33499b69eadc1576b91cfdaa50192eaa5cd27129cb432d399e66915b",
    "docs/sdd/16-animation-and-motion-observation.md": "0ea5a0c3a37f5eb54f35d69e74be3ed5c2df4c6a0900f2c1dee4d0dbc901231b",
    "docs/sdd/17-3d-and-renderer-analysis.md": "6584ed021e2cf00770da5156760510029c8b963a1bdba30451a741aac0cf015b",
    "docs/sdd/18-recommendations-and-motion-qa.md": "3f7927da3079049de04cd0257d011bb70613c77f6259b67d675facefe33465a2",
    "docs/sdd/README.md": "2ad7a18debf29f39cf3ca83d1c4d96d9cef28d6b70428081137cd7991146e621",
    "docs/sdd/contracts/page-analysis-v1.md": "f2a01cd8148fc6a9675eea97b34b2317bc3696dd5d783b12d929bb18e1dc58c4",
    "docs/workflow/TASKS.md": "491fc2951b3de12a75016cef802233dd8e41d0b48e6a14e12b3a40ce7a57deb4",
    "docs/workflow/reviews/A1-REV-001.md": "46f9110f37d0a4325e3a87e884af367da2344433a2453ceccf27bf2525b137f7",
    "docs/workflow/tasks/A1-DATA-001.md": "7fda38fdeb06ff3e01e2734bc4fd8d976b20c7a6ecaa65c8ade084757d2a8700",
    "docs/workflow/tasks/A1-REV-001.md": "702cf4c7483051d9e0d24aaf25e1b0cc8851b857c39c9c9d14626b5503bb9c4f"
  },
  "sddReadBefore": {
    "docs/sdd/01-product-and-success-criteria.md": "d7c168fef23a5c3c4a51aa939b4e06cfb504477bcaca87812665931504bc018a",
    "docs/sdd/03-architecture-and-permissions.md": "aa20d1ec2aa7ab6e02a3e1720d63b10b0c0098debc0d898ba03b4c96edf75d61",
    "docs/sdd/04-data-and-storage.md": "0caf2ad1203a5f59b902dd0367f7c71726c0a4543a4eecb82638aad3dc1e019a",
    "docs/sdd/08-replay-and-studio.md": "4682e3c1736ea0392f13d6420c4e0f4c809c376bba000db91ed0bccf81e25b70",
    "docs/sdd/12-qa-and-local-delivery.md": "e30f212a5ab400e8a62f0e88dbdba169e03b1d128f25d002ffa30dc18cf40c2e",
    "docs/sdd/14-page-design-analysis.md": "5e01f599b7b270e43ccb2cfbeb50f1ef8ee2b75c34d0557684dbc57302353cc2",
    "docs/sdd/15-media-and-video-analysis.md": "795d1d7831fe0b6c38e8ecfad0f2f3267a318da9e87eab9a01309bd59342213d",
    "docs/sdd/16-animation-and-motion-observation.md": "3be87b5b3bcb54d81ae0b5bc995d0d29fd16596057de3ad20a562dd5fed7c2ea",
    "docs/sdd/17-3d-and-renderer-analysis.md": "e6174052e395fe28d7fe8d2d4378b1a3f626f5e559391592de3d0d86c78d9cb5",
    "docs/sdd/18-recommendations-and-motion-qa.md": "3f70bcea7b97c8086c40e6d91bd9ae6c23f53781eaadbc054b5e4051e5906f87"
  },
  "runtimeInventoryUnchanged": {
    "extension/background.js": "562588fe5035b70e93316904b7d01762235da945109188c8b46819d701b0e526",
    "extension/capture.js": "ce18434fca3185e03c794eba82e7f15bc4a961044c6e3c8a756f99cd6d14b1cd",
    "extension/db.js": "4c9d5ece8d3d2de21b9e538d6e09db2e82e0ffa14b6ea0c64fd73f3e84563f3f",
    "extension/exporter.js": "0ae399584610681601383e5fc4d49ef7ba86553aff442401d4254261af6b7db2",
    "extension/manifest.json": "722e1750a4eac139a5b3d41a4b568ebbfe542049418a6283ee31b28dbd0298cf",
    "extension/popup.css": "4f292c8be62d09f5302adeed8f2fd73e42f3982ab5a0d3c2500e2fd095d5ade9",
    "extension/popup.html": "1469030b849e4bd70fb3664e128b12fcd3aa6050cbd8bb3404126a9d713c1fe7",
    "extension/popup.js": "af8d9af7498e005bd10f08bcf2859c71269a78bb73014720db6674401e86dba7",
    "extension/studio.css": "227731738406221949578d90e9b471cc3375da10e5c06c31e00d4294b5957a0a",
    "extension/studio.html": "f96c091f2ce003bc774a6b0036602c262e0cc6824a5fac1e1e04a9fd270eaff7",
    "extension/studio.js": "34d9433c9196c9fd81e2eccd621730c93aeec31ad2cf2665a46b8242b4f6be88",
    "extension/zip.js": "00879aefa84439160226506bba62e8960cbfb6cf0b8196fa163adb1493fc316a",
    "qa/test_integration.mjs": "a617918dd9e98c20c563282d3841e92cbd7d45ab629f1b8b56f1e5d7f6ddbe05",
    "qa/VALIDATION.md": "09e3544012e4ee06cd162c9703946150a78d62e22b6962e1468d464fa793de87",
    "qa/verify_capture.py": "22c34cd9008e992b4818a3718d3eb5ed387bb46bbbf0ef2c81bb3004107e21d9",
    "extension/icons/128.png": "d858107b4b1c3ff8f5ad19208ad50deea35b13b22d3486d5fde1f5c613496676",
    "extension/icons/16.png": "ce8ee666ffbca9b656d9d3113ace5a82364ca4fbeda2f50957f69d3057dcf8fa",
    "extension/icons/48.png": "56fdcf8dab9ab6eb7372ec19cf2d3fcac14df75bdebdd65526d95972cdd91706"
  }
}
```

## Tự động triển khai — mục tiêu active

Người dùng yêu cầu tự động tiếp tục đến khi hoàn thành toàn bộ 18 task đã viết. Phạm vi theo board và các deliverable của 18 SDD; không tự thu nhỏ mục tiêu thành chỉ task đã làm. Tiến hành A1 trước, rồi các nhánh còn lại theo phụ thuộc; kết quả runtime/browser/acceptance giữ riêng. Mục tiêu chưa hoàn thành.

A1-DATA-001 và A1-SITE-001 đã đọc/review/card W2, hiện IN_PROGRESS/W3 với file allowlist không chồng nhau. Các task downstream vẫn chờ PASS nguồn. Đang kiểm môi trường Chromium persistent context để chuẩn bị bằng chứng extension thật, không dùng kết quả lịch sử làm QA mới.

### QA prerequisites và migration card

QA-INFRA-001 đang W3 tạo helper Chromium persistent profile riêng và artifact load/popup/legacy-harness; chỉ readiness, chưa A1/native permission. Python Playwright/bundled Chromium đã smoke chạy được. DATA-002 có card DRAFT chờ DATA-001 PASS; kế hoạch kiểm migration dùng IndexedDB thật, giữ legacy nguồn, không reset dữ liệu.

### Runtime W4/W5 phát hiện lỗi — quay W6/W3

| Bug | Task/stage | Expected / actual | Return / xử lý | Status |
|---|---|---|---|---|
| BUG-DATA-001-01 | DATA-001/W4 DATA-C07 | Escaped HTTP scheme phải redact; resourceString trả non-URL quá sớm nên giữ canary | W6→W3 sửa parser, regression escape, giữ failure history/source hashes trong page-analysis-report | FIXED_PENDING_CHECK |
| BUG-SITE-001-01 | SITE-001/W5 clean | Empty userinfo có control phải reject; URL parser strip control làm authority parser cũ lọt | W6→W3 chuẩn hóa kiểm input nhất quán, thêm regression | FIXED_PENDING_CHECK |
| BUG-SITE-001-02 | SITE-001/W5 clean | Key own undefined là corrupt; read cũ coi là missing và có thể reset | W6→W3 phân biệt own-key/missing, thêm storage regression | FIXED_PENDING_CHECK |

DATA lần check đầu 11 PASS/1 FAIL (12 row, có oracle riêng); không đóng task hoặc task phụ thuộc. SITE W4 ban đầu26 PASS nhưng clean phát hiện hai edge trên, kết quả phải kiểm lại source cuối. Không sửa expected hoặc xóa report fail để làm xanh.

### W1 amendment — hai lỗi cross-review DATA-001

BUG-DATA-001-02: CaptureRef UUID-only chặn legacy capture keys; expected giữ key legacy được resolver xác minh. Đã chốt CaptureId opaque giới hạn, SDD04v0.5/appendix0.2, không thu hẹp hỗ trợ legacy. BUG-DATA-001-03: URL/token trong key và arbitrary unknown key lọt vào payload/errors/droppedPaths; expected scrub/reject key và đường dẫn đã lọc. Đã chốt grammar key/dynamic path mask, quay W3 thêm regression. Chưa PASS DATA-001 hoặc mở DATA-002. Review A1 có amendment W1 này; bằng chứng profile0.1 là lịch sử, cần kiểm lại theo profile0.2.

### QA fixture độc lập

QA-FIXTURE-A1-001 bắt đầu W3 theo card: synthetic layout/media/motion/depth/budget/privacy ground truth, không implementation detector. Native video metadata phải thật, unsupported là gap chưa PASS. Các task DATA còn chờ fix/recheck không bị vượt gate. DATA-002 W2 bổ sung appendix legacy view để chốt hash/resource/limit trước code; vẫn chờ DATA001PASS.

### W8 — DATA-001, SITE-001 và QA-INFRA-001 PASS theo scope

W1 amendments được root review tại nguồn: CaptureId legacy, unsafe data key/diagnostics và narrow semantic identifier exception; appendix PageAnalysis0.2 không miễn prose/metadata. SDD04v0.6 nối normative Legacy CaptureView v1, profile được review trước code DATA-002. A1-REV amendment review PASS phạm vi này; receipt profile0.1 vẫn là lịch sử.

DATA-001 12/12 pure-module PASS, SITE-001 26/26 unit và 7/7 real extension storage/WebCrypto PASS, QA-INFRA 13/13 wrapper +36/36 legacy browser assertions PASS. Root kiểm SHA nguồn bằng bytes thật, artifacts không self-hash. W5 clean không còn thay đổi ngoài scope; W7 report/source fingerprints khớp. Các BUG-DATA-001-01/02/03, BUG-SITE-001-01/02 CLOSED sau regression nguồn cuối. Không nâng lên native permissions/autorun/capture fidelity hoặc product acceptance.

BUG-QA-HARNESS-001 CLOSED: import() bị cấm trên ServiceWorkerGlobalScope; chuyển harness import sang extension popup page cùng origin, 7checks đạt, giữ lỗi ban đầu trong site-policy-browser-report. Không đổi production worker để né lỗi harness.

QA fixture W4 fail do chờ MediaRecorder start trước frame đầu làm timeout19.718s; quay W6→W3, giữ failure artifact và cleanupVerified. Source fixture đang clean/recheck, chưa PASS. DATA-002 mở W3 sau DATA-001 PASS, PROTO-001 chỉ W0/W1 review độc lập và chờ migration trước code.

Fingerprint receipt (không gồm receipt/log/board):

```json
{
  "extension/audit/page-analysis.js": "b445f4d865732b1e07be5f7344b15e99658551267dc9f63978b1788845f8c368",
  "qa/test_page_analysis.mjs": "28efdbaa9b60121d1fb007b5ae64d3787ea3fd6c51c82336e4f36801ee723d8d",
  "extension/audit/site-policy.js": "3d8958a2cde224f13f66306e783fcfb7e866be5ee1105adf1013ff68c1043f8c",
  "qa/test_site_policy.mjs": "33ccc9c705b9f41c0aed9b9d2aae66ebfdae1e766f7cf1e5b03eb1dc29cf02f7",
  "docs/sdd/contracts/legacy-capture-view-v1.md": "6c805ed441ea749782fcd53ae5c16359fd157cdbbaf4f91311766dd6f54d4e1a",
  "qa/artifacts/page-analysis-report.json": "33f4b02dafa98263a7b89e5f828d7cc01c0ff924e5fe68705749a79200d4a197",
  "qa/artifacts/site-policy-report.json": "153bcfc6d5bb4f9f4dde2164c7e18cd5e73eba9c54632bf5ce4bc27385923402",
  "qa/artifacts/site-policy-browser-report.json": "b691a59c820604a0fb627bb5d8723afc7e7d92a7f584366234e36742e9d65b99",
  "qa/artifacts/extension-smoke-report.json": "ceecae0564358a4ca7d02f3fe854a75b7842554e0131d54f3db26e7c411ff980",
  "qa/extension_test_support.py": "7547458f886fa561c52cc297b3c5b6ffd376b44cb0624af2a9c89189e9c48cc1",
  "qa/test_extension_smoke.py": "2376b4bd296d48b7f93f7a583f08c06e2861d7e30696904bdf8559c7609a5aad",
  "docs/sdd/contracts/page-analysis-v1.md": "0d931eb74135d13f44d6924a773a0daae966e586dde0427c4b239ea2d47818d8",
  "docs/sdd/04-data-and-storage.md": "ba972ddefcfced6b02cd7d2b631cb2083f71adc4868ae5eb5344759b57dbd51e"
}
```

### QA-FIXTURE-A1-001 W8 PASS và next review

19/19 native Chromium assertions PASS, haiWebM files decode2frames thật và expected metadata độc lập. Root đã kiểm report/source SHA, reviewed cleanup, runtime không đổi. BUG-QA-FIXTURE-001 CLOSED sau sửa startup MediaRecorder và recheck nguồn cuối; failure history được giữ. PASS chỉ fixture prerequisites, không A1-QA. Root W5/W7 kiểm225relative Markdown links hợp lệ, fences cân bằng sau chốt cards/spec; không chạy runtime tests chỉ để kiểm Markdown.

PROTO-001 W0/W1 review đang chốt exact private job/receipt và restart ordering; chỉ audit rollout, không claim legacy picker protocol đã chuyển. API chính thức đã đối chiếu2026-11-26: [Chrome permissions](https://developer.chrome.com/docs/extensions/reference/api/permissions) yêu cầu gọi request từ user gesture; [MessageSender](https://developer.chrome.com/docs/extensions/reference/api/runtime#type-MessageSender) có documentId/frameId; [scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting) cho phép registration persistent ISOLATED/document_idle. Bước UI/quyền thực chưa được thay bằng đọc docs.

```json
{
  "qa/audit-fixture.html": "82f1dfd5bdc7bb4aba64772566512ffccc345aa8211c130a470faace93e7ae9e",
  "qa/test_audit_fixture.py": "84a4d3aed66264c4451c6adcb6832ef109c9e08ed9e8889e8bcf4fb05e190337",
  "qa/assets/audit-720p.webm": "a607d6b71d3f858212bf38f807dae81efc6bf9bd1321d8f70f7e17bfc34aa9ef",
  "qa/assets/audit-uhd.webm": "bbc11af8ecf0bf785408845af0d09b9f45bc7cdc53dd022e7a4d26dc0f1f1f3b",
  "qa/artifacts/audit-fixture-report.json": "263f7339c07789e6aedaf640e293df3d8ff1d6c6893744b35a9ed054f014b8b4"
}
```

### SITE-002 W0/W1/W2 chuẩn bị, chưa W3

Đã đọc incumbent popup code + screenshot thật và Chrome permission API; tạo card scope hẹp cho activation UI/native grant/deny. Skill impeccable context chạy thành công tại popup target; không PRODUCT/DESIGN nên dùng incumbent code/ảnh cho scoped addition, không mở redesign/init. Card vẫn WAITING_DEPENDENCY tới PROTO PASS; UI chưa sửa. Native grant/deny không được thay bằng mock.

### W1 API probes và DATA-002 W4 FAIL

Chromium158 real runtime MessageSender.documentId là32hex uppercase, không hyphenUUID. Đã mở amendment BrowserDocumentId opaque bounded/exact tại audit protocol, tách UUID documentSessionId tool tự tạo. Evidence [document-ID probe](../../qa/artifacts/protocol-document-id-probe.json), profilecleanupverified. Không lấy định dạng chuỗi làm authority; vẫn sourceguard document/frame/origin thật.

Headless permissions.request trực tiếp từ trustedclick giữpending sau3s, permissionfalse; chưa thể chứng minh nativegrant/deny. Evidence [permission probe](../../qa/artifacts/permission-prompt-probe.json). Không seedpermission hoặc mock để ghi nativePASS; SITE-002 vẫn yêu cầu kiểm lớp đó sau khi code cụ thể.

DATA-002 W4=33/34PASS, worker-restart hash checkFAIL. BUG-DATA-002-01 quay W6→W3 điều tra diagnostic/harness trước; giữ reportfail, không mở PROTOJOBS. Rootreview db.js schema/open/transaction code không phát hiện mismatch ở phần đã đọc; điều đó không thay checkfail. PROTO được tách children để ENVELOPE thuần có thể triển khai độc lập DATA001 trong khi JOBS/CONTROL/ROUTER vẫn chờ đúng phụ thuộc.

### PROTO W1 amendment PASS; W2 split và ENVELOPE W3

Rootreview audit-protocol-v1 appendix complete: BrowserDocumentId opaque exact thay giảđịnhUUID sai qua probe thật; abort enum đầyđủ; fixedgeneric INTERNAL_ERROR; limits draft/wrapper tách riêng. SDD03v0.5 normative link,04v0.7 linkprivatejobs không đổi migration schema/legacyprofile. SDD14v0.3 bổsung BFCache suspend/destroy đểpageshow cóđườngresume. Reviewamendments PASS theo scope, chưa runtime.

PROTOparent W2 chia ENVELOPE/JOBS/CONTROL/ROUTER một đầu ra mỗi task. ENVELOPE thuần chỉ phụ thuộc DATA001 và được mởW3 theo card; JOBS/CONTROL/ROUTER vẫn chờDATA002PASS, không vượtfailmigration. Root đã đọc và chốt taskallowlist/checkoracles/limits/returnroute.

### Cross-review W6 — BUG-DATA-001-04 và impact

Rootrepro bằng production scrubAuditValue: scalar HTTP outer có encodednesteddataURI hoặc encodednestedHTTPS/token còncanary/codesrỗng. Expected mục6 profile0.2 redactencoded/ambiguousscalar, không thay policy. PASS DATA001 trước đánhSTALE URLscope, taskFAIL và trảW3, owneragentSITE sửa đúng3fileDATA. Evidence [probe](../../qa/artifacts/data-privacy-probe.json) giữsourcehash/bool khôngrawsecret; giữ reporthistory trước. Không chạmidentifieropaqueexception.

Impact: downstream Save/projection/analysis privacy vẫnWAITING; DATA002 có adapter/hashserializer riêng theo40MiBprofile, đangrechecknhưng W8 đợiDATA001fix nếu chưa xong. ENVELOPE child chỉ parsing/classification/requestcanonical và không importURLscrub/projection nên phầnthuần không bịảnhhưởng; được tiếp tục W3, khôngcopyparserđanglỗi hoặc claim domainprivacy. ParentPROTO/JOBS/CONTROL/ROUTER khôngPASS bởi child này.

BUG-DATA-002-01 đãtriage là harnessoracle: CDP targetId khôngbảođảm đổi khi workerrestart; globalmarker mất qua Target.closeTarget +runtimewake xácminh mới workerrealm. Sửaoracle cócăn cứ, không đổi expectedlegacyhash và giữfailhistory; W7 chạy lại sauclean adapterURLfix riêng.

### DATA-002 repeated URL class — quay W1 xácđịnh đúng owner

BUG-DATA-002-02: mixedvisibleHTTP +encodedURItrongphầntext khác, agentclean đãfix vàregression nguồn37PASS. BUG-DATA-002-03: rootNodeproductionnormalize trênURLHTTPcóencodeddata/HTTPS-token trongpathname giữcanary. [Probe](../../qa/artifacts/legacy-privacy-probe.json) giữbool/sourcehash, khôngrawsecret. NguyênnhânsharedhttpURLguard chưa inspecthiddenURIởpath, chỉcleanoutsideHTTPtoken. W1review xácđịnh sửa centralizedHTTPsanitizer cho tất cảcallers, khôngváadhochạngprose; legacyprofile§5 đãrõkhôngcầnđổimeaning/hashversion. TaskvẫnFAILW1→W3, giữ37PASSrunlàhistory vàrecheckaftersourcechanges; chưa mởJOBS.

### W8 restored DATA001 và DATA002 PASS — source cuối

DATA00113/13PASS +syntax; DATA00239/39realIDBPASS, sourceStable/cleanuptrue; legacyregression11/11PASS doubles. Root kiểm actualsourceSHA, đọccentralURLguard và chạy6independentpositive/negativeprobes đúngexpected. BUG-DATA00104 và DATA00201/02/03 CLOSED; oldPASS/failreports vẫn giữhistory. Cleanreview khôngxóaevidence/nguồnngoàiscope. DATA001PASSphụchồi trướcđóngDATA002dependency.

W7 docscheck237relativelinks hợp lệ, tablecolumns/fencesPASS. DB3/legacyview/coredata đạt theo scope; không claim auditrecordsave/referenceGC/nativepermission/autorun/detector/useracceptance. PROTOENVELOPE đangW3; JOBS/CONTROLchỉreview, chờchildren đúngthứtự.

Fingerprint receipt (không tựhash receipt/log/board):

```json
{
  "extension/audit/page-analysis.js": "f135a8946a6afd625d80ea7b88ccd6f96a9ca02a07beb100ab12359e5fbfb4d0",
  "qa/test_page_analysis.mjs": "5d54780a7fdf406c6760d227bd5a218dc1ca584d1cd8d97dd0f32341c0d62e59",
  "qa/artifacts/page-analysis-report.json": "09af05465d9a7da828bef68a9e2ec8990926db122c8ec5d5237bd6c74fd34593",
  "extension/db.js": "1e4dd442e50528b2e043aab0f6bbb394aa2aff2c8cdaa366b328fc900fdad880",
  "extension/audit/legacy-capture.js": "254d74c67c40815988b78d0783650990fc9071a5887cc9ca6374b68146882914",
  "qa/test_db_migration.py": "7a02e1636c73551b145871533b2d6887ad62d1f0430f78fd36c7315a667c5f70",
  "qa/artifacts/db-migration-report.json": "e9d92deda04c59571a194a1d504d4cb94c892196090ae2f9000d2868a85133e2",
  "qa/artifacts/integration-report.json": "1ca6bd1d70a6627f9d3fa2e9b2eb617bf54842125eebf6f9669b5dc1059d4344",
  "docs/sdd/contracts/page-analysis-v1.md": "84e9ee2cbf4cff9ebb83ffa48bf7f100079f914e5727ccaf4bb446a0461f7726",
  "docs/sdd/contracts/legacy-capture-view-v1.md": "6c805ed441ea749782fcd53ae5c16359fd157cdbbaf4f91311766dd6f54d4e1a",
  "docs/sdd/04-data-and-storage.md": "ba6ce24920868408d8acd674fea5e641df327efa9251ab2366d606d9d4f387c9"
}
```

### 2026-11-27 — ENVELOPE PASS, mở JOBS tại W3

ENVELOPE12/12 checks PASS trên Node24.21.0; root đối chiếu bytes với report và ba probe độc lập đều đạt. Clean không đổi nguồn; lỗi empty-userinfo/nonenumerable đã được sửa trước W4 và có regression. PASS chỉ parsing/classification/hash, không authority Chrome hoặc parent protocol.

Appendix audit protocol0.2 chốt JOBS API, receipt-only, state transitions, jobless receipt variants và pruning atomically; không đổi phần ENVELOPE đã kiểm. DATA002+ENVELOPE PASS nên JOBS đủ W2 và mở W3 theo card riêng. CONTROL còn W1: cần private job enumeration, session write serialization, manual grant delivery và deadline-aware awaits; chưa code. Native grant/deny và A1 toàn luồng vẫn chưa xác minh.

```json
{
  "extension/audit/protocol.js": "04b7631cc359ef6fb2df217be86e0e571c6550d3e7163b5c5acd467aa12a54fe",
  "qa/test_audit_protocol.mjs": "4f38c6b8d5fa99e4f38b5f7b0b3d99a53ce0168e532749d1133c579b0982363b",
  "qa/artifacts/audit-protocol-envelope-report.json": "921a512c8d6efac9b82cd3820bd4bb01d63ca5c8112dee4a05ee1df72ed2ee35",
  "docs/sdd/contracts/audit-protocol-v1.md": "de45ff5ce2fb28cf8a3de2ab663805e1bd649bf0b747616f7ced7510dcd0ee39"
}
```

### 2026-11-27 — review CONTROL sửa hai khoảng trống tại nguồn

Review chéo tìm thấy counter có thể mất sau session loss+prune24h và selected scope chưa được lưu trong binding. Chốt appendix0.3: Job giữ autoCount/scope, latest-generation job+initiating receipt được pin tới khi trusted controller xác minh document gone. Không suy gone từ thiếu quyền/navigation vì BFCache. Admission kiểm lại generation/count/throttle/one-active trong cùng transaction. AbortSignal cho phép deadline/dispose hủy pending transaction, giữ durable success để sửa publish nếu commit đã xong.

JOBS agent chưa ghi runtime phần affected, đã quay W1/W2 và nhận source rõ trước tiếp tục W3. DBschema, ENVELOPE/request payload, DATA001/002 không đổi; không làm stale bằng chứng các module đó. CONTROL vẫn chưa READY tới khi JOBS PASS và card API đầy đủ.

### 2026-11-27 — DISPATCH W3 song song, giữ cổng RUNTIME

Đã review interface frozen ctx/ready/capability cùng hai reviewer. Tách dispatcher thuần thành child riêng, chỉ phụ thuộc ENVELOPE đã PASS; real background/sourceGuard/raw MessageSender/IDB/restart vẫn chờ DISPATCH+JOBS+CONTROL. Appendix0.4 và card chốt allowlist/checks; không fake business handlers.

JOBS clarified candidate autoCount policy errors: malformed noninteger là BAD_MESSAGE, safe integer>10/mismatch là ANALYSIS_THROTTLED trước commit; stored bounds không đổi. Scope/high-water/signal amendment vẫn đang được triển khai, chưa PASS.

### 2026-11-27 — GUARD W3, tách rõ lớp Chrome QA

Chốt adapter source identity độc lập để làm song song JOBS/DISPATCH. Test dùng temporary extension copy giữ nguyên runtime bytes, manifest fixture chỉ thêm loopback host grant; có exact diff/hash/cleanup. Nó chứng minh scripting/document identity trong extension context, không chứng minh native optional grant/deny hoặc production autorun. Manifest thật và profile người dùng không đổi. Card/appendix0.5 giữ các gate RUNTIME sau đủ module nền.


### 2026-11-27 — checkpoint tại giới hạn phiên tự động

`get_goal` trả `usageLimited`, tokensUsed=939084. Không đánh dấu goal complete hoặc task W8 PASS. Dừng công việc mới và giữ nguyên code đang dở; đây là checkpoint, không phải nghiệm thu toàn bộ 18 chương.

- JOBS: W3 đã ghi `extension/audit/jobs.js`, `qa/test_audit_jobs.py`, `qa/artifacts/audit-jobs-report.json`. Agent báo W4 đầu tiên 43/43 PASS trên IndexedDB thật trong Chromium, sourcesStable=true, cleanupVerified=true, harnessError=null; syntax check PASS. Root chưa review oracle/source cuối. Tiếp tục tại W5 review/clean, đối chiếu appendix hiện hành (bài chạy dùng 0.4), rồi W7 và quyết định W8.
- DISPATCH: W3 đã ghi `extension/audit/router.js`; chưa ghi test/report, chưa chạy syntax hoặc W4. BindingResult còn thiếu required `scope` theo appendix hiện hành. Tiếp tục tại W3 sửa shape, hoàn tất test rồi W4; không có PASS.
- GUARD: W3 đã ghi `extension/audit/source-guard.js`, 6631 bytes, SHA256 `50135dfacc1132cf40484be5ff4e7453e4eb786d2df5521cc2503a371f707d9b`. `qa/test_source_guard.py` và report chưa có tại thời điểm checkpoint. Chưa có W4 được root xác nhận; phải review implementation và hoàn tất QA trước khi đi tiếp.
- CONTROL và RUNTIME vẫn chờ dependency gates. A1-PROTO parent vẫn IN_PROGRESS; chưa tích hợp scanner/UI/save. Native Chrome optional permission grant/deny và nghiệm thu toàn luồng vẫn chưa xác minh.

Nguồn hợp đồng hiện hành: `docs/sdd/contracts/audit-protocol-v1.md` v0.5, SHA256 `80cd1a0eea144c68abcd132c68187156a54cee3994e76e431f3e90ce066e8f52`. Khi tiếp tục, đọc checkpoint này và card tương ứng; không bỏ qua W5/W7 hoặc nâng kết quả W4 thành W8.


### 2026-11-27 — tiếp tục theo yêu cầu mới; JOBS W5 phát hiện source bug

Người dùng yêu cầu tiếp tục trong lượt mới. Goal ledger cũ vẫn usageLimited; không gọi tool đổi status hoặc tạo goal thay thế. Tiếp tục công việc được yêu cầu trực tiếp với các gate trong repo. Context-mode schema7/expected6 vẫn hỏng, doctor xác nhận; dùng đọc/lọc Python có giới hạn, không sửa plugin ngoài scope.

JOBS W4 artifact thực tế đã fingerprint appendix0.5 trước/sau, không stale chỉ vì checkpoint gọi nhầm0.4. Tuy nhiên root W5 thấy Scope page trái PageAnalysis page-inventory và review admission thấy manual+HELLO còn lọt. Ghi BUG-01, quay W1 sửa nguồn0.6 rồi W3 code/harness; giữ43PASS lịch sử và chưa W8. Source0.6 SHA256 8249abc72d91b12b4608472cb5fe832895dd07d7df4aebd87394f0cc42e77677. DISPATCH/GUARD tiếp tục độc lập; CONTROL/RUNTIME vẫn chờ JOBS.


### 2026-11-27 — W8 JOBS và DISPATCH, giữ gate tích hợp

JOBS BUG-01: nguồn0.6→runtime/harness sửa đúng canonical Scope và initiating provenance. W4 cuối44/44 real Chromium IndexedDB PASS; prior43PASS giữ nguyên previousRuns. W5 không đổi source, W7 cùng6 hashes; root kiểm hashes/report, đọc diff/oracle C44 và4 probes scope/publicprojection độc lập PASS. Đóng BUG-01 và JOBS W8. Runtime d8b403d400a9961a38ee0b36af610f1de4c3edff764b8d4196356e768a813f5c; test6e9fbcf75bebcfea5ce3aeb1d7fd033698f44a85f801dfe58a189b9c4e4eebcd; report4a368d282bea6d7fa65f1894be9c95fa1030045b4c92f58b7254b9a89356bd42.

DISPATCH W4 đầu13PASS/2FAIL được giữ: BUG-01 mode/trigger relation, BUG-02 child test arrow syntax; cả hai quay W3 sửa đúng nguyên nhân. W4/W7 cuối15/15 Node PASS +syntax2/2, W5 scoped clean; root đọc code/publicwrappers và5 hashes hiện hành. Đóng bugs/task W8 dispatcher thuần. Runtime916e00e1fd2f8e25d92471d19b2422eaecf3d051091911d81b198522a9e11026; test91b19d22c87c494c3349415d8658490893402db041177b8e352437412c73fc6c; report3437602cfadb849a909c631d13136364905d1ae8e9b6a6ba554fe60634c6e93c. Status/log/card updates sau fingerprint không thay product code đã kiểm.

W9: GUARD đang chạy lớp Chrome identity; CONTROL W1/W2 chuẩn bị API/fault cases với JOBS đã PASS. RUNTIME và parent PROTO chưa PASS, không có production scanner/UI/save hoặc native grant/deny proof mới.


### 2026-11-27 — GUARD fail giữ đúng gate; CONTROL source0.7 review

Independent read-only GUARD review tái hiện nested-await abort fence và tabclosed classification. Owner giữ35PASS/intermediate40PASS1FAIL và tái hiện39PASS2FAIL; bugs01/02 mở, quay W3 code, không W8.

CONTROL W1/W2 proposal chốt immutable job/phase session slots để native set đến muộn không ghi đè job mới; safe factory/sink seams, infrastructure budget5s, deadline ngoài queue và terminal HELLO original-receipt-only. Official Chrome StorageArea đối chiếu ngày27/11 cho get(null), getKeys130 và set(items) không có signal. Appendix0.7 SHA256 d539ba3f08fb5a5e5278669a3f4ec4c4a3e2ad63dc69cd443b0cba04d786dc3d. §8.1/8.3/8.4 giữ semantics đã chốt; JOBS/DISPATCH/ENVELOPE không stale vì CONTROL-only source additions. Card CONTROL IN_REVIEW, chưa cấp runtimeW3 trước independent source/card review.


### 2026-11-27 — GUARD W8 sau hai lỗi W5

Final41/41 PASS (28deterministic,11native,syntax/cleanup); giữ các lầnFAIL, sửa abort trước boundprobe và rereadtab trước permissionclassification. Root đọc code, verify6 sourcehashes+copyruntime/manifestminimaldiff/current§8.4hash1124b480593039fe63c18b81efe673d9e100becacd1723c73241e2732ce37d40 và3 independentNodeprobes PASS. Clean/recheck cùngnguồn; đóngGUARD-BUG01/02 vàGUARD W8. Source4fb6a60ed97e7fbc11271e9aecbde33849813874fea5dfa30a86f7d4f19ce3b3; test9d0690fa8b59e65a0f6bcddfea2e8a7d7b02cace480905cbbf3c2df024f6e4e6; report12c8a86782e87c857b9d551fb69972f57979f2a1b10de3566bddcd12e1f21464.

Rootreview docs nhận38relative links/fences/tables hợp lệ; đồng bộ parentcard staleheader/tóm tắt theo board. CONTROL review tìm thêm deliveryACK deadlock và pendingSTARTfinalization/terminalinfra budgets, đang sửa W1 trướcW3. RUNTIME/parent chưaPASS. Native optional grant/deny còn NOT_VERIFIED.


### 2026-11-27 — CONTROL W2 READY, hai lane có allowlist riêng

Hai independent W1/W2 reviewers chỉ ra delivery/HELLO circular wait, START receipt pending, terminalfailed/pending replay, budget/fresh cleanup, sessionput race, latecommit, pre-factory provenance và live-reconcile pending cleanup. Root xử lý ở nguồn0.8 SHA256 0b9b0e2b17f683eee227f47a7f0a1d06e3e7c7ca91bc27ff2a4d702c26765609; không runtime workaround. Chia CORE3files/SESSION3files, nativeCORE W4 sauSESSION W7. DATA001/ENVELOPE/JOBS/GUARD đã PASS đủ deps; RUNTIME vẫn giữ cổng CONTROL W8. READY cho W3 đúng card, mọi bug mới quay stage sở hữu.


### 2026-11-27 — sender preflight độc lập CONTROL

W0/W1 đọc classifier safeClone toàn sender và biết native Tab có optional fields có thể khác double. W2 mở QA-SENDER-A1-001 hai-file allowlist, observer chỉ trong testworker với exactprotocolsource/raw MessageSender; không serialize để chữa input, không đụng production routing. Nhằm tìm mismatch sớm trước RUNTIME, không mở rộng domain scan. Card READY, root đóng W8 sau native checks/clean/recheck.


### 2026-11-27 — CONTROL W3 review và sender preflight triage

Root xem foundation makeEpoch.call và owner xác nhận latehook bị consumed-flag che sau timeout; ghi CONTROL-BUG01, owner đã sửa trước W4, còn regression/checks. SafeRef không coercion IDs và malformed sinkoutput mapsINTERNAL. Root xem SESSION codec/mutex và gửi quota DOMException prototype-name edge cho owner kiểm trước W4, chưa gắn nativequota PASS.

QA-SENDER firstnative run6PASS/1FAIL/2NOT_RUN do wrongpath setup dùng historyreplaceState chưa chắc đổi committed sender URL; ghi QA-SENDER-BUG01 harnessdiagnostic, không sửa classifier hoặc expected. Owner được phép existing committed resource +safepathenum; ghi thêmfixture rõ nếu cần. Markdown sweep52files/265relativeLinks/38fences/229tables zeroissues.


### 2026-11-27 — chia CORE source và QA để triển khai song song

CORE owner xác nhận testfile chưa bắt đầu; root giao sourcecontrol.js cho browser_readiness, hai CORE QA files cho implement_site001 sauQA-SENDERhandoff. SESSION3files vẫnimplement_data001. Giữ6file allowlist, CORE W4 chờ sourceDONE/syntax+SESSION W7. Không có dependency gate được bỏ qua; tester chuẩn bị từ API/faultmatrix đãreview và gửi lỗi thựccho sourceowner.


### 2026-11-27 — QA-SENDER W8; SESSION W6 đang recheck

QA-SENDER9/9native/cleanup PASS. Root verify5criticalsourcehashes vàđọcobservercopy chỉbỏexportkeywords, không JSONsenderroundtrip; xemminimalfixturemanifestdiff/history/cleanup. CloseharnessBUG01: sourceurl committed khôngtheohistorypathname; correctwrongresourcecase vẫnexpectedreject. Probe4bb31b993e12202963d5fb3a94e4565570d4b2cde8efba6a8658b71928ba6847; reportbab9e5eee55006fd3ed7c5ae0eaf10fd16b801fcf597e83a78de64ce4b0f927a. Nativebusinessintegration/permissionprompt chưaPASS.

SESSION harnessfirstserializationcodeobject giữfailurewithoutrowcounts; saufixvalidreport26PASS1FAIL quotaDOMException khớprootNodeprobe. Ownernativebrandgetterfix +regressionđangW4recheck; ghiSESSION-BUG01/02 FIXED_PENDING_CHECK, COREnativeW4vẫnchờSESSIONW7. COREsource/helper đangW3, QAownerchuẩn bịtestsđộc lập.


### 2026-11-27 — SESSION accepted; CORE source review tiếp tục

SESSION27/27 (10native) cùng5 sourcehashes/cleanup hợp lệ; root review nativebrand +2 probes PASS. Đóng SESSIONbugs01/02. Runtime7bfe94be91e5bf9eb99242498207b56abae3beb9564c54e737d68741db5b9c20; test57441bea05bcd5503079656e48e1b11aaa45798a19706c24c12f001fe10f128d; report767904185c671f6cf9d4a0ed0440d10633356430adc6fba9e0b261b0eaea23eb. Parent chưaPASS.

CORE bugs02–05 ghi đúng W3 review: locktail timeout, orphan slots, autorun acceptedtime và reconcile snapshot trước lock. Owner sửa, tester thêm oracles; CORE01latehook cũng còn phải kiểm. Pin unknown branch ghi card theo nguyên tắc nguồn0.8, không schema/API change. CORE W4 đợi sourceDONE; SESSION đã W7accepted. Một lệnh Python ghi docs bị SyntaxError trước execution, không file nào được ghi bởi lệnh lỗi; đã sửa cú pháp và ghi lại trong lần này.


### 2026-11-27 — CORE BUG06 quay W1 làm rõ TTL, nguồn0.9 freeze

Independentreview phát hiện grantconsumed runningretry saiTTL. Root chốt10s firstconsume, lease5s riêng choacceptedbinding; timeline0/9/11/14 ghiBUG06/card vàsource0.9 SHA256 e91f98d16a21608929d45a5050cddc92b94b1a8478bde0a80af39a423bf1ffe0. Owner đã sửa trướcW4, không schema/API delta vàSESSION27PASS cònhiệulực. COREsource syntaxđủ, QAfile đangviết; cácBUG01–06 cònFIXED_PENDING_CHECK, parentCONTROL khôngPASS. BUG05 focusedprobe newerfixpreservedqueuedjob/slot, khônggắnsourcecũFAILchonguồnmới.


### 2026-11-27 — CORE review BUG07–09 trước nativeW4

Independent reviewer tái hiện nonwinning pendingref leak sau succeeded(BUG07), nhận ra arbitrarycodegetter trong errormapper(BUG08), và actualsource74b8567a… oldqueuedtimer10 hủy manualHELLOaccepted9 trước runninglease14(BUG09). Ghi cases/source/probe scope riêng, không nativeclaims. COREowner đã sửa07/08, đang xử lý09; QA thêm exactoracles. Nguồn0.9/API không đổi, SESSIONlane vẫnready. FirstCOREW4 chưa chạy; không freeze metadata74b… làm final trước09fix.


### 2026-11-27 — CORE nguồn W3 hoàn chỉnh, đang chuẩn bị firstW4

Owner chốt source9fb8b015b4ae78627be2f539af66cc9080d3919b0f71841dbaee423f527d1823 syntaxPASS sauBUG09; QAowner đang hoàn thiện48 planned checks, chưa ghi chúng là kết quả. Root independent dependency-error probe trên nguồn mới PASS: INTERNAL_ERROR, getterCalls0; không nativeclaim. Clean tài liệu mới: đưa QA-SENDERrow vào đúng table, sửa metadata BUGCORE01 chỉ đúng owner/source/W3review; không đổi product đã kiểm. RUNTIME chỉ read-only W1 proposal trong lúc chờ CONTROL gate.


### 2026-11-27 — CORE W4 giữ50PASS/2FAIL, quay W3 đúng owner

First native CORE W4 trên9fb8b015…:46/48domain PASS +4infra, sourceStable=true và cleanup=true. C05-G còn1timer sau awaitdispose; root isolated native diagnostic xác nhận [1,1,1] qua hai event-loop turns, jobinterrupted. Mở BUG10 runtime lifecycle; không đổi expectedtimer0. C09-B STARTretry cùngt0 trái throttle3s: BUG11 harness, chỉ advance3000 trước retry và giữ pin/generation assertions. Giữ report failure history, CONTROL FAIL/W6→W3, RUNTIME chưa mở.

Các worker hiện báo out-of-credits; root tiếp quản CORE source/QA đúng allowlist hiện có, không thay dependency gates. Không cần sửa nguồn contract0.9/SESSION đã PASS. Bước kế: fix lifecycle/fixture, native W4, clean và W7 trên fingerprint cuối.


### 2026-11-27 — CONTROL W8

`python -B qa/test_audit_control.py --expected-control-sha <fileSHA>` đạt52/52 (48domain +4infra); SESSION27/27 còn hiệu lực. Native IndexedDB/session thật, identity/policy/delivery/factory/sink/timers là substitutes. C05-G dispose lifecycle và C09-B chronology đã fix, giữ first50PASS/2FAIL và lần fingerprintgate-dừng trướcbrowser trong report history. Root clean/recheck9inputs+contract cùng nguồn, sourcesStable/cleanup=true, no unhandled. CORE `bedd089befc9619c05094f11d737b5c214573ad58b3098848d543798d9438687`; QA `2f9e3c350a7b402a29018077089ba5d7f036e466a7a543ff22e5d8eeb81195aa`; report `fbb83980a258759484ff95ccd2e945875e3c300ad6cca05d101f07efd6d288dc`. Không productionwiring/permissiongrantdeny/actualworkerrestart/collector/view hoặc productacceptance.

W5→W7: root review epoch completion/cleanupFollowups drain, no dependency/source scope expansion, all9hashes+contract current. Không code đổi sau W4 nên W7 reuse bằng chứng theoWF01. CONTROL W8, bugs01–11 CLOSED; RUNTIME W0–W2 tiếp theo, parentPROTO IN_PROGRESS.


### 2026-11-27 — RUNTIME W0–W2 READY

Đọc background/import graph, exact audit/legacy routing, site-policy API và legacy VM harness; chốt minimal static assembly + nativeauthority + synchronouslistener. Không hook onSuspend/dispose và không tạo fake delivery/factory/sink để vượt capability gate. Card RUNTIME allowlist cụ thể gồm assembly/background/nativeQA/legacybridge+outputs. Native seed/declarativegrant tách SITE002prompt; parent không bị cycle với SITE003bootstrap. W3 mở trong scope này; nếu FAIL quay owner qua W6.


### 2026-11-27 — RUNTIME W4 đầu giữ lỗi fixture

Static assembly/background/bridge syntaxPASS, legacy11/11 PASS giữ oracle cũ. Native firstW4 7PASS/2FAIL: RT05 fixturekind page-analysis sai protocolkind analysis, mở RUNTIME-BUG01 và quay W3 harness; runtime không nới validator. Copy/runtime unchanged và profile/servers cleanup=true. Đã sửa fixture, còn W4 trước clean/gate.

RUNTIME W4 lần2 giữ14PASS/2FAIL RT12: fixture iframeID1 không phải native ID. BUG02 W6→W3 harness: lấy actualchild frameId bằng allFrames probe, không đổi expected/classifier hoặc thêm quyền. RT05 thiếuproviders đã qua; sourceStable/cleanup true.

RUNTIME W4 lần3/4 giữ26PASS/1FAIL sauRT23: ungrantedtabURL bịChromeche. BUG03 W6→W3 harness: native tabs.create ID +permissionboolean, không thêmquyền. RT14actualrestart đãPASSrow, summaryflag sửa ghi ngay. Command sửa đầu SyntaxError trướcexecution khôngghifile, lần4chạynguồncũ, historygiữ. Runtimekhôngđổi.

RUNTIME W4 lần5 giữ27PASS/1FAIL FRESH_HELLO_FAILED sauRT24; RT14 actualrestart=true. BUG04 source review thấy tabs.query.find cùngURL chọntabcũ. W3 đổi riêngqueryfixture vàassertdistincttab, không nớipin/authority. Runtimekhôngđổi; sourceStable/cleanuptrue.

RUNTIME W4 lần6 native30/30 PASS, actualworkerrestart/sourceStable/cleanup=true. W5 phát hiện constructorfallback directerror bypassclassifier/requestId, mởBUG05 W6→W3: unavailablecontroller vẫnqua realrouter. Thêm3DI synthetic-sender faultchecks riêngnative27, notRunlist; W4 phải chạy lại nguồn cuối. Bugsfixture01–04 còn pendingclosuretớiW7.


### 2026-11-27 — RUNTIME và parentPROTO W8 foundation

`python -B qa/test_audit_runtime.py` final33/33 PASS (27native +3synthetic-sender dependencyfault +3infra), `node qa/test_integration.mjs`11/11PASS. Staticimports/CSPstartup và native rawsender/router/controller/IDB/sessionauthority chạy thật; actualworker markerlost/liveexactbinding và missingcontrol→interrupted proof. Requiredloopbackgrant/testpolicyseed không là nativeoptionalgrantdenyUI. NoNOT_RUN;16inputs+allcopyoriginalhashes match, sourceStable/ownedprofile+fixture+serverscleanup true, failures history giữ.

Root W5 sửa constructorfallbackboundary quaBUG05, W7 rerun33 saucleanindent. BugsRUNTIME01–05 CLOSED. Runtime `490a05871264121b53b322bcebf838787a2ad5433f0d3d19129e7b0963e010f4`, background `fdf97f3e57f0de71b7040641a6010cc6a3281cd884c538903bccff2acdcb1826`, QA `ce84f7d54d5b0f7e9e1c05585e9edf0eec68bca4eff5ab33c26f4859021d7d9d`, report `457f8582a0b7ee9f03c5a0bcf038f65b23c0523eac16f7201ce32e38c70f178d`. ParentPROTO W8foundation, không productA1/GoogleChrome manual/scan4Kmotion3D/SITEprompt/VIEWsave/legacytokenmigration PASS. W9 DATA003 W0–W1, SITE002 cầncardreview khi triểnkhai.


### 2026-11-27 — W9 mở DATA003 W0→W1

Đã đọc SDD04 storage/refgraph, DATA001 verify/collect ExternalRefs và legacyviewcontract. Card DATA003 IN_REVIEW nêu rõ gapAPI/Summarycursor, snapshotidentity/hash và crypto-preflight→atomicreread race; DATA004 legacy overwrite/prune guard bắtbuộc trước productionSaveCaptureRefs. DependenciesPROTOđủ, không runtimeW3 trướccontract/W2. SITE002 depsđủ nhưng cầncardW0–W2 vànativepromptverification riêng; detector4K/motion/3D/UIA1 chưa nghiệmthu.

W7/tracking final:69Markdownfiles/265relativeLinks/34fencedBlocks/2121tableRows kiểm hợp lệ, zeroissues. Audit metadata bắt COREBUG01 dùng cột Trạng thái riêng nên vẫnpending dù receipt52PASS đã đủ; sửa metadata rồi recheck16CORE+RUNTIMEbugfiles đềuCLOSED. Criticalhashes CORE/SESSION/RUNTIME hiện hành; chỉ tracking đổi sauchecks, không productsource. Resume DATA003 W1 theo card, chưa runtimeW3 hoặc productionSave.


### 2026-11-27 — DATA003 W1 exactcontract draft

Đã đọc sources/moduleAPI/SDD và3reviewers read-only. Chốt candidatecontract0.1: Saveprimitive giữID/time/hash, strictverify khôngscrub; preflight closure+rawstamps vàfinalsameTXreread/add; bounded256lineage/1024sources/64MiBwork. ListclosedSummary refsnotchecked, livekeysettuples/canonicalcursor, errorsnoleak. W1 independentreview trướcW2/source; DATA004guard giữproductionSaveabsent.


### 2026-11-27 — DATA003 W1→W2 READY, source0.2

Hai finalreviewers nhậnphantomlist/concurrenttarget/self/errorprecedence vàrootđã xửlýexact0.2; chapter04v0.8 linknormative, DATA001/protocol/DBruntime khôngđổi. Card3fileallowlist/sourceownerimplement_data001/QAownerbrowser_readiness, rootdocs vàread-onlyreviewerimplement_site001. W3 được mở trongscope; nativeW4sau sourcefreeze, productionSave/refretention chưađược mở bởi repo task.

DATA003 W3 start: contract0.2 freezeSHA1918b186e1b60eaccf53c8efdb7ec89cac489bdfc833abe84edb811ec787a4a1, ownrootvalidationbeforeconflict/fullclosurebeforeREPLAY explicit. Sourceowner vàQAowner đãđược giao đúng3fileallowlist; reviewer3readonly. No nativeW4/PASS trướcsourceDONE.

DATA003 W3 supportcheck:70Markdownfiles/270relativeLinks hợp lệ, không fence/tablewidth/linkerror. Dependency CORE/RUNTIME sourcehashes hiện hành vẫn PASS; SDD04v0.8 chỉthêmcontractrepo, khôngsửa scope đãkiểm của DATA001/PROTO. Root ràsignal/nativegetter và listSummaryworstcase bound, chuyểnregressioncaseschoQA.

DATA003 W3 clarification: nativeTXabort trướccommit với tx.errornull hoặc nativeAbortError ánhxạ JOB_INTERRUPTED nhưcatalognativeabort; khôngthêm API/semantics, unknownrequesterror INTERNAL/quota brand STORAGE. Sourceownerđãđược chốt, QA phânbiệtnativeTXabort vàsignals. Contractfullhash sẽfingerprint lại ởW4 vì wordingnàythêm saufreezemetadata; không đổi query/DTO/graphscope.


### 2026-11-27 — DATA003 source W3 DONE, QA độc lập hoàn thiện

Sourceowner giao analysis-repository.js499lines SHA1b1e7119a4f4488f5bde102d76390b66384d5bee4df128e216e9264404b71db4, node--checkPASS. Root đọc nguyênlý rawbudget/preflight/finalpending/absenttargetCAS/Signalrace/listkeyset+phantomfence, chưa thấy blocker; reviewerđộc lập đangxemnguồncuối. QA draftnative39+cases cònviết, pre-reviewchỉra asyncarrow/depthboundary/replaydigestphase đểfixfixturetrướcDONE; chưa nativeW4/PASS. Productioncapabilities/retentionvẫngiữgate.


### 2026-11-27 — DATA003 firstW4 PASS59 nhưng W5 quayW3

Native59/59 gồm55domain+4infra, real40/64MiB/50kvalues/1024sources/races/cleanup;9sourcehashesmatch, report3f9c296a7a5963db96b9284de29dae5252c5ab37d986cc6dc3cb7a7c0ea3dc07. W5 independentNodeprobe actualsource tái hiện revokedProxy→rawTypeError trong mapper (BUG01); QA+sourceowner nhận R34gate-release oracle thiếu boundedrejection vàlateopencase chưaexplicit (BUG02). DATA003 FAIL/W6→W3source/QA theoallowlist, khôngđiW8 chỉvìsuitegreen. FirstPASS giữđúngscope/history, sourcefix/regression sẽrecheck.

DATA003 BUG01sourceW3fixDONE b66616bc46829d3869dfab1ff80d033baf6b6833a23878bcfae07058216dc342, syntaxPASS; minimaldataCode safeinspectiontrycatch. QA đangstrengthenR34/heldnativeopen/revokedProxyfault; root/reviewerindependentprobe trướcW5/W7. Khôngđổi source khác/registry/retention.

DATA003 BUG02QAfixDONE c167d8f197a2b32018394774ea303ab8208ef4e9be68c57c98c1ee77cef5d7e1,57domain+4infra đang chạy trênsourceb66616bc. RootinertimportNodePASS exportsđúng4 khôngIndexedDB/Chrome effect khiimport; khôngnativelifetimeclaimtừNodeprobe. First59PASS giữhistory; chưaW8 đếnreview/checkcuối.

DATA003 W5/W7 đã61/61 PASS (57domain+4infra) b66616bc/c167d8f; reviewer2NodeprobesfinalPASS fixedINTERNAL vàlateclose1. Clean2docphát hiện contractheader implementationstatus vẫn“W2READY/chưaPASS” dễstale; thay bằng stable normativeprofile linkcurrenttask, khôngđổiAPI/DTO/error/budget. Vìcontract nằm trong9fingerprintedinputs, QAowner phải repin exactnewhash vàrecheck61 trênnguồncuối, khôngđổi domainoracles; bản61PASStrước giữhistory.


### 2026-11-27 — DATA003 W8 repository primitive

`python -B qa/test_audit_repository.py`: final **61/61 PASS** (57domain+4infra), Chromium158.0.8127.18/native IndexedDB/WebCrypto/legacyPNGdecode. Có kiểm immutable/concurrent saves, root/ancestor/CaptureRef integrity, cycles/limits, exactsource mutation fences, rollback/abort/lateopen, livekeyset/ties/deletedboundary/phantom và fixederrors. Quota/unknownexception wrappers làfaultinjection; không actualquotaexhaustion. R34publicreject trước mởdigestgate, R56lateconnectionclose/action0/observer1, R57revokedProxy→INTERNAL và0error/unhandled.

W5 phát hiện BUG01runtime mapper vàBUG02QAcoverage, đãfix/recheck/clean; cảhai CLOSED. Lịch sử59PASS rồi61PASS giữ nguyên; final61PASS sau stablecontractheader/repin. Rootverify9fingerprints trước/sau/hiện hành, privacy vàcleanuptrue; inertimportNode+2independentNodeprobes PASS riênglớp. Không source/module khác bị sửa bởi source/QA lanes.

Source `b66616bc46829d3869dfab1ff80d033baf6b6833a23878bcfae07058216dc342`; QA `69ccef5c1107e6393c394d0b14dbc49c8f8c15410d5ce9f490873fa97795bff1`; contract `d14f5a5f9f8a398d573fe9416c6addc49772f1333eab41ea3685142d614791eb`; report `3e75da2d7787fe41b37151e5268b37f395ee3f61195797f362ea5a8a35c4a78c`. Phạmvi chỉrepositoryprimitive; chưa runtimecapability wiring, productionSave/retention/delete/GC, permissionUI, detector/visual/productacceptance. W9 DATA004 W0–W1, chốt guards trước bật Save.


### 2026-11-27 — DATA003 W9: mở DATA004 W0–W1

Đã tạo card DATA004 và đọc lại putCapture/pruneCaptures hiện hành: overwrite và retention chưa kiểm nguồn audit. Card nêu rõ ref graph, schema chưa có validator, transaction race, latestCaptureId, quota/GC và chia child tasks trước W3. DATA003 PASS không mở production Save; resume tiếp theo là DATA004 W1, không có runtime guard nào được tự nhận đã triển khai.

Kiểm tra bàn giao cuối: 73 tệp Markdown, 277 liên kết tương đối, 36 khối fenced và 2.166 hàng bảng hợp lệ; không lỗi. Chín fingerprint của report DATA003 vẫn khớp nguồn hiện hành, hai bug có metadata CLOSED và cleanup được xác minh. Chỉ tracking cập nhật sau kiểm thử. Resume tiếp theo: DATA004 W1 theo card; production Save và detector/UI chưa được nghiệm thu.

### 2026-11-27 — DATA004 W1/W2 → GUARDS W3/W4

User tiếp tục DATA004 bảo vệ nguồn, nhắc Save/UI và detect4K/motion/3D chưa hoàn tất. Đọc lại AGENTS/WF01/card/SDD04/db/repository/jobs/validator trước sửa. ContextMode resume/execute lỗi schema7/expected6; doctor xác nhận lỗi, không upgrade plugin ngoài scope. Không Git; baseline db SHA1e4dd442... từ frozen DATA003 dependency. Chốt contractsource-guards0.1 và child GUARDS allowlist; quota/GC tách child W1, không tự nhận parentPASS.

W3 guards giữ snapshot đầu vào, canonical so cả private bytes, ID/time/bounds, tất cả quyết định phá hủy cùng transaction11stores. CaptureRef/analysislineage pin nguồn; unknownschema/corrupt/dependentopaque/activejob giữ nguồn và lỗi cố định. Terminaljob dùng validator hiện có. API nội bộ deleteCapture/deletePageAnalysis/prunePageAnalyses không routercapability. Put/prune legacy đã qua guard; pointer chỉ sau commit.

FirstnativeW4 33PASS/2FAIL, cleanuptrue/sourceStabletrue. BUG01 về W3QA: retryableterminal phải false theo protocol; abort injection chuyển sang native seconddeletesuccess để kiểm rollback, không enqueue-after-abort unrelated. Rerun35/35PASS giữhistory. W5 review thêm fixedopenerror/malformeddate admission và strongerfinalfence races/count/byte bounds; W4 mở rộng đang chạy. Chưa W8 hoặc productionSave. Các nguồn phụ thuộc db.js cần regression/repin có ghi rõ trước evidence cuối.

### 2026-11-27 — DATA004-GUARDS W5/W7/W8 PASS; parent còn QUOTA-GC

Final GUARDS45/45 (42domain+3infra), Chromium158/nativeIndexedDB/WebCrypto: nguồn đãpin không overwrite/delete/prune; samecanonicalreplay được giữ; missing/cycles/futureschema/corrupt/opaque/activejob failclosed; terminaljob hợp lệ khôngpin. Có giữ nguồn bắc cầu, nocascade, deterministicretention, earlydigest/postpreflightsourcedigest/finaladd transaction races, 8concurrentruns, 10k/10001rows, real64MiBgraphbound vàexact40MiBlegacy/+1byte, rollback/fixederrors/noHTTP/connectioncleanup. BUG01 CLOSED, history33/2 và35PASS giữ nguyên. Quota/abort/revoked là injected faults, không diskexhaustion. Safeopen/date admission fix đãđược finaltest; không runtime edit sauchecks.

Regression nguồncuối: repository61/61 sau explicitdbrepin và thêm transitiveguard/jobs/protocolfingerprints, không đổi61oracles; migration39/39; jobs44/44; runtime33/33 với actualworkerrestart; smoke13/13+36browserassertions; Nodeintegration11/11 với doubles. FinalGUARDS rerun sau QAmetadatachange45/45; mọi nativecleanup/sourceStable true. Không claimpermissionsUI/visual/detector/useracceptance.

Final dbSHA `0d08619138d033d72efc132bbc5a286976976d934e9a12312f090173f2c320d3`, guardSHA `0533618ee1b8f4a461924ea0093ec8fcc4954fed61cc40c2a50c64c4c68de2fc`. GUARDSreportSHA `8e3eb02775399f6708d02de6d710504f49dc4be316f786384dcee1e7fbfde758`; receipt source-retention-final-receipt.json xác minh7reports,84inputfingerprints hiện hành, privatecanaryabsent và78Markdown/288links/fences hợp lệ. Linkchecker lầnđầu hiểu code `capabilities[type](ctx)` làlink; correctedprose-onlypass, initialverification giữtrongreceipt, không sửa protocol đểnéfalsepositive. Không pycache/profile/userDB bịdọn ngoàihelper; runtimechỉdb.js+newguard, cácmodule/UI khác khôngđổi.

W9: DATA004-GUARDS PASS đúngprofile; DATA004parent IN_PROGRESS, next QUOTA-GC W1. 64MiBgraphworkbound khônglàmetadataadmissionquota; binaryresource256MiB/GC chưatriểnkhai. SAVE/DELETE messagecapability, Save/UI vàdetect4K/motion/3D vẫnchưa hoàn tất. Không tựđánh toànDATA004/A1/productPASS.

### 2026-11-27 — DATA004-QUOTA-GC W1–W9

Reviewed the DB v3 resource and attachment shapes and the existing Save transaction. Added the 64 MiB stored metadata check in the final transaction. Dedupe and retention use their own budgets. Compact graph data lets cleanup recover historical databases above the metadata cap. Added the internal attachment and resource repository with the 256 MiB unique-Blob cap, reference-aware pressure cleanup and atomic publish. Production MHTML migration, export lease ownership, A2/M writers and audit UI are separate rollout work.

Native quota and GC checks passed **13/13**. Both exact byte limits and one-byte overage were exercised using real data. Source locks preserved the outcome of both GC/write orders. An injected quota error rolled back cleanup and inserts. W5 review found same-size damaged Blob reuse and closed BUG01 after digest verification and the final native recheck. Browser quota exhaustion was not exercised.

Final regressions passed repository 61/61, guards 45/45, runtime 33/33 and smoke 13/13 plus 36 browser assertions. The newer guard report validates the adjusted G39 recovery behavior. The earlier guard receipt remains historical. Source hashes and isolated profile cleanup passed. DATA004 is PASS for A1 DB v3. SITE002 permissions UI is next on the board. Save/UI and 4K, motion and 3D detectors remain open.

### 2026-11-27 — SITE002 W1–W4

Reviewed current router, protocol and policy store. Implemented the popup, exact-origin storage update and durable pending receipt. Popup reads capability and policy separately and refreshes after a decision. The worker rechecks permissions. Denial leaves the stored policy unchanged. An interrupted pending command can confirm existing policy without writing an old intent again.

Automated evidence 10/10 PASS on final source. Two tests use the native MV3 worker and real permission API for permissionless denial and receipt behavior. Eight browser popup tests use a permission adapter for clicks, denial, response loss, stale tabs and narrow layouts. RUNTIME 33/33 and smoke 13/13 plus 36 browser assertions pass. Fixed the test adapter and popup fold issue in SITE002 BUG01. Reviewed screenshot states at popup width. The browser toolbar and permission prompt require their own verification.

Windows Computer Use pipe unavailable. The isolated headed Chromium harness opens the actual toolbar popup via CDP. User requested notification if permission is needed. Sent instructions to deny and then grant loopback access. Until both decisions are verified on the final source, SITE002 remains at W4 and SITE003 waits.

SITE002 BUG02. User completed a native Chrome grant. The browser granted access but the policy did not persist. A persistent confirmation tab fixes the transient popup lifetime. An initial fragment-based handoff was rejected by the plain popup sender contract. The final handoff uses session storage keyed to the confirmation tab and navigates to the plain authorized URL. WK03 proves acceptance by the real worker. The complete automated suite passed 13/13 and smoke passed 13/13 plus 36 browser assertions. The fixed native grant prompt is open for the user's decision.

The final native grant regression passed 3/3 on Chromium 158. It verified the toolbar handoff, real grant and exact-origin stored policy, and disabling a policy while retaining host permission and the sibling-port policy. Profile cleanup and stable source checks passed. BUG02 is closed. The separate native denial gate remains open for SITE002.

### 2026-11-27 — SITE002 W7–W9 PASS

Added a denial-only QA mode to retain separate grant and denial receipts. Real Chromium 158.0.8127.18 passed denial **2/2** on a new loopback profile. The native permission dialog showed Deny. Chrome returned refusal to the extension tab. The harness read back grant=false, no saved policies and zero registered scripts. Unexpected-grant attempts remain in report history. The result is based on the browser and app read-back.

Grant **3/3** remains valid on identical extension sources. Only the test harness changed to add the negative path. Its final automated recheck passed **13/13**. Source hashes, profile cleanup, existing smoke evidence and artifact links were checked. SITE002 PASS for policy activation and optional host permission. SITE003 dependency is satisfied and starts at W0–W2.

### 2026-11-27 — SITE003 W1–W9 PASS

Reviewed Chrome scripting and MessageSender APIs, SDD03/14 and SITE002 receipt ordering. Added a registration owner, an isolated bootstrap and a read-only HELLO port. Startup restores missing authorized registrations. Enable checks browser permission and registration before saving policy, then warms matching open documents by documentId. Final disable drops the shared registration if no sibling origin needs it. Existing scanner HELLO and the audit protocol contract remain under their previous owners.

Final Chromium 158.0.8127.18 checks **8/8 PASS**. Exact origin, main frame, repeated injection, reload, real worker restart, shared port removal, unrelated registration and fixed error receipt verified. Bootstrap created no audit job. First seven results remain in report history. Runtime **33/33**, SITE002 automatic **13/13**, Node legacy **11/11** and extension smoke **13/13 + 36 browser assertions** pass. Copied manifest adds only a required loopback host permission. Profile and fixture cleanup confirmed. SITE003 closes without a new user grant. SITE004 starts at W0–W2 for revoke and live-document teardown.

### 2026-11-27 — SITE004 PASS và SCAN001 CORE PASS

Đã đọc tệp mục tiêu người dùng và giữ toàn bộ phạm vi trong PRODUCT_GOAL.md. SITE004 nối native disable/revoke và reconciliation vào binding documentId ephemeral. Chromium PASS 4/4 gồm BFCache thật, worker restart và permissions.remove trên grant optional trong fixture. BUG01 đóng sau sửa startup fixture và chờ pageshow. SITE003 8/8, runtime 33/33, SITE002 automatic 13/13. Không yêu cầu user cấp quyền.

SCAN001 CORE triển khai inventory main-frame theo batch, node key stable, cap 5000/200, active/wall budgets và privacy projection. Native fixture PASS 7/7. CORE chưa tự chạy trong sản phẩm. SCAN001 RUNTIME vẫn mở cùng detector/layout/media/motion/3D, view, save và các gate tái dựng rộng hơn.

SCAN001 RUNTIME COORD độc lập PASS 5/5. Kiểm debounce 750ms, start interval 3s, 10 auto/document, manual vẫn chạy, stale abort và không overlap, suspend/dispose, MutationObserver Chromium và bỏ synthetic resize. Controlled timing/delegate được ghi đúng lớp. WIRE cần nối worker generation, authorization, detector draft và ephemeral sink trước khi bật sản phẩm. Goal vẫn mở toàn phạm vi.

### 2026-11-27 — SCAN001 WIRE STORE và COMMIT W8–W9

Kho tạm dùng session storage và WebCrypto thật trong hồ sơ Chromium cô lập. STORE 10/10 kiểm đúng trần 1 MiB mỗi bản và 4 MiB tổng, tối đa 10 tab đã công bố, quota native, thay pointer sau commit, retry và exact cleanup. Lượt 9/10 được giữ để theo dõi [STORE BUG01](bugs/A1-SCAN-001-STORE-BUG-01.md). Nguồn dung lượng và cách đo của trình duyệt được đối chiếu với [Chrome Storage API](https://developer.chrome.com/docs/extensions/reference/api/storage#property-session).

Worker đã nối factory inventory và sink. COMMIT 37/37 gồm validate generation và worker-owned identity, job/receipt IndexedDB, kết quả session đúng digest, khôi phục cùng snapshot sau worker restart, và cleanup theo navigation/disable. Dữ liệu inventory được harness gửi từ isolated world. [COMMIT BUG01](bugs/A1-SCAN-001-COMMIT-BUG-01.md) và [COMMIT BUG02](bugs/A1-SCAN-001-COMMIT-BUG-02.md) đã đóng. Regression cuối gồm SITE002 tự động 13/13, SITE003 8/8, SITE004 4/4 và smoke 13/13 cộng 36 assertion trình duyệt.

Resume tại COLLECTOR W1. Quyết định admission qua browser documentId, giới hạn scheduler và đường quét thủ công cần bằng chứng trên bootstrap production. Detector 4K, motion, 3D, UI và Save vẫn ở các gate tiếp theo.

### 2026-11-27 — A1 scanner, detector, Studio và Save

Scanner tự động theo policy exact-origin và quét thủ công đúng browser documentId đã nối vào production. Studio hiển thị số đo layout, typography, metadata media, CSS/Web Animations và canvas. Rules nội bộ dùng bằng chứng giữ provenance. Save có idempotency, giữ tối đa mười bản không được tham chiếu và đọc lại được sau khi đóng nguồn hoặc restart worker.

Chromium collector 11/11, Studio 8/8, runtime 37/37, benchmark 24 lượt. Lượt collector C11 có hai lần hụt điều kiện xuất bản khi chạy thử lại. Harness giữ lịch sử và bổ sung kiểm 101 animation native cùng trạng thái job trước khi đọc coverage. Hai lượt sau đạt 100 bản ghi và `partial`. Nguyên nhân của hai lượt cũ chưa xác định. [Collector](../../qa/artifacts/inventory-collector-report.json) · [Studio](../../qa/artifacts/analysis-studio-report.json) · [Benchmark](../../qa/artifacts/analysis-benchmark-report.json)

Repository 61/61, graph retention 45/45 và quota 13/13. Đã cập nhật fingerprint phụ thuộc đã review của `analysis-repository.js`, `page-analysis.js`, `source-retention.js` và `protocol.js`. Các oracle của repository giữ nguyên.

### 2026-11-27 — A2 phiên quan sát và A3 bản dựng localhost

Sampler chạy qua production worker, nhật ký IndexedDB theo chunk, có pause/resume, mốc chữ, PNG crop, và tải gói được kiểm CRC/hash. Regression qua restart worker giữ các chunk đã xác minh. J11 đối chiếu hai tài liệu thật với CSS và nội dung khác nhau. Worker yêu cầu bản dựng ở loopback, analysis và document khác trước khi cho lưu quyết định duyệt. Test automation nhập xác nhận trong profile cô lập. Nghiệm thu với người dùng và hành vi tab hidden trong trình duyệt có giao diện vẫn mở. [Luồng quan sát](../../qa/artifacts/observation-journal-report.json) · [Sampler](../../qa/artifacts/motion-sampler-report.json)

### 2026-11-27 — W8 M1 ZIP v1 và screenshot fence

Studio xuất tài nguyên theo SHA-256, manifest kiểm MIME/chữ ký, replay offline và gói chẩn đoán khi crop thiếu. MHTML toàn trang tải riêng. Capture giữ browser documentId trước/sau screenshot, dùng chung bộ giãn nhịp với ảnh mốc và crop theo biên floor/ceil. Chromium 8/8 gồm picker, capture trang, tải thật, CRC/hash và loại tài liệu bị đổi. Harness W4 ban đầu chỉ chờ ACK reload. W5 sửa fixture để đợi browser documentId mới thật trước khi nhận ảnh. Regression Node 11/11 giữ kiểm legacy và thêm crop phân số trong ca hiện có. [QA capture pack](../../qa/artifacts/capture-pack-report.json)

M1 readiness, Capture v2 cùng lease và atomic resource commit vẫn mở. M2 có engine pixel đạt năm dữ liệu chuẩn, phần ghép capture tĩnh và repair pack còn mở. M3, M4 và các adapter tái dựng vẫn theo [mục tiêu sản phẩm](PRODUCT_GOAL.md).

### 2026-11-27 — W8 A2 metadata video và recheck A3

J01–J12 PASS Chromium 158. J12 xác nhận mã production đo hai frame decoder thật 1280 × 720 dù video hiển thị 320 × 180 CSS px. Worker chỉ chấp nhận metadata cho node video đã biết trong nguồn. Khoảng cách mẫu từ một giây, lưu và mở lại trong Studio. Gói không chứa byte video. Harness trước khi sửa chỉ chờ số chunk và đọc khi có một frame, nên recheck chờ trực tiếp số frame đã được commit. Lượt đầu được giữ trong lịch sử báo cáo. Sampler core 5/5, Studio 8/8, runtime 37/37 và pixel 5/5. [Báo cáo J12](../../qa/artifacts/observation-journal-report.json)

### 2026-11-27 — W8 M1 replay fidelity theo phản hồi demo

Người dùng gửi ảnh Studio có vùng minh họa trống và yêu cầu độ khớp trên 95%. Đọc code xác định 69% là fit scale. Baseline native PNG với pixel-rgb-v1 ghi desktop hồng/vàng 82,59%/72,13%, mobile 79,98%/73,37%. Collector trước sửa bỏ ảnh cho đến khi nhúng thủ công, root body bị HTML parser/wrapper tác động và rem thiếu font-size của html nguồn.

Collector mới tự nhúng ảnh/font cùng origin và blob trong source context, omit credentials/referrer, redirect error, no-store, deadline 4 giây cả lượt, 6 MiB/asset và 8 MiB lượt nhúng sớm. Body giữ bằng container có computed styles, root html giữ font-size. File HTML local dùng worker đọc byte ảnh sau khi kiểm file access và đối chiếu URL với document.images tại browser documentId nguồn. Payload có URL file chưa quan sát không cấp quyền đọc. Studio ghi rõ Thu phóng …% · vừa khung.

Final Chromium 158.0.8127.18, DPR 1. Desktop hồng/vàng và file local đạt 99,9667% pixel khớp, mobile hồng/vàng đạt 99,8353%. Body/section có font riêng, blob, pseudo, padding và rem đạt 99,6416%/99,5349%. Metric giữ ngưỡng bất kỳ kênh RGB lệch trên 16, tính 100 × (1 − changedPx/unionPx). Bảy ca đều >95%, replay không request mạng. Iframe Studio sandbox rỗng và decode ảnh được.

Final policy 5 checks gồm omit cookie/referrer với cookie canary, cross-origin manual, query nhạy cảm, MIME/6 MiB và URL file giả chưa quan sát. ZIP Chromium 8/8, Node integration 11/11, pixel golden 5/5. Fingerprint nguồn, source stability, cleanup profile/fixture đều ở [report final](../../qa/artifacts/replay-fidelity-report.json). [Baseline](../../qa/artifacts/replay-baseline-report.json), ảnh reference/replay/diff/Studio và [task](tasks/M1-REPLAY-FIDELITY.md) giữ phạm vi, các lỗi harness và cách khôi phục. Clean/recheck hoàn tất, BUG-01 đóng, USER_ACCEPTED chưa có. Người dùng cần reload extension, tải lại trang nguồn và chụp mới. Capture v2/readiness, pairing tĩnh M2, repair pack và các gate M3/M4 còn mở.

### 2026-11-27 — W8 M1 readiness

Hai lối chụp dùng cùng cửa sổ quan sát font, ảnh, rect, DOM và trạng thái động đến hậu kiểm PNG. Dữ liệu readiness v1 được hiển thị trong Studio. Thay root trong cùng tài liệu dừng commit. Đổi scroll hoặc geometry giữ dữ liệu chẩn đoán, ảnh cùng geometry khi text đổi chỉ dùng tham khảo. Observer/timer/frame được giải phóng; ZIP v1 tiếp tục dùng projection legacy.

Chromium 9/9 readiness, ZIP 8/8, replay 7/7 đạt 99,53–99,97%, policy tài nguyên 5/5, Node integration 11/11 và pixel golden 5/5. Fixture kỹ thuật dùng manifest bản sao. Ca đổi nguồn dùng screenshot native và thao tác DOM có điều khiển. [Task, báo cáo và các giới hạn](tasks/M1-READINESS.md). W9 mở bước review Capture v2, environment và lease trước ghép cặp so sánh tĩnh.

### 2026-11-27 — W8 M1 Capture v2

Hai lối capture ghi schema 2 vào DB v3, với schema công khai băm SHA-256 và Blob cùng transaction. Studio đọc cùng transaction rồi xác minh byte. Nhúng tài nguyên tạo snapshot dẫn xuất, MHTML tải riêng qua attachment. Worker giữ renderer ID theo phiên, zoom và preferences của tab lúc chụp. Phiên chụp hết hạn sau 30 giây. Token picker cũ mất hiệu lực khi worker restart. Giãn nhịp screenshot có mốc thời gian trong session storage.

Chromium 15/15 cho capture/ZIP v2 và v1, gồm abort nguyên tử, sai byte cùng kích thước, giữ bản cha, MHTML, và worker restart. Readiness 9/9, replay 7/7 đạt 99,53–99,97%, repository 61/61, migration 39/39, retention 45/45, quota/GC 13/13, Node integration 11/11 và pixel golden 5/5. [Task, bằng chứng và phần tiếp theo](tasks/M1-CAPTURE-V2.md). W9 mở review M2 pairing tĩnh.

### 2026-11-27 — W8 M2 ghép cặp ảnh tĩnh

Studio chọn bản gốc và bản dựng, kiểm điều kiện và ghim hai nguồn khi lưu Comparison. Bản v1 và các cặp thiếu điều kiện chỉ dùng tham khảo. Cặp đủ điều kiện có cạnh nhau, chồng ảnh 50/50, ảnh sai khác và xem 100%. Worker tính theo recipe pixel-rgb-v1, có tiến độ và dừng được. Studio kiểm lại PNG mỗi lần mở hoặc tính.

Chromium 5 nhóm đạt, gồm ảnh lệch kích thước, cặp bất biến, lỗi integrity, thay nguồn khi commit và giữ nguồn qua prune. Union 96.000 px, sai khác 38.400 px, MAE 102 trên ca hình học. Regression ZIP, replay, repository, retention và motion đều đạt. [Task, ảnh Studio và báo cáo](tasks/M2-STATIC-PAIR.md). W9 chuyển sang annotation và repair pack của chương 11.

### 2026-11-27 — W8 M2 đánh dấu và xuất gói sửa

Studio có vùng đánh dấu, mức độ, quan sát, mục tiêu và checklist VIS cho cặp đã lưu. Mỗi lần lưu tạo báo cáo mới, giữ cặp và bản trước bằng tham chiếu. Worker xuất đúng report ID, kiểm lại SHA-256 ảnh, xuất ZIP đủ 8 tệp cho cặp so sánh được và 6 tệp cho cặp chỉ tham khảo.

Chromium 4 nhóm đạt, gồm tọa độ ở 50/100/200%, DPR 2 với scale PNG 1, lưu phiên bản, hủy worker, lỗi byte và CRC/SHA-256 ZIP. Regression cặp tĩnh 5/5, capture ZIP 15/15, replay 7/7 đạt 99,53–99,97%, repository 61/61, retention 45/45, quota 13/13 và Node 11 cùng dữ liệu chuẩn pixel. [Task và bằng chứng](tasks/M2-REPAIR-PACK.md). W9 tiếp tục review duyệt bản dựng và kiểm hai vòng sửa tại localhost.

### 2026-11-27 — W8 M2 duyệt bản dựng và hai vòng sửa

Studio duyệt báo cáo đã lưu sau checklist và xác nhận. Worker đặt quyết định trong phiên bản bất biến, gắn SHA-256 của báo cáo nguồn và cặp. Tạo cặp mới giữ lựa chọn ảnh gốc. Sao chép issue từ cặp trước đặt lại trạng thái và bỏ tọa độ cũ.

Chromium 158 đạt bốn nhóm, gồm từ chối duyệt khi checklist thiếu, issue mở, cặp chỉ tham khảo, hash cũ hoặc PNG hỏng. Ba bản React/TypeScript/CSS trên localhost cho sai khác 22.841 → 4.630 → 0 pixel trên 168.000. Rà Studio ở desktop/mobile. Các lỗi cầu nối VM và thao tác fixture đã đóng sau kiểm lại. W9 chuyển sang QA và người dùng duyệt section công việc ở M3. [Task, bằng chứng và giới hạn](tasks/M2-REVIEW-LOOP.md).

### 2026-11-27 — M3 đối chiếu Xưởng Mực và bàn giao local

Chạy demo gốc và bản dựng React/TypeScript/CSS riêng trên hai cổng loopback. Probe phát hiện chú thích JSX thiếu khoảng trắng giữa hai phần và đã kiểm lại sau sửa. Chromium 158 xuất bốn cặp toàn vùng ở 1536 × 900 và 390 × 900 CSS px với hai trạng thái màu. Cả bốn PNG đối chiếu có SHA-256 trùng ảnh gốc, 0 pixel sai khác và checklist VIS-01…06 được lưu vào báo cáo nháp.

Kiểm tiếp gói ZIP extension dùng manifest nguyên bản trong profile sạch. Gói nguồn Xưởng Mực build lại giống byte và kiểm di trú DB đạt 39/39. Báo cáo HTML có ảnh, checklist và các gói tải về. Task đạt kỹ thuật trong phạm vi demo, quyết định người dùng và quyền/toolbar manual vẫn mở. [Task và bằng chứng](tasks/M3-XUONG-MUC-REVIEW.md).

### 2026-11-27 — W8 kiểm toolbar M3 và W0–W2 kế hoạch M4

Chrome 158.0.8127.88 dùng gói local nguyên bản trong profile tạm. `activeTab` chỉ có sau toolbar, mất khi đổi hostname và được cấp lại khi mở toolbar ở bản dựng. Hai snapshot cùng repair ZIP đạt CRC và hash. Cặp 768 × 1024 có 0 pixel thay đổi. Sau worker restart mở lại đúng capture/report và dọn profile tạm. [Task và báo cáo](tasks/M3-CHROME-TOOLBAR.md).

Chuẩn bị năm bước của M4 theo SDD 13. Kiểm trước Xưởng Mực có toàn bộ vùng tại ba preset và hai màu. W1 tiếp tục chốt cách giữ refs, chuyển validator từ dữ liệu dự phòng M3 sang nhóm và biểu diễn ô thiếu nguồn. Triển khai group, matrix và export theo gate M3. [Kế hoạch M4](tasks/M4-RESPONSIVE-PLAN.md).

### 2026-11-27 — W8 kiểm quyền website và review M4

Chrome 158 chạy nguyên bản ZIP bàn giao. **Deny** giữ grant, policy và content script rỗng. **Allow** bật đúng origin của fixture, với một đăng ký script và `localhost` chưa cấp. Thu hồi qua API Chrome dỡ script, giữ lựa chọn và hiện lý do trong UI. Đã dọn browser profile và server tạm. [Task, ảnh hộp thoại và báo cáo](tasks/M3-CHROME-OPTIONAL-PERMISSION.md).

SDD 13 v0.3 giữ `CaptureRef` bắt buộc trên variant đã lưu. Ô thiếu ở draft phải hoàn tất trước khi lưu nếu được đánh dấu bắt buộc. Revision chỉ có mục tùy chọn vẫn hiển thị phạm vi và chưa có quyết định duyệt. Tiếp tục W2 của repository khi cổng M3 đạt. [Kế hoạch M4](tasks/M4-RESPONSIVE-PLAN.md).

### 2026-11-27 — nghiệm thu Xưởng Mực và W8 CaptureGroup

Người dùng xác nhận “duyệt qua bước tiếp theo” cho báo cáo Xưởng Mực. Bản ghi quyết định gắn đúng bốn cặp viewport/màu, ID/hash của capture và báo cáo đã xem. Báo cáo HTML hiển thị quyết định qua cuộc trò chuyện. [Nghiệm thu Xưởng Mực](tasks/M3-XUONG-MUC-REVIEW.md).

Repository M4 lưu revision bất biến, lấy viewport từ capture đã xác minh và giữ ref của mọi revision. Chromium kiểm hai tab lưu cạnh tranh, xóa ảnh ngay trước commit, nguồn v1/v2 qua prune/GC và xóa nhóm có kiểm tra phụ thuộc. Retention 45/45, migration 39/39, quota/GC 13/13 và hồi quy cặp tĩnh/hai vòng sửa đạt. W9 chuyển sang trình sửa và ma trận Studio. [Task và báo cáo](tasks/M4-CAPTURE-GROUP.md).

### 2026-11-27 — W8 trình sửa và ma trận Studio M4

Studio tạo bộ tham chiếu từ bản chụp hoặc danh sách, lấy viewport từ ảnh nguồn và lưu revision mới. Ma trận hiển thị ảnh, trạng thái, ghi chú chuẩn bị và mục bắt buộc. Kiểm xung đột hai tab giữ nháp, lịch sử chỉ đọc, ảnh cũ và ảnh hỏng được phân biệt.

Chromium 158 đạt 4/4 nhóm với profile tạm, kiểm hẹp 390 px và desktop 1440 px. Hồi quy ghép cặp, repair ZIP, và Phân tích Studio đều đạt. W9 nối ghép cặp và trạng thái review theo revision. [Task, ảnh và báo cáo](tasks/M4-GROUP-STUDIO.md).

### 2026-11-27 — W8 ghép cặp và tổng hợp duyệt theo phiên bản M4

Comparison kiểm ảnh nguồn của đúng mục trong giao dịch ghi. Studio mở cặp và báo cáo theo phiên bản đã chọn, lưu lựa chọn báo cáo trên trình duyệt và kiểm lại cặp/báo cáo trước khi tính duyệt. Bốn nhóm Chromium đạt, cùng hồi quy cặp tĩnh, repository nhóm, ma trận và hai vòng sửa. Kiểm hình ảnh tại 1440, 768, 390 px. Đã đóng lỗi harness do checklist giữ trạng thái mở giữa hai cặp. W9 chuyển W0 của ZIP nhóm và brief. [Task, ảnh và báo cáo](tasks/M4-GROUP-REVIEW.md).

### 2026-11-27 — W8 ZIP bộ tham chiếu M4

Studio tải gói theo phiên bản đang mở và các mục đã chọn. Hai ZIP mẫu kiểm bằng Chromium và Python zipfile giữ đúng CRC, hash, asset mapping và replay offline. Tập con ghi rõ mục bắt buộc bị bỏ, brief phân biệt số đo với breakpoint suy luận. Đã sửa adapter v1 và trình đọc fixture, kiểm lại 4/4 nhóm Chromium, 23 ca hồi quy Chromium, 11 ca Node integration và ngưỡng ZIP. W9 chuyển W0 của QA sáu tổ hợp chụp. [Task, ZIP mẫu và báo cáo](tasks/M4-GROUP-PACK.md).

### 2026-11-28 — W8 QA M4, browser zoom và hồi quy A3

Runner build sạch Xưởng Mực vào thư mục tạm, chụp sáu cặp qua Studio và xác minh 0 pixel khác ở ba viewport, hai màu. Vòng sửa chủ đích 2.094 pixel khác, sai viewport/session, đổi baseline, hỏng PNG và ZIP đủ/tập con đều kiểm theo revision. [Task và bằng chứng M4](tasks/M4-RESPONSIVE-QA.md).

Chrome/Edge 125% tái hiện cờ partial sai ở biên viewport lẻ. Crop dùng số đo visualViewport tương ứng. Validator nhận được dữ liệu đã lưu theo công thức cũ. PASS hai browser tại 100%/125%, hồi quy DPR 2 và journal 12/12. Giữ một lần snapshot lỗi MHTML và lần chạy lại đạt đủ. Kịch bản tester sẵn cho thao tác native và A3 trên section thực tế. [Browser/zoom](tasks/CAPTURE-BROWSER-ZOOM.md) · [A3](tasks/A3-REVIEW.md) · [Kịch bản tester](../../qa/MANUAL-RESPONSIVE-AND-MOTION.md).

### 2026-11-28 — W8 A2 sự kiện video, tab ẩn và bằng chứng canvas

Video giữ timeline metadata, kích thước nội tại, frame decoder và số thứ tự nguồn. J13 kiểm thay file 720p sang UHD và đọc lại trong ZIP. Chromium chạy tab ẩn thật qua CDP giữ mặc định native, không lấy mẫu trong gap hoặc sau deadline. Benchmark 50 target/60 s đạt 27.000 mẫu và 5.337.614 byte. [Video](tasks/A2-VIDEO-SOURCE-EVENTS.md) · [Lifecycle](tasks/A2-OBS-LIFECYCLE-QA.md).

Detector ghi 0 lần gọi bảy API ở đúng isolated world sau positive control. Studio chọn được canvas và xuất hai mốc khác pixel cùng geometry với renderer unknown. Journal 14/14, collector 11/11, sampler 5/5. W9 giữ riêng adaptive streaming thực và nghiệm thu A3 ngoài fixture. [Canvas và detector](tasks/A2-RENDERER-QA.md).

J15 trên MediaSource đạt. Một blob source giữ hai kích thước frame thật và resize UHD. Thay clip quá thưa bằng fixture VP9 12 fps, kiểm lại journal 15/15. W9 giữ riêng nghiệm thu A3 ngoài fixture và khả năng của player/ABR thực tế. [Kiểm MediaSource](tasks/A2-VIDEO-ADAPTIVE-QA.md).

### 2026-11-28 — W8 HLS/DASH và bàn giao A3

Hai player HLS/DASH chạy stream loopback, giữ một nguồn khi đổi từ 640 × 360 lên 1280 × 720 sau khi bỏ trần bitrate. Gói quan sát không xuất blob URL/segment. [Kiểm player](tasks/A2-STREAM-PLAYERS-QA.md).

Checkpoint A3 ghi môi trường tại mốc. Studio xuất ZIP có hai phiên, hai phân tích và assessment được chọn, cho tạo bản sửa kế tiếp. Journal 16/16. Tác nhân coding dùng gói đầu vào để ghi cấu hình opacity trong bản React/TypeScript Xưởng Mực. Mốc 220 ms có 0/507.780 pixel sai khác ở 1440 × 900, mốc lệch pha chỉ tham khảo. M4 chạy lại 6/6 cặp. Gói cài kiểm profile Chromium sạch, gói mã build tái lập. W9 giữ quyết định người dùng với assessment nháp đã đóng gói. [Bằng chứng và gói bàn giao](tasks/A3-HANDOFF.md).

Chuẩn bị runner nghiệm thu A3 trong profile riêng. `--check` đã xác minh bản dựng localhost và assessment nháp trong Studio khớp ZIP; chế độ review chỉ lưu bản đã duyệt khi Studio có quyết định nối đúng nháp. [Phiên nghiệm thu](tasks/A3-HANDOFF.md).

Runner A3 kiểm thêm `--test-ui` bằng thao tác tester trong profile Chromium riêng. Xác nhận nút duyệt cần đủ hai điều kiện, đọc successor đúng ID/hash và xuất ZIP cùng bản nguồn. `--check` chạy lại trên cùng mã và giữ bản nháp. Nghiệm thu thật vẫn chờ quyết định. [Báo cáo](tasks/A3-HANDOFF.md).

### 2026-11-28 — Nghiệm thu A3 trong phạm vi mốc Xưởng Mực

Người dùng trả lời “duyệt” cho mốc Vàng nghệ 220 ms, 1440 × 900 CSS px, zoom 100%. Studio tạo successor `a562f0b0-7c72-4f1a-be30-892e514eb6be` từ đúng bản nháp đã gửi, giữ scope và refs. Đã kiểm SHA-256, CRC và mở ZIP của quyết định cùng assessment nguồn. W9 hoàn tất vòng bàn giao đã ghi. [Quyết định và biên nhận](tasks/A3-HANDOFF.md).

Bổ sung ca 17-TC-05 sau bàn giao A3. Chromium kiểm OffscreenCanvas do worker vẽ, canvas riêng của worker, iframe cùng/khác origin và open/closed shadow. Scanner ghi đúng một backing size, giữ renderer chưa xác định và bốn lý do coverage ở ranh giới. [Task và bằng chứng](tasks/A2-RENDERER-BOUNDARIES.md).

### 2026-11-29 — Trạm Xưởng và hướng dẫn khi có nội dung động

Tạo trang nguồn mô phỏng, mở qua loopback và xuất Capture v2 trước khi làm bản dựng độc lập. Giữ bảng số theo ca và thao tác vùng/camera quan sát từ nguồn. Chromium đạt 4 kịch bản ở 1440/768/390 CSS px. Canvas 2D khớp pixel trong 3 cặp đo. Cặp có Canvas được lưu tham khảo và xuất gói sửa, Studio chỉ cách chụp vùng tĩnh riêng hoặc chuyển sang quan sát. Kiểm cả 4 nhóm hồi quy gói sửa.

Studio chụp và xuất hai PNG mốc WebGL sau khi xoay tới 5°. So pha tự động còn thiếu bằng chứng vì WebGL điều khiển theo trạng thái. Xác nhận ảnh mốc đầy đủ, ZIP hợp lệ và giữ trạng thái tham khảo. Hình học và vật liệu 3D của bản dựng là ước lượng. [Task, ảnh và báo cáo](tasks/MIXED-DASHBOARD.md).

### 2026-11-29 — Ca Canvas ngoài fixture và brief tái dựng

Chụp biểu đồ đầu tiên trên Apache ECharts Handbook qua HTTPS, xuất ZIP Capture v2 rồi dựng Canvas 2D có số liệu tách riêng và bảng đọc được bằng bàn phím. Hai viewport, 7 giá trị, hover/reset, hai gói sửa tham khảo và chẩn đoán crop đạt. Điều chỉnh chiều cao dòng tiêu đề để biên canvas nằm trên pixel nguyên, giúp giảm sai khác crop. Brief xuất ZIP hướng dẫn lấy số liệu và ghi thao tác thay vì phải suy ra từ ảnh. Gói cài Chromium sạch đạt. Hồi quy capture 15/15 ở lượt cuối sau ba lần dừng ở MHTML, nguyên nhân chưa xác định. [Task và bằng chứng](tasks/EXTERNAL-CANVAS-CHART.md).

### 2026-11-30 — Ca WebGL công khai Utah Teapot

Chạy demo HTTPS với bản dựng local khóa three.js 0.187.0. Ghi ba mốc mỗi trang, xác minh 6 PNG và xuất assessment. Chẩn đoán QA so vùng cảnh ở 1280 × 800, mỗi mốc 0/869.538 pixel khác khi bỏ UI. Studio giữ cặp ở mức tham khảo do pha chưa xác minh. Thêm gợi ý ghi thao tác và trạng thái để người xem lặp lại.

Phát hiện cảnh mobile bị cắt trong vòng xem ảnh đầu. Điều chỉnh phối cảnh màn hẹp, kiểm lại ở 390 × 844 với rìa ảnh và nút xoay, zoom, reset bằng bàn phím. Hồi quy quan sát 16/16. Đóng gói mã cuối và mở thành công trên profile Chromium sạch. [Task và bằng chứng](tasks/EXTERNAL-WEBGL.md).

### 2026-11-30 — Ma trận kiểm trên 12 URL công khai

Chromium chạy 15 ca trên nhóm tài liệu, ảnh, form, bản đồ, SVG, Canvas, video, iframe, WebGL, cửa hàng và dashboard. Lượt cuối 12 PASS, 3 LIMITED. Kiểm 14 ZIP và 14 replay offline. Chụp toàn trang Plotly chạm giới hạn 1.000 phần tử và trả thông báo chung; chụp riêng khung SVG đạt. W3C Accordion và thẻ sản phẩm Tricentis có lần chỉ xuất ZIP chẩn đoán do scroll hoặc hình học thay đổi. Không sửa runtime trong đợt đo. [Ma trận và bằng chứng](tasks/PUBLIC-WEB-MATRIX.md).

### 2026-11-30 — Hoàn tất xử lý ba giới hạn

Trace W3C và Tricentis xác định cuộn hoặc dịch chuyển trước snapshot. Capture dùng khoảng yên 150 ms trong ngân sách hiện có trước khi cố định mốc DOM. Guard từ snapshot tới ảnh giữ nguyên điều kiện căn ảnh. Studio đưa lý do và hướng dẫn cho bản chẩn đoán. Worker báo riêng ngưỡng 1.000 phần tử và 32 MiB.

Fixture 10/10 mỗi ca ổn định, W3C desktop/mobile và Tricentis 5/5 mỗi nhóm. Ma trận 15/15 có ca Plotly từ chối đúng giới hạn và 14 replay kiểm offline. Readiness 9/9, capture pack 15/15 ở lượt chạy lại và zoom Chrome/Edge 100%/125% đạt. Đã fingerprint mã cuối và gói local. [Task, báo cáo và gói cài](tasks/PUBLIC-WEB-REMEDIATION.md).

### 2026-11-30 — Benchmark mở rộng 36 URL

Chạy 72 ca qua bốn profile, với 55 ảnh trọn vùng, 1 ảnh một phần, 3 ZIP chẩn đoán và 13 ca lỗi. Kiểm 59 ZIP cùng replay offline. Mười ca toolbar quyền mặc định trên Chrome/Edge ở DPR 2 đạt. Thử lại chọn sát mép, chọn vùng con và đóng hộp thoại với kết quả ghi riêng. Trace video xác nhận độ rộng nội tại đổi một pixel khi browser phát resize. Kết quả đầu tiên vẫn giữ ở benchmark. [Thống kê và báo cáo](tasks/PUBLIC-WEB-HOLDOUT.md).

### 2026-11-30 — Picker chọn phần tử cha

Dùng ↑ để chọn khối cha, ↓ để quay lại phần tử bên trong, Enter hoặc click để chụp và Esc để hủy. Kiểm lại đúng 12 ca khó chọn từ benchmark. Mười ca dùng ↑ và hai ca Shoelace cần đóng hộp thoại chào mừng. Có 9 ảnh trọn vùng, 1 ảnh một phần và 2 ca Wikipedia báo giới hạn 1.000 phần tử. Gói cài hiện tại đạt 4/4 qua toolbar Chrome/Edge ở DPR 2. Kiểm 16 ZIP và replay offline. Readiness và Remediation đạt. Capture Pack 15/15 khi chạy lại riêng sau lỗi xuất MHTML của Chromium. [Task, kết quả và gói cài](tasks/PICKER-PARENT.md).

### 2026-11-30 — Picker báo độ phủ và cho chọn lại sau giới hạn

Picker báo trước khi ảnh chỉ có phần đang thấy và giữ phiên sau giới hạn phần tử hoặc byte. Phát hiện click ảnh bị focus sang liên kết. Tái hiện bằng fixture, sửa ưu tiên đích click và kiểm lại Commons cùng Video React ở hai khung nhìn. 36 URL × hai viewport, với 12 lượt chọn lại khi click trực tiếp không tới vùng. Hợp nhất theo đúng mục tiêu có 64 ảnh trọn vùng, 2 ảnh một phần, 3 gói chẩn đoán, 2 vùng vượt giới hạn và 1 lỗi đối chiếu metadata W3C. Kiểm riêng video W3C xuất được hai ảnh. Readiness 9/9, Capture Pack 15/15, gói clean profile và tám ca toolbar đạt ở lượt chạy lại. Xác minh 81 ZIP offline. [Task, bằng chứng và gói cài](tasks/PICKER-RECOVERY.md).

### 2026-11-30 — Tự động thực hành trên 71 URL demo

Bốn đợt Chromium chạy 185 kịch bản ở 1440 và 390 px, cộng 27 lần thử lại. Ghi kết quả từng ca, cập nhật URL hoặc đích bị lệch và kiểm lại deck.gl/Babylon sau khi xác định lớp phủ. Có 108 ZIP mở lại offline, gồm 94 ảnh đủ, 12 ảnh một phần và 2 gói chẩn đoán. Kiểm nội dung renderer tìm được 20 replay một màu trong 57 ảnh tham chiếu trọn vùng. Lưu cặp Three.js glTF, các thao tác tương tác đã xác minh và danh mục cập nhật. Giữ lại báo cáo trước sửa harness và những nguồn trả HTTP 429. [Chi tiết và báo cáo](tasks/PUBLIC-WEB-PRACTICE.md).

### 2026-12-01 — Bộ tham chiếu giao diện khó nhiều khung nhìn và trạng thái

Thêm 62 URL mới và xác minh 181 lượt ghi nhận. Khôi phục kết quả shard sau lỗi chẩn đoán Bokeh rồi chạy phần còn lại. Mở URL demo trực tiếp của MapLibre và React Flow, bổ sung trạng thái camera, địa hình, sơ đồ và lịch. Kiểm offline 115 ZIP, gồm sáu ca toolbar Chrome/Edge. Sau khi phát hiện toolbar có màu trên vùng vẽ đen, thêm kiểm trung tâm ảnh cho renderer. Bộ cuối có 87 PNG, 32 cặp viewport, 11 cặp trạng thái và bốn ảnh 1920 × 1080. Kiểm 101 replay phát hiện 25 replay một màu có ảnh nguồn chứa nội dung. [Bộ tham chiếu và bằng chứng](tasks/DIFFICULT-WEB-REFERENCES.md).

### 2026-12-01 — Ảnh tĩnh dự phòng trong replay ZIP

ZIP độc lập dùng PNG nguồn đã xác minh khi canvas chọn trực tiếp có ảnh nhúng trống hoặc một màu, hoặc nguồn là model-viewer. PNG cần đủ vùng và có chi tiết ở trung tâm. Replay có nhãn và kèm HTML cấu trúc. Kiểm lại đủ 25 ca cũ, sáu đối chứng và 16 ca chụp mới. Gói cài sạch, Capture Pack 15/15 và Group Pack 4/4 đạt. [Kết quả và gói cài](tasks/REFERENCE-REPLAY-FALLBACK.md).

### 2026-12-01 — Chuyển ảnh tĩnh và cấu trúc ngay trong Studio

Studio dùng cùng phép kiểm ảnh dự phòng khi mở tab Bản dựng HTML. Kiểm bàn phím, màn hình 390 px, giữ chế độ trong bản chụp đang xem và dọn ảnh khi đổi bản. Năm nhóm fixture và bốn ca toolbar Chrome/Edge đạt. Cả bốn ZIP mở offline. Kiểm hồi quy Studio bộ tham chiếu, Group Pack và Capture Pack đạt trên nguồn cuối. [Kết quả và gói cài](tasks/STUDIO-REFERENCE-REPLAY.md).

### 2026-12-01 — Đưa số đo từng phần tử vào rebuild.md

Brief tham chiếu node ID, kích thước CSS, tọa độ viewport, vị trí tương đối, tập computed CSS, pseudo-element và tài nguyên. Nav đo đúng 300 × 180,5 CSS px ở desktop, 272 × 180,5 CSS px ở viewport 320 và giữ kích thước khi PNG bị cắt. Kiểm 7/7 ZIP trang thật offline, 626 node và 115.733 giá trị CSS khớp `capture.json`. Hồi quy Group Pack đạt, Capture Pack đạt ở lượt chạy lại và gói cài được mở trong profile sạch. [Brief mẫu và gói cài](tasks/REBUILD-BRIEF-MEASUREMENTS.md).

### 2026-12-01 — Thao tác chụp và cấp quyền trong Studio

Popup chuyển tab nguồn vào Studio. Từ đây có thể xem quyền, chọn vùng, chụp trang, đổi nguồn qua toolbar, quét, xem kết quả và xuất ZIP. Tám ca Chrome trên gói cuối đạt, gồm hộp thoại từ chối/cho phép, Esc, khởi động lại worker trong lúc chọn và đổi nguồn. Gói cài và hồi quy được ghi trong [STUDIO-CAPTURE-WORKSPACE](tasks/STUDIO-CAPTURE-WORKSPACE.md).

### 2026-12-01 — Giữ nguyên tab nguồn với Chrome Side Panel

Toolbar mở panel bên cạnh trang đang xem. Chrome 158 xác nhận bảy ca, gồm kiểm đếm tab, từ chối/cấp quyền trên panel, chụp và xuất gói. Capture ghi viewport sau khi panel mở. [Gói cài và kết quả](tasks/NATIVE-SIDE-PANEL.md)

### 2026-12-01 — Tinh giản giao diện Side Panel

Hai nút **Chọn vùng** và **Chụp trang** nằm dưới tên trang và trạng thái quyền. Bản chụp mới mở ở **Ảnh** với kích thước và nút **Tải ZIP**. Chrome 158 qua 10 ca ở 360 CSS px. Capture Pack qua 15 ca khi có cửa sổ Chromium. Lỗi MHTML headless tái hiện trên cả gói trước và sau. [Ảnh, báo cáo và gói cài](tasks/COMPACT-SIDE-PANEL.md)

### 2026-12-01 — Bàn giao Rebuild Lens qua MCP local

MCP đọc Snapshot Pack và Repair Pack qua stdio. Chrome 158 gửi bản chụp từ Side Panel qua cầu nối Windows thật. Codex đọc đúng ảnh được gửi, cùng ID và SHA-256. Vùng chữ Xưởng Mực dựng lại bằng React, TypeScript và CSS đạt 0/117.480 pixel sai khác ở viewport 1.102 × 780 CSS px, DPR 1,25. Gói kết hợp có bộ cài, demo và kết quả kiểm Phase 0–4. Cặp mới đang chờ người dùng duyệt. [Task và gói bàn giao](tasks/REBUILD-LENS-MCP.md)

Đã đăng ký server `rebuild_lens` vào account Codex đang dùng, thêm chỉ dẫn tại gốc workspace và nạp sẵn bản mẫu Xưởng Mực. Codex app-server đọc ảnh, brief và báo cáo Studio qua cấu hình thật. [Biên nhận](../../qa/artifacts/rebuild-lens-mcp/registered-agent.json)

### 2026-12-01 — QA bổ sung trước khi dùng thử MCP

Sửa xử lý ZIP v1, metadata trùng trường, ZIP đặt nhầm ID và thao tác với bản trước trong lúc Studio đổi route. Kiểm lại qua stdio, Codex account thật, Chrome Native Messaging với gói 2.851.648 byte, hồi quy Replay/So sánh và cài sạch từ gói QA. Bước dùng thử đang chờ. [Kết quả và bằng chứng](tasks/REBUILD-LENS-MCP.md#qa-bổ-sung-trước-khi-dùng-thử)

### 2026-12-01 — MCP đọc cơ chế video tua theo cuộn

Thêm `read_observation` và `get_observation_checkpoint_image`. Dùng ZIP quan sát để đọc media time hai chiều, bố cục sticky và lớp chữ DOM. Chromium 158 đối chiếu bản dựng React ở 1.440 × 900 và 390 × 844 với 20/20 PNG trùng khớp. MCP stdio kiểm bốn phiên, ca video đứng yên, gói nhiều phiên, canvas chưa xác định renderer và ZIP lỗi. Cả hai tool chạy qua cấu hình Codex đang dùng. [Task và bằng chứng](tasks/MCP-SCROLL-VIDEO.md)

### 2026-12-01 — MCP đo chuyển động từng lớp DOM khi cuộn

`read_observation` trả rect hai chiều theo node và tỷ lệ dịch chuyển khi đủ mẫu ổn định. Bốn phiên Chromium 158 qua đối chiếu rect tại năm vị trí, sai số lớn nhất 0 CSS px ở lớp đủ mẫu. Có ca reduced motion, lớp còn chạy khi đứng cuộn và một phiên chọn target ngay trong Studio. Mục `rebuild_lens` bị thiếu trong cấu hình account khi kiểm lại. Đã khôi phục và gọi thành công qua Codex app-server, gồm phân trang mốc và PNG video đúng byte. Hồi quy Observation, Snapshot và Repair đạt. [Task và bằng chứng](tasks/MCP-LAYER-MOTION.md)

### 2026-12-02 — Chuẩn bị cặp Xưởng Mực để người dùng duyệt

Chrome Side Panel xuất ZIP mới của vùng chữ và Codex đọc đúng ảnh cùng brief qua MCP. Harness chọn nhầm khối cha ở bản dựng trong lượt đầu và đã kiểm lại bằng outline picker. Cặp cuối trong Studio có 0/117.480 pixel sai khác, MCP mở đúng Repair Pack và ảnh sai khác. Mốc duyệt W9 đang chờ người dùng. [Task và bằng chứng](tasks/REBUILD-LENS-MCP.md#w9--mẫu-sẵn-sàng-để-người-dùng-xem)

### 2026-12-02 — Bàn giao phân tích Golden Owl Careers

Thu 24 ảnh Chrome ở desktop, tablet và mobile. Ghi menu, cookie, điểm nhảy đến danh sách và Job alert. Rebuild Lens MCP đối chiếu PNG/brief hero và đọc tám mốc header theo hai chiều. ZIP bàn giao có 33 entry đã kiểm checksum, kích thước PNG và ZIP con. [Task và ZIP](tasks/GOLDEN-OWL-CAREERS-HANDOFF.md)

### 2026-12-02 — Kiểm bản dựng local Golden Owl Careers

Hoàn thiện CSS trên scaffold React/TS và cân nhịp gallery, danh sách, CTA, footer theo gói nguồn. `npm.cmd run build` đạt. Chrome 158 qua ba viewport, ghi 40 PNG, xác minh menu, cookie, anchor và Job alert local. Đã kiểm preview HTTP 200, giữ chạy cổng 4173 để coordinator đối chiếu tiếp. [Task bản dựng](tasks/GOLDEN-OWL-CAREERS-REBUILD.md) · [Báo cáo và bằng chứng](../../qa/artifacts/golden-owl-careers/build-review/report.md)

### 2026-12-02 — Phản hồi duyệt ảnh hero Golden Owl Careers

Người dùng báo hero chưa đạt. Lưu ảnh gốc của phản hồi và kiểm lại Capture Pack cùng ảnh và brief qua MCP. Hai SVG trang trí đã được nhúng và có ánh xạ tới node trong brief. CSS bản dựng dùng gradient và viền thay thế. Giữ kết quả kiểm kỹ thuật của bản dựng, cập nhật duyệt hero thành cần sửa và ghi đề xuất hồi quy cho brief bàn giao và Studio. [Lỗi và bằng chứng](bugs/GOLDEN-OWL-HERO-VISUAL-REVIEW.md)

### 2026-12-02 — Đối chiếu bản sửa hero Golden Owl Careers

Production build đạt. Chrome 158 đạt 3/3 viewport và 6/6 ca chuyển động ở hai chế độ. Chụp lại menu sau khi animation kết thúc. Rebuild Lens MCP xác minh PNG, brief và tám mốc header nguồn. Gradient cùng hai SVG đã khớp bằng chứng. Phần phụ đề ở vùng dải xanh vẫn khác ở 390 px. Chrome chạy kiểm bị chặn truy cập nguồn trực tiếp. Giữ ảnh so sánh ở mức tham chiếu và cập nhật W9 chờ duyệt hình ảnh. [Báo cáo và ảnh](../../qa/artifacts/golden-owl-careers/build-review/continuation/report.md)

### 2026-12-02 — Desktop Careers và Playwright theo từng phần

Kiểm nguồn trực tiếp và local. Crop hero trùng byte ở 1440, 1920 và 1510 CSS px/DPR 1,25. Header 1920 sai căn giữa khoảng 240 CSS px mỗi bên. Extension thêm lớp nền, tài nguyên và CSS xếp lớp vào brief, kèm crop/DPR/zoom trong Studio. MCP trả cấu trúc mới và `get_browser_review_plan`. Helper wheel đạt 10 mốc nguồn và 12 mốc local. Hồi quy Chrome Capture Pack, Static Comparison và MCP stdio đạt. [Task](tasks/CAPTURE-VISUAL-HANDOFF.md) · [Desktop Careers](../../qa/artifacts/golden-owl-careers/build-review/continuation/desktop-review.md)

Bổ sung nhánh thiếu Playwright theo yêu cầu người dùng. Agent ưu tiên công cụ trình duyệt sẵn có, xin phép một lần nếu cần bật hoặc cài đặt và tiếp tục đọc bằng chứng đã lưu khi chờ. MCP stdio xác nhận hướng dẫn ở handshake và trong kế hoạch. [Bằng chứng](../../qa/artifacts/capture-visual-handoff/browser-availability/mcp.json)

### 2026-12-02 — Dựng tiếp Golden Owl Careers bằng Playwright

Sửa căn header màn hình rộng và hành vi khi tới footer, lớp SVG hero và ngăn menu tablet. Chrome đối chiếu trực tiếp ở sáu cấu hình viewport. Crop header khớp pixel ở cả sáu. Crop hero khớp ở năm và lệch hai pixel mức 1 ở 1102 CSS px/DPR 1,25. Production build và ca hành vi, chuyển động đều đạt. Preview chạy trên cổng 4174 và lượt duyệt ảnh vẫn mở. [Task](tasks/GOLDEN-OWL-CAREERS-REBUILD.md) · [Báo cáo và ảnh](../../qa/artifacts/golden-owl-careers/build-review/playwright-rebuild/report.md)

### 2026-12-02 — Golden Owl Home và nhóm menu con

Người dùng xác nhận Careers ổn và yêu cầu Home cùng panel xổ trong ảnh About. Dựng Home, hai cột About và khung giải thưởng, năm panel khác, 13 nhóm con và drawer trên màn hình hẹp. Chrome qua ba cấu hình Home và ba cấu hình Careers trên production. Preview cổng 4174. [Task](tasks/GOLDEN-OWL-HOME-REBUILD.md) · [Báo cáo và ảnh](../../qa/artifacts/golden-owl-home/report.md)

### 2026-12-02 — Nguyên tắc dựng và kiểm theo component

Dùng kết quả Golden Owl để ghi quy trình đọc chữ, bố cục, hiệu ứng và các trạng thái. Capture Pack thêm mục **Component states and layout**. MCP thêm `componentStatePlan.visualChecks` cùng hướng dẫn ghi thao tác và kết quả. Chromium kiểm xuất gói và so ảnh. MCP stdio với SDK ghim xác minh hai gói mới, một gói cũ và sáu nhóm hồi quy. [Quy trình](COMPONENT-REBUILD.md) · [Task và bằng chứng](tasks/COMPONENT-REBUILD-HANDOFF.md)

### 2026-12-02 — Hai tham chiếu typography Teak và LocalCan

Đo chữ theo vai trò ở desktop và mobile bằng Playwright và Chrome DevTools. Teak đổi face ở một từ nhấn. LocalCan dùng mono cho heading và lệnh, Inter cho mô tả. Brief Capture Pack và MCP bổ sung cách phân biệt CSS đã khai báo, face đã tải, face render và fallback. Chromium và MCP stdio đã kiểm gói mới và cũ. [Ví dụ typography](COMPONENT-TYPOGRAPHY-REFERENCES.md) · [Task](tasks/COMPONENT-TYPOGRAPHY-REFERENCES.md)

### 2026-12-02 — Thư viện chữ biểu cảm và nét viết tay

Thêm 17 tham chiếu trực tiếp cho swash, lettering làm riêng, display và hiệu ứng đường cong. Playwright ghi ảnh sáu ví dụ và thử bốn font có dấu tiếng Việt bằng cùng một cụm chữ. Chrome DevTools xác minh cả bốn mẫu render bằng face đã chọn. Liên kết thư viện từ quy trình typography để áp dụng theo vai trò chữ. [Thư viện](EXPRESSIVE-TYPOGRAPHY-LIBRARY.md) · [Task](tasks/COMPONENT-EXPRESSIVE-TYPE-REFERENCES.md)

### 2026-12-03 — Khảo sát Flower Valley trên MotionSites

Playwright kiểm năm mốc clip công khai và ghi kết quả của nút Code. Gladeye được kiểm độc lập với canvas chạy trực tiếp ở desktop và mobile giả lập. Thêm nguyên tắc đối chiếu chuyển động tự chạy của cảnh với checkpoint có thao tác vào quy trình component. W8 PASS cho phạm vi khảo sát. W9 bàn giao bằng chứng và giới hạn kiểm bản gốc. [Task](tasks/MOTIONSITES-FLOWER-VALLEY-SCOUT.md) · [Báo cáo](../../qa/artifacts/motionsites-3d-scout/report.md)

### 2026-12-03 — Motion Lab, Threadworks và Chrome DevTools

Đọc CSS, font render và bundle công khai của animejs.com, ghi 28 checkpoint qua hai chiều. Motion Lab và Threadworks là hai thiết kế riêng trong một bản build. Kiểm trên Chrome desktop và mobile giả lập, xác nhận giảm chuyển động và preview khi tắt WebGL. Kiểm lại vị trí ba chi tiết sau khi điều chỉnh tỷ lệ ở mốc tách 100%. Helper `--devtools` và kế hoạch MCP được gọi trên Chrome và MCP stdio mới. W8 PASS kỹ thuật. W9 bàn giao hai trang local. [Báo cáo](../../qa/artifacts/animejs-home-rebuild/report.md)

### Threadworks toàn màn hình

Đưa canvas lên toàn viewport và ghim trong phần khám phá cụm bu-lông. Chrome kiểm kéo ở x = 10 px, đầu vào cuộn gốc, mốc ghim khi cuộn hai chiều, các nút, slider và preview khi tắt WebGL. Cuộn thử trên 1440 × 900, 1024 × 768 và 390 × 844. Kiểm giảm chuyển động trên 320 × 640. W8 PASS kỹ thuật, W9 bàn giao. [Số đo](../../qa/artifacts/animejs-home-rebuild/fastener/fullscreen/results.json)

### Threadworks, tiêu đề và các góc xoay

Cảnh chỉ còn tiêu đề và mô hình. Chuyển phần điều khiển sang panel mở từ mục chi tiết. Tách thời điểm đổi góc khỏi mức bung chi tiết. Playwright xác nhận hình chiếu desktop đổi từ 38,7° đến 88,5° khi mức bung vẫn là 0%, rồi nghiêng sang phía đối diện. Cuộn ngược trở lại đúng góc đã đo. Chrome kiểm thêm laptop, mobile giả lập, giảm chuyển động, bàn phím và WebGL tắt. W8 PASS, W9 bàn giao. [Số đo](../../qa/artifacts/animejs-home-rebuild/fastener/hero-turn/results.json)

### Nhận diện cảnh toàn màn hình trong Rebuild Lens

Lưu mẫu đã duyệt vào hướng dẫn dự án và hai brief xuất từ extension. Chrome xuất từ Threadworks bảy mốc hình học và ba ảnh theo giới hạn mỗi phiên. MCP stdio nhận diện canvas phủ viewport tại bốn vị trí ghép, giữ renderer và chuyển động bên trong ở trạng thái chưa xác minh và đọc PNG theo ID mốc. Đã kiểm canvas nhỏ, thiếu hình học, target khác và dữ liệu target sai kiểu. Bốn ca layer motion và ca kiểm gói quan sát cũ tiếp tục đạt. W8 PASS kỹ thuật, W9 bàn giao. [Task](tasks/SCENE-MOTION-RECOGNITION.md) · [Bằng chứng](../../qa/artifacts/scene-motion-recognition/mcp.json)

### Afterlight, khảo sát Liquid Glass

Kiểm demo LiquidGlass.dev và bài kỹ thuật Kube, ghi ảnh thấu kính theo hai vị trí con trỏ. Dựng Afterlight với ảnh biển đêm riêng, shader khúc xạ và chế độ Frosted. Build và Playwright đạt ở năm viewport, gồm cảm ứng giả lập, bàn phím, giảm chuyển động, giảm trong suốt và fallback WebGL. W8 PASS kỹ thuật, W9 bàn giao bản thử. [Báo cáo](../../qa/artifacts/liquid-glass-study/report.md)

### Menu Liquid Glass của Afterlight

Đưa nút chất kính và đặt lại lên thanh nổi. Thêm Studies dẫn tới Motion Lab và Threadworks. Dùng chung WebGL lấy mẫu ảnh nền cho thanh và panel, làm dịu tiêu đề khi panel mở trên màn hình hẹp. Playwright đạt ở bốn viewport, gồm mở đóng liên tiếp, chạm, Escape, Tab, điều hướng, giảm chuyển động và CSS fallback khi tắt WebGL. W8 PASS kỹ thuật và W9 bàn giao. [Kết quả](../../qa/artifacts/liquid-glass-study/menu/results.json)

### Dòng sóng chuyển động trong Afterlight

Thêm pha thời gian của dòng nước vào chung bộ lấy mẫu của nền, thấu kính và menu. Giữ quyền điều khiển bằng nút phát hoặc dừng, tôn trọng giảm chuyển động và ngừng vẽ khi tab ẩn. Playwright xác nhận pixel thay đổi khi con trỏ đứng yên, rect các lớp HTML giữ nguyên, ảnh giống nhau sau khi dừng, menu và kéo cảm ứng vẫn hoạt động. Kiểm cả CSS fallback. W8 PASS kỹ thuật. W9 bàn giao bản local và clip quay trong Chrome. [Kết quả](../../qa/artifacts/liquid-glass-study/motion/results.json) · [Clip](../../qa/artifacts/liquid-glass-study/motion/afterlight-motion.mp4)

### Video sóng quay thật cho Afterlight

Người dùng yêu cầu thay chuyển động ảnh bằng video. W0–W2 rà bản shader, chọn cảnh quay 4K được phép sử dụng và lập task footage. W3 cắt và chỉnh màu đoạn 9,2 giây, xuất H.264 4K và 720p, nối video với texture quang học. W4 kiểm Vite, FFprobe và Chrome. W5 dọn ảnh ứng viên khỏi thư mục bàn giao và rà mã lấy mẫu, phát, dừng. W7 xác nhận bằng chứng trên bản build cuối và kiểm lại thao tác cảm ứng với chuỗi kéo nhiều mốc. W8 PASS kỹ thuật. W9 bàn giao bản local, clip và kết quả Playwright. Cảm ứng trong lần kiểm này chạy ở chế độ giả lập Chrome. [Kết quả](../../qa/artifacts/liquid-glass-study/footage/results.json) · [Clip](../../qa/artifacts/liquid-glass-study/footage/afterlight-video-demo.mp4)

### Quy trình tạo video nền trong brief Rebuild Lens

Ghi lại ba cách chuẩn bị video nền từ ca Afterlight. Dùng một phần hướng dẫn chung cho Capture Pack có phần tử video và Observation Pack có bằng chứng metadata video. W4 kiểm ZIP, clipboard, ca tĩnh đối chứng và phạm vi tệp xuất trên Chromium. W5 đưa phần video lên trước bảng số đo để AI đọc được khi brief phân trang. W7 chạy lại Capture Pack và xác nhận MCP stdio đọc được mục hướng dẫn ngay ở trang đầu bằng môi trường MCP đã khóa của dự án. W8 PASS kỹ thuật, W9 bàn giao quy trình để áp dụng theo yêu cầu. [Capture Pack](../../qa/artifacts/rebuild-brief-measurements/report.json) · [Observation Pack](../../qa/artifacts/observation-journal-report.json)

### Đai ốc Threadworks xoay theo bước ren

W0–W2 rà đường cuộn và phần tạo hình ren. W3 đồng bộ góc xoay với quãng đường tương đối của đai ốc, đặt pha hai ren, bù mép vát ở lỗ và thêm dấu trên một mặt đai ốc. Giới hạn nhịp vòng khi dùng lệnh lắp hoặc tháo. W4–W7 kiểm khoảng hở ở năm vị trí bằng raycast, build Vite và chạy hai chiều trên Chrome. Ở cuối đoạn ăn ren, đai ốc đã xoay 8,93 vòng. Kiểm thêm mobile giả lập, slider, bàn phím, giảm chuyển động và WebGL tắt. W8 PASS kỹ thuật, W9 bàn giao bản local và clip. [Kết quả](../../qa/artifacts/animejs-home-rebuild/fastener/thread-motion/results.json) · [Clip](../../qa/artifacts/animejs-home-rebuild/fastener/thread-motion/threadworks-unscrew.mp4)

### Rà lại chuyển động của cả cụm Threadworks

Người dùng chỉ ra vòng đệm chưa xoay. W0–W3 rà lại vai trò của từng chi tiết, thêm hành trình trượt, xoay và nghiêng cho vòng đệm, dấu trên mặt và vành, và góc xoay riêng của bu-lông sau khi nhả ren. W4 phát hiện đai ốc bị cắt khỏi khung khi lắp ngược. W6 đưa về W3 để đồng bộ góc nhìn với độ tách và giữ góc phối cảnh đủ rộng theo biên của ba chi tiết. W7 build và chạy lại hai chiều trên Chrome, so tư thế tại các mốc cuộn trùng nhau, thử slider, chọn từng chi tiết, cảm ứng giả lập, giảm chuyển động và WebGL tắt. Lề desktop đo theo các khung tháo/lắp đạt ít nhất 27 px. W8 PASS kỹ thuật, W9 bàn giao clip và số đo. [Kết quả](../../qa/artifacts/animejs-home-rebuild/fastener/assembly-review/results.json) · [Clip](../../qa/artifacts/animejs-home-rebuild/fastener/assembly-review/threadworks-three-parts.mp4)

### Chạy mã nguồn Anime.js chính thức trên localhost

W0–W2 kiểm ba tuyến công khai của animejs.com, kho GitHub và phạm vi MIT. W3 lấy tag v5.0.0 vào `animejs-upstream/`, build engine trên Windows và chạy danh mục ví dụ bằng cấu hình Vite của kho chính thức. W4–W7 xác nhận 260 ca pipeline và 36 tuyến ví dụ với Chrome. Đã kiểm cuộn ghim hai chiều, đồng hồ phát–dừng–tiếp tục và hoạt ảnh WebGL. Mã nguồn engine và ví dụ khớp bản tag, còn `dist/` được tái sinh trên máy. W8 PASS kỹ thuật trong phạm vi kho công khai. W9 bàn giao danh mục tại cổng 4182. [Báo cáo](../../qa/artifacts/animejs-upstream-local/report.md)

### Các luồng học, tra cứu và chỉnh chuyển động trên Motion Lab

W0–W2 kiểm Home, Learn, Docs và Editor công khai, ghi phạm vi code server cần có để chạy bản gốc. W3 nối các tuyến Learn, Docs, tìm kiếm local và Editor với Home của Motion Lab. W4–W7 build, điều chỉnh Editor để playhead hiện ở phần đầu khung nhìn, kiểm lại desktop, tablet và mobile giả lập. Playwright xác nhận chuyển động, tìm kiếm, tải mã, clipboard, lưu thiết lập và đi tới 36 ví dụ upstream. W8 PASS kỹ thuật cho bản Motion Lab mở rộng. W9 bàn giao bản preview cổng 4179 và [báo cáo](../../qa/artifacts/animejs-local-web/report.md).

### Quét Console, Network và Sources của animejs.com

Chrome qua Playwright ghi bốn tuyến công khai, bảy mốc cuộn Home và 38 tệp JavaScript cùng miền đọc được trong Sources. Lượt kiểm thêm ghi `GET /documentation/search` khi tìm timeline và các chunk, GLB, Draco được tải khi iframe Editor đi vào vùng nhìn. Xác nhận nút điều khiển Editor đang hiển thị trong iframe. W8 PASS khảo sát, W9 bàn giao số đo và phân tích nguồn cần để chạy bản gốc. [Báo cáo](../../qa/artifacts/animejs-local-web/console-review.md)

### Dựng Motion Lab theo gói Rebuild Lens

W3 xuất bảy Capture Pack và một Observation Pack từ animejs.com bằng extension, đọc ảnh và kế hoạch review qua MCP, rồi dựng cảnh ghim toàn viewport, hộp Search và thao tác ở Learn, Docs, Editor. W4–W7 kiểm cuộn hai chiều, bàn phím, giao diện 320 px và chế độ giảm chuyển động. Sau khi cho tiêu đề Learn tự xuống dòng ở 320 px, lần chạy lại qua các viewport đã đạt. Hai capture local cho thấy Home tại mốc đầu và hộp Search đã mở. W8 PASS kỹ thuật trên Chrome, gồm mã sao chép và file JS tải về khớp mã Editor. W9 bàn giao bản preview cổng 4179, clip và giới hạn capture nguồn. [Báo cáo](../../qa/artifacts/animejs-capture-rebuild/report.md)

### Thu mã phía trình duyệt của animejs.com

Đối chiếu bảy gói Chrome của Rebuild Lens theo capture ID với Console, Network và Sources của Home, Learn, Docs, Editor, Search và iframe demo. Lưu 43 tệp JS và 5 tệp CSS của bên thứ nhất, kiểm ZIP và hàm băm từng tệp. Chạy engine cùng Editor chính thức ở cổng 4183 và Playwright xác nhận hai ví dụ có Editor khi chỉ cho phép request loopback. W8 PASS kỹ thuật cho thu mã client và chạy bản phát hành chính thức. W9 bàn giao ZIP, file đối chiếu và giới hạn với repo website. [Báo cáo](../../qa/artifacts/animejs-source-extraction/report.md)

### Thu từng khung và quy trình bóc frontend

W3 bổ sung chế độ quét vị trí, dữ liệu DevTools và lưu byte JS/CSS vào helper Playwright, hướng dẫn vào hai loại ZIP của Chrome, kế hoạch MCP và skill phát hiện được. W4–W7 kiểm desktop, mobile và một khoảng chuyển pha hẹp trên Anime.js, thêm clip wheel thật sau khi model đã tải. Kiểm chế độ wheel cũ và chế độ khung trên localhost, hai ZIP xuất thực tế, MCP stdio mới và skill đã cài. W8 PASS kỹ thuật, W9 bàn giao dãy ảnh, clip, giới hạn lấy mẫu và quy trình dùng lại. [Báo cáo](../../qa/artifacts/frontend-frame-extraction/report.md)

Sau khi người dùng xác nhận cách kiểm, bổ sung quy trình crawl nhiều route và trạng thái vào skill. Ví dụ ghi lại ba thao tác đã kiểm trên Home, Docs Search và demo Editor. Bản cài và bản trong repo khớp SHA-256 cho cả hai tệp và trình kiểm skill báo hợp lệ. [Quy trình crawl](../../skills/frontend-reconstruction-specialist/references/crawl-playwright.md)

### Thu asset công khai từ animejs.com

Dùng skill để chạy Playwright trên bốn route, thêm Home mobile và nối với các Capture Pack Rebuild Lens hiện có. Ghi 90 URL public thành 89 tệp, gồm GLB, WASM, 23 video, một audio, font và ảnh. Lượt kiểm phát hiện tệp WOFF2 DINish gốc khai báo sai độ dài, giữ lại để đối chiếu và bổ sung bản chính thức đã đọc được. Đã kiểm SHA-256, chữ ký GLB/WASM, font và media. W8 PASS cho việc thu asset công khai, W9 bàn giao ZIP và ghi rõ giấy phép đã xác minh. [Báo cáo asset](../../qa/artifacts/animejs-public-assets/report.md)

### Đo nút bấm và media trên animejs.com

Người dùng xác nhận đích là website animejs.com. W3 đo Search và carousel Editor trên trang gốc, bổ sung helper event-relative, hướng dẫn hai loại ZIP, MCP và skill. Lượt đầu trượt locator theo tên truy cập của nút Search. Lượt sau bấm đúng nút. W7 kiểm CLI trên hai nút Editor, xuất Capture Pack và Observation Pack từ Chrome, gọi MCP stdio mới và xác thực skill đã cài. W8 PASS phần thu bằng chứng và công cụ. W9 bàn giao clip/traces. Phục dựng nguyên website vẫn cần mã triển khai và quyền dùng giao diện. [Kết quả](../../qa/artifacts/animejs-interaction-rebuild/report.md)

### Lấy snapshot chính thức từ nhánh gh-pages

Người dùng thu hẹp yêu cầu còn lấy về. Tìm được output tĩnh trong nhánh công khai của repo chính thức, kiểm README và CNAME rồi lưu đúng commit `3dc3a3a` vào ZIP. W8 kiểm CRC, 1.260 tệp, SHA-256, Home, Learn và Docs. W9 bàn giao bản xuất bản công khai ngày 2026-08-21. [ZIP](../../qa/artifacts/animejs-published-source/animejs-gh-pages-3dc3a3a.zip) · [Xác minh](../../qa/artifacts/animejs-published-source/verification.json)

### Anime.js chạy ở cổng 4190

Người dùng xác nhận quyền tái tạo và giao tự tìm mã. W3 lấy frontend công khai bằng Playwright, kết hợp gói media và nhánh `gh-pages`. W6 phát hiện tài liệu từ lần xuất bản cũ thiếu markup mà JavaScript Docs hiện tại cần và response WOFF2 đầu không qua kiểm độ dài. Lấy 467 trang con từ các mục lục thật và thu lại font bằng ArrayBuffer. W7 kiểm Home desktop/mobile, Learn video, Search và Editor. W8 PASS các luồng công khai đã kiểm. W9 bàn giao website local và tách rõ backend chưa sao lưu. [Bản local và bằng chứng](../../qa/artifacts/animejs-site-local/report.md)

Sau khi người dùng duyệt, lưu cách dựng frontend đã xuất bản vào skill. Hướng dẫn giữ đúng bản HTML và asset, phục vụ iframe và media, kiểm font render, tái hiện Search và so cặp khung trên Playwright. Bản repo và bản cài khớp hash, đều qua trình kiểm skill và mở được các tham chiếu. [Quy trình dùng lại](../../skills/frontend-reconstruction-specialist/references/local-frontend-rebuild.md)

### Dọn QA và giữ bản Anime.js local

Theo yêu cầu người dùng, chuyển archive và các asset cần chạy sang `animejs-site-local/source` và xác minh SHA-256. Đổi loader sang đường dẫn mới rồi kiểm Home desktop/mobile, Learn, Search và Editor bằng Playwright. Đưa QA, các dự án demo cũ và script kiểm thử của trang vào Thùng rác. Dừng các preview cũ đang giữ file trước khi dọn xong. W8 kiểm lại route, video Range và MCP. W9 giữ animejs.com ở cổng 4190, cùng extension, MCP và lesson trong skill. [Hướng dẫn đang dùng](../../animejs-site-local/README.md)

### Skill bóc và làm mịn 3D

W3 tạo skill riêng và helper đọc khai báo GLB/glTF. W4 kiểm `engine.glb` với 22 mesh Draco và 32.643 tam giác theo accessor. File có 0 clip và 0 vật liệu. Chrome cho thấy cảnh đổi góc và tách chi tiết trong khi mặt canvas giữ nguyên rect. Dùng glTF tạm để kiểm external URI và GLB bị cắt để kiểm lỗi. W8 qua trình kiểm skill. W9 đã cài trong Codex và liên kết từ skill frontend. [Skill 3D](../../skills/3d-reconstruction-specialist/SKILL.md)

### Bóc tách FP-04 RB trong Podium Effet de Sol

Đối chiếu bốn GLB bằng SHA-256, kiểm 47 ID Engineering và cây 136 node của hai bản Showroom. Chrome Playwright kiểm file nạp và khung hình ở cảnh lắp, tách, lắp lại, cùng Overview và Inspect trên viewport hẹp. Ghi quy trình giữ pivot, livery, đường bao, khung camera và liên kết node khi giảm lưới. W9 đưa ca F1 vào tài liệu dùng lại của skill 3D. [Quy trình model xe](../../skills/3d-reconstruction-specialist/references/vehicle-models.md)

### Tìm ảnh nhiều góc và dựng livery 3D

Thêm quy trình khóa phiên bản, đo chất lượng file ảnh tải về và gắn bằng chứng cho từng decal. Helper inventory bằng Playwright, tải ảnh đã chọn, giải mã và ghi manifest. Kiểm gallery MCL39 cùng mẫu GLB bốn panel tự tạo trong Chrome. Đối chiếu riêng hướng chữ, dải màu và đường ghép sau khi xuất file. [Quy trình ảnh và livery](../../skills/3d-reconstruction-specialist/references/image-references-and-livery.md)

### Bổ sung quy trình QA và rà soát tài sản web

Lưu ca ngắt mạng, tắt JavaScript và đối chiếu đầu vào chuột/bàn phím trong skill frontend. Skill security ghi thêm cách kiểm TLS, CSP, SRI và tách quyền tài sản theo ngữ cảnh request. Skill 3D bổ sung bước nhận diện WASM nhúng và phân loại bằng chứng về model, dữ liệu render và ảnh. [Frontend](../../skills/frontend-reconstruction-specialist/references/crawl-playwright.md) · [Security](../../skills/web-asset-security-specialist/references/asset-delivery.md) · [3D](../../skills/3d-reconstruction-specialist/references/web-to-model.md)

### FP-04 RB chi tiết cao trên Xưởng F1

Xác minh nguồn Blender, xuất lưới theo từng nhóm chi tiết và khớp hệ tọa độ với 47 cụm Engineering. W6 sửa vật liệu thủ tục mất màu khi xuất và giữ đúng texture livery theo UV gốc. W7 kiểm lại bản cuối ở bốn viewport, các góc cận, tải asset và tương tác trên Chrome Playwright. W8 PASS kỹ thuật trên localhost. [Ảnh và số đo](../../qa/artifacts/fp04rb-source-detail/report.md)

### Skill đạo diễn video và CSS transition

Thêm quy trình khóa take, lập shot, tạo video và kiểm đúng timecode trên bản ghép. Helper FFmpeg/ffprobe qua kiểm video tốc độ khung cố định, biến thiên và có offset. Bổ sung tài liệu CSS transition, kiểm bằng Chrome cho cả chiều mở và đóng, pha đảo chiều đang chạy, focus và reduced motion. W8 qua trình kiểm skill. W9 cài và đối chiếu bản cài bằng SHA-256. [Kết quả](tasks/DIRECT-VIDEO-AND-CSS-TRANSITIONS.md)

### Continuity từng khung, motion frontend và 3D

Bổ sung đường đi và tiếp xúc của đạo cụ, thứ tự che khuất, đồng bộ thoại và pha của cảnh vật. Thêm lệnh trích dãy PNG theo khoảng thời gian và qua kiểm CFR/VFR. Chrome kiểm WAAPI, CSS keyframes, scroll-driven, View Transitions và đồng bộ timeline Anime.js với clip Three.js theo hai chiều seek. Ghi phạm vi frontend, backend và software từ JD chính thức. W9 đối chiếu và cài ba skill. [Kết quả](tasks/VIDEO-CONTINUITY-AND-WEB-MOTION.md)

### Kết hợp UI/UX Pro Max, Taste, GSAP và Forma

Cài 7 skill UI/UX Pro Max, 8 skill GSAP và Forma từ commit đã ghi. Dùng Taste hiện có, bổ sung cách phối hợp vào hai skill Rebuild Lens. Chuẩn hóa trường metadata của 6 skill đi kèm UI/UX Pro Max. Kiểm token DTCG, direction Taste, GLB hai part từ Forma và ScrollTrigger trong Chrome, gồm cuộn hai chiều, reduced motion và unmount. W9 đồng bộ bản cài. [Nguồn và kết quả](tasks/UPSTREAM-SKILL-INTEGRATION.md)

### Sáu nguồn tham chiếu frontend

Mở MotionSites, MotionSites Studio, 60fps, CTA.gallery, Footer.design và Fontshare trên Chrome. Thêm thư viện theo đầu việc, hướng dẫn ghi bằng chứng theo mẫu và cập nhật Fontshare trong tài liệu chữ. W9 đối chiếu ba tệp giữa repo và bản cài. [Kết quả](tasks/FRONTEND-REFERENCE-SOURCES.md)

### Cách dựng rút ra từ sáu nguồn frontend

Đo video preview và bộ lọc gallery, đọc bốn mốc của gesture, so CTA và footer desktop/mobile, kiểm Rendered Fonts của ba file WOFF2. Chuyển thành ba hướng dẫn có quyết định triển khai và ca kiểm riêng. Chrome chạy fixture cho tương tác và reduced motion. W9 đồng bộ năm tệp vào bản cài frontend. [Kết quả](tasks/FRONTEND-REFERENCE-PATTERNS.md)

### Thiết kế theo ý định và phối hợp chuyển động

Chốt trình tự đọc ý định, khai thác chi tiết của dự án, đề xuất hướng sáng tạo và tìm mẫu theo câu hỏi đã nêu. Viết cách tách phản hồi CSS, timeline nhiều lớp và trạng thái truy cập. Kiểm một fixture cụm phanh trong Chrome ở trạng thái mở, đảo giữa chừng, Escape và reduced motion. W9 xác minh bản cài. [Kết quả](tasks/FRONTEND-DESIGN-INTENT-AND-MOTION.md)

### Skill thiết kế hệ thống backend

Tạo quy trình từ nghiệp vụ và invariant đến kiến trúc, API, transaction, retry, queue và vận hành. Dùng luồng render video làm ca mẫu. Fixture SQLite qua bảy nhóm ca kiểm, gồm gửi trùng, rollback, dedupe event, claim đồng thời, lease hết hạn, quyền theo owner và hủy. W9 xác minh năm tệp đã cài. [Kết quả](tasks/BACKEND-SYSTEM-DESIGN-SKILL.md)

### Database, phân phối và bảo vệ web

Bổ sung cách chọn store, schema/index, phục hồi, phân phối lưu lượng, cấp quyền file và phòng thủ từ edge đến DB. Kiểm PostgreSQL nhúng cho cursor, RLS và restore snapshot. Fixture HTTP kiểm readiness và đường tải tài sản có grant, cache nóng, Range và thu hồi. W9 xác minh bảy tệp bản cài. [Kết quả](tasks/BACKEND-DATABASE-DELIVERY-SECURITY.md)

### Workspace integration and English skills

User authorized full workspace import, autonomous technical gate decisions, and main publication. Translated skill definitions, references, and evaluations to English; added Infisical guidance to the existing security specialist. Preserved original historical records and imported source. Structural/language/link checks and limitations are recorded in [integration validation](../../../docs/INTEGRATION-VALIDATION.md).

### Web and mobile specialists

Authored eight platform-specific specialist packages and 24 evaluation scenarios; integrated routing/catalog and native-aware mobile QA. Independent review corrected a stale native-to-web mapping. Mechanical checks and evidence limits are recorded in [delivery validation](../../../docs/WEB-MOBILE-SPECIALISTS-VALIDATION.md). Publication follows the authorized main workflow.

Publication verified: implementation `15e5502f66917cd933d1f4cfa05e47f0df073846` reached main; GitHub validation job `147172963998` completed successfully, including both repository validators and all 40 guard regression tests.
