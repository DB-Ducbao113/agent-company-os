# Routing matrix — chọn đúng role và đủ scope

`dev-orchestrator` áp dụng matrix này trong W2. Khi hai tín hiệu không đồng ý, chọn route an toàn hơn và ghi lý do; không gọi mọi role cho mọi task. Nêu rõ module/domain sở hữu và các layer ngoài scope.

## Spec Kit SDD readiness

Mọi feature/implementation phải đi theo feature Spec Kit đang hoạt động. Orchestrator điều phối setup và các stage theo integration đã cài; BA làm rõ và duy trì requirements trong feature artifacts. Thiếu setup, stage, review hoặc acceptance thì route về owner và giữ implementation ở WAITING_DEPENDENCY; `docs/sdd` template chung không thay thế gate. Sau khi Spec Kit readiness đạt, tiếp tục task theo WF-01; không tạo workflow gate thứ hai. Thay đổi tài liệu thuần, không phải feature/implementation, có thể dùng fast lane bên dưới.

## Câu hỏi routing

| # | Câu hỏi | Nếu có |
|---|---|---|
| 0 | Đây có phải feature/implementation không? Spec Kit setup, feature stages, reviews và acceptance đã đạt chưa? | Bắt buộc đi Spec Kit SDD. Nếu chưa đạt, Orchestrator điều phối BA/owner để hoàn tất và chặn nhánh implementation phụ thuộc. |
| 1 | Yêu cầu còn mơ hồ, nhiều cách hiểu, có trạng thái/quy tắc nghiệp vụ hay nhiều actor? | `business-analyst` trước khi triển khai |
| 1a | Feature dựa trên paper, công thức, mô hình, statistical claim hoặc scientific dataset? | `scientific-literature-researcher` xác định nguồn/variant → `scientific-method-reviewer` kiểm applicability; chỉ sau đó mới route code tới `scientific-algorithm-engineer` |
| 2 | Thay đổi nhiều module, API/schema, migration, routing/state chung hoặc kiến trúc? | `solution-architect`; review contract trước khi chia nhánh phụ thuộc |
| 3 | Người dùng sẽ thấy hoặc thao tác khác đi? | `ui-ux-designer` nếu đổi layout, flow, visual system hoặc accessibility; approval checkpoint cho hướng demo khi scope cần thiết |
| 4 | Mobile implementation or lifecycle/permission/accessibility/platform/device verification? | Identify the declared framework; Flutter code goes to `flutter-developer`, native/other code to its recorded owner; `mobile-qa-engineer` owns mobile acceptance. Flutter Web/browser work follows the frontend route. |
| 4a | Code thực hiện thuật toán khoa học hoặc cần kiểm chứng độc lập equations/numerics/model evidence? | `scientific-algorithm-engineer` sau method review; `scientific-model-validator` sau implementation và độc lập với author; app/UI/device QA vẫn route riêng |
| 5 | Có logic frontend/browser mới ngoài Flutter mobile? | `frontend-developer`; cùng `ui-ux-designer` khi presentation/interaction đổi |
| 6 | Có service, API, worker, persistence, queue hoặc dữ liệu? | `backend-developer`; `solution-architect` khi contract/schema hoặc module boundary đổi |
| 7 | Có auth, quyền, dữ liệu nhạy cảm, tiền, upload, secret, token hay trust boundary? | `security-reviewer` bắt buộc; chuyển security requirements/test cases cho developer và QA |
| 8 | FE↔BE, webhook hoặc dịch vụ bên ngoài cần ghép/ghép lại? | `integration-engineer` sau khi có build chạy được và contract |
| 9 | Có acceptance user-visible, risk cao, regression hoặc release đáng kể? | `mobile-qa-engineer` cho mobile lifecycle/platform/device evidence; `qa-engineer` cho cross-layer acceptance; xác minh theo lớp thực tế, không thay browser/device checks bằng doubles |
| 10 | Người dùng yêu cầu package/release/deploy hoặc có thay đổi phát hành? | `docs-release-engineer`; cần user authorization trước publish/deploy |
| 11 | Đây là bug? | QA tái hiện nếu phù hợp; route fix theo module sở hữu nguyên nhân; QA regression sau fix |
| 12 | Chỉ sửa nội dung/tài liệu, không đổi behavior, layout, quyền hay dữ liệu? | Fast lane; kiểm nguồn/link/format phù hợp, không chạy full role chain |
| 13 | Công việc sáng tạo, 3D, motion, video hoặc UI có nhiều vòng? | Specialist phù hợp và `ui-ux-designer` khi có UI; phân loại Deep Work nếu nặng/lặp/đa phiên |

## Gợi ý theo loại task

| Task | Route mặc định | Có thể bỏ khi | Check/handoff tối thiểu |
|---|---|---|---|
| Ý tưởng/brief mới | Orchestrator → BA → Architect nếu cần → role implementation → QA | BA chỉ bỏ khi acceptance đã rõ và được ghi; Architect bỏ khi không đổi structure/contract | Requirements/acceptance, scope, task graph |
| UI/UX redesign | Orchestrator → BA nếu flow đổi → Architect nếu structure/shared system đổi → UI/UX → FE → review/QA | Security/Integration chỉ theo data/risk/contract | Demo direction được duyệt trước detail design khi cần; 5 UI states được xử lý/đánh dấu không áp dụng |
| FE + BE feature | BA → Architect/API contract → security nếu trigger → FE/BE độc lập sau contract → review → integration → QA | Role được skip phải có lý do; không ép integration nếu không có ranh giới giao tiếp mới | Hợp đồng, integration matrix, acceptance coverage |
| Mobile feature (declared framework) | Orchestrator routes BA/Architect/UX/Security by trigger, then Flutter or recorded native/framework implementation owner, independent review and mobile QA; general QA retains cross-layer acceptance | Skip unrelated layers with reasons; browser/Flutter Web follows web routing | Record framework, target builds, lifecycle/permission/accessibility cases and local versus device evidence |
| Scientific algorithm/model | Orchestrator → BA nếu claim/scope mơ hồ → literature researcher → method reviewer → architect nếu module boundary đổi → algorithm engineer → independent model validator → app QA theo targets | Literature role bỏ qua khi exact source/variant đã được xác minh; method review chỉ bỏ khi không có scientific claim/method decision; validator không do author tự PASS | Source/equation traceability, assumptions/units, code map, independent expected values, numerical/empirical evidence classes |
| BE/API/data | BA khi rule mơ hồ → Architect → security nếu trigger → BE → review/integration → QA → release nếu yêu cầu | UI/UX khi không có thay đổi presentation; FE khi không phải nguyên nhân/scope | Migration/recovery, contract, error/auth cases |
| Bug fix | QA/reproducer → owner role/architect theo root cause → code review khi cần → QA recheck | Không gọi UI/UX chỉ vì bug lộ ra trên UI | Repro/evidence, owner, resume stage, regression |
| Security work | Security reviewer dẫn; Architect/developer/QA theo phạm vi | Các layer không sở hữu nguyên nhân | Threat model, authorized scope, test cả allow/deny paths |
| Docs/content only | Owner tài liệu → QA/checker nếu số liệu hoặc link cần xác minh | FE/BE/Architect nếu không đổi hành vi/contract | Source of truth, links/format, claims đúng phạm vi |
| 3D/video/motion/complex UI | BA/Architect theo yêu cầu → UX/director/specialist → implement → QA | Chia role theo artifact thực sự cần | Deep Work plan khi nặng; checkpoint, rubric, giới hạn và evidence |

## Lanes và quyền quyết định

- **Tự điều phối mặc định:** sau khi technical gate đạt, Orchestrator tự chuyển sang bước kế tiếp trong scope đã authorize. Gate fail thì giao lại đúng owner và recheck; không hỏi user approve tiến độ, chọn role hoặc chọn cách fix thường lệ.
- **Fast lane:** việc rõ, nhỏ, không đổi behavior/layout/auth/data; Orchestrator xác nhận điều kiện và giao owner + check phù hợp.
- **Standard:** dùng W0–W9 và role chain đã route.
- **Deep Work:** nhiều phiên, artifact giàu chi tiết, visual/iterative hoặc compute dài; dùng [Deep Work protocol](DEEP-WORK-PROTOCOL.md).
- User không duyệt mọi technical gate. Hỏi/đợi quyết định tại điểm đổi scope/requirement quan trọng, tradeoff không thể suy ra, hướng visual cần chốt, acceptance thuộc người dùng hoặc thao tác irreversible/release.

## Scope và skip record

Mỗi routing decision ghi:

- role: mandatory / conditional / skipped và điều kiện/lý do;
- thứ tự, dependency thật, nhánh chạy song song;
- owner module/domain, file/layer in-scope và out-of-scope;
- input/output artifact và ai xác nhận đủ;
- checks, evidence, approval checkpoint và `resumeStage`.

Nếu một role bị skip nhưng artifact của nó cần cho role sau, ghi artifact thay thế (ví dụ SDD có acceptance thay cho BA doc) hoặc dừng để bổ sung; không deadlock task bằng artifact không được route.

## Web and mobile specialist handoffs

Use the [specialist routing table](WEB-MOBILE-SPECIALISTS.md) for performance, incident response, accessibility, and test automation. Select web/browser versus the declared Android/iOS application framework. These specialists attach evidence to the existing WF-01 stage; QA/mobile QA retain acceptance, implementation owners retain fixes, security retains its boundary, and release owns authorized deployment/store operations. Affected shared services remain with their actual owner.
