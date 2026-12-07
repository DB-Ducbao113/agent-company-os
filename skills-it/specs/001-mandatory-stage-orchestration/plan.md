# Implementation Plan: Mandatory Stage Orchestration

**Branch**: `001-mandatory-stage-orchestration` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-mandatory-stage-orchestration/spec.md`

## Summary

Make Spec Kit SDD readiness and stage review explicit in the existing developer
orchestrator, while preserving WF-01 as the single task workflow. Verify and
reconcile the current policy, repository guidance, task records, and evaluations
against the specification; do not assume earlier policy edits satisfy the new
acceptance criteria without evidence.

## Technical Context

**Language/Version**: Markdown and JSON; no runtime language change

**Primary Dependencies**: Existing Skills IT role guidance, WF-01 records, and
Spec Kit Copilot integration 1.3.2

**Storage**: Markdown and JSON files in the repository; no application data store

**Testing**: JSON parsing and evaluation-definition checks, scoped link and
consistency checks, and behavior evaluations where the existing harness supports
them. A behavior benchmark is not assumed to be available.

**Target Platform**: Skills IT repository and Copilot skill workflow

**Project Type**: Documentation and agent-skill policy

**Performance Goals**: Not applicable; this change adds no runtime behavior

**Constraints**: Keep WF-01 canonical; require Spec Kit without generic fallback;
preserve unrelated changes; make no deployment or publishing changes.

**Scale/Scope**: One orchestrator skill, its evaluation definition, and the
directly governing workflow guidance and task records.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Spec Kit SDD is mandatory**: PASS — this feature has an initialized Spec Kit
  project, constitution, feature specification, and reviewed quality checklist.
- **Work advances through reviewed stages**: PASS — each artifact is reviewed
  before the next stage; no stage is presumed complete from earlier work.
- **Orchestration preserves continuity**: PASS — task records will retain stage,
  dependency, blocker, resume point, and next action.
- **Decisions respect scope and authority**: PASS — scope is limited to the
  orchestrator policy and directly dependent documentation/evaluations; no
  publication or external action is authorized.
- **Evidence takes precedence over assumptions**: PASS — current files and
  checks will be inspected; unavailable behavior evaluation will be reported as
  not run.

## Project Structure

### Documentation (this feature)

```text
specs/001-mandatory-stage-orchestration/
├── spec.md
├── checklists/requirements.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md
```

### Source and guidance (repository root)

```text
.gitignore
AGENTS.md
skills/dev-orchestrator/
├── SKILL.md
└── evals/evals.json
docs/workflow/
├── README.md
├── _TASK_TEMPLATE.md
├── TASKS.md
├── EXECUTION_LOG.md
└── tasks/
    ├── DEV-ORCHESTRATOR-SDD-001.md
    ├── DEV-ORCHESTRATOR-SPECKIT-001.md
    └── SPECKIT-SETUP-001.md
```

**Structure Decision**: This is a policy and documentation change, not an
application feature. Only the listed guidance, evaluation, and workflow records
are in scope if the reviewed source and acceptance checks show a gap. A minimal
root `.gitignore` covers local Python/tooling artifacts; existing policy that
already satisfies a requirement remains unchanged.

## Phase 0: Research

No unresolved technology or architecture choices remain. The project already
selects Spec Kit SDD and WF-01; research therefore verifies the existing
contracts and stage guidance rather than introducing a new tool or workflow.
See [research.md](research.md) for evidence and alternatives.

## Phase 1: Design

The change concerns how work items, SDD stage records, dependencies, checks,
and blocker checkpoints are represented in workflow guidance. These are
documentation concepts, not new runtime storage or public interfaces. See
[data-model.md](data-model.md) and [quickstart.md](quickstart.md).
No external contracts are required because the change introduces no public
interface.

## Final Constitution Check

PASS — the design preserves mandatory Spec Kit stages, one canonical WF-01
workflow, explicit evidence and resume records, and the established approval
boundaries. It adds no runtime feature or unauthorized external action.
