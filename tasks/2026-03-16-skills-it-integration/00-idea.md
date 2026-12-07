# 00 — Idea and intake

Date received: 2026-03-16
Requester: repository owner
Provisional type: repository/content integration

## Original request (verbatim)

> sao tôi thấy nhánh it-skills mới chưa có gì mơi của mình làm hết vậy nhánh main là khác. Hoặc là bạn gộp agent-company-os với các folder thành 1 rồi push lên agent company os
>
> tất cả các skills bạn viết đều phải viết bằng tiếng anh (yêu cầu bắt buộc)
>
> làm xong bổ sung vào skills security là infisical rồi push tất cả lên github agent-company-os nhé

## Input segments and decisions

| Segment | Input / decision | Type | Handling |
|---|---|---|---|
| S-01 | The remote `it-skills` branch does not show the recent Skills IT work; `main` differs. | Question / problem | §2 and REQ-01 |
| S-02 | Combine the local Skills IT project with Agent Company OS and push it to that repository. | Requirement | REQ-01, REQ-07 |
| S-03 | All authored skill content must be in English. | Constraint | REQ-06 |
| S-04 | Target branch is `it-skills`. | Clarification | §9; REQ-07 |
| S-05 | Preserve Skills IT as a top-level `skills-it/` subtree, excluding nested Git metadata. | Clarification | §4; REQ-01–REQ-03 |
| S-06 | Do not include the sibling workspace `skills/` or `qa/` directories. | Clarification | §4.2 |
| S-07 | Exclude `animejs-site-local/` and `animejs-fp04rb-local/` from the imported snapshot. | Clarification | §4.2; REQ-04 |
| S-08 | Add Infisical to the security skills and push all changes to Agent Company OS. | Requirement | REQ-07, REQ-10–REQ-13 |
| S-09 | Extend the existing `web-asset-security-specialist` skill rather than create a standalone skill. | Clarification | §4.1, §9 |

Ambiguity score after clarification: 1/16 — GitHub write authentication remains an environment check, not a scope decision.
Vague dimensions: Infisical approach was clarified as extending the existing skill; write access cannot yet be verified.

## Confirmed decisions

- Destination repository: `DB-Ducbao113/agent-company-os`.
- Destination branch: `it-skills`; do not modify `main`.
- Layout: import the Skills IT project under the new top-level `skills-it/` directory; do not preserve nested `.git` or Git history.
- Include only source files reported by Git as tracked or non-ignored untracked, except the two excluded local demo directories.
- Do not add the workspace sibling directories `skills/` or `qa/`.
- The source tree remains untouched.
- The authored Flutter/mobile/scientific skill content and eval suites are required to be English; five eval suites were translated and checked before integration.
- Infisical scope: extend the existing `skills-it/skills/web-asset-security-specialist` skill with English guidance and an evaluation case; do not create a standalone skill or configure a live Infisical account.

## Known environment state

- Source: `E:\Automation-AI-Skills\skills-it`, branch `master`, baseline `51180a3`, with local changes.
- Destination: `E:\Automation-AI-Skills\agent-company-os`, branch `it-skills`, clean before this task; `origin/it-skills` exists.
- `git ls-remote` can read the public remote. `gh auth status` reports no authenticated GitHub host; write permission is not verified.
- The excluded local demos contain third-party site/source material; the Anime.js archive is 100,749,721 bytes, above GitHub's 100,000,000-byte per-file limit. They will not be transferred.
