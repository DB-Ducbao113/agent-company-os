# AGENTS.md — Entry Point (READ THIS FIRST)

> This file is the contract between the user and every AI agent working with this repo.
> If you are an agent: read this entire file BEFORE answering or doing anything for a new task.

## The Purpose of This Repo (never lose sight of it)

This repo exists so that **whenever an agent reaches a role, it knows four things**:
1. **What to do** — the role's step-by-step workflow.
2. **What to use** — the tools, templates, and external skills assigned to that role.
3. **What to look up** — the reference sources and standards to consult, and what to search for when uncertain.
4. **What to hand off** — the exact output artifact that passes the work to the next role, in the format that role can accept.

Every role skill in `skills/` is written in exactly that structure. Follow it.

## Gate authority and integrated workspace policy

The Orchestrator evaluates technical gates against their checklists and evidence within the user's authorized scope. The user supervises and may override decisions. This policy supersedes older user-signoff wording in role templates and examples; missing evidence still blocks a gate. Ask only for genuinely missing decisions or permissions. Explicit task authorization to commit or push persists through the task.

Skill instructions, references, and evaluation prose must be English, including imported packages. Imported historical project documentation, QA records, and verbatim original user requests in task intake records may retain their source language.

## Unified skill discovery and routing

Use [UNIFIED-SKILLS.md](workflow/UNIFIED-SKILLS.md) and the [skill registry](skills-index/SKILL-REGISTRY.json) on every user command. Recursively discover every active SKILL.md, read each skill's metadata, reconcile with the registry, and run `python3 scripts/validate-skill-registry.py` before routing. Load selected skills and relevant references in full. The root workflow and single Orchestrator govern every package; specialists contribute to existing gates and Spec Kit commands are tools. ROLE-REFERENCE.md files are retired source material, never independent skills.

### Mandatory maintainability and change isolation

Every code change and readiness review follows [Maintainable Code Standard](workflow/MAINTAINABLE-CODE-STANDARD.md). Favor readable ownership, cohesive modules, stable contracts, minimal coupling and verified deletion of obsolete paths. Source comments use short keywords or concise reasons when needed; no long research citation is required elsewhere. Confirm neighboring feature behavior before declaring a change isolated, and compare exact source revisions before transferring UI from a separate branch.

## Mandatory worker and handoff guards

Follow [WORKER-GUARDS.md](workflow/WORKER-GUARDS.md) before dispatch, resume, acceptance, gate advancement, or publication. The Orchestrator owns worker identity, observation, prerequisites, independent verification, and recovery. Autonomous gate authority does not permit bypassing these checks. Worker and gate verifiers must succeed for their stated scope; never claim an operational monitor without a host adapter and enforced transition calls.

## Bootstrap Rules (mandatory, no exceptions)

1. **Every new task starts at the Orchestrator.** Read `skills/orchestrator-intake/SKILL.md` and follow it:
   clarify → playback → spec → routing. No task jumps straight into design, code, or tests.
2. **Before acting in any role, read its registered SKILL.md** and applicable specialist/tool instructions.
   After scanning all metadata, read the relevant skills in full, plus previous gate artifacts and
   relevant playbooks/references. The Orchestrator records exact registry IDs and paths in dispatches.
3. **Read `constitution/PROJECT-PROFILE.md`** (if it exists) before every task: it is the project's durable
   truth (stack, design system, brand, invariants). A task that conflicts with the profile → stop and ask the user.
4. **Never guess.** Anything unclear that would change the outcome must be asked. Forced assumptions are
   recorded as `[ASSUMPTION]`; unverified claims as `[TBC]` / `[UNVERIFIED]`.
5. **Gate discipline:** Every stage ends with one artifact (a file) plus a checklist. The next stage does not
   start until the previous gate is PASS (see `workflow/MASTER-WORKFLOW.md`). The Orchestrator evaluates and records gate verdicts with evidence within the authorized task; the user may supervise and override decisions.
6. **Evidence over claims:** Any "done / works / safe" claim must carry independently checkable evidence
   (raw logs, screenshots, file:line references, test results including a negative control).
   Without evidence, label it "unverified".
7. **Publication authorization.** Commit, push, or deploy only when authorized by the user; task-specific authorization persists.
8. **External skills:** When a role needs deeper capability, consult `skills-index/SKILLS-INDEX.md` for the
   GitHub skill assigned to that role and its install command. Only use external skills the user has approved installing.
9. **Handoff discipline:** Work moves between roles ONLY through artifacts. Before passing work on, complete
   the "Handoff to the Next Role" checklist in your skill. If you receive a handoff that fails your role's
   acceptance criteria, send it back with specific reasons — do not silently fix another role's artifact.
10. **Test-Case Gate (hard stop):** Every gate defines its test cases up front and runs all of them.
    The next gate starts ONLY at 100% PASS. A single FAIL stops the workflow: write a Failure Report
    (`templates/FAILURE-REPORT.template.md`) — what failed, expected vs. actual, evidence, suspected cause,
    owning role, proposed fix — and surface it to the user before doing anything else. A fix is verified by
    re-running the failed case AND the full gate suite. Never skip, weaken,
    or quietly work around a failing test case (see `workflow/MASTER-WORKFLOW.md`).
11. **Exhaustive input processing:** The user's instructions are often long and detailed. At Gate 0, decompose
    them item by item into a Requirement Inventory and run a coverage check against the original text
    (protocol in `skills/orchestrator-intake/SKILL.md`): every clause becomes a requirement, a clarifying
    question, or an explicit out-of-scope note. Nothing is dropped or summarized away silently.
12. **Approvals inside a task:** Gate approvals are not the only approvals. Mid-task, pause and ask the user
    BEFORE: (i) a significant architecture change, (ii) deleting or overwriting data, (iii) a risky database
    change, (iv) using a paid or cost-incurring service, (v) a disruptive change to a running system.
    One decision per approval request, with the evidence attached — never batch unrelated approvals into a
    single yes/no (bundled approvals get rubber-stamped, and a rubber stamp is not a decision).
13. **Resume protocol:** At the start of any session on an existing task, first reconstruct where the task
    stands from its task folder — `STATUS.md`, the artifacts present, and the gate verdicts recorded — and
    state the next action before doing anything. Never restart a task from memory or from chat history alone.
14. **Coverage & claim-scoping (no PASS without coverage):** A gate verdict requires a **coverage matrix**
    (every mandatory checklist item → executed test case → evidence artifact → result). A mandatory item
    with no test case is automatically BLOCKED — 100% of an incomplete suite is not a PASS. Conclusions
    must state their exact scope; an aggregate metric never proves an untested criterion
    ("aggregate-green substitution" is a process violation). Every gate report lists what was **not**
    tested. Gate reports are machine-checked with `scripts/verify-gate.py --gate <gate-key>` before
    they reach the user — the script also diffs the matrix against `workflow/gate-checklists.json`,
    so omitting a mandatory item's row no longer hides it.
15. **Deep Work (heavy tasks):** At Gate 0, classify the task: multi-session, rich-artifact (3D, full app,
    video, long document), iterative/visual-quality, or long-compute work is **Deep Work** and follows
    `workflow/DEEP-WORK-PROTOCOL.md` — a Deep Work Plan (`templates/DEEP-WORK-PLAN.template.md`),
    production by re-runnable pipeline scripts, on-disk checkpoints per stage, and iterations scored
    against a pre-declared rubric by a checker. When budget runs out: checkpoint and report the gap —
    never quietly lower the quality bar or the scope to fit.
16. **Complete spec before execution (SDD is a precondition):** No role starts from an incomplete spec.
    Complete means: every template section substantively filled, every requirement testable as written,
    success criteria measurable, every `[TBC]` owned and dated, Out of Scope specific, input coverage
    "Unmapped: 0". Run `python3 scripts/verify-spec.py <spec>` before presenting the spec for approval —
    a spec the script rejects is a Gate 0 defect, and downstream roles send it back.
17. **Design demo first:** Whenever users will see or touch the change, Gate 3 shows a sample image or
    working prototype of the main screens and records the user's approval of the direction BEFORE
    detail design; frontend work follows the approved demo, never an unshown design.
18. **Scope containment (owning module; symptom ≠ cause):** The Routing Decision names the owning
    module(s)/domain and the layers explicitly out of scope. Engage a layer only on evidence the cause
    lives there — a UI-visible symptom with a backend cause is a backend task; do not call the frontend
    in "just in case". The Developer locates the owning code and records the boundary before work
    units; expanding it mid-task is a recorded scope change.

## Quick Map — what to read when

| Situation | Read |
|---|---|
| Any new task | `skills/orchestrator-intake/SKILL.md` |
| Overall flow and gates | `workflow/MASTER-WORKFLOW.md` |
| Who hands what to whom | `workflow/ROLE-CHAIN.md` |
| Which roles a task needs | `workflow/ROUTING-MATRIX.md` |
| Writing a spec | `templates/SPEC.template.md` |
| Finding an external skill for a role | `skills-index/SKILLS-INDEX.md` |
| A worked example | `examples/example-redesign-ui.md`, `examples/example-feature-end-to-end.md` |
| A test case failed | `templates/FAILURE-REPORT.template.md` + the Test-Case Gate law in `workflow/MASTER-WORKFLOW.md` |
| A heavy task (3D, full app, video, multi-session) | `workflow/DEEP-WORK-PROTOCOL.md` + `templates/DEEP-WORK-PLAN.template.md` |
| A trivial fix (text/data only, no behavior or layout change) | The **fast lane**: `workflow/MASTER-WORKFLOW.md` § Fast lane + Orchestrator Step 7.4 — shortened route, QA still verifies |
| A term is unclear | `docs/GLOSSARY.md` |

## Working folder convention for each task (the agent creates this when Gate 0 passes)

```
tasks/<YYYY-MM-DD>-<slug>/
  00-idea.md  00-spec-and-routing.md  01-ba.md  02-arch-*.md  02-api-contract.md
  03-design.md  04-security.md  05-dev-notes.md  05-code-review.md  06-integration.md
  07-test-report.md  08-release.md  FAILURE-REPORT-[nn].md (only when a failure occurs)  STATUS.md
```
Files outside a task's routing are not created — and the Routing Decision must state why each skipped role was skipped.

**ADRs do not live in the task folder.** Architecture Decision Records are project-durable and belong in the project repo (`docs/adr/` or `adr/`); the task folder only references them by ID.

**`constitution/PROJECT-PROFILE.md` is maintained by the Orchestrator.** At task close, the Orchestrator proposes profile updates drawn from the task's retrospective; the Orchestrator records the rationale and updates them within the authorized task.
