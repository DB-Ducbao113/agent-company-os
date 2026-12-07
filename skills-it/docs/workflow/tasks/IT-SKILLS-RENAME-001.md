# IT-SKILLS-RENAME-001 — chuẩn hóa tên gói skills IT và bỏ demo

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | Workspace organization |
| Status / currentStage | PASS / W9 |
| SDD nguồn | Không áp dụng — chỉ đổi tên/đóng gói workspace, không đổi yêu cầu sản phẩm |
| Phụ thuộc | Không |
| blockedAtStage | Không |
| Resume stage / nextAction | W9 — rename/remove hoàn tất; các file evidence Xưởng Mực được task lịch sử tham chiếu không có trong `qa/artifacts` |
| Bug liên quan | Không |

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: tên folder chính thống nhất là `skills-it`, đóng vai trò bộ skills IT; giữ các role folders hiện có; xóa demo cũ đã xác nhận.
- Hiện trạng: workspace có `Extension-v1` chứa skills, workflow, extension source và QA; `demo-rebuild-lens` và `xuong-muc-rebuild` nằm ngoài folder đó.
- Review: root `AGENTS.md`, `skills-it/AGENTS.md`, WF-01, task board/log, các reference đường dẫn và task Xưởng Mực đã đọc. Không có SDD sản phẩm liên quan đến đổi tên workspace.
- Rủi ro: đổi tên toàn bộ `Extension-v1` có thể làm hỏng hướng dẫn đường dẫn; xóa hai demo làm mất source để dựng lại chúng. Người dùng đã xác nhận cả phạm vi đổi tên `Extension-v1` và hai folder xóa cụ thể.
- `qa/artifacts/` vẫn tồn tại và có `fp04rb-source-detail`; các file evidence Xưởng Mực được task lịch sử tham chiếu không có tại đó. Không thể xác minh chúng đã có trước task hay đã bị dọn trước đây; task này không xóa nội dung `qa/`.

## 2. W2: Phạm vi và cách làm

- Allowlist:
  - Đổi `Extension-v1` thành `skills-it`.
  - Xóa đúng `demo-rebuild-lens` và `xuong-muc-rebuild` ở workspace root.
  - Cập nhật root AGENTS, hướng dẫn/skill references còn dùng tên cũ, ghi chú lịch sử M3, task board/log và task card này.
- Ngoài phạm vi: không xóa `skills-it/extension`, skills, workflow, QA, Anime.js local source hoặc bất kỳ folder nào khác.
- Check: folder mới tồn tại và folder cũ không tồn tại; hai demo không còn; extension source, skills và QA directory còn; tìm các path reference đang hoạt động; kiểm links nội bộ trong hướng dẫn vận hành đã sửa. Báo rõ trạng thái của M3 evidence cũ.
- Điều kiện dừng: nếu path đích đã tồn tại hoặc thao tác làm ảnh hưởng file ngoài allowlist thì dừng, không ghi đè.
- Checkpoint/khôi phục: ghi nhận inventory trước khi rename; không có Git metadata. Không khôi phục bằng cách ghi đè dữ liệu sau thao tác.

## 3. W3–W7: Nhật ký thực thi

| Thời điểm | Stage | Fingerprint nguồn | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|---|---|
| 2026-12-07 | W0–W2 | Workspace inventory; không có Git metadata | Người dùng chọn `skills-it`, xác nhận đổi `Extension-v1`, xóa `demo-rebuild-lens` và `xuong-muc-rebuild`; scope/review/check plan được ghi lại | Không có |
| 2026-12-07 | W3–W5 | Source file hashes ghi trong execution log | Đổi tên folder, xóa hai demo đã xác nhận, cập nhật path references và kiểm scope; extension source và role skills còn. | Không có |

## 4. Clean 1 / Clean 2

- Review diff/inventory và phạm vi: một root folder được đổi tên; đúng hai root folders xác nhận bị xóa; không có Git metadata.
- Evidence lỗi còn giữ ở: không áp dụng; `qa/artifacts/fp04rb-source-detail` còn nguyên. Các artifact M3 theo link cũ chưa được tìm thấy; task này không xóa nội dung `qa/`.
- Kết quả clean: không phát sinh thay đổi runtime; path vận hành được chuyển sang `skills-it`; không có target xóa nào còn.

## 5. Acceptance và kết quả

| Check ID | Expected | Kết quả |
|---|---|---|
| ORG-C01 | `skills-it` tồn tại; `Extension-v1` không còn | PASS |
| ORG-C02 | Hai demo được chỉ định không còn; không xóa thêm folder ngoài scope | PASS |
| ORG-C03 | Extension source, role skills, workflow và QA directory còn | PASS |
| ORG-C04 | Không còn path cũ trong hướng dẫn vận hành; các tham chiếu lịch sử được chú thích | PASS |
| ORG-C05 | Links trong hướng dẫn vận hành đã sửa phân giải đúng | PASS |
| ORG-C06 | Các M3 evidence files lịch sử còn sẵn tại link cũ | NOT_VERIFIED — linked files không có trong `qa/artifacts`; task này không xóa chúng và không thể xác định lịch sử mất file |

- DOCUMENT_REVIEWED: PASS — phạm vi và tác động đã review.
- IMPLEMENTED: PASS — rename/remove đã hoàn tất trong allowlist.
- CHECK_PASS / CLEAN_PASS: PASS cho checks trên; ORG-C06 NOT_VERIFIED.
- USER_ACCEPTED: Người dùng xác nhận phạm vi rename và hai folder xóa; chưa có nghiệm thu kết quả.
- Fingerprint cuối (receipt/logs excluded): source manifest trong `EXECUTION_LOG.md`.
- Task status: PASS — chuẩn hóa folder và xóa đúng demo; không khẳng định M3 evidence còn tồn tại.

## 6. W9: Handoff

- Task tiếp theo: không có cho yêu cầu rename/remove này.
- Artifact phải giữ: role skills, extension source, workflow và QA directory.
- Resume: không cần. Chỉ phục hồi M3 artifacts nếu người dùng yêu cầu và có nguồn cung cấp.
