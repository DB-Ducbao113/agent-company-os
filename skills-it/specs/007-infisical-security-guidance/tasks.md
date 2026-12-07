---
description: "Task list for the Infisical security-guidance feature"
---

# Tasks: Infisical Security Guidance

**Input**: Design documents from `specs/007-infisical-security-guidance/`

**Prerequisites**: `plan.md`, `spec.md`, and `research.md`

**Implementation gate**: The Orchestrator evaluates Security Gate 4 against its checklist and evidence before implementation; the user retains oversight.

## Phase 1: Setup

**Purpose**: No project initialization is needed; this feature extends an existing skill package.

No setup tasks.

## Phase 2: Foundational

**Purpose**: No runtime, data model, or interface foundation is required. Security Gate 4 approval is the prerequisite for the story tasks.

No implementation tasks. Gate 4 evidence is recorded in the parent integration task's `04-security.md`.

---

## Phase 3: User Story 1 - Apply Infisical safely to application secrets (Priority: P1)

**Goal**: Give maintainers concise, evidence-based guidance for using Infisical without exposing privileged secrets or overstating product behavior.

**Independent Test**: Review the existing security skill and linked reference against REQ-001–REQ-008 and the acceptance scenarios; validate the evaluation JSON, unique case ID, relative link, English prose, and credential boundary without a live Infisical account.

### Implementation for User Story 1

- [x] T001 [P] [US1] Create `skills/web-asset-security-specialist/references/infisical-secret-management.md` with the environment, least-privilege identity, workload-appropriate authentication, Universal Auth bootstrap, client-side boundary, rotation/revocation, audit-evidence, and version-verification guidance from REQ-002–REQ-005.
- [x] T002 [US1] Update `skills/web-asset-security-specialist/SKILL.md` with an Infisical use trigger and exactly one relative link to `references/infisical-secret-management.md`, preserving existing role language and content.
- [x] T003 [P] [US1] Add one unique English Infisical case to `skills/web-asset-security-specialist/evals/evals.json` that checks environment separation, least privilege, workload authentication, secret non-disclosure, and rotation/revocation per REQ-006.

**Checkpoint**: The existing skill routes maintainers to the reference, the reference covers all required controls, and the evaluation case expresses observable expectations.

---

## Final Phase: Polish & Cross-Cutting Concerns

**Purpose**: Verify the final documentation and evaluation content against the feature's measurable criteria.

- [x] T004 Validate `skills/web-asset-security-specialist/evals/evals.json` as JSON with unique IDs; verify exactly one Infisical reference link resolves from `skills/web-asset-security-specialist/SKILL.md`; run scoped English and credential-pattern scans; inspect the final diff for out-of-scope/runtime changes, real credentials, or live-configuration claims; map REQ-001–REQ-008 and SC-001–SC-005 to evidence in the parent integration task's check report.
- [x] T005 Update `docs/workflow/TASKS.md`, `docs/workflow/EXECUTION_LOG.md`, and `INTEGRATION-NOTES.md` with the completed scope, SDD/check evidence, exclusions, and remaining limitations after T004 passes.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup**: No initialization required.
- **Foundational**: No implementation foundation; all implementation tasks wait for approved Security Gate 4.
- **User Story 1**: Starts after Gate 4 approval. T001 and T003 may proceed in parallel; T002 follows T001 so the linked target exists.
- **Final Phase**: T004 depends on T001–T003; T005 depends on T004.

### User Story Dependencies

- **User Story 1 (P1)**: No dependency on another user story; requires Gate 4 approval.

### Parallel Opportunities

- T001 (reference) and T003 (evaluation case) touch different files and can proceed in parallel after Gate 4.
- T002 follows the reference creation to verify and add the correct relative link.
- T004 runs after all story tasks and validates their final combined state.
- T005 records the outcome after content checks pass.

## Implementation Strategy

Complete the single P1 story as one documentation increment. After Gate 4 approval, add the reference and evaluation content, link the reference from the existing role, then validate the final source. No deployment, account setup, or runtime integration is part of the MVP.

## Notes

- `[P]` marks tasks that change separate files and have no unfinished task dependency.
- No `data-model.md` or `contracts/` are applicable because the feature creates no runtime data or external interfaces.
- Preserve unrelated existing content, including existing non-English content outside the newly authored Infisical prose.
