---
description: "Implementation tasks for optional Chrome DevTools MCP support"
---

# Tasks: Chrome DevTools MCP Support

**Input**: Design documents from `specs/004-chrome-devtools-mcp/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, and `quickstart.md`

**Tests**: No runtime tests are required; documentation, link, and eval-definition checks are required by the specification.

## Phase 1: Setup

**Purpose**: Verify the external integration facts used in documentation.

- [X] T001 Verify package version, isolated-profile behavior, and opt-out flags against `specs/004-chrome-devtools-mcp/research.md`.

## Phase 2: User Story 1 - Inspect a live reference page (Priority: P1)

**Goal**: Route live-browser inspection to the optional official MCP while preserving Skills IT artifact handling and fallback.

**Independent Test**: Review the skill and both workflow guides for correct tool selection, scope, fallback, and evidence attribution.

- [X] T002 [US1] Add Chrome DevTools MCP selection, safety boundary, and fallback guidance to `skills/frontend-reconstruction-specialist/SKILL.md` and create `skills/frontend-reconstruction-specialist/references/chrome-devtools-mcp.md`.
- [X] T003 [P] [US1] Update live-browser execution and evidence separation in `docs/workflow/FRONTEND-EXTRACTION.md` and `docs/workflow/COMPONENT-REBUILD.md`.

## Phase 3: User Story 2 - Enable the MCP without exposing a normal browser profile (Priority: P1)

**Goal**: Explain optional, reproducible, privacy-conscious setup without installing or registering it automatically.

**Independent Test**: Check `mcp-server/README.md` for exact verified setup flags, source links, profile behavior, and privacy warnings.

- [X] T004 [US2] Add the pinned optional Codex registration, prerequisites, privacy warning, and removal guidance to `mcp-server/README.md`.

## Phase 4: User Story 3 - Preserve evidence boundaries (Priority: P2)

**Goal**: Keep live observations distinct from Skills IT evidence packages and prevent unsafe or out-of-scope browsing.

**Independent Test**: Validate that eval cases cover available MCP, unavailable fallback, evidence attribution, route scope, and sensitive-page boundaries.

- [X] T005 [US3] Add regression eval cases for tool selection, fallback, evidence source, and privacy to `skills/frontend-reconstruction-specialist/evals/evals.json`.

## Phase 5: Polish & Cross-Cutting Validation

**Purpose**: Check traceability and final documentation quality.

- [X] T006 Validate requirement coverage, Markdown links, eval JSON/IDs, documented upstream flags, and whitespace; record results in `specs/004-chrome-devtools-mcp/quickstart.md` and this file.

## Dependencies & Execution Order

- T001 is complete and unblocks the documentation work.
- T002, T003, T004, and T005 can run independently after T001; T002 and T003 share intent but edit different files.
- T006 depends on all documentation and eval changes.

## Implementation Strategy

Deliver the additive documentation and skill guidance first; no installation, runtime dependency, client configuration, browser launch, or browser data access is in scope. Validate static artifacts and state live-browser verification as NOT_RUN.
