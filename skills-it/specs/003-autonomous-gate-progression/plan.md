# Implementation Plan: Autonomous Gate Progression

**Branch**: `003-autonomous-gate-progression` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-autonomous-gate-progression/spec.md`

## Summary

Make the orchestrator's default behavior unambiguously autonomous after the user
authorizes a task: assess evidence, pass technical gates, re-coordinate fixable
gaps, continue independent work, and finish the handoff without asking for
per-stage approval. Preserve user checkpoints for real decisions and
authorization.

## Technical Context

**Language/Version**: Markdown and JSON; no runtime language change

**Primary Dependencies**: Existing Spec Kit Copilot integration 1.3.2, WF-01, role chain, routing matrix, and constitution v1.0.0

**Storage**: Repository guidance and evaluation definitions; no application data

**Testing**: Parse orchestrator evaluation JSON, verify unique IDs and new autonomy scenarios, resolve scoped links, and review policy consistency; behavior benchmark only if a compatible harness exists

**Target Platform**: Local Skills IT repository and Copilot orchestration workflow

**Project Type**: Documentation and agent-skill policy

**Performance Goals**: Not applicable; no runtime behavior is introduced

**Constraints**: Spec Kit remains mandatory; WF-01 remains canonical; technical PASS is evidence-based; preserve true user-decision/authorization checkpoints; no upstream edits or release

**Scale/Scope**: `skills/dev-orchestrator/SKILL.md`, its evaluation JSON, and directly governing WF-01/role-routing guidance plus task records

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Spec Kit SDD is mandatory**: PASS — this feature uses the initialized Spec Kit project and reviewed requirements.
- **Work advances through reviewed stages**: PASS — stages remain sequential and evidence-reviewed; passing technical stages advance automatically.
- **Orchestration preserves continuity**: PASS — failed/blocked branches retain owner, evidence, and resume stage; independent work continues.
- **Decisions respect scope and authority**: PASS — routine technical approvals are removed, while material user decisions and consequential actions remain gated.
- **Evidence takes precedence over assumptions**: PASS — technical PASS depends on checks and role-owner evidence; unrun tests and user acceptance remain distinct.

## Project Structure

### Documentation (this feature)

```text
specs/003-autonomous-gate-progression/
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
skills/dev-orchestrator/
├── SKILL.md
└── evals/evals.json
docs/workflow/
├── README.md
├── ROLE-CHAIN.md
├── ROUTING-MATRIX.md
├── TASKS.md
├── EXECUTION_LOG.md
└── tasks/AGENT-COMPANY-AUTONOMY-001.md
```

**Structure Decision**: This is a local policy/evaluation update. Make the
orchestrator's default progression executable in guidance and test it with
evaluation cases. Preserve already-valid approval boundaries in specialist
roles; do not rewrite the whole Agent Company OS role set.

## Phase 0: Research

The current policy already says not to request user PASS at every technical
stage and to continue authorized work, but the evaluation set lacks a clear
passing-gates/no-user-prompt case and a technical-gap/automatic-recovery case.
Only product/architecture decisions, user-owned acceptance, and ungranted
consequential actions should pause. See [research.md](research.md).

## Phase 1: Design

No runtime state or external contract is introduced. Existing task/phase
records remain the source of stage evidence and resume state. See
[data-model.md](data-model.md) and [quickstart.md](quickstart.md).

## Final Constitution Check

PASS — the change removes approval friction only from technical stage
transitions; it does not weaken acceptance evidence, safety, authorization, or
the single WF-01 workflow.
