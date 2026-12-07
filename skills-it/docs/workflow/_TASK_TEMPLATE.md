# Task <TASK-ID> — <Một hành vi kiểm chứng được>

| Trường | Giá trị |
|---|---|
| Owner | Người/agent chịu trách nhiệm |
| Milestone | A1/A2/A3 hoặc M0–M4 |
| Status / currentStage | DRAFT / W0 |
| Spec Kit / SDD source | Bắt buộc: Spec Kit version/integration, project constitution, feature spec/clarify/plan/tasks/analyze artifacts; nếu chưa khởi tạo, `SPECKIT_SETUP` là dependency BLOCKED |
| Phụ thuộc | Task ID, phạm vi PASS cần dùng |
| Role chain / skipped roles | Role được route, thứ tự; role bỏ qua và lý do |
| Approval checkpoints | Quyết định nào cần user; ghi “Không” nếu không có |
| blockedAtStage | Bước đang dở nếu BLOCKED; không bị ghi đè bởi bước triage |
| Resume stage / nextAction | Bước W0–W9 và hành động cụ thể nếu dừng |
| Bug liên quan | ID + đường dẫn, hoặc không có |

Dùng [workflow](README.md); thay các trường mẫu trước khi đánh READY.

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn và trigger:
- Hiện trạng thực tế, file/đường đi đã đọc:
- Input, output và tiêu chí quan sát được:
- Lỗi, quyền, lifecycle, dữ liệu cũ và cách phục hồi:
- Mâu thuẫn/điều chưa biết và cách giải quyết:
- Nguồn API cần xác minh, ngày và kết luận:
- Kết quả review: chưa review / đã review đúng phạm vi.

## 2. W2: Phạm vi và cách làm

- Allowlist file/thư mục; file mới được tạo:
- Ngoài phạm vi:
- Đầu vào/phụ thuộc đã PASS:
- Thay đổi hợp đồng, migration hoặc reference graph:
- Spec Kit/SDD phase ledger: dùng Spec Kit phase names/commands của integration đã cài; với từng phase ghi owner, artifact/version, status, dependency, review/exit criteria và nextAction. Nếu chưa có bộ cài hoặc project setup, mở `SPECKIT_SETUP`; không thay bằng SDD chung và không bỏ readiness gate.
- Các bước nhỏ bên trong task:
- Requirement inventory / input coverage: link đến SDD hoặc ghi N/A có lý do; yêu cầu dài phải có `Unmapped: 0`.
- Approval checkpoints cần user quyết định; không yêu cầu user duyệt từng bước kỹ thuật:
- Checkpoint trước sửa và cách phục hồi chỉ file thuộc task:
- Điều kiện dừng và resumeStage:
- Điều kiện READY: có đủ scope, dependencies, acceptance và kế hoạch check.
- Điều kiện READY bổ sung: Spec Kit setup/constitution và feature specify/clarify/plan/tasks/analyze stages cần thiết đã review; dependencies có owner và đạt. Phần thiếu giữ WAITING_DEPENDENCY; không bắt đầu implementation.

## 3. Acceptance và check plan

| Check ID | REQ/TC nguồn | Thiết lập, thao tác/lệnh | Expected độc lập | Lớp bằng chứng | Kết quả / artifact |
|---|---|---|---|---|---|
| TASK-C01 | Điền ID có thật | Điền | Điền | Unit/integration/browser/ZIP/ảnh/docs/user | NOT_RUN |

Chỉ chọn checks có giá trị cho hành vi; có negative/error case khi phù hợp. Browser/visual acceptance bắt buộc không được thay bằng doubles. Check không áp dụng phải ghi lý do.

Coverage matrix — mỗi điều kiện/acceptance bắt buộc phải được ánh xạ tới check và evidence; chỉ ghi PASS khi check đã chạy:

| Requirement / acceptance / quality item | Check ID | Expected | Evidence path | Result / not-tested reason |
|---|---|---|---|---|
| <REQ/AC hoặc điều kiện> | <TASK-Cxx> | <kết quả quan sát được> | <path> | NOT_RUN |

## 4. W3–W7: Nhật ký thực thi

| Thời điểm | Stage | Fingerprint nguồn | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|---|---|
| Điền | W3 | Commit+diff hoặc SHA256 manifest | Điền thực tế | Không có / BUG-ID → W1/W2/W3/W4 |

Mỗi lần fail giữ expected/actual và bằng chứng ban đầu. Sửa xong clean rồi kiểm lại đúng nguồn cuối.

## 5. Clean 1 / Clean 2

- Review diff/inventory và phạm vi:
- Debug/mã chết/format/duplication:
- Listener/timer/job/resource teardown:
- File tạm/dữ liệu nhạy cảm/thay đổi dư:
- Evidence lỗi còn giữ ở:
- File đổi do clean và checks cần chạy lại:
- Kết quả clean, lần thứ mấy và người thực hiện:

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | Chưa xác minh / có dẫn chứng |
| IMPLEMENTED | Chưa / phạm vi đã làm |
| CHECK_PASS | Kết quả từng check, không chỉ một chữ PASS |
| CLEAN_PASS | Checklist, file đổi và lần recheck |
| BROWSER_VERIFIED | NOT_APPLICABLE có lý do / NOT_VERIFIED / PASS kèm evidence |
| USER_ACCEPTED | NOT_APPLICABLE / chưa duyệt / scope thật đã duyệt |
| Fingerprint cuối | Tập file, hash hoặc commit+diff; loại trừ receipt/nhật ký đã khai báo |
| Bug | Đã đóng / còn mở cùng ảnh hưởng |
| Giới hạn | Nêu phần chưa chứng minh |
| Task status | PASS / FAIL / BLOCKED / STALE; không điền PASS trước kiểm tra |

## 7. W9: Handoff

- Task tiếp theo và tình trạng review/dependency:
- Artifact phải giữ:
- Nếu chưa PASS: resumeStage và nextAction cụ thể:
- Task/bằng chứng phụ thuộc cần đánh STALE:
