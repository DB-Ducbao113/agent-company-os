# Implementation Plan: Agent Company SDD Alignment

**Branch**: `002-agent-company-os-speckit-sdd` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-agent-company-os-speckit-sdd/spec.md`

## Summary

Align the local business-analyst contract, role chain, routing matrix, and BA
evaluation definitions with mandatory Spec Kit SDD. Preserve WF-01 as the
canonical task workflow and leave the upstream Agent Company OS repository
untouched.

## Technical Context

**Language/Version**: Markdown and JSON; no runtime language change

**Primary Dependencies**: Existing Skills IT role guidance, WF-01, Spec Kit Copilot integration 1.3.2, and constitution v1.0.0

**Storage**: Repository documentation and JSON evaluation definitions; no application data

**Testing**: Parse BA evaluation JSON, verify unique IDs and expected policy coverage, resolve changed Markdown links, and review cross-file consistency

**Target Platform**: Local Skills IT repository and Copilot skill workflow

**Project Type**: Documentation and agent-skill policy

**Performance Goals**: Not applicable; no runtime behavior is introduced

**Constraints**: Spec Kit SDD remains mandatory; no generic SDD fallback; WF-01 remains canonical; no upstream edits, publishing, or release

**Scale/Scope**: `skills/business-analyst/SKILL.md`, its evaluation JSON, `docs/workflow/ROLE-CHAIN.md`, `docs/workflow/ROUTING-MATRIX.md`, and a scoped WF-01 task card/board/log update

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Spec Kit SDD is mandatory**: PASS — this feature has an initialized Spec Kit project, constitution, feature specification, and reviewed quality checklist.
- **Work advances through reviewed stages**: PASS — all feature artifacts are reviewed before the next stage.
- **Orchestration preserves continuity**: PASS — task records retain stage, dependency, status, and next action.
- **Decisions respect scope and authority**: PASS — local documentation/evaluations only; upstream source and release actions are excluded.
- **Evidence takes precedence over assumptions**: PASS — the mismatch is confirmed in BA guidance; static checks will be run on final changed artifacts.

## Project Structure

### Documentation (this feature)

```text
specs/002-agent-company-os-speckit-sdd/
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
skills/business-analyst/
├── SKILL.md
└── evals/evals.json
docs/workflow/
├── ROLE-CHAIN.md
├── ROUTING-MATRIX.md
├── TASKS.md
├── EXECUTION_LOG.md
├── tasks/AGENT-COMPANY-OS-MERGE-001.md
└── tasks/AGENT-COMPANY-SDD-ALIGN-001.md
```

**Structure Decision**: This is a local policy/documentation change. Modify only
the listed role guidance, evaluation, and workflow records where the audit
identifies a gap; do not modify runtime code or the upstream repository.

## Phase 0: Research

The existing orchestrator and workflow already mandate Spec Kit, but the
business analyst still points to a generic SDD template, while role routing does
not state SDD ownership/readiness. Research records the source evidence and the
decision to treat product SDD templates as supporting material only. See
[research.md](research.md).

## Phase 1: Design

There are no runtime entities or external contracts. The relevant records are
the active feature artifacts, role outputs, route/readiness decision, and
evaluation expectations. See [data-model.md](data-model.md) and
[quickstart.md](quickstart.md).

## Final Constitution Check

PASS — the design uses Spec Kit, preserves WF-01 as the only execution
workflow, keeps upstream changes out of scope, and validates claims against
local evidence. No constitution exceptions or external actions are required.
