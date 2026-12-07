# DEV-ROLE-SKILLS-001 — Tạo bộ role skills cho team developer

| Trường | Giá trị |
|---|---|
| Owner | Copilot |
| Milestone | WF-01 — tài liệu và quy trình skill |
| Status / currentStage | PASS / W9 |
| SDD nguồn | `docs/sdd/_TEMPLATE.md`, `docs/sdd/01-product-and-success-criteria.md`; chỉ dùng làm quy ước, không sửa SDD sản phẩm |
| Phụ thuộc | WF-01; SKILL-EVALS-001 PASS |
| blockedAtStage | Không |
| Resume stage / nextAction | W9: bộ role/eval sẵn sàng; benchmark hành vi cần harness hỗ trợ skill context |
| Bug liên quan | Không |

> Tên skill chuyên môn trong hồ sơ này phản ánh trạng thái tại thời điểm task chạy. Xem mapping hiện hành trong [ROLE-SPECIALIST-NAMES-001](ROLE-SPECIALIST-NAMES-001.md).

## 1. W0–W1: Bài toán và review

- Hành vi mong muốn: tổ chức thêm bộ skill theo vai trò phát triển; dispatcher là entry point để phân loại, chia việc, phân phối, theo dependency và tổng hợp kết quả.
- BA chuyển ý tưởng/brief chưa rõ thành yêu cầu và SDD có phạm vi, luồng, acceptance, test cases, assumptions và câu hỏi còn mở trước khi giao implementation.
- Role đã chốt: `dev-orchestrator`, `business-analyst`, `solution-architect`, `frontend-developer`, `backend-developer`, `qa-engineer`, `security-reviewer`, `code-reviewer`, `docs-release-engineer`.
- Hiện trạng: năm skill chuyên môn hiện có (`rebuild-lens-frontend`, `rebuild-lens-3d`, `rebuild-lens-security`, `backend-system-design`, `direct-video`) được giữ nguyên và được dispatcher tham chiếu khi phù hợp.
- Yêu cầu đầu ra: mỗi role có `SKILL.md` và `evals/evals.json`; skill tuân theo schema Agent Skills và eval workflow trong SKILL-EVALS-001.
- Điều chưa biết: không có harness hỗ trợ chạy độc lập with-skill/baseline trong task này.

## 2. W2: Phạm vi và cách làm

- Allowlist: chín thư mục role mới, mỗi thư mục gồm `SKILL.md` và `evals/evals.json`; task card; `docs/workflow/TASKS.md`; `docs/workflow/EXECUTION_LOG.md`.
- Ngoài phạm vi: đổi tên/xóa năm skill hiện có; sửa runtime; triển khai SDD sản phẩm; thêm tool/dependency; publish/cài các skill; tuyên bố hiệu quả benchmark đã đạt.
- Acceptance:
  - Dispatcher là entry point rõ ràng, định tuyến BA → architect → implementation → QA/review/release theo nhu cầu và trạng thái đầu vào.
  - Mỗi task delegation có owner, scope/allowlist, dependencies, acceptance, check plan, `resumeStage`; chỉ chạy song song các nhánh độc lập.
  - BA tạo SDD từ ý tưởng, bám template và nguồn chuẩn; không tự bịa quyết định ảnh hưởng lớn.
  - Role không trùng trách nhiệm; security role chỉ làm phòng thủ có ủy quyền; reviewer độc lập không tự sửa.
  - Mỗi skill có frontmatter hợp lệ và ba eval cases; eval IDs duy nhất, expectations có thể quan sát.
  - Liên kết dispatcher tới các role mới và skill chuyên môn hiện hữu đều đúng.
- Check plan: parse eval JSON; kiểm tra frontmatter, tên, ID, số ca; rà links, routing và phạm vi; review inventory cuối.
- Điều kiện dừng: nếu scope đòi hỏi thay đổi runtime hoặc hợp đồng sản phẩm, mở task riêng theo WF-01.

## 3. Acceptance và check plan

| Check ID | Thiết lập, thao tác/lệnh | Expected độc lập | Lớp bằng chứng | Kết quả |
|---|---|---|---|---|
| DEV-ROLE-C01 | Parse 9 `evals/evals.json` và đối chiếu `skill_name` | 9/9 JSON hợp lệ, đúng skill name | Docs / schema | PASS |
| DEV-ROLE-C02 | Kiểm tra `SKILL.md` frontmatter và role contract | Tên khớp thư mục, có description, nhiệm vụ/ranh giới/handoff rõ | Docs review | PASS |
| DEV-ROLE-C03 | Kiểm tra links và routing từ orchestrator | Role links và specialist links tồn tại, không vòng định tuyến | Docs / link | PASS |
| DEV-ROLE-C04 | Rà 27 eval cases và expectations | 3 ca mỗi role, ID duy nhất, có tình huống thực tế và ranh giới | Docs review | PASS — 27 cases / 104 expectations |
| DEV-ROLE-C05 | Rà phạm vi/benchmark | Không đổi skill cũ/runtime; behavior benchmark giữ NOT_RUN | Inventory | PASS |

## 4. W3–W7: Nhật ký thực thi

| Stage | Thao tác / kết quả | Bug và bước quay về |
|---|---|---|
| W3 | Tạo chín role skills cùng eval suites, giữ nguyên các chuyên môn hiện có | Chưa có |
| W4 | Parse 9 JSON; kiểm tra role frontmatter, 27 eval cases/104 expectations, links nội bộ, routing và giới hạn folder. Các check đều đạt. | Không có |
| W5 | Review nội dung role, output/handoff, scope và inventory. Không có file ngoài allowlist hoặc file tạm. | Clean PASS |
| W7 | Recheck source cuối, hashes và các link sau khi cập nhật hồ sơ workflow. | PASS |

## 5. Clean

- Review inventory: chín thư mục mới, hai file mỗi thư mục; ba hồ sơ workflow.
- Giữ nguyên năm skill hiện hữu và toàn bộ runtime, test fixtures, capture, browser profile.
- Xóa không áp dụng; không tạo file tạm.

## 6. W8: Kết quả

| Hạng mục | Kết quả và bằng chứng |
|---|---|
| DOCUMENT_REVIEWED | PASS — WF-01, SDD template/01 và các skill liên quan |
| IMPLEMENTED | PASS — chín role skills và eval definitions |
| CHECK_PASS | PASS — frontmatter, links, routing, 9 JSON, 27 cases/104 expectations |
| CLEAN_PASS | PASS — chỉ thay đổi trong allowlist; skill cũ/runtime được giữ nguyên |
| BROWSER_VERIFIED | NOT_APPLICABLE — không sửa browser/runtime |
| USER_ACCEPTED | NOT_APPLICABLE — skill chưa được cài/chạy benchmark |
| Fingerprint cuối | SHA-256 của 18 file role bên dưới; workspace không có Git metadata. Không băm card/board/log receipt. |
| Bug | Chưa có |
| Giới hạn | Chưa thực thi evals with-skill/baseline hoặc trigger optimization |
| Task status | PASS — chỉ cho cấu trúc role và định nghĩa eval |

| File | SHA-256 |
|---|---|
| `skills/dev-orchestrator/SKILL.md` | `2956168B96F7189DBC145263CD08EE070FE35F7349974859C043F67BE2A841C2` |
| `skills/dev-orchestrator/evals/evals.json` | `66C1776E3E01ACCB96809D73BF2B4ED295CA34BC9D0C8A638E5B0553EF692F38` |
| `skills/business-analyst/SKILL.md` | `F502401A78182AB2270EF62DEA34459DFB84D494D989C8973EA539B4E0C2CF33` |
| `skills/business-analyst/evals/evals.json` | `7F85F0023ABECB903A4D2CA33B3BDABAE39D261B146593706B4377BE3E4F5A94` |
| `skills/solution-architect/SKILL.md` | `FA66017B3E7077EACAF8F250E2677124E616C63D9F88C5C603819C86B0707621` |
| `skills/solution-architect/evals/evals.json` | `39FA03F2A9424D1F874BB6BA3D74856AE59CC0CB1BC4F8168231A21D21E0DFF2` |
| `skills/frontend-developer/SKILL.md` | `045451AA27DB23F165A12490ECE83F13B8C0469F39CC05CCEE5502348CF25DAF` |
| `skills/frontend-developer/evals/evals.json` | `DE624923E6B86942498247A735024974A096BFE70507FD6A821D67616044107D` |
| `skills/backend-developer/SKILL.md` | `3F1889EB3E5776503D991892EDF79D8CF36FAA0A85F0404910C91E658B3778B1` |
| `skills/backend-developer/evals/evals.json` | `EDD04A86FA5B7B5D1E35D7FA9CF93E60D9A97E228610E545A04EDEA91AD5488E` |
| `skills/qa-engineer/SKILL.md` | `D9AA9FD3CAF46B48EC4DD0C7A832577C2894C9B05890993E7C6864C6B9328DB5` |
| `skills/qa-engineer/evals/evals.json` | `C23EFBBF3F1B4947B22A35F79DD3E2937D0B17BFCCC3E7D4E26C5AD1EDE3A98E` |
| `skills/security-reviewer/SKILL.md` | `8C49EBE7560C0F50F07B4D82A9CC115EAC79A62D7C83E12186B89FB62245A92F` |
| `skills/security-reviewer/evals/evals.json` | `728E066D73684FBDDC968A120FF70D03CEA38B180F5FB22979C7AFA686CABF74` |
| `skills/code-reviewer/SKILL.md` | `172DC7E56B6027FA32BD052CBF6831601FFC99097692FBE4CB61F4169353C52B` |
| `skills/code-reviewer/evals/evals.json` | `FFFC9905A4F3B8D1E12C256CE6F6E9237CD12DA79AADC96A0F668B94DF0AD271` |
| `skills/docs-release-engineer/SKILL.md` | `38198F75AFFB67F3B797C757836542B1B3AB7EF5B701E8327B740C2CBD7457F8` |
| `skills/docs-release-engineer/evals/evals.json` | `8B3EFB7D110F307F8C833ED97A2E603636FD7A98E6E14A323A5999BBA86F41C2` |

## 7. W9: Handoff

- Handoff chính: dùng `skills/dev-orchestrator/SKILL.md` làm dispatcher; mỗi skill có eval set ở `evals/evals.json`.
- Giữ nguyên thư mục năm skill chuyên môn cũ; role mới không thay thế chúng.
- Nếu benchmark được yêu cầu, chạy qua harness có thể nạp skill cụ thể và baseline tách biệt.
