# SPECKIT-SETUP-001 — Khởi tạo GitHub Spec Kit cho Skills IT

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | WF-01 — tooling và quy trình skill |
| Status / currentStage | PASS / W9 — setup, constitution, clean, and recheck complete |
| Spec Kit source | [GitHub Spec Kit](https://github.com/github/spec-kit); [existing project setup](https://github.github.io/spec-kit/how-to/existing-projects.html) |
| Phụ thuộc | DEV-ORCHESTRATOR-SPECKIT-001 policy PASS; user authorization cho baseline/setup |
| Role chain / skipped roles | dev-orchestrator; route docs-release/tooling owner nếu integration setup yêu cầu |
| Approval checkpoints | User đã cho phép tạo baseline cục bộ và khởi tạo Spec Kit Copilot; không push. Không còn quyết định setup chờ duyệt. |
| blockedAtStage | Không |
| Resume stage / nextAction | Setup task closed. Continue feature SDD and convergence in `DEV-ORCHESTRATOR-SDD-001`; no commit or push authorized. |
| Bug liên quan | Không |

## 1. W0–W1: Bài toán và review

- Mục tiêu: khởi tạo và xác minh GitHub Spec Kit trong `skills-it` để các feature/implementation dùng SDD stages bắt buộc.
- Initial discovery: workspace/repo ban đầu không có Git metadata và không có `.specify/`.
- User decisions: Spec Kit SDD là bắt buộc; user cho phép tạo Git baseline cục bộ và khởi tạo Spec Kit Copilot.
- Official setup guidance cho existing project nói tạo commit/stash reviewable baseline trước khi init; `specify init --here --force --integration <key>` có thể thay managed files tại path xung đột và yêu cầu review diff.
- Baseline cục bộ đã tạo, không push: commit `51180a3d88461e6677c8ae7b1048bd1614150595`.
- Spec Kit CLI 1.3.2 được xác minh; Copilot integration đã khởi tạo thành công bằng `specify init --here --force --non-interactive --integration copilot`.
- Generated-file review: 9 Copilot stage skills và `.specify/` project files xuất hiện như expected; không thấy application/source overwrite ngoài scope.
- Constitution `1.0.0` đã được tạo từ guardrails trong user request và repository; ngày ratification gốc không có bằng chứng nên được ghi `TODO(RATIFICATION_DATE)`.
- Feature SDD đang chạy theo stage tại `specs/001-mandatory-stage-orchestration/`; chưa tuyên bố feature implementation/convergence hoàn tất.

## 2. W2: Phạm vi và cách làm

- Allowlist dự kiến: Spec Kit shared project files (`.specify/`), Copilot integration skill/command files do official initializer tạo, project `AGENTS.md` nếu initializer yêu cầu, setup card/board/log và final manifest.
- Ngoài phạm vi: cài extensions/presets không cần thiết, chạy feature implementation, publish hoặc sửa upstream Spec Kit.
- Setup steps: hoàn tất theo ủy quyền; baseline, installed CLI/integration, generated files và constitution đã được kiểm tra. Không có feature implementation nào được gộp vào setup task.
- Approval checkpoint hiện tại: không còn; baseline/init đã được user cho phép và lệnh đã hoàn tất.
- Điều kiện READY: đạt — baseline reviewable, setup authority rõ, generated-file inventory đã review.

## 3. Acceptance và check plan

| Check ID | Thiết lập, thao tác/lệnh | Expected độc lập | Lớp bằng chứng | Kết quả |
|---|---|---|---|---|
| SPECKIT-SETUP-C01 | Xác minh baseline và collision inventory | Có baseline reviewable; managed/generated paths được inventory | Inventory/Git | PASS — baseline commit `51180a3d88461e6677c8ae7b1048bd1614150595`; init occurred after baseline |
| SPECKIT-SETUP-C02 | Kiểm tra `specify-cli` và integration key | Đúng version và Copilot integration được hỗ trợ; setup method ghi nhận | CLI | PASS — Spec Kit 1.3.2; `specify check` reports ready; integration `copilot` |
| SPECKIT-SETUP-C03 | Khởi tạo Spec Kit theo official existing-project flow | `.specify` và Copilot commands được tạo; application/source không bị overwrite ngoài allowlist | Generated inventory/Git | PASS — 9 Copilot skills and expected `.specify/` files; no application/source overwrite found |
| SPECKIT-SETUP-C04 | Rà constitution và SDD command stages | Constitution không bịa; stage instructions match installed version | Docs/command check | PASS — constitution created with one ratification-date TODO; installed stage skills reviewed |
| SPECKIT-SETUP-C05 | Clean/recheck/fingerprint | Generated files, instructions, links và hash đồng bộ; no unintended change | Docs/inventory | PASS — 21 Spec Kit manifest hashes, scoped Markdown links, JSON/eval IDs, ignore rules, and `git diff --check` verified |

## 4. W3–W7: Nhật ký thực thi

| Thời điểm | Stage | Fingerprint nguồn | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|---|---|
| 2026-12-07 | W0 | Initial workspace inspection; no Git metadata and no `.specify/` | Tạo prerequisite card và dừng trước init để giữ official baseline safeguard | BLOCKED tại W0; resumed after explicit user authorization |
| 2026-12-07 | W3 | Baseline commit `51180a3d88461e6677c8ae7b1048bd1614150595` | Created local reviewable baseline, then initialized Spec Kit 1.3.2 Copilot integration | No push; no source overwrite found |
| 2026-12-07 | W4 | Generated `.github/skills/speckit-*` and `.specify/` inventory | Reviewed generated files and installed stage guidance; created constitution from verified guardrails | Constitution ratification date remains TODO because original date is unknown |
| 2026-12-07 | W7 | `specify check`; 21 manifest hashes; scoped link/eval check | Feature spec, clarify, plan, tasks, and analyze stages executed in order; final setup inventory and checks passed | Setup complete; feature implementation/convergence remains separate |

## 5. Clean

- Source inventory: generated outputs are limited to the 9 Copilot stage skills, `.specify/` project files, and the active feature SDD directory.
- Temporary/sensitive/resource cleanup: no temporary credentials or generated runtime artifacts were found in the reviewed inventory; `.specify/.gitignore` excludes machine-local feature pointers and adapter state.
- Evidence giữ lại: baseline commit, `specify check`, integration manifest, generated-file inventory, constitution, feature SDD artifacts, JSON/link check results.
- Kết quả: setup/init, constitution, clean, and final recheck PASS.

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | PASS — official existing-project instructions, installed stage guidance, and generated-file inventory reviewed |
| IMPLEMENTED | PASS — baseline and Spec Kit Copilot initialization completed; constitution created |
| CHECK_PASS | PASS — C01–C05 |
| CLEAN_PASS | PASS — generated scope reviewed; final inventory and link/eval checks clean |
| USER_ACCEPTED | Authorization to create local baseline and initialize Spec Kit was provided; no product acceptance claimed |
| Fingerprint cuối | Baseline `51180a3d88461e6677c8ae7b1048bd1614150595`; generated files are uncommitted and expected |
| Bug | Không có |
| Giới hạn | Ratification date remains TODO; behavior benchmark has not run. Feature SDD is in progress separately. |
| Task status | PASS / W9 |

## 7. W9: Handoff

- Setup is complete and does not imply feature convergence.
- Continue the active feature SDD from `DEV-ORCHESTRATOR-SDD-001`; behavior benchmark remains unrun.
