# Workflow phát triển Skills IT

| Thuộc tính | Giá trị |
|---|---|
| ID / phiên bản | WF-01 / 0.1 |
| Cập nhật | 2026-12-07, Asia/Bangkok |
| Áp dụng | Review SDD, triển khai, sửa lỗi và nghiệm thu từng task |
| Nguồn phạm vi | [Roadmap 18 chương](../sdd/README.md) |
| Theo dõi thực thi | [Task board](TASKS.md), [nhật ký và bằng chứng](EXECUTION_LOG.md) |

Mỗi task đi qua **đọc plan → review → chia nhỏ → làm → check → clean → kiểm lại → PASS → task tiếp theo**. Khi có lỗi, ghi bug, dừng chuỗi phụ thuộc và quay đúng bước sở hữu nguyên nhân; sửa xong phải clean và kiểm lại. Không bắt buộc tạo một lần sửa lỗi nếu không phát hiện lỗi.

Workflow này điều khiển cách làm, không thay đổi phạm vi sản phẩm hoặc định nghĩa lại schema. Chương 01 sở hữu tiêu chí sản phẩm; 03 sở hữu protocol/quyền; 04 sở hữu dữ liệu/lưu trữ; 10 sở hữu pixel engine; 12/18 sở hữu QA tương ứng. Các tài liệu và task còn bản thảo phải được review trước khi triển khai.

WF-01 là checklist nội bộ cho mỗi gate của Agent Company OS. [Role chain](ROLE-CHAIN.md) định nghĩa handoff; [routing matrix](ROUTING-MATRIX.md) chọn role theo scope. Không chạy song song một chuỗi gate khác; root AGENTS.md và workflow/UNIFIED-SKILLS.md là nguồn điều phối chuẩn. WF-01 tiếp thu intake/spec completeness, scope containment, evidence/coverage và Deep Work từ [Agent Company OS](AGENT-COMPANY-OS-ATTRIBUTION.md), nhưng giữ W0–W9 và task record hiện hành.

## 1. Mười bước và điều kiện chuyển bước

| Bước | Công việc | Đầu ra bắt buộc / điều kiện qua |
|---|---|---|
| W0 — READ_PLAN | Orchestrator lưu yêu cầu gốc, đọc profile nếu có, roadmap/SDD/task phụ thuộc và hiện trạng mã | Ghi nguồn/version, file, scope và baseline; với input dài lập inventory từng ý; không coi yêu cầu đích là mã đã có |
| W1 — REVIEW | BA/owner làm rõ actor, behavior, states, quyền, lỗi, giới hạn, assumptions và acceptance | Requirements/acceptance kiểm được; unresolved item có owner/ngày hoặc câu hỏi; conflict không bị tự giải; scope/out-of-scope và coverage input rõ |
| W2 — TASK_BREAKDOWN | Architect/Orchestrator route roles theo [matrix](ROUTING-MATRIX.md), chốt dependency, allowlist, handoffs và approval checkpoints | Task card có owner, artifact, dependencies, acceptance, check plan, coverage và resumeStage; dependency bắt buộc đã PASS đúng scope |
| W3 — IMPLEMENT | Role được route thực hiện đầu ra riêng; technical roles phối hợp theo [role chain](ROLE-CHAIN.md) | Làm đúng module/layer được giao; không tự mở rộng. Visual direction chỉ qua demo/approval checkpoint khi task cần |
| W4 — CHECK | Reviewer/integration/QA chạy checks đã chọn ở W2 trên source cuối | Coverage matrix nối từng mandatory item → test/check → evidence → result; claim giới hạn đúng môi trường; FAIL dừng chuỗi và ghi bug/report |
| W5 — CLEAN | Review thay đổi, dọn debug/mã thừa/format trong phạm vi và kiểm cleanup tài nguyên | Không có thay đổi dư; ghi rõ file đã đổi; gọi là Clean 1 sau triển khai hoặc Clean 2 sau sửa bug, cùng một checklist |
| W6 — FIX_BUG | Giữ evidence, tái hiện, phân loại nguyên nhân và sửa tại bước sở hữu | Có bug card/failure details, owner và tác động phụ thuộc; sửa ở W1/W2/W3/W4 theo root cause; sau sửa trở lại W4 → W5 → W7 |
| W7 — RECHECK | Kiểm tra nguồn cuối sau clean/sửa | Nếu file ảnh hưởng check đã đổi, chạy lại check đó và regression cần thiết; nếu không đổi, xác nhận fingerprint và dùng lại bằng chứng còn hợp lệ |
| W8 — PASS | Orchestrator đối chiếu acceptance, coverage và evidence cuối | Không còn lỗi mở; checks/clean/recheck thuộc cùng source. Technical PASS do Orchestrator ghi theo evidence; user acceptance là quyết định riêng |
| W9 — NEXT | Cập nhật board/log, dependency và handoff/release nếu được yêu cầu | Task kế tiếp READY theo dependency; release/deploy hoặc hành động irreversible chỉ sau user authorization |

Liên kết mẫu task chính thức là [_TASK_TEMPLATE.md](_TASK_TEMPLATE.md). Không có bước nào được bỏ qua chỉ vì đã viết đủ SDD. W6 chỉ chạy khi có lỗi; các task nhỏ vẫn cần đủ đầu ra tương ứng, không cần hồ sơ dài hơn mức cần để tái lập.

```mermaid
flowchart TD
    W0["W0 Đọc plan"] --> W1["W1 Review chi tiết"]
    W1 --> W2["W2 Chia task"]
    W2 --> W3["W3 Làm"]
    W3 --> W4["W4 Check"]
    W4 -->|Đạt| W5["W5 Clean 1 hoặc 2"]
    W5 --> W7["W7 Kiểm lại nguồn cuối"]
    W7 -->|Đạt| W8["W8 PASS theo phạm vi"]
    W8 --> W9["W9 Next"]
    W9 --> W0
    W4 -->|Lỗi| W6["W6 Ghi bug và xác định bước quay về"]
    W5 -->|Lỗi| W6
    W7 -->|Lỗi| W6
    W6 -->|Yêu cầu hoặc hợp đồng| W1
    W6 -->|Task hoặc phụ thuộc| W2
    W6 -->|Code hoặc harness| W3
    W6 -->|Thiếu môi trường| B["BLOCKED, giữ bằng chứng"]
    B -->|Môi trường phục hồi| R["Quay về resumeStage đã lưu"]
```

## Spec Kit SDD bắt buộc và điều phối liên tục

Mọi feature/implementation phải dùng [GitHub Spec Kit SDD](https://github.com/github/spec-kit); không dùng Spec Kit như tùy chọn. Ở W0, xác định tooling/version/integration và đọc hướng dẫn project. Nếu chưa khởi tạo, mở prerequisite `SPECKIT_SETUP`; không thay bằng một SDD chung rồi đi code. Theo [hướng dẫn official cho existing projects](https://github.github.io/spec-kit/how-to/existing-projects.html) để lập reviewable baseline, cài/khởi tạo đúng integration, review generated files/conflicts và tạo constitution chỉ từ guardrails đã kiểm chứng hoặc được user chốt. Cài tool, dùng `--force`, ghi đè managed files hay tạo Git baseline cần authorization nếu chưa được cấp.

Với một feature, dùng installed Spec Kit workflow và command reference. Flow official thường là constitution một lần mỗi project; rồi `/speckit-specify` → `/speckit-clarify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-analyze` → `/speckit-implement` → `/speckit-converge`, lặp implement/converge cho tới `Converged`. Từng command chạy riêng trong agent chat theo integration syntax; review artifact/exit criteria trước khi sang stage sau. Tên lệnh, template và version của bộ cài thực tế là nguồn chuẩn; không bịa command hoặc chạy slash command như terminal command.

Spec Kit stages là quy trình đặc tả/triển khai; WF-01 giữ trách nhiệm điều phối task/status, bug routing, check, clean/recheck, approval và handoff. Ghi mỗi Spec Kit phase vào task card: owner, input, artifact/version, status, dependency, review/exit criteria và `nextAction`; map với W0–W9 mà không tạo gate sequence thứ hai. Chỉ READY/W3 khi setup/constitution và các feature stages bắt buộc đạt, coverage đầy đủ và dependency đúng trạng thái.

Sau khi user giao thực hiện, tự qua gate: nếu artifact/check đạt exit criteria, ghi PASS và bắt đầu stage/task kế tiếp đã authorize mà không chờ user xác nhận. Nếu technical gate fail, route lại đúng owner, lưu `blockedAtStage`/`resumeStage` và recheck sau khi sửa; không hỏi user chọn cách xử lý thường lệ. Nếu không có agent tool, tự làm phần việc trong scope khi có thể thay vì chỉ trả dispatch plan. Block nhánh phụ thuộc nhưng tiếp tục nhánh độc lập an toàn. Chỉ chờ user ở decision checkpoint/authorization thật; câu hỏi phải nêu quyết định cụ thể, ảnh hưởng và next action.

## 2. Review trước khi bắt đầu code

W0–W2 phải trả lời được các câu dưới đây. Dùng tên file và ID yêu cầu/TC có thật; nếu chương chưa có ID đủ chi tiết thì bổ sung tại nguồn.

1. Người dùng sẽ quan sát được hành vi nào? Đầu vào nào hợp lệ, bị từ chối hoặc chỉ hỗ trợ một phần?
2. Prototype đang làm gì và còn thiếu gì? Đã đọc đường đi thực tế từ UI → worker → content script/repository → UI/export chưa?
3. Ai sở hữu schema, protocol, source references, quyền và cleanup? Có version/adapter hoặc migration phải giữ dữ liệu cũ không?
4. Task dùng chức năng nền nào? Các store/job/validator mới chỉ nằm trong SDD hay đã được triển khai và kiểm tra?
5. Khi revoke, navigation, worker restart, cancel, quota, dữ liệu lỗi hoặc tab ẩn thì trạng thái và cách phục hồi là gì?
6. Chứng minh bằng unit, integration, Chrome thật, file ZIP, ảnh hay người dùng duyệt? Có fixture âm tính để tránh kết luận sai không?
7. File nào được sửa, dữ liệu nào phải giữ, rủi ro nào làm dừng và quay bước nào?

Nếu API/phiên bản thư viện cần xác minh, đọc tài liệu chính thức trước khi chốt hợp đồng; ghi nguồn và ngày xác minh. Review nội bộ không cần hỏi người dùng ở mỗi task. Chỉ cần câu trả lời khi thật sự thiếu quyết định sản phẩm không suy ra được từ phạm vi đã thống nhất.

Task nên tách tiếp nếu có nhiều hành vi độc lập, nhiều hợp đồng mới hoặc không thể kiểm từng phần. Các dòng NN-WORK trong SDD là nhóm công việc, không tự động là đơn vị đủ nhỏ để PASS.

## 3. Khi lỗi xuất hiện: dừng ở đâu, quay về đâu?

Bất kỳ bước nào phát hiện lỗi đều phải ghi bug theo [_BUG_TEMPLATE.md](_BUG_TEMPLATE.md), đánh dấu task FAIL hoặc BLOCKED, giữ bằng chứng ban đầu và ghi chính xác resumeStage. Khi thiếu điều kiện tại bất kỳ W0–W9, lưu cả blockedAtStage; bước triage W6 không ghi đè điểm cần tiếp tục. Hết blocker thì phục hồi đúng resumeStage, hoàn tất các gate còn lại; không nhảy thẳng sang CHECK nếu review hoặc triển khai còn dở. Dừng mở rộng chức năng trong chuỗi bị ảnh hưởng; task độc lập vẫn có thể tiếp tục nếu không dùng nguồn đang lỗi.

| Loại vấn đề | Quay về / chủ sở hữu | Điều kiện làm tiếp và kiểm lại |
|---|---|---|
| Mục tiêu mơ hồ, tiêu chí không kiểm chứng được | W1, chương 01 hoặc chương sở hữu hành vi | Chốt tiêu chí và cập nhật task tại W2; không tự đoán kết quả mong muốn |
| Schema/API/quyền, reference/hash hoặc lifecycle mâu thuẫn | W1, chương 03/04 và chương liên quan | Sửa nguồn chuẩn rồi W2; đánh STALE task/bằng chứng phụ thuộc hợp đồng cũ |
| Task quá lớn, thiếu file phạm vi hoặc phụ thuộc chưa có | W2 | Tách task, tạo task nền, ghi WAITING_DEPENDENCY; không viết workaround vượt hợp đồng |
| Logic code sai so với tiêu chí đã rõ | W3 qua W6 | Sửa nguyên nhân, thêm regression có giá trị nếu cần, chạy lại W4 và vòng clean/recheck |
| Test/harness/fixture sai | W3 qua W6, task sở hữu kiểm thử | Giữ log lỗi cũ, sửa harness có căn cứ; kiểm lại bằng nguồn độc lập khi cần, không sửa expected chỉ để xanh |
| Browser/tool/quyền native chưa sẵn | BLOCKED tại bước đang cần điều kiện; lưu blockedAtStage và resumeStage | Ghi chỗ thiếu và cách khôi phục; đủ điều kiện thì quay resumeStage đã lưu, không mặc định W4; nếu bị chặn ở QA thì chạy lại đúng lớp W4; doubles không thay browser |
| Clean vô tình làm đổi hành vi hoặc public contract | W3; W1 nếu đổi hợp đồng | Bằng chứng liên quan mất hiệu lực; chạy lại checks theo phạm vi tác động |
| Chrome thật, ảnh hoặc motion không đúng dù unit đạt | W3 tại module sở hữu; W1 nếu tiêu chí chưa rõ | Tái hiện trên fixture và môi trường đã ghi; kiểm lại browser/ảnh/motion tương ứng |
| ZIP thiếu tài nguyên, sai refs/hash hoặc không chạy được bàn giao | W3 tại exporter/repository; W1 nếu hợp đồng gói sai | Kiểm lại gói thật và nguồn; không PASS bằng cách bỏ file thiếu mà không có quy định |
| Sai ở nền đã PASS nhưng task sau mới phát hiện | Mở bug cho task nền; W1/W3 theo nguyên nhân | Nền và task phụ thuộc bị ảnh hưởng thành STALE; task hiện tại WAITING_DEPENDENCY; recheck theo thứ tự phụ thuộc |
| Thiếu bằng chứng hoặc evidence thuộc nguồn cũ | W4/W7 | Chạy hoặc thu lại bằng chứng; không đổi NOT_RUN/NOT_VERIFIED thành PASS |
| Người dùng chưa chấp nhận hình ảnh/phạm vi motion | W1/W3 theo lý do phản hồi | Giữ riêng technical PASS nếu vẫn hợp lệ; product acceptance chưa đạt; sửa và duyệt lại đúng scope |

Dừng ở đây là dừng qua cổng bị lỗi, không đồng nghĩa bỏ task hoặc tự hoàn tác mọi thay đổi. Khôi phục checkpoint kỹ thuật chỉ khi cần và chỉ với file của task; giữ công việc không liên quan.

Nếu hai vòng sửa cùng lỗi không có tiến triển, bắt buộc quay W1 để review lại giả thuyết/nguyên nhân trước khi sửa tiếp. Đây là yêu cầu điều tra lại, không tự động đẩy câu hỏi cho người dùng.

## 4. CLEAN gồm những gì?

Thực hiện trước PASS và lặp lại sau mỗi lần sửa có thay đổi nguồn:

- Review diff nếu có Git; nếu chưa có Git, so với inventory/SHA256 trước task và danh sách file đã chạm.
- Bỏ debug, mã chết mới tạo, duplication nhỏ và format trong allowlist; không tái cấu trúc ngoài task.
- Kiểm listener, timer, observer, registration, job, object URL và tài nguyên mà task tạo có đường giải phóng phù hợp.
- Kiểm thay đổi dư, file tạm, đường dẫn máy cá nhân, dữ liệu nhạy cảm và tài liệu bị lệch so với code.
- Giữ log/ảnh/ZIP tái hiện lỗi và bằng chứng QA; chỉ dọn file tạm do task tạo, đã xác minh không còn được dùng.
- Ghi clean result và các file có thay đổi; thay đổi runtime/test/fixture sau CHECK làm các kết quả bị ảnh hưởng cần kiểm lại.

CLEAN không phải xóa repo, reset dữ liệu, xóa browser profile, xóa capture hoặc thay golden để hết lỗi. Không dùng git reset --hard, git clean -fdx hoặc xóa đệ quy ngoài phạm vi đã xác minh. Nếu không có gì cần sửa, ghi “đã review, không phát sinh thay đổi”; không tạo thay đổi cho đủ bước.

## 5. Chọn CHECK phù hợp

| Loại task | Kiểm tra bắt buộc theo tác động | Giới hạn kết luận |
|---|---|---|
| Tài liệu/workflow | Cấu trúc, link, ID, dependency, failure routing, nhất quán với SDD nguồn và rà nội dung | Chỉ PASS tài liệu |
| Pure logic/schema/rules | Fixture với expected độc lập, edge/negative cases, deterministic/hash/ref theo hợp đồng | Không chứng minh quyền hoặc lifecycle Chrome |
| Worker/DB/protocol | Integration/restart/cancel/upgrade/quota/ref và regression bị ảnh hưởng | Doubles phải ghi rõ; phần cần IndexedDB/Chrome thật phải có kiểm tương ứng |
| Content script/permissions/autorun | Browser thật: grant/deny/revoke, origin, registration, navigation/restart/teardown và no side effects | Không thay bằng mock để đánh dấu BROWSER_VERIFIED |
| UI/capture/ảnh/motion | Browser + ảnh/checkpoint theo điều kiện nguồn, review UI và scope | Pixel metric không tự chốt người dùng đã chấp nhận |
| Export/bàn giao | ZIP thực, path/CRC/hash/refs/assets/giới hạn; chạy thử gói theo scope | File tồn tại không chứng minh gói dùng được |
| Mốc A3/M3 | Tất cả gate bắt buộc, toàn luồng và duyệt scope theo chương 01/12/18 | Chỉ mốc đạt mới được ghi milestone PASS |

Khi thay runtime, kiểm phạm vi bị ảnh hưởng bằng dữ liệu hoặc thao tác Chrome phù hợp. Để kiểm luồng dựng web, dùng [bản animejs.com local](../../animejs-site-local/README.md). Kết quả trong nhật ký ghi điều kiện và phạm vi của từng lượt kiểm.

Không viết test chỉ lặp lại implementation hoặc tạo test cho mọi sửa câu chữ. Checks đã đạt chỉ chạy lại khi nguồn, môi trường, giả thuyết hoặc phạm vi tác động thay đổi.

## 6. Trạng thái và bằng chứng PASS

Task có status độc lập với currentStage W0–W9:

| Status | Ý nghĩa |
|---|---|
| DRAFT | Chưa review đủ để triển khai |
| READY | Đủ điều kiện W2; có thể bắt đầu W3 |
| IN_PROGRESS | Đang làm, check, clean hoặc recheck; currentStage chỉ rõ bước |
| FAIL | Có kết quả không đạt cần sửa; phải có bug và resumeStage |
| BLOCKED | Thiếu điều kiện bên ngoài task, có lý do và đường phục hồi |
| WAITING_DEPENDENCY | Task nguồn chưa đạt hoặc đã STALE; không bắt đầu phần phụ thuộc |
| STALE | PASS cũ không còn chứng minh nguồn hiện tại sau thay đổi có ảnh hưởng |
| PASS | Đủ kiểm chứng cho phạm vi đã chốt, có evidence hợp lệ cho nguồn cuối |

Mỗi check trong task ghi PASS / FAIL / NOT_RUN / NOT_VERIFIED / NOT_APPLICABLE. NOT_APPLICABLE phải có lý do tại W2; không dùng để bỏ một yêu cầu bắt buộc khi thiếu công cụ.

Bản ghi PASS tối thiểu gồm task ID, stage W8, phạm vi, SDD/version/yêu cầu, changed files, fingerprint nguồn kiểm tra, môi trường và thời gian, kết quả check/clean, evidence paths, bug đã đóng và giới hạn còn lại. Dùng commit + diff fingerprint nếu có Git; nếu chưa có Git dùng SHA256 các file đầu vào/thay đổi cần kiểm. Không tự băm receipt chứa chính hash của nó; loại trừ nhật ký trạng thái/receipt và khai báo tập file fingerprint. Chỉnh nội dung sản phẩm sau lần check cuối làm bằng chứng liên quan STALE; cập nhật nhật ký đơn thuần không đổi sản phẩm đã kiểm.

Ghi riêng DOCUMENT_REVIEWED, IMPLEMENTED, CHECK_PASS, CLEAN_PASS, BROWSER_VERIFIED, USER_ACCEPTED theo nhu cầu; một cờ không suy ra cờ khác. Không bắt người dùng duyệt mọi task kỹ thuật. USER_ACCEPTED chỉ có khi người dùng thực sự duyệt scope cần duyệt; static acceptance và accepted-scoped của motion giữ riêng.

Task PASS chỉ đóng task đó. Mốc PASS cần toàn bộ task/gate bắt buộc của mốc. Lỗi baseline ngoài phạm vi được ghi riêng; chỉ được PASS task nếu có căn cứ không ảnh hưởng checks bắt buộc, và không được kết luận toàn repo xanh.

## 7. Cách bắt đầu và tiếp tục

1. Mở [TASKS](TASKS.md) và entry mới nhất trong [EXECUTION_LOG](EXECUTION_LOG.md).
2. Nếu có FAIL/BLOCKED/STALE trong chuỗi đang làm, đọc bug và resumeStage; sửa hoặc khôi phục tại đó trước.
3. Chọn task phù hợp yêu cầu hiện tại: READY có thể vào W3; nếu chỉ có DRAFT đủ phụ thuộc thì làm W0–W2 để xét READY trước. Ghi current task, owner, stage, fingerprint và nextAction trước khi đổi code.
4. Đi qua W0–W9, cập nhật record khi đổi gate hoặc gặp lỗi; task tạm dừng phải để lại nextAction có thể thực hiện.
5. Sau PASS, chỉ đưa task phụ thuộc về READY khi W1/W2 của chính task đó đã hoàn tất. Nếu chưa review thì đưa về DRAFT, không tự suy ra READY.
6. Báo kết quả gồm phạm vi đạt, checks thật, giới hạn, bug còn mở và task kế tiếp. Chỉ thực thi backlog khi phù hợp yêu cầu đã được giao.

Thứ tự hiện tại: nền 03–04 → A1 → A2 → A3; M1–M3 có thể đi nhánh độc lập theo roadmap, M4 sau M3. [Task board](TASKS.md) cụ thể hóa thứ tự này; việc tạo workflow không triển khai tính năng mới.

## 8. Role chain, coverage và quyền quyết định

- Mỗi yêu cầu có Orchestrator làm đầu mối; chỉ route BA, architect, UI/UX, security, frontend/backend, code review, integration, QA và release khi task cần. Role chain nêu input/output; routing matrix nêu trigger và điều kiện skip.
- Với yêu cầu dài/chi tiết, tách từng clause thành requirement, câu hỏi, constraint, conflict hoặc out-of-scope; ghi mapping tới SDD/acceptance. `Unmapped: 0` là điều kiện trước triển khai.
- SDD/acceptance phải có IDs, expected có thể kiểm, success criteria đo được, out-of-scope cụ thể, assumptions/risk, `[TBC]` owner/date và luồng lỗi/phục hồi phù hợp. Template không đầy đủ thì W1 chưa PASS.
- W2 chốt checks trước khi làm. W4 tạo coverage matrix cho mọi điều kiện bắt buộc: `item/REQ/AC → test/check ID → evidence → result`; ghi riêng `not tested`. Một kết quả tổng hợp xanh không chứng minh tiêu chí chưa được kiểm.
- Mọi claim ghi môi trường, dữ liệu, viewport/layer và trường hợp đã chạy; test doubles, browser thật, visual/motion review và user acceptance không thay thế nhau.
- Một check FAIL chặn phần phụ thuộc; giữ expected/actual/evidence, ghi role/module sở hữu và resumeStage, rồi quay về bước đó. Sau fix chạy lại check lỗi và regression liên quan trên source cuối. Không tiếp tục như chưa xảy ra.
- User không cần PASS mọi technical stage. Xin quyết định khi thiếu thông tin ảnh hưởng outcome, thay đổi scope/kiến trúc đáng kể, chốt hướng visual qua demo, yêu cầu product acceptance hoặc trước release/overwrite/delete/chi phí/hành động khó đảo ngược.
- Task nhiều phiên, artifact giàu chi tiết, lặp visual/quality hoặc compute dài dùng [Deep Work protocol](DEEP-WORK-PROTOCOL.md) và [plan template](DEEP-WORK-PLAN.template.md): pipeline tái chạy được, checkpoints, rubric/threshold, checker khác maker, budget và điều kiện resume. Hết budget thì lưu checkpoint và báo gap; không âm thầm hạ chất lượng/scope.
