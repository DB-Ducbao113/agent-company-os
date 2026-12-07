# Role chain — bàn giao theo đầu ra

WF-01 W0–W9 là workflow duy nhất. Role chain bên dưới xác định ai nhận đầu vào, sở hữu quyết định nào và bàn giao gì; không tạo một chuỗi gate thứ hai. Orchestrator đưa artifact vào task card, SDD hoặc file handoff phù hợp với độ lớn công việc.

Với mọi feature/implementation, Spec Kit SDD là bắt buộc. Orchestrator sở hữu stage ledger, readiness và điều phối tiếp tục; BA sở hữu chất lượng requirements và đầu vào clarify trong feature artifacts đang hoạt động. `docs/sdd` là tài liệu hỗ trợ, không thay thế Spec Kit stages. Chỉ route implementation sau khi các artifact/review bắt buộc đạt; WF-01 tiếp tục quản lý task execution.

| Thứ tự | Role | Nhận | Bàn giao | Điều kiện dùng |
|---|---|---|---|---|
| 0 | [`dev-orchestrator`](../../skills/dev-orchestrator/SKILL.md) | Yêu cầu gốc, repo guidance, profile/SDD liên quan | Requirement inventory khi cần, Spec Kit stage ledger/readiness, routing, task graph và status | Luôn là entry point cho yêu cầu cần thực hiện |
| 1 | [`business-analyst`](../../skills/business-analyst/SKILL.md) | Ý tưởng, mục tiêu, nguồn chuẩn và feature Spec Kit hiện hành | Requirements có ID, luồng, acceptance, test cases, assumptions và clarification inputs trong Spec Kit artifacts | Mục tiêu/nghiệp vụ còn mơ hồ hoặc cần bổ sung feature spec |
| 1b | [`scientific-literature-researcher`](../../skills/scientific-literature-researcher/SKILL.md) | Câu hỏi khoa học, problem context, claim cần nguồn | Source register, exact method variant, claim-to-evidence map và câu hỏi còn mở | Khi feature phụ thuộc paper, standard, dataset hoặc công thức khoa học |
| 1c | [`scientific-method-reviewer`](../../skills/scientific-method-reviewer/SKILL.md) | Source register, model variant, intended use và constraints | Review assumptions, equations, units, applicability, evidence class và limitations | Sau research, trước implementation khi method suitability ảnh hưởng kết quả |
| 2 | [`solution-architect`](../../skills/solution-architect/SKILL.md) | SDD/acceptance, code path, constraints | Module boundary, data/API contract, tradeoffs, migration và task dependencies | Nhiều module, schema/API/protocol hoặc quyết định kiến trúc |
| 3 | [`ui-ux-designer`](../../skills/ui-ux-designer/SKILL.md) | Requirements, architecture frame, design system | Research, layout/state design, accessibility notes và prototype khi cần | Thay đổi người dùng nhìn/chạm; có thể bỏ cho thay đổi không đổi presentation |
| 4 | [`security-reviewer`](../../skills/security-reviewer/SKILL.md) | Scope, data flow, architecture/contracts | Threat model, security requirements và security test cases | Auth, permission, sensitive data, tiền, upload, secrets hoặc tích hợp có rủi ro |
| 5 | [`scientific-algorithm-engineer`](../../skills/scientific-algorithm-engineer/SKILL.md) / [`flutter-developer`](../../skills/flutter-developer/SKILL.md) / [`frontend-developer`](../../skills/frontend-developer/SKILL.md) / [`backend-developer`](../../skills/backend-developer/SKILL.md) | Approved method, scope, contract, design và security requirements | Equation-to-code traceability, implementation cùng notes/evidence, tests và giới hạn | Scientific engineer sở hữu mathematical core; role app sở hữu module/UI/platform được route |
| 5b | [`code-reviewer`](../../skills/code-reviewer/SKILL.md) | Diff, spec/contract và tests | Read-only findings hoặc review không finding trong scope | Review độc lập trước integration/QA theo rủi ro và task plan |
| 6 | [`integration-engineer`](../../skills/integration-engineer/SKILL.md) | Các build chạy được, contract, review và security notes | Contract matrix, backbone flow, mock inventory và deviation report | FE↔BE, service bên thứ ba hoặc ranh giới giao tiếp cần kiểm |
| 6b | [`scientific-model-validator`](../../skills/scientific-model-validator/SKILL.md) | Source/model traceability, implementation, independent expected results | Equation/code verification, numerical/empirical evidence class, gaps và repro | Sau algorithm implementation; độc lập với author; empirical validation chỉ khi có dữ liệu phù hợp |
| 7 | [`mobile-qa-engineer`](../../skills/mobile-qa-engineer/SKILL.md) / [`qa-engineer`](../../skills/qa-engineer/SKILL.md) | Acceptance, build tích hợp, security cases | Ma trận kiểm thử/evidence mobile, coverage cross-layer, repro và gaps | Mobile QA kiểm lifecycle/platform/device cho Flutter; QA tổng quát giữ acceptance cross-layer |
| 8 | [`docs-release-engineer`](../../skills/docs-release-engineer/SKILL.md) | Kết quả QA, package/version và yêu cầu phát hành | Docs/changelog/release checklist/rollback và trạng thái phát hành | Cần bàn giao package hoặc user yêu cầu release |

## Mapping và specialist skills

- Agent Company OS `orchestrator-intake` → `dev-orchestrator`; `business-analyst` → `business-analyst`; `solution-architect` → `solution-architect`.
- `ui-ux-design` → `ui-ux-designer`; `security-engineer` → `security-reviewer`.
- Science-based feature: `scientific-literature-researcher` → `scientific-method-reviewer` → `scientific-algorithm-engineer` → independent `scientific-model-validator`; route app/platform and general QA to their existing owners.
- `developer` → `flutter-developer` cho Flutter mobile, nếu không thì `frontend-developer` hoặc `backend-developer`; `code-review` → `code-reviewer`.
- `qa-tester` → `mobile-qa-engineer` cho kiểm thử platform/device Flutter và `qa-engineer` cho acceptance cross-layer; `integration-engineer` → `integration-engineer`; `release-devops` → `docs-release-engineer`.
- Giữ specialist Skills IT và specialist khác như `frontend-reconstruction-specialist`, `3d-reconstruction-specialist`, `web-asset-security-specialist`, `backend-system-design` và `direct-video`. Đây là năng lực theo miền, không phải workflow dispatcher thứ hai.

## Quy tắc bàn giao

1. Người giao nêu đầu vào, scope, dependency, acceptance, check plan, đường quay lại và nơi lưu kết quả. Người nhận xác nhận đủ input trước khi làm.
2. Role chỉ bàn giao trong phạm vi được route; thiếu artifact bắt buộc thì quay đúng owner, không tự bịa phần còn thiếu.
3. Có thể bỏ role không cần thiết; ghi lý do và artifact thay thế nếu role sau cần đầu vào đó. Không tạo task phụ thuộc giả.
4. Chạy song song chỉ khi scope/file ownership không xung đột và dependency thật đã đạt. Architect chốt contract trước khi tách nhánh FE/BE cần contract.
5. Người tìm thấy lỗi ghi evidence và giao lại role sở hữu nguyên nhân. Người kiểm không tự sửa implementation; người làm không tự review độc lập.
6. Khi technical gate đạt, Orchestrator tự cập nhật PASS và điều phối tiếp role/task kế tiếp đã authorize; role handoff không cần user xác nhận.
7. User chỉ duyệt quyết định ảnh hưởng lớn, hướng demo UI khi cần, product acceptance được yêu cầu và hành động phát hành/không đảo ngược. Không đòi user PASS từng bước kỹ thuật; lỗi kỹ thuật có owner rõ được route lại owner và recheck.

Quy trình task và status vẫn do [WF-01](README.md), [task board](TASKS.md) và [execution log](EXECUTION_LOG.md) sở hữu.
