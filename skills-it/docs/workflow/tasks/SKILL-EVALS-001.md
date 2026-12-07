# SKILL-EVALS-001 — Tạo eval hồi quy cho năm skill hiện có

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | WF-01 — tài liệu và quy trình skill |
| Status / currentStage | PASS / W9 |
| SDD nguồn | Không áp dụng: chỉ tạo định nghĩa eval, không đổi runtime hay hợp đồng sản phẩm |
| Phụ thuộc | WF-01; năm `SKILL.md` hiện hành |
| blockedAtStage | Không |
| Resume stage / nextAction | W9: eval definitions sẵn sàng; benchmark hành vi cần harness hỗ trợ skill context |
| Bug liên quan | Không |

> Slug, đường dẫn và SHA-256 bên dưới là hồ sơ lịch sử tại thời điểm tạo eval. Tên hiện hành được ghi trong [ROLE-SPECIALIST-NAMES-001](ROLE-SPECIALIST-NAMES-001.md); không dùng hash lịch sử như fingerprint của file đã đổi tên.

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: áp dụng vòng lặp skill-creator vào các skill đã có bằng cách bổ sung ca kiểm thử thực tế, kỳ vọng đầu ra và tiêu chí chấm.
- Hiện trạng: năm skill trong `skills/` có quy trình sử dụng và giới hạn rõ; chưa có `evals/evals.json`.
- Input/output: prompt thực tế → đầu ra làm việc theo quy trình skill; mỗi eval lưu `expected_output` và các `expectations` có thể rà từ đầu ra/hành động.
- Kết quả review: đã review `rebuild-lens-frontend`, `rebuild-lens-3d`, `rebuild-lens-security`, `backend-system-design`, `direct-video`. Chưa thấy lỗi cụ thể cần sửa trong nội dung hiện tại hoặc metadata kích hoạt; không viết lại chúng theo suy đoán.
- Mâu thuẫn/điều chưa biết: môi trường hiện tại không có harness benchmark chuyên dụng để chạy độc lập cấu hình with-skill và baseline.
- Nguồn API: không có API/runtime cần xác minh.

## 2. W2: Phạm vi và cách làm

- Allowlist:
  - `skills/rebuild-lens-frontend/evals/evals.json`
  - `skills/rebuild-lens-3d/evals/evals.json`
  - `skills/rebuild-lens-security/evals/evals.json`
  - `skills/backend-system-design/evals/evals.json`
  - `skills/direct-video/evals/evals.json`
  - `docs/workflow/tasks/SKILL-EVALS-001.md`
  - `docs/workflow/TASKS.md`
  - `docs/workflow/EXECUTION_LOG.md`
- Ngoài phạm vi: sửa `SKILL.md` hoặc reference, thêm runner/dependency, cài skill, sửa runtime, tuyên bố eval hành vi đã PASS.
- Acceptance: năm tệp hợp lệ theo schema `evals.json`; `skill_name` khớp frontmatter; mỗi bộ có ba prompt, ID duy nhất và expectation không rỗng; prompt bao phủ việc chính cùng một ranh giới/ca dễ nhầm.
- Check plan: parse JSON; kiểm tra tên và số ca; rà expectation gắn với hướng dẫn hiện có, không đòi hỏi thông tin không có trong prompt.
- Điều kiện dừng: nếu phát hiện nội dung skill sai hoặc cần thay đổi sản phẩm, tách task mới thay vì vượt allowlist.

## 3. Acceptance và check plan

| Check ID | Thiết lập, thao tác/lệnh | Expected độc lập | Lớp bằng chứng | Kết quả |
|---|---|---|---|---|
| SKILL-EVAL-C01 | Parse toàn bộ `evals/evals.json` bằng Python | Năm tệp parse được, không có JSON lỗi | Docs / schema | PASS — 5/5 |
| SKILL-EVAL-C02 | So tên skill, số eval, ID và expectations với từng frontmatter | Tên khớp; đúng ba eval mỗi skill; ID duy nhất; expectation không rỗng | Docs / schema | PASS — 15 eval, 55 expectations |
| SKILL-EVAL-C03 | Review prompt và criteria | Có ca chính và ca biên cho từng skill; không khẳng định dữ liệu/tool không được cung cấp | Docs review | PASS — rà cả 5 bộ |
| SKILL-EVAL-C04 | Rà phạm vi và thay đổi cuối | Chỉ file trong allowlist; benchmark hành vi ghi NOT_RUN | Inventory | PASS — link task tồn tại, không đổi runtime |

## 4. W3–W7: Nhật ký thực thi

| Stage | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|
| W3 | Tạo năm bộ eval, mỗi bộ ba ca; không sửa SKILL.md vì review chưa phát hiện căn cứ cần chỉnh | Chưa có |
| W4 | Python parse và kiểm metadata/schema; 5/5 tệp hợp lệ, tổng 15 ca và 55 expectations. Review nội dung prompt/criteria và link task board đạt. | Không có |
| W5 | Rà lại toàn bộ eval và hồ sơ; thay đổi giới hạn đúng allowlist. Không có file tạm/runtime/capture/browser cần dọn. | Clean PASS |
| W7 | Kiểm lại năm eval JSON cuối và fingerprint SHA-256; board/log/card phản ánh đúng giới hạn benchmark chưa chạy. | PASS |

## 5. Clean

- Review inventory: năm eval JSON mới và ba hồ sơ workflow trong allowlist.
- Runtime, QA fixture, capture và browser không bị sửa/xóa.
- Không phát sinh file tạm hoặc thay đổi dư.
- Eval files là định nghĩa kiểm tra, không phải kết quả benchmark.

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | PASS — đã review năm skill, WF-01 và schema evals |
| IMPLEMENTED | PASS — năm bộ eval JSON, mỗi bộ ba ca |
| CHECK_PASS | PASS — parse/schema, metadata, 15 ca/55 expectations, link task |
| CLEAN_PASS | PASS — thay đổi nằm trong allowlist; không sửa runtime hay tài liệu skill ngoài scope |
| BROWSER_VERIFIED | NOT_APPLICABLE — không có thay đổi browser/runtime |
| USER_ACCEPTED | NOT_APPLICABLE — không phải nghiệm thu sản phẩm |
| Fingerprint cuối | SHA-256 của năm eval JSON bên dưới; không Git metadata trong workspace. Card/board/log là hồ sơ task, không tự băm receipt. |
| Bug | Chưa có |
| Giới hạn | Chưa chạy with-skill/baseline hoặc description-trigger benchmark |
| Task status | PASS — chỉ cho định nghĩa eval và checks tài liệu |

| Eval file | SHA-256 |
|---|---|
| `skills/rebuild-lens-frontend/evals/evals.json` | `4D4FA5EB4F9073845595C01F882C512C9753942DB642C6E87C7AC7FD4D5BDA94` |
| `skills/rebuild-lens-3d/evals/evals.json` | `1EA2FA25BEBD20A03E624E2D8B79D1268C9BB381373BFC630A783CCF4969EFF2` |
| `skills/rebuild-lens-security/evals/evals.json` | `9B7BA9C97F62CDC6EADF4461354555451DC07DCE84AAF5918EA04E00E6465AC4` |
| `skills/backend-system-design/evals/evals.json` | `8F55EE28E70E4B630EA39401C241F7971B1BCE4632D241DB9A27AD324AB9E0A6` |
| `skills/direct-video/evals/evals.json` | `E775303663A0A269E69D4C0D17187B1A0CA315B493938858AC61C63EE01D991C` |

## 7. W9: Handoff

- Task tiếp theo: nếu cần so hiệu quả thực thi, chạy evals bằng harness hỗ trợ skill context và ghi riêng kết quả with-skill/baseline.
- Giữ năm `evals/evals.json`; không xem định nghĩa test là bằng chứng skill đã đạt.
- Giới hạn bàn giao: description-trigger optimization 20-query và benchmark hành vi vẫn chưa chạy.
