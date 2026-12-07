# ROLE-SPECIALIST-NAMES-001 — Đổi tên đầy đủ các skill chuyên môn

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | WF-01 — tài liệu và quy trình skill |
| Status / currentStage | PASS / W9 |
| SDD nguồn | Không áp dụng — chỉ chuẩn hóa tên role/skill, không đổi hợp đồng sản phẩm |
| Phụ thuộc | DEV-ROLE-SKILLS-001 PASS; skill chuyên môn hiện hành |
| blockedAtStage | Không |
| Resume stage / nextAction | W9: hoàn tất; skill behavior benchmark vẫn chưa chạy |
| Bug liên quan | [ROLE-SPECIALIST-NAMES-001-BUG-01](../bugs/ROLE-SPECIALIST-NAMES-001-BUG-01.md) — CLOSED |

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: các skill chuyên môn có tên role đầy đủ, nhất quán giữa folder, Agent Skills `name`, eval metadata và links.
- Hiện trạng: ba skill dùng slug thương hiệu `rebuild-lens-frontend`, `rebuild-lens-3d`, `rebuild-lens-security`; nhiều role/docs phụ thuộc trực tiếp vào các slug này.
- Tên đích:
  - `frontend-reconstruction-specialist`
  - `3d-reconstruction-specialist`
  - `web-asset-security-specialist`
- Phạm vi giữ nguyên: nội dung chuyên môn và thương hiệu sản phẩm Rebuild Lens trong văn xuôi; chỉ đổi định danh role/skill và đường dẫn.
- Review: đây là task tài liệu/skill; không sửa runtime, dữ liệu, quyền, capture hoặc SDD sản phẩm.

## 2. W2: Phạm vi và cách làm

- Allowlist: ba thư mục skill cũ và toàn bộ nội dung bên trong; các SKILL/eval/docs/task records có tham chiếu tới ba slug; task card, task board và execution log.
- Ngoài phạm vi: đổi tên sản phẩm Rebuild Lens trong branding; đổi `backend-system-design`, `direct-video` hoặc các role mới; sửa runtime hay cài/publish skills.
- Đầu vào/phụ thuộc đã PASS: DEV-ROLE-SKILLS-001 và các skill hiện hành.
- Thay đổi dự kiến: đổi ba thư mục; đồng bộ frontmatter `name`, `skill_name`, link nội bộ/dispatcher và dẫn chiếu tài liệu.
- Checkpoint trước sửa: ba thư mục đích chưa tồn tại; SHA-256 inventory tham chiếu trước sửa đã ghi trong execution session ngày 2026-12-07.
- Điều kiện dừng: nếu đụng tới tên thương hiệu sản phẩm hoặc contract ngoài skill library, dừng và mở task riêng.
- Check plan: parse JSON evals; kiểm tra frontmatter/name/folder và số ca giữ nguyên; rà links nội bộ, kiểm không còn định danh cũ ngoài ghi chú lịch sử/crosswalk; rà inventory/đổi tên folder.

## 3. Acceptance và check plan

| Check ID | Thiết lập, thao tác/lệnh | Expected độc lập | Lớp bằng chứng | Kết quả |
|---|---|---|---|---|
| ROLE-NAME-C01 | Kiểm tra ba folder, frontmatter và eval `skill_name` | Tên đích đồng nhất; 3 eval JSON hợp lệ và giữ số ca | Docs/schema | PASS — 3/3 folder, metadata và JSON; 9 eval cases |
| ROLE-NAME-C02 | Tìm references cũ và kiểm tra relative links liên quan | Không còn link đang dùng trỏ tới folder cũ; brand Rebuild Lens trong văn xuôi được giữ | Docs/link | PASS — 0 old slug trong skill library; mọi link tới folder mới resolve |
| ROLE-NAME-C03 | Rà task board, log, history và inventory | Task record phản ánh mapping; không mất file/nội dung chuyên môn; chỉ đổi trong scope | Docs/inventory | PASS — board/log/crosswalk đồng bộ; 14/10/5 files trong ba folder; lịch sử/hash cũ được giữ rõ |

## 4. W3–W7: Nhật ký thực thi

| Thời điểm | Stage | Fingerprint nguồn | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|---|---|
| 2026-12-07 | W3–W4 | Baseline SHA-256 thu trước khi đổi; final fingerprints bên dưới | Đổi ba thư mục, frontmatter, eval metadata và references. W4 phát hiện năm task-card links sai độ sâu; sửa và quay lại W7 theo BUG-01. | BUG-01 → W3; CLOSED sau W7 |
| 2026-12-07 | W5/W7 | SHA-256 sáu SKILL/eval files ghi dưới đây | Clean scope; parse JSON, kiểm name/folder, eval IDs/count và links tới folder mới trên nguồn cuối đều đạt. | PASS |

## 5. Clean 1 / Clean 2

- Review diff/inventory và phạm vi: ba folder đích tồn tại, folder cũ không còn; kiểm kê cuối có 14 frontend, 10 3D và 5 security files.
- Debug/mã chết/format/duplication: không áp dụng.
- Listener/timer/job/resource teardown: không áp dụng.
- File tạm/dữ liệu nhạy cảm/thay đổi dư: không phát hiện.
- Evidence lỗi còn giữ ở: N/A.
- File đổi do clean và checks cần chạy lại: bốn task cards được sửa để dùng đúng relative path; ROLE-NAME-C02 đã chạy lại.
- Kết quả clean: PASS — chỉ thay slug/path trong scope; không có file tạm hoặc nội dung dư.

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | PASS — skill library, DEV-ROLE-SKILLS-001, board/log và references đã rà |
| IMPLEMENTED | PASS — ba skill folders, frontmatter, eval metadata và references đã đồng bộ |
| CHECK_PASS | PASS — ROLE-NAME-C01…C03 |
| CLEAN_PASS | PASS — scope/inventory reviewed và recheck sau sửa BUG-01 |
| BROWSER_VERIFIED | NOT_APPLICABLE — không sửa browser/runtime |
| USER_ACCEPTED | NOT_APPLICABLE — task chuẩn hóa tài liệu/skill |
| Fingerprint cuối | SHA-256 sáu SKILL/eval files dưới đây; task receipt/board/log được loại trừ |
| Bug | BUG-01 CLOSED; không còn lỗi mở |
| Giới hạn | Chưa chạy behavior benchmark hoặc kiểm tra bản cài/publish |
| Task status | PASS — chỉ chuẩn hóa role/skill names và references |

| SHA-256 | File |
|---|---|
| `6050AF76236FC3C5DF726E3E823FA657C3553F416144B116C76562BE5A054FC5` | `skills/frontend-reconstruction-specialist/SKILL.md` |
| `9EA27C64D2AE0F2AD3957FF35B72AB41898402E1D591267E8E99A50E4A883F6C` | `skills/frontend-reconstruction-specialist/evals/evals.json` |
| `4F4374C7B8A09607CA2B86A915AC36FBF8FA93358ADFB9353C3D2C69BB576010` | `skills/3d-reconstruction-specialist/SKILL.md` |
| `ABACC131F224C304BCBB6BD000C731C77994929EEAE9CCF766D857FD07A3A94D` | `skills/3d-reconstruction-specialist/evals/evals.json` |
| `51C4734F9EFA33C7DC70AFF1E04BEAA5705AC8F2A28BD243791A9FE3C8FAED88` | `skills/web-asset-security-specialist/SKILL.md` |
| `AA6A681B4A61715FDF351E95230E6D2D88377333E9A22C282007E493FD83A2F4` | `skills/web-asset-security-specialist/evals/evals.json` |

## 7. W9: Handoff

- Task tiếp theo: không có; sau W8 cập nhật board/log và ghi các benchmark còn NOT_RUN.
- Artifact phải giữ: ba skill folders và eval suites đã đổi tên.
- Nếu benchmark được yêu cầu: chạy qua harness có thể nạp skill cụ thể và baseline tách biệt.
