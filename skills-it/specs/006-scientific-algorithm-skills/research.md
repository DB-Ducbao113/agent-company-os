# Research: Scientific Algorithm Skills Suite

## Decisions

### Separate evidence discovery from method review

- **Decision**: The literature researcher records search scope, exact source/version, claim support, and conflicts. The method reviewer separately evaluates whether the selected method and assumptions support the intended use.
- **Rationale**: Finding a source is not proof that its method applies to the target problem; separating retrieval from review preserves independent scrutiny.
- **Sources**:
  - [NASA-STD-7009B: Standard for Models and Simulations](https://standards.nasa.gov/standard/NASA/NASA-STD-7009) — active NASA standard whose scope includes model/simulation life-cycle practices and credibility.
  - [NIST Technical Note 1297](https://www.nist.gov/pml/nist-technical-note-1297) — guidance for evaluating and expressing measurement uncertainty; apply where measurement uncertainty is relevant, not as a universal algorithm checklist.

### Distinguish model fit, code verification, and empirical validity

- **Decision**: The skills name evidence class and intended claim. A passing code test establishes only tested implementation behavior; it does not establish that the model describes reality or is suitable for deployment.
- **Rationale**: NIST's process-modeling guidance notes that a high R-squared alone does not establish model fit and emphasizes residual analysis for many process-modeling cases. This is a domain-specific example, not a universal validation prescription.
- **Source**: [NIST/SEMATECH e-Handbook, model fit and residual analysis](https://www.itl.nist.gov/div898/handbook/pmd/section4/pmd44.htm)

### Use four distinct roles

- **Decision**: Create `scientific-literature-researcher`, `scientific-method-reviewer`, `scientific-algorithm-engineer`, and `scientific-model-validator`.
- **Rationale**: They form a reviewable path from source discovery to method suitability, code translation/explanation, and independent implementation checks. Combining these into one role would blur authoring and independent verification.
- **Handoff**: Each role reports source IDs, assumptions, unresolved issues, and artifacts needed by the next role; the orchestrator controls dependencies.

### Keep app implementation and platform testing in existing roles

- **Decision**: The algorithm engineer owns mathematical code and the mapping into the appropriate module boundary. Existing `flutter-developer` owns Flutter UI/platform integration; `mobile-qa-engineer` and `qa-engineer` cover app/device and cross-layer evidence.
- **Rationale**: The scientific roles should not duplicate existing application-development, architecture, security, or QA ownership.
- **Source**: Existing Skills IT role chain, routing matrix, Flutter developer skill, and mobile QA skill.

### Do not install current marketplace candidates

- **Decision**: Do not install `athola/claude-night-market@math-review` or `omer-metin/skills-for-antigravity@sensor-fusion` as part of this feature.
- **Rationale**: At review time (2026-12-07), the math-review listing described mathematical/numerical review but used a Claude-specific `/math-review` command and showed 117 installs (repository 358 stars); the sensor-fusion listing showed 34 installs (repository 254 stars) and its fit for equation-to-Flutter translation was not established. Both were below the 1K-install preference and would need compatibility and content review. A small, purpose-built local suite better matches the requested workflow.
- **Sources**: [math-review listing](https://skills.sh/athola/claude-night-market/math-review), [math-review repository](https://github.com/athola/claude-night-market), [sensor-fusion listing](https://skills.sh/omer-metin/skills-for-antigravity/sensor-fusion), [sensor-fusion repository](https://github.com/omer-metin/skills-for-antigravity)

## Clarify Scan

No blocking ambiguity remains. The user explicitly requested scientific source search and scientific validation, and delegated the additional role choices. The chosen four-role scope covers the complete path without replacing existing Flutter/app roles. AEKF remains an example: the exact paper, state vector, and adaptive rule must be identified before any AEKF implementation.

## Alternatives Considered

- **One general scientific skill**: rejected because the same role should not both author an algorithm and provide independent verification.
- **Install one marketplace skill**: rejected because available candidates do not cover the full source-to-code-to-validation handoff and have limited adoption or runtime-specific commands.
- **Create a separate Flutter scientific-code skill**: rejected because algorithm implementation is reusable across application stacks and Flutter ownership already exists.
- **Claim scientific validation from formula transcription or unit tests**: rejected because these establish different kinds of evidence.
