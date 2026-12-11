---
name: ai-agent-evaluation
description: Build reproducible evaluation and regression systems for LLM applications, tools and autonomous agents. Use for golden-case evaluation datasets, multi-turn agent task success, tool-calling correctness, prompt-injection resistance, model comparison, latency/cost/safety measurements, tracing, incident regression and release-quality evidence across Gemini, Claude, OpenAI, Foundry, Bedrock and Cloudflare.
---

> Agent Company OS unified policy: this is a specialist owned by `qa-tester` (Gate 7). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Agent Evaluation and Observability

## Boundaries

This specialist evaluates an *actual* LLM/agent behavior, not a model's
marketing benchmark or the tester's opinion. QA owns independent acceptance;
the model builder owns corrections. Existing task-level gate coverage,
negative controls and source digests remain mandatory. An upstream eval
framework is optional infrastructure, never a second source of task truth.

## Evaluation plan

1. **Freeze scope.** Inventory requirement IDs, target prompts/model
   identifiers, versioned tools/schemas, environment, locale, release build,
   representative user tasks and explicit safety constraints. Separate agent
   plan quality from final task success and from tool side-effect correctness.
2. **Design datasets.** Combine real anonymized cases, synthetic edge cases
   explicitly labeled synthetic, adversarial/abuse cases and known regressions.
   Track case IDs, rights/consent, ground truth, applicable policies,
   expected/forbidden tool invocations, adjudication rules and coverage
   limits. Avoid leaking production secrets or test-user personal data.
3. **Define metrics before running.** Task completion (fully checked),
   structured output validity, grounded factual accuracy, retrieval
   relevance/faithfulness, tool selection, side-effect idempotency, refusal
   correctness, prompt-injection robustness, recovery, token/cost, p50/p95
   latency and budget thresholds. Do not substitute one aggregate score for
   mandatory scenario coverage.
4. **Build a traceable harness.** Each run records prompt/version/checksum,
   model/runtime settings and date, dataset revision, tool manifests,
   redacted trace, raw outputs, grader configuration, judgments, outcome
   reasons and artifact paths. Deterministic unit tests are still required
   for deterministic program logic.
5. **Use robust graders.** Prefer exact matches, schema validators, test
   execution and trusted external ground truth where possible. For subjective
   LLM-judge metrics, record rubric and calibration examples, blind comparisons,
   disagreement rate, human adjudication and nondeterministic uncertainty.
   A single model-based judge is not an independent proof of safety.
6. **Test failure transitions.** Inject unavailable tools, timeouts,
   partial writes, ambiguous network completion, stale worker messages,
   prompt injection through retrieval/tool data, and missing approvals.
   Ensure no task is marked COMPLETE before valid final gate evidence.
7. **Compare controlled variants.** Hold case set and environmental conditions
   constant; capture baseline, candidate, deltas, confidence/variance where
   applicable, regressions and costs. Never report source marketing results
   as measurements from the current project.
8. **Close only on actual evidence.** Rerun required cases after a fix,
   publish the AC-to-case-to-evidence matrix and disclose unsupported
   platforms, missing data, and blocked checks. QA submits findings, while
   the Orchestrator records the gate verdict.

## Official upstream references

Optional independent [ECC agent evaluation workflow](../../../vendor/approved-skill-sources/ecc/skills/agent-eval/UPSTREAM.md) and [six-phase verification guide](../../../vendor/approved-skill-sources/ecc/skills/verification-loop/UPSTREAM.md) are pinned MIT reference text, not measured results or permission to run external installers.

- [Google Agent Platform Eval Flywheel](../../../vendor/enterprise-skill-references/google-skills/skills/cloud/agent-platform-eval-flywheel/UPSTREAM.md)
- [GitHub Copilot agentic evaluations](../../../vendor/enterprise-skill-references/github-awesome-copilot/skills/agentic-eval/UPSTREAM.md)
- [GitHub eval-driven development](../../../vendor/enterprise-skill-references/github-awesome-copilot/skills/eval-driven-dev/UPSTREAM.md)
- [Microsoft Foundry](../../../vendor/enterprise-skill-references/microsoft-skills/.github/plugins/azure-skills/skills/microsoft-foundry/UPSTREAM.md)
- [OpenAI and Claude developer references](../../../skills-index/OFFICIAL-SOURCE-CATALOG.json)

## Deliverables

Submit the versioned evaluation plan, case inventory, reproducible harness,
trace/evidence archive, executed metrics with uncertainty, red-team failures,
regression comparison, coverage gaps and bounded PASS/FAIL/BLOCKED verdict.
Hand engineering defects to the owner, do not modify the implementation as
its independent reviewer, and maintain the task's final closure dependency.
