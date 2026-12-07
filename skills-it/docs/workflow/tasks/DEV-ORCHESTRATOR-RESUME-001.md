# DEV-ORCHESTRATOR-RESUME-001 — Bắt buộc workflow và recovery cho agent

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | WF-01 — tài liệu và quy trình skill |
| Status / currentStage | PASS / W9 |
| SDD nguồn | Không áp dụng: thay đổi workflow trong skill, không đổi yêu cầu/runtime sản phẩm |
| Phụ thuộc | DEV-ROLE-SKILLS-001 PASS |
| blockedAtStage | Không |
| Resume stage / nextAction | W9: quy trình/evals sẵn sàng; agent behavior benchmark chưa chạy |
| Bug liên quan | Không |

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: dispatcher phải đưa hướng dẫn dự án và workflow liên quan vào mỗi dispatch; worker tiếp tục công việc chính xác sau compaction/phiên bị ngắt.
- Hiện trạng: `dev-orchestrator` đã nêu task graph và resumeStage nhưng chưa có hợp đồng bắt buộc cho worker, cũng chưa chỉ rõ thứ tự đọc lại context/repo record khi resume.
- Source of truth: project `AGENTS.md`, WF-01, task board, execution log, active task/bug card, SDD liên quan và source/evidence hiện hành. Session checkpoint giúp định vị, không thay nguồn chuẩn.
- Kết quả review: cần tránh cả hai lỗi: worker dựa vào trí nhớ sau compaction hoặc khởi động lại mù quáng làm mất công việc/evidence trước đó.
- Phạm vi: thêm dispatch contract, recovery sequence và eval cases hồi quy vào orchestrator.

## 2. W2: Phạm vi và cách làm

- Allowlist:
  - `skills/dev-orchestrator/SKILL.md`
  - `skills/dev-orchestrator/evals/evals.json`
  - `docs/workflow/tasks/DEV-ORCHESTRATOR-RESUME-001.md`
  - `docs/workflow/TASKS.md`
  - `docs/workflow/EXECUTION_LOG.md`
- Ngoài phạm vi: sửa các role khác, đổi WF-01/AGENTS.md, runtime/delegation tools, task records trước đó, benchmark thực thi.
- Acceptance:
  - Mỗi dispatch chỉ rõ role, scope, dependency, acceptance/checks, stage/resume, hướng dẫn dự án và format handoff.
  - Với `skills-it`, worker được yêu cầu đọc `AGENTS.md`, WF-01, task board/log, task/bug card và SDD liên quan trước khi tiếp tục.
  - Recovery sau compaction theo checkpoint → repo instructions/workflow → task record → SDD/source/evidence; xác minh current source rồi resume đúng stage.
  - Mâu thuẫn giữa checkpoint và repo record được giải quyết theo nguồn chuẩn; trạng thái thiếu bằng chứng là `NOT_VERIFIED`, không giả định PASS.
  - Eval suite kiểm dispatch packet và recovery behavior; JSON hợp lệ, ID duy nhất.
- Checks: parse eval JSON, đối chiếu `skill_name`, ID/count, frontmatter, nội dung workflow/link; fingerprint file thay đổi.

## 3. Acceptance và check plan

| Check ID | Thiết lập, thao tác/lệnh | Expected độc lập | Lớp bằng chứng | Kết quả |
|---|---|---|---|---|
| ORCH-RESUME-C01 | Parse eval JSON và kiểm tên/ID | Hợp lệ, 5 evals, IDs duy nhất | Docs / schema | PASS |
| ORCH-RESUME-C02 | Review các bước dispatch và recovery | Nêu đủ repo instructions, task status, source validation và resumeStage | Docs review | PASS |
| ORCH-RESUME-C03 | Kiểm cross-link và phạm vi | Link nội bộ hợp lệ, chỉ file allowlist đổi | Docs / inventory | PASS |
| ORCH-RESUME-C04 | Rà evals mới | Có case compaction và self-contained dispatch | Docs review | PASS — 5 evals / 19 expectations |

## 4. W3–W7: Nhật ký thực thi

| Stage | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|
| W3 | Bổ sung worker contract, project WF-01 requirement, recovery sequence và hai eval cases | Chưa có |
| W4 | Parse eval JSON, kiểm frontmatter/links, xác nhận 5 evals và 19 expectations; review đủ dispatch/resume rules. | Không có |
| W5 | Rà diff/inventory; chỉ thay đổi trong allowlist, không có runtime/file tạm. | Clean PASS |
| W7 | Recheck source cuối, hashes và task records. | PASS |

## 5. Clean

- Rà riêng hai file orchestrator trong allowlist; các role skills khác không đổi.
- Không có runtime, browser profile, capture hoặc test fixture bị sửa/xóa.
- Không tạo file tạm.

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | PASS — AGENTS.md, WF-01, board/log và task role liên quan |
| IMPLEMENTED | PASS — dispatch contract và compaction recovery |
| CHECK_PASS | PASS — 5 evals/19 expectations, frontmatter, local links và task link |
| CLEAN_PASS | PASS — chỉ thay đổi trong allowlist |
| BROWSER_VERIFIED | NOT_APPLICABLE |
| USER_ACCEPTED | NOT_APPLICABLE |
| Fingerprint cuối | SHA-256 hai file orchestrator bên dưới; không Git metadata. Không băm card/board/log receipt. |
| Bug | Chưa có |
| Giới hạn | Chưa chạy behavior eval hoặc agent handoff thực |
| Task status | PASS — quy trình và định nghĩa eval |

| File | SHA-256 |
|---|---|
| `skills/dev-orchestrator/SKILL.md` | `BD31EC6D6814BC2613289B850EB8B66FA46B9543ACD8A2098F645345ED2FD203` |
| `skills/dev-orchestrator/evals/evals.json` | `B90DF2FD4FBC399FC1A51776EFF252762786CDA20E342B3F40CBBDE0125E33F3` |

## 7. W9: Handoff

- Sau PASS, dùng `dev-orchestrator` làm hợp đồng dispatch/resume cho các role agent.
- Nếu context bị compact, đọc lại source record và resume đúng stage; không mặc định làm lại hoặc tiếp tục từ trí nhớ.
- Benchmark behavior vẫn là task riêng nếu cần đo thực thi thật.
