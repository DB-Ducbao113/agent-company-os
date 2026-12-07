# SPEC: Infisical Security Guidance — v1 | Date: 2026-03-16 | Status: APPROVED (Gate 0 v2)

## 0. Original request (verbatim)
> làm xong bổ sung vào skills security là infisical rồi push tất cả lên github agent-company-os nhé

## 1. Confirmed playback
The user requested adding Infisical guidance to the security skills and publishing the approved Skills IT import to `DB-Ducbao113/agent-company-os`.
The user clarified that Infisical should extend the existing `web-asset-security-specialist`, not become a standalone skill.
The user requires authored skills to be in English.
The approved repository scope is the `skills-it/` subtree on branch `it-skills`; `main`, workspace sibling `skills/` and `qa/`, nested Git metadata, and local demos are excluded.
Gate 0 v2 approved this documentation-only Infisical scope on 2026-03-16.
This feature does not configure an account, identity, credential, or runtime integration.

## 2. Problem & Goal (WHY)
- Real problem: The security role has no focused Infisical guidance for server-side secret management, identity scope, credential boundaries, rotation, or audit evidence.
- Goal: Add concise, source-backed guidance and an English evaluation case to the existing security skill so maintainers can apply Infisical safely without assuming a live setup.
- If we do not do it: Maintainers may omit workload/environment boundaries or expose privileged secrets while using a secret manager.

## 3. Users & Context (WHO / WHERE)
- Primary user: A maintainer or coding agent invoking `web-asset-security-specialist` for defensive review or secret-management design.
- Context: The skills library under `skills-it/skills/web-asset-security-specialist/` in Agent Company OS branch `it-skills`.
- User-visible result: The existing skill routes relevant requests to a detailed Infisical reference and its evaluation suite includes an observable regression case.

## 4. Scope
### 4.1 In scope
- Add one English Infisical reference to the existing `web-asset-security-specialist` package.
- Add a concise use trigger and relative reference link to that skill's `SKILL.md`.
- Add one English evaluation case covering environment separation, least privilege, workload authentication, secret non-disclosure, and rotation/revocation.
- Validate the content against official Infisical sources and the requirements below.

### 4.2 Out of scope
- Creating an Infisical account, project, identity, secret, policy, or integration.
- Handling real credentials or configuring any production/development workload.
- Adding a new standalone skill, installing tooling, changing application code, or changing runtime behavior.
- Changing source repository `skills-it`, sibling workspace folders, nested Git metadata, `main`, or excluded demos.
- Publishing until the parent integration workflow's remaining gates pass and GitHub write authentication is verified.

### 4.3 Invariants (must not break)
- Keep the existing security role identity, ownership, and unrelated content.
- Keep newly authored skill/reference/evaluation prose in English.
- Never place privileged secrets in source control, browser/mobile bundles, chat, logs, or analytics.
- Do not imply that Infisical has been configured or verified against a live account.
- Preserve the approved subtree-only branch and staging boundary.

## 5. Functional requirements (EARS: WHEN … THE SYSTEM SHALL …)
- **REQ-001**: When a maintainer asks about Infisical secret management, the existing security skill SHALL identify it as an optional reference and link to exactly one new reference file in its package.
- **REQ-002**: The reference SHALL explain environment separation and least-privilege machine identities, choosing project or organization scope according to verified workload needs.
- **REQ-003**: The reference SHALL require authentication supported by the workload; when Universal Auth is used, it SHALL identify Client ID/Client Secret as bootstrap credentials, explain access-token use, and direct maintainers to configure trusted IP restrictions rather than assume broad defaults are safe.
- **REQ-004**: The reference SHALL prohibit privileged secrets in source control, browser/mobile bundles, chat, and logs, and SHALL route privileged client access through an authorized server-side service.
- **REQ-005**: The reference SHALL cover rotation/revocation, consumer verification, and audit evidence, and SHALL mark deployment/version-dependent behavior for confirmation in official documentation.
- **REQ-006**: The evaluation suite SHALL add at least one English scenario with observable expectations for environment separation, least privilege, workload authentication, secret non-disclosure, and rotation/revocation.
- **REQ-007**: Newly authored Infisical skill, reference, and evaluation prose SHALL be English; unrelated existing content SHALL remain unchanged.
- **REQ-008**: The feature SHALL remain documentation and evaluation content only; it SHALL NOT provision an account, create identities or secrets, configure a live integration, install tooling, or claim runtime verification.

## 6. Non-functional requirements (performance / security / platforms — whichever apply)
- Security: Cite official product behavior; distinguish recommendations from product defaults and workload-specific decisions.
- Safety: Do not create, expose, or request real secret values; examples must use clearly nonfunctional placeholders if any are needed.
- Compatibility: Keep the current role package structure and valid JSON format; no runtime or dependency changes.
- Maintainability: Keep detailed provider-specific guidance in the new reference and a short trigger/link in `SKILL.md`.

## 7. References & anti-references
- [Infisical machine identities](https://infisical.com/docs/documentation/platform/identities/machine-identities.md)
- [Infisical Universal Auth](https://infisical.com/docs/documentation/platform/identities/universal-auth)
- [Infisical secrets management overview](https://infisical.com/docs/documentation/getting-started/choose-a-product/secrets-management/overview.md)
- [Infisical secret rotation](https://infisical.com/docs/documentation/platform/secret-rotation/overview.md)
- [Infisical audit logs](https://infisical.com/docs/documentation/getting-started/concepts/audit-logs.md)
- Anti-reference: Do not prescribe Universal Auth for every workload, promise zero-downtime rotation, or imply that central secret storage replaces application authorization.
- Source verification date: 2026-03-16; maintainers must verify the official docs for their deployment/version before applying settings.

## 8. Success criteria (measurable)
- [ ] **SC-001**: The existing security skill links to exactly 1 new Infisical reference, and the relative link resolves.
- [ ] **SC-002**: The reference documents all 6 required control areas: environment separation, least-privilege identity, workload-appropriate authentication, Universal Auth bootstrap handling, client/repository/log non-disclosure, and rotation/revocation with audit evidence.
- [ ] **SC-003**: The evaluation suite includes at least 1 new English Infisical case with a unique ID and observable expectations; the complete JSON file parses.
- [ ] **SC-004**: A scoped scan finds 0 Vietnamese-specific diacritics in the new reference and evaluation prose.
- [ ] **SC-005**: The final scoped diff contains 0 real credentials and 0 claims that Infisical was configured or live-tested.

## 9. Clarifications
| # | Question | Answer | Impact |
|---|---|---|---|
| 1 | Extend the existing security role or add a standalone Infisical skill? | Extend `web-asset-security-specialist`. | Limits the change to one existing skill package. |
| 2 | Configure a live Infisical account or add guidance only? | Guidance and evaluation content only. | No credentials, account changes, or runtime integration. |
| 3 | Which repository branch is the publication target? | Approved integration scope: `skills-it/` on `it-skills`; do not modify `main`. | Push remains subject to parent integration gates and verified write access. |

## 10. Assumptions & open items
- [ASSUMPTION] Maintainers will consult official Infisical docs for the target deployment/version before applying configuration.
- [ASSUMPTION] The user wants reusable role guidance, not account setup or a deployment.
- Open items: None within the approved feature scope. No workload-specific authentication method is selected.

## 11. ROUTING DECISION (per workflow/ROUTING-MATRIX.md)
**Module/layer scope (Scope containment law — mandatory):**
- Owning module(s)/domain in scope: `skills/web-asset-security-specialist/` documentation and evaluation content.
- Layers/modules explicitly OUT of scope: Application backend/frontend/mobile runtime, Infisical account/configuration, deployment, dependency/tooling setup, and GitHub release/push execution.
- Boundary evidence: Existing target files are `skills/web-asset-security-specialist/SKILL.md` and `skills/web-asset-security-specialist/evals/evals.json`; change is documentation-only, with a new reference under the same package.

| Order | Role | Mandatory / Conditional / Skipped | Reason | Input → Output |
|---|---|---|---|---|
| 1 | Orchestrator | Mandatory | Scope, Spec Kit readiness, and gate coordination. | Approved request → scoped feature artifacts |
| 2 | Security Engineer | Mandatory | Infisical identity, credential, and rotation guidance requires defensive security review. | Spec/research → `04-security.md` and QA handoff |
| 3 | Developer | Mandatory | Adds only the approved skill/reference/evaluation content after Gate 4. | Approved security handoff → scoped documentation changes |
| 4 | Code Reviewer | Mandatory | Independently reviews accuracy, scope, and regression risks. | Final diff → review findings |
| 5 | Integration Engineer | Mandatory | Checks the approved Skills IT subtree boundary and merge readiness. | Reviewed changes → integration evidence |
| 6 | QA / Tester | Mandatory | Verifies requirements, eval JSON, links, English prose, and credential boundary. | Final source → coverage/evidence report |
| 7 | Release / DevOps | Skipped for feature implementation | No deployment is part of this feature; parent repository push is handled by the integration workflow after its gates and auth check. | No runtime release artifact |

## 12. REQUIREMENT INVENTORY & SOURCE COVERAGE (mandatory for long/detailed input — Orchestrator Step 1b)
| Segment | What the user asked (short) | Type | Handled at (REQ/section) | Status |
|---|---|---|---|---|
| S-01 | Add Infisical to security skills. | requirement | REQ-001–REQ-006 | mapped |
| S-02 | Add it to the existing security skill, not a standalone role. | constraint | §9, REQ-001 | mapped |
| S-03 | Authored skills must be English. | constraint | REQ-007, SC-004 | mapped |
| S-04 | Push the approved content to Agent Company OS. | requirement | §4.2, §9, parent integration `STATUS.md` | mapped |
| S-05 | Keep the previously approved `it-skills` branch and subtree scope. | constraint | §1, §4.2, §11 | mapped |
| S-06 | Do not configure a live account or credentials as part of this skill change. | out-of-scope | REQ-008, §4.2 | mapped |
Coverage result: Segments: 6 · Mapped: 6 · Unmapped: 0

## 13. Roadmap (phases — fill in when the work ships in more than one phase; otherwise "Single phase")
Single phase: complete Security Gate 4, implement the existing skill/reference/evaluation changes, validate and converge; repository publication remains a separate parent integration release step.

---
**Completeness rule (Spec law):** this spec is complete only when every section above carries substantive content, every REQ is testable as written, success criteria are measurable, every [TBC] has an owner + settle date, Out of Scope is specific, §12 reads "Unmapped: 0" (when applicable), and §11 records the module/layer scope. Before presenting the spec for approval, run `python3 scripts/verify-spec.py <this-file>` — a spec the script rejects is not complete, whatever its prose claims.
