# SPEC: Integrate Skills IT into Agent Company OS — v2 | Date: 2026-03-16 | Status: APPROVED (Gate 0 v2)

## 0. Original request (verbatim)
> sao tôi thấy nhánh it-skills mới chưa có gì mơi của mình làm hết vậy nhánh main là khác. Hoặc là bạn gộp agent-company-os với các folder thành 1 rồi push lên agent company os
>
> tất cả các skills bạn viết đều phải viết bằng tiếng anh (yêu cầu bắt buộc)
>
> làm xong bổ sung vào skills security là infisical rồi push tất cả lên github agent-company-os nhé

## 1. Confirmed playback
- Goal: make the current Skills IT work available inside the Agent Company OS GitHub repository.
- Add English Infisical secrets-management guidance to the existing `web-asset-security-specialist` skill (the user selected extending the existing skill, not creating a standalone skill).
- For whom / where: maintainers using `DB-Ducbao113/agent-company-os`.
- Includes: copy the Skills IT project into a top-level `skills-it/` subtree and push the result to the `it-skills` branch.
- Does NOT include: direct changes to `main`, the workspace sibling `skills/` or `qa/` folders, or the two local Anime.js demo projects. A subtree import does not merge Skills IT orchestration into Agent Company OS's root workflow or change its gate policy.
- Must keep unchanged: the source Skills IT working tree and all existing Agent Company OS files outside this task folder.
- Done means: the scoped subtree is present, English skill/eval content and repository checks pass, and the authorized branch push succeeds.

The user approved the original subtree-only import on 2026-03-16, including leaving root orchestration unchanged. On 2026-03-16, the user added Infisical guidance to the existing security skill and chose that integration approach. The user returned PASS for this v2 scope amendment on 2026-03-16; Security Gate 4 remains mandatory before editing the security skill. The original Gate 0 approval remains recorded in `STATUS.md`.

## 2. Problem & Goal (WHY)
- Real problem: the recent Skills IT work is in a separate local repository and is not visible on the Agent Company OS remote branch.
- Branch comparison: `origin/it-skills` is at `1c14867`, one commit beyond `origin/main` at `31b7785`; the only changed path is `README.md`, so the new Skills IT work was not pushed there.
- Goal: make the approved Skills IT project snapshot available in Agent Company OS without mixing it into existing role directories or overwriting `main`, and extend its existing security skill with scoped Infisical secrets-management guidance.
- If we do not do this: the user cannot review/use the new Flutter/mobile and scientific skills from the requested Agent Company OS repository.

## 3. Users & Context (WHO / WHERE)
- Users: the repository owner and agents using Agent Company OS.
- Context: a Git content integration from `E:\Automation-AI-Skills\skills-it` into `E:\Automation-AI-Skills\agent-company-os`.
- The target repo already has a distinct `skills/` directory. A dedicated `skills-it/` subtree avoids path collisions and retains the source project's structure.
- Current import baseline after the user-approved exclusions: 491 files / 3,264,237 bytes; the largest included file is 160,417 bytes.
- The existing security skill is `skills-it/skills/web-asset-security-specialist/`; its current content includes Vietnamese text. Only new authored content is required to be English; unrelated existing content remains unchanged.

## 4. Scope
### 4.1 In scope
- Import tracked and non-ignored untracked source files from `skills-it`, excluding nested `.git`, ignored files, `animejs-site-local/`, and `animejs-fp04rb-local/`.
- Preserve the imported project under `agent-company-os/skills-it/`.
- Record the import boundary and excluded content in a short integration note; update only current entry-point references that would otherwise claim excluded local demos are included.
- Validate the subtree, English skill/eval content, JSON files, path references, and file-size limits.
- Extend the existing security skill with an English Infisical reference and one security-focused evaluation case, backed by official Infisical documentation.
- Complete the Spec Kit artifacts for `skills-it/specs/007-infisical-security-guidance/` and record the work in the Skills IT workflow board/log after verification.
- Keep the Infisical addition advisory: no real credentials, account setup, configuration, dependency, or live service integration.
- Commit and push only to `origin/it-skills`, after Gate approvals and successful credential verification.

### 4.2 Out of scope
- Modifying or merging into `main`.
- Copying the workspace sibling `E:\Automation-AI-Skills\skills\` or `E:\Automation-AI-Skills\qa\`.
- Transferring `animejs-site-local/` or `animejs-fp04rb-local/`, their assets, third-party site sources, or the oversized archive.
- Configuring Git LFS, changing GitHub repository settings, or installing tools.
- Changing existing Agent Company OS skills or runtime behavior outside the new subtree.
- Creating a standalone Infisical skill, configuring Infisical for a real project, provisioning identities/secrets, or installing Infisical tooling.
- Merging Skills IT's orchestration, routing, or gate policy into Agent Company OS's root workflow.
- Production deployment or release.

### 4.3 Invariants (must not break)
- The source Skills IT working tree is read-only for this integration.
- This is a subtree import only; Agent Company OS root orchestration and gate behavior remain unchanged.
- No existing target file is overwritten; only the new `skills-it/` subtree and this task's planning/evidence files may be added.
- `main` remains unchanged; no nested `.git` metadata or ignored local state is copied.
- All six authored skill definitions and evaluation suites remain in English.
- All new Infisical skill, reference, and evaluation prose is in English; existing source-language content is not translated by this scope change.
- Infisical recommendations are checked against official documentation and do not claim a live setup was tested.
- No file exceeding 100,000,000 bytes is included.

## 5. Functional requirements (EARS: WHEN … THE SYSTEM SHALL …)
- REQ-01: WHEN the integration is executed, THE SYSTEM SHALL place the approved Skills IT snapshot under `skills-it/` in the Agent Company OS repository.
- REQ-02: WHEN selecting source files, THE SYSTEM SHALL include tracked and non-ignored untracked files only, and SHALL exclude nested `.git` metadata and ignored local state.
- REQ-03: WHEN copying the snapshot, THE SYSTEM SHALL preserve source-relative paths under `skills-it/` without overwriting existing Agent Company OS files.
- REQ-04: WHEN constructing the snapshot, THE SYSTEM SHALL omit `animejs-site-local/` and `animejs-fp04rb-local/` and SHALL not transfer their third-party material.
- REQ-05: WHEN documenting the integrated subtree, THE SYSTEM SHALL state that the two local demo projects are excluded and identify any current entry-point references affected by that exclusion.
- REQ-06: WHEN checking the six authored Flutter/mobile/scientific skill packages, THE SYSTEM SHALL require English prose in their `SKILL.md` and `evals/evals.json` files and valid JSON in each evaluation file.
- REQ-07: WHEN publishing the approved result, THE SYSTEM SHALL commit and push only to `origin/it-skills`; it SHALL NOT update `main`.
- REQ-08: WHEN the source or destination contains an unrelated change, THE SYSTEM SHALL preserve it and SHALL NOT stage it as part of this task.
- REQ-09: WHEN importing the subtree, THE SYSTEM SHALL leave Agent Company OS's root orchestration, role routing, and gate policy unchanged.
- REQ-10: WHEN a user asks the existing web-asset security skill for application-secret guidance, THE SYSTEM SHALL provide an English Infisical reference covering environment separation, least-privilege machine identities, workload-appropriate authentication, Universal Auth bootstrap-credential handling, rotation/revocation, and auditability.
- REQ-11: WHEN describing secret use in browser or mobile applications, THE SYSTEM SHALL state that privileged secrets must not be shipped in client bundles, source control, chat, or logs and should be accessed through an authorized server-side boundary.
- REQ-12: WHEN the Infisical guidance is added, THE SYSTEM SHALL add an English evaluation case that checks least privilege, secret-zero handling, environment separation, rotation, and non-disclosure of secret values.
- REQ-13: WHEN preparing this guidance, THE SYSTEM SHALL not configure a live Infisical account, create identities or secrets, add credentials, install tooling, or claim runtime integration.
- REQ-14: WHEN implementing the Infisical skill change, THE SYSTEM SHALL complete the applicable Spec Kit stages and trace every functional requirement to an acceptance check before editing the skill package.

## 6. Non-functional requirements
- Do not publish secrets, personal data, unlicensed third-party assets, ignored local state, or files over GitHub's 100,000,000-byte single-file limit.
- Preserve auditable file paths, source-to-destination correspondence, and the required commit co-author trailer.
- If write authentication is unavailable, report the exact blocker and leave the remote unchanged.
- Consult official Infisical documentation for product-specific behavior; mark version- or deployment-dependent details for verification instead of presenting them as universal.

## 7. References & anti-references
- Source project: `E:\Automation-AI-Skills\skills-it` (local branch `master`; current local changes must be preserved).
- Destination: `https://github.com/DB-Ducbao113/agent-company-os.git`, branch `it-skills`.
- Repository rules: `AGENTS.md`, `skills/orchestrator-intake/SKILL.md`, `workflow/MASTER-WORKFLOW.md`, `workflow/ROUTING-MATRIX.md`.
- Anti-reference: do not flatten Skills IT files into the existing Agent Company OS `skills/`, `docs/`, or other root directories.
- Anti-reference: do not copy local Anime.js source/assets or the workspace `qa/artifacts`.
- Official Infisical sources: [machine identities](https://infisical.com/docs/documentation/platform/identities/machine-identities.md), [Universal Auth](https://infisical.com/docs/documentation/platform/identities/universal-auth), [secrets management overview](https://infisical.com/docs/documentation/getting-started/choose-a-product/secrets-management/overview.md), and [secret rotation](https://infisical.com/docs/documentation/platform/secret-rotation/overview.md).

## 8. Success criteria (measurable)
- [ ] SC-01: Every included source path maps to exactly one path under `skills-it/`; there are 0 copied `.git` directories and 0 copied excluded/ignored paths.
- [ ] SC-02: Existing destination files outside this task folder remain unchanged; `main` has 0 new commits from this task.
- [ ] SC-03: The six authored skill packages have English `SKILL.md` and evaluation prose; every included `evals.json` parses successfully.
- [ ] SC-04: 100% of included files are below 100,000,000 bytes; final source/destination hashes match except for the two recorded whitespace-only normalizations in `docs/workflow/tasks/EXTERNAL-CANVAS-CHART.md` and `extension/capture-resource-format.js`.
- [ ] SC-05: Active entry-point links are valid or explicitly identify excluded local demos; historical evidence references are not represented as shipped assets.
- [ ] SC-06: The final commit exists on `it-skills`, includes no unrelated files, and the push to `origin/it-skills` succeeds. If authentication is unavailable, SC-06 remains BLOCKED and no remote write is claimed.
- [ ] SC-07: `web-asset-security-specialist/SKILL.md` links to one English Infisical reference within the imported subtree, and that relative link resolves.
- [ ] SC-08: The security skill evaluation suite contains at least one new English Infisical case with observable expectations; its JSON parses and the case id is unique.
- [ ] SC-09: The reference covers all six REQ-10 controls, does not expose real credentials, and cites official Infisical documentation.
- [ ] SC-10: No live Infisical configuration or runtime integration is performed or claimed.
- [ ] SC-11: The Infisical feature has a complete Spec Kit spec, quality checklist, plan/research, tasks, quickstart, and clean analyze result before implementation.

## 9. Clarifications
| # | Question | Answer | Impact |
|---|---|---|---|
| 1 | Which branch should receive the work? | `it-skills`; do not modify `main`. | REQ-07 |
| 2 | How should the projects be combined? | Preserve Skills IT as a top-level `skills-it/` subtree without nested Git metadata. | REQ-01–REQ-03 |
| 3 | Should sibling workspace `skills/` and `qa/` be included? | No. | §4.2 |
| 4 | Should the two local Anime.js demo folders be included? | No; exclude both. | REQ-04, §4.2 |
| 5 | Should the skill content remain English-only? | Yes; mandatory. | REQ-06 |
| 6 | Does subtree-only integration meet the goal even though root orchestration remains unchanged? | Yes; user approved the subtree-only scope and this limitation on 2026-03-16. | REQ-09, §4.2 |
| 7 | Where should Infisical guidance be added? | Extend the existing `web-asset-security-specialist` skill; no standalone Infisical skill. | REQ-10–REQ-13 |

## 10. Assumptions & open items
- [ASSUMPTION] The user expects a source snapshot in the new subtree, not a history-preserving Git merge; this follows the confirmed subtree layout and leaves source history untouched.
- [TBC] Git write authentication for `origin/it-skills` — owner: Copilot to verify with a non-writing dry run; settle before push on 2026-03-16. `gh auth status` currently reports no authenticated host, so the remote write may be blocked.
- [ASSUMPTION] "Add Infisical to the security skill" means reusable role guidance and evaluation content, not provisioning or configuring a live account; risk: the user may have intended a live setup, which is explicitly excluded unless clarified and approved.

## 11. ROUTING DECISION (per workflow/ROUTING-MATRIX.md)
**Module/layer scope (Scope containment law — mandatory):**
- Owning module(s)/domain in scope: repository content integration and the `skills-it/skills/web-asset-security-specialist` documentation/evaluation package.
- Layers/modules explicitly OUT of scope: Agent Company OS existing `skills/`, application/runtime behavior, actual Infisical accounts/configuration/credentials, workspace sibling `skills/` and `qa/`, `main`, and both local demo projects.
- Boundary evidence: destination branch is clean and already has a top-level `skills/`; the source is a separate local repository with 41 local changes and no remote.

| Order | Role | Mandatory / Conditional / Skipped | Reason | Input → Output |
|---|---|---|---|---|
| 1 | Orchestrator | Mandatory | Owns scope, Gate approvals, and status | User decisions + repository state → approved spec, routing, task status |
| 2 | Solution Architect | Mandatory | Q2: repository structure changes; review dedicated subtree boundary | Existing repo layout → subtree integration review |
| 3 | Security Engineer | Mandatory | Q6: secrets and machine-identity guidance are in scope; Gate 4 defines security requirements before skill edits | Existing skill + official Infisical documentation → security requirements and QA handoff |
| 4 | Developer | Mandatory | Implements approved subtree import and the bounded security-skill content update | Approved source set + Gate 4 requirements → reviewed target subtree |
| 5 | Code Reviewer | Mandatory | Independent review of scope, content, and provenance | Target diff → review findings |
| 6 | Integration Engineer | Mandatory | Cross-repository integration and path/reference checks | Source snapshot + target layout → reconciled file/link map |
| 7 | QA Tester | Mandatory | Q8/Q11: verify file map, language, JSON, exclusions, links, sizes, hashes, and security-guidance acceptance | Final target tree → evidence report |
| 8 | Business Analyst | Skipped | Branch, layout, and exclusions are explicit; no product behavior changes | Not applicable |
| 9 | UI/UX Designer | Skipped | No application interface or visual change | Not applicable |
| 10 | Backend Architect/Developer | Skipped | No server/API behavior or data model change | Not applicable |
| 11 | Release/DevOps | Skipped | No production deployment; branch push is handled only after explicit user authorization and write access verification | Not applicable |

Decision-tree answers: Q1 No; Q2 Yes (dedicated subtree architecture was approved at Gate 2; no new system architecture is introduced); Q3 No (no application UI changes); Q4 No; Q5 No; Q6 Yes (the skill covers secrets, identities, and credential lifecycle, so Security is mandatory); Q7 Yes (cross-repository content integration, not a live Infisical integration); Q8 Yes (maintainer-facing skill content); Q9 No; Q10 No; Q11 Yes (content update, with Q6 requiring Security); Q12 No.

Scope-change routing: Gate 0 must be re-approved. Gate 2 remains valid because the dedicated subtree boundary and root workflow are unchanged. Security Engineer Gate 4 is mandatory before the Infisical skill edit; Developer and Code Review follow; Integration Engineer and QA verify the final subtree. UI/UX, BA, backend, and Release/DevOps remain skipped for the reasons above and below.
LANE: Standard — not eligible for the Fast lane because Q6 is Yes.

## 12. REQUIREMENT INVENTORY & SOURCE COVERAGE
| Segment | What the user asked (short) | Type | Handled at (REQ/section) | Status |
|---|---|---|---|---|
| S-01 | Recent work is not visible on `it-skills`; `main` differs | question/problem | §2, REQ-01 | mapped |
| S-02 | Combine Skills IT with Agent Company OS and push | requirement | REQ-01, REQ-07 | mapped |
| S-03 | All authored skills must be English | constraint | REQ-06 | mapped |
| S-04 | Target branch is `it-skills` | clarified constraint | §9, REQ-07 | mapped |
| S-05 | Preserve `skills-it/` as a subtree | clarified constraint | §4, REQ-01–REQ-03 | mapped |
| S-06 | Exclude sibling `skills/` and `qa/` | clarified out of scope | §4.2 | mapped |
| S-07 | Exclude both local demo projects | clarified out of scope | REQ-04, §4.2 | mapped |
| S-08 | Add Infisical to security skills and push all changes to Agent Company OS | requirement | REQ-07, REQ-10–REQ-13 | mapped |
| S-09 | Use the existing security skill rather than a standalone skill | clarification | §4.1, §9 | mapped |
Coverage result: Segments: 9 · Mapped: 9 · Unmapped: 0

## 13. Roadmap
| Phase | Scope | Acceptance milestone |
|---|---|---|
| 1 | Gate 0 review and approval | User approves this spec/routing; all intake checks PASS |
| 2 | Snapshot import and integration checks | Scoped files copied, independent review and QA pass |
| 3 | Infisical skill guidance | Gate 0 scope-change approval, Security review, implementation, independent review, integration and QA pass |
| 4 | Commit and branch push | User-authorized commit appears on `it-skills`; `main` unchanged |

## Gate 0 scope-change check
| ID | Test | Evidence / result |
|---|---|---|
| TC-00-01 | Store the original request verbatim | PASS — `00-idea.md` and §0 contain the original wording |
| TC-00-02 | Map every input segment | PASS — 9/9 mapped; Unmapped: 0 |
| TC-00-03 | Review existing profile and related artifacts before asking | PASS — no `constitution/PROJECT-PROFILE.md` exists; read root governance, Skills IT constitution, task board/log, skill, evals, related SDD, and official Infisical docs |
| TC-00-04 | Resolve scope ambiguity | PASS — user selected extending the existing `web-asset-security-specialist` skill; no live integration |
| TC-00-05 | Obtain user approval of playback/spec/routing | PASS — user returned PASS for Gate 0 v2 on 2026-03-16; see `STATUS.md` |
| TC-00-06 | Complete all spec sections and EARS requirements | PASS — `scripts/verify-spec.py` passes |
| TC-00-07 | Make success criteria measurable | PASS — measurable file, language, eval, security-guidance, and branch criteria are listed in §8 |
| TC-00-08 | Answer all 12 routing questions and explain roles | PASS — answers and role handoffs are recorded in §11 |

---
Gate 0 v2 is approved for the subtree import and the bounded Infisical guidance scope. No Infisical skill implementation may begin until Security Gate 4 receives the user's PASS verdict.
