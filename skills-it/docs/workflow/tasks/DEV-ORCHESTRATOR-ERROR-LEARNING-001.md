# DEV-ORCHESTRATOR-ERROR-LEARNING-001 — Ghi lỗi người dùng phát hiện và phòng ngừa tái diễn

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | WF-01 — tài liệu và quy trình skill |
| Status / currentStage | PASS / W9 |
| SDD nguồn | Không áp dụng: quản lý bug/workflow, không đổi runtime hay yêu cầu sản phẩm |
| Phụ thuộc | DEV-ORCHESTRATOR-RESUME-001 PASS; `docs/workflow/_BUG_TEMPLATE.md` |
| blockedAtStage | Không |
| Resume stage / nextAction | W9: quy trình/evals sẵn sàng; benchmark agent behavior chưa chạy |
| Bug liên quan | Không |

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: khi người dùng phát hiện lỗi, orchestrator ghi báo cáo vào một bug register bền vững ngay lập tức, mở bug card, giao đúng role sau triage và yêu cầu regression/prevention trước khi đóng.
- Hiện trạng: repo đã có `docs/workflow/bugs/` và `_BUG_TEMPLATE.md`, nhưng chưa có bảng trung tâm điều hướng các bug mới.
- Trách nhiệm: orchestrator chịu trách nhiệm ghi/register/status/dependencies; role agent sở hữu nguyên nhân chịu trách nhiệm điều tra, sửa và test. Không quy lỗi cho cá nhân.
- Học lỗi: giữ expected/actual/evidence ban đầu; thêm regression test hoặc lý do có căn cứ; cập nhật skill/reference nếu vấn đề xuất phát từ hướng dẫn/định tuyến và có bài học tổng quát.
- Phạm vi lịch sử: không backfill các bug card cũ; register nói rõ phạm vi bắt đầu từ 2026-12-07.

## 2. W2: Phạm vi và cách làm

- Allowlist:
  - `skills/dev-orchestrator/SKILL.md`
  - `skills/dev-orchestrator/evals/evals.json`
  - `docs/workflow/BUGS.md`
  - `docs/workflow/tasks/DEV-ORCHESTRATOR-ERROR-LEARNING-001.md`
  - `docs/workflow/TASKS.md`
  - `docs/workflow/EXECUTION_LOG.md`
- Ngoài phạm vi: sửa các bug cũ, đổi `_BUG_TEMPLATE.md` hoặc WF-01, sửa runtime, tự xác minh lỗi chưa có evidence.
- Acceptance:
  - User report được ghi vào `BUGS.md` trước khi agent chỉ sửa trong chat; tạo bug card theo `_BUG_TEMPLATE.md`.
  - Owner ban đầu là `TRIAGE` nếu chưa biết nguyên nhân; sau triage gán role/module/task sở hữu nguyên nhân, không chỉ điểm biểu hiện.
  - Lưu expected/actual, source/evidence, impact, status, return/resume stage, dependency và regression/prevention.
  - Bug chỉ `CLOSED` sau repro không còn, regression/checks + clean/recheck đạt trên source cuối.
  - Tạo eval cases cho intake/triage và closure/prevention; không claim behavior benchmark.
- Checks: parse eval JSON, ID/count/expectations; xác minh local links tới BUGS/template; rà trạng thái/owner/closure rules và board/log.

## 3. Acceptance và check plan

| Check ID | Thiết lập, thao tác/lệnh | Expected độc lập | Lớp bằng chứng | Kết quả |
|---|---|---|---|---|
| ORCH-ERROR-C01 | Parse eval JSON và kiểm tên/IDs | Hợp lệ, 7 evals, IDs duy nhất | Docs / schema | PASS |
| ORCH-ERROR-C02 | Review user-error flow | Có register, bug card, triage/owner, evidence và return stage | Docs review | PASS |
| ORCH-ERROR-C03 | Review learning/closure | Có regression/prevention; CLOSED chỉ sau check/clean/recheck | Docs review | PASS |
| ORCH-ERROR-C04 | Kiểm links/inventory | BUGS.md và template link đúng; ngoài allowlist không đổi | Docs / link | PASS — 7 evals / 27 expectations |

## 4. W3–W7: Nhật ký thực thi

| Stage | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|
| W3 | Thêm quy trình ghi nhận/làm rõ owner/phòng ngừa vào dispatcher; tạo `BUGS.md`; thêm hai eval cases | Chưa có |
| W4 | Kiểm frontmatter, links, status OPEN/owner TRIAGE theo template; parse 7 evals và 27 expectations. | Không có |
| W5 | Rà diff/inventory; không backfill hoặc sửa bug cards lịch sử, không có file ngoài allowlist. | Clean PASS |
| W7 | Recheck dispatcher, BUGS register, evals và task records trên source cuối. | PASS |

## 5. Clean

- Rà dispatcher, evals, BUGS register và task records trong allowlist.
- Giữ nguyên toàn bộ bug cards lịch sử; không backfill hoặc đổi status.
- Không có runtime, capture, browser hoặc file tạm bị sửa/xóa.

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | PASS — WF-01, bug template và bug cards hiện có |
| IMPLEMENTED | PASS — dispatcher error-learning flow, `BUGS.md`, hai eval cases |
| CHECK_PASS | PASS — links/status/schema, 7 evals/27 expectations |
| CLEAN_PASS | PASS — chỉ thay đổi trong allowlist |
| BROWSER_VERIFIED | NOT_APPLICABLE |
| USER_ACCEPTED | NOT_APPLICABLE |
| Fingerprint cuối | SHA-256 hai file dispatcher bên dưới; không Git metadata. Không băm card/board/log receipt. |
| Bug | Chưa có |
| Giới hạn | Chưa chạy agent behavior benchmark |
| Task status | PASS — quy trình ghi lỗi và định nghĩa eval |

| File | SHA-256 |
|---|---|
| `skills/dev-orchestrator/SKILL.md` | `F0ECCBBAF048D11C92CC4E9BCFA960686133C44EEE5EAEF0F68762C088A46569` |
| `skills/dev-orchestrator/evals/evals.json` | `888133ADD77CD68D2CB986F58C78C84BA9882CE302B5BF9C4C2B8754361C1905` |

## 7. W9: Handoff

- Mỗi lỗi người dùng phát hiện phải có register row và bug card; report lại ID, owner role, status và nextAction.
- Chỉ đóng sau khi fix, regression, clean/recheck và dependency status có evidence.
- Bug register bắt đầu từ 2026-12-07; historical cards giữ ở vị trí cũ.
