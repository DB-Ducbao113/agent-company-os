# Quickstart: Scientific Algorithm Skills Suite

## Default role flow

1. Use `scientific-literature-researcher` to locate and record primary sources, exact model versions, and claim-level evidence.
2. Use `scientific-method-reviewer` to check assumptions, equations, symbols, units, scope, limitations, and whether evidence supports the intended use.
3. Use `scientific-algorithm-engineer` to build an equation → symbol/unit map → pseudocode → code responsibility map, explain the code, and identify the application boundary.
4. Use `scientific-model-validator` independently to define reference/analytic/synthetic checks, numerical invariants, uncertainty and evidence limitations.
5. Route Flutter UI/platform integration to `flutter-developer`; mobile device evidence to `mobile-qa-engineer`; architecture, security, code review, and broader QA to the existing owners when their triggers apply.

The orchestrator may skip a role only when its output is not required, and records the reason and replacement evidence. It must not bypass a blocking method/source question to start implementation.

## AEKF example workflow

- First locate the exact paper or authoritative source and determine which AEKF variant, state, observation model, and adaptation rule it describes.
- Do not infer the meaning of symbols, covariance adaptation, or trajectory state from the acronym alone.
- Require the algorithm engineer to trace each implemented equation and parameter to the source and explain where prediction/update logic belongs relative to the Flutter app.
- Require the model validator to distinguish equation/code checks from real-world trajectory validation. If no independent data or reference output exists, report that limitation.

## Validation

- Parse all four eval files as JSON; confirm matching skill names, required fields, unique IDs, and at least three cases per skill.
- Check skill frontmatter, role boundaries, internal links, dispatcher/role-chain/routing coverage, and task traceability to the spec.
- Verify scientific evals cover source conflict/missing evidence, assumptions/units, equation-to-code mapping, and independent validation/evidence classes.
- Do not run Flutter app tests or claim empirical model validation: this feature adds skills/evals and routing only. Record behavior benchmark as NOT_RUN if no compatible runner exists.

## Validation Results

- **PASS**: Four skill files have matching Agent Skills frontmatter; four eval files parse as JSON with matching names, four unique complete cases each.
- **PASS**: Scoped skill, dispatcher, role-chain, routing, and SDD links resolve; no trailing whitespace was found in the scoped documents.
- **PASS**: Routing includes source search, method review, algorithm implementation, independent model validation, and handoffs to existing architecture, Flutter, security, code review, and QA roles.
- **PASS**: All 13 functional requirements, 6 success criteria, and 8 acceptance scenarios map to skill/eval or routing/validation tasks; no unresolved coverage gap was found.
- **NOT_RUN**: Behavior eval benchmark, Flutter app tests, and empirical model validation. This feature changes only skills/evals/workflow documentation; no target app or scientific dataset was supplied.
