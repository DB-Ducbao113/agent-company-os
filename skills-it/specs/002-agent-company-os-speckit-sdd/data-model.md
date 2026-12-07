# Data Model: Agent Company SDD Alignment

This feature adds no application data model. It aligns existing workflow
records:

## Spec Kit Feature Record

- **Identity**: Feature directory under `specs/`.
- **Required artifacts**: Spec, clarification result, plan, tasks, analysis,
  implementation evidence, and convergence result according to the installed
  Spec Kit workflow.
- **Validation**: Downstream work is not implementation-ready until required
  artifacts and reviews pass.

## Role Handoff

- **Orchestrator**: Owns stage coordination, dependency/readiness decisions,
  and task status under WF-01.
- **Business analyst**: Owns requirements quality, clarification inputs, and
  feature specification content within the active Spec Kit feature.
- **Validation**: A handoff identifies the active artifact and stage; a generic
  SDD template alone does not satisfy readiness.

## Evaluation Case

- **Identity**: Unique case ID within the BA evaluation suite.
- **Required evidence**: Prompt, expected output, and expectations covering
  requirements quality and Spec Kit/no-fallback behavior.
- **Validation**: JSON parses and case IDs remain unique.
