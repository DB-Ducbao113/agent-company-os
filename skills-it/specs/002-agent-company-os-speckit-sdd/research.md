# Research: Agent Company SDD Alignment

## Decision: Spec Kit is the source of feature SDD artifacts

- **Rationale**: The repository constitution, orchestrator skill, and WF-01
  already require Spec Kit for every feature and implementation. The BA skill
  currently directs authors to a generic `docs/sdd` template, which can be
  misread as a replacement.
- **Evidence**: `.specify/memory/constitution.md`,
  `skills/dev-orchestrator/SKILL.md`, `docs/workflow/README.md`, and
  `skills/business-analyst/SKILL.md`.
- **Alternatives considered**: Keep the generic template as the BA's primary
  feature SDD; rejected because it conflicts with the mandatory Spec Kit gate.

## Decision: Keep WF-01 and the upstream repository unchanged

- **Rationale**: WF-01 owns task state, role routing, checks, and handoff;
  Spec Kit owns feature SDD artifacts and stage progression. The user selected
  local Skills IT changes only.
- **Evidence**: `docs/workflow/README.md`,
  `docs/workflow/tasks/AGENT-COMPANY-OS-MERGE-001.md`, and the user's scope
  clarification.
- **Alternatives considered**: Replace WF-01 with the upstream gate sequence or
  edit/publish upstream Agent Company OS; rejected as conflicting or out of
  scope.

## Decision: Preserve product SDD templates as supporting documents

- **Rationale**: Existing `docs/sdd` documents may describe product behavior,
  but they cannot substitute for required Spec Kit feature stages.
- **Alternatives considered**: Delete the project SDD template; rejected as
  unnecessary and outside the requested change.

## Unresolved research items

None. This change introduces no runtime dependency, data store, or external
interface.
