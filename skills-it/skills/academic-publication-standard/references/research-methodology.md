# Research methodology and design

## Scope and protocol
- Specify the problem, motivation, population/system, setting, intended outcome and exclusions. Distinguish an engineering requirement (e.g., support offline logging) from a research question (e.g., how does offline logging affect data completeness?). Do not call a feature a novel algorithm without evidence.
- Formulate answerable questions and, where useful, pre-specified hypotheses. Do not force hypotheses onto descriptive or exploratory design studies. Identify exploratory vs confirmatory analysis.
- For each question record method, independent/dependent variables if applicable, control or comparator, experimental unit, evaluation metric and units, data collection protocol, analysis, and threats to validity. State the rationale for sample size or acknowledge its limits. Avoid retrospective hypotheses disguised as pre-specified ones.
- Match design to claims: descriptive measurement for observed behavior; comparative evaluation for differences under matched settings; controlled experiments for causal effects where justified; qualitative methods for user experience; design-science or case-study approach for artifact design and situated evaluation. A case study does not by itself establish population-wide effectiveness.
- Distinguish requirement, design, implementation, verification (meets specification), validation (appropriate for intended use), evaluation (measured performance), and deployment. Verify each separately.
- Maintain a traceability matrix: RQ -> objective -> method -> metric/evidence -> result -> interpretation -> limitation. If a result cannot answer the question, revise the question only transparently with author approval or describe the gap.

## Threats and limitations
- Construct validity: Does the metric capture the construct? Are proxies labeled? Is a reference trajectory a ground truth or only an approximation?
- Internal validity: confounders, uncontrolled settings, leakage, baseline tuning, measurement error, implementation differences.
- External validity: datasets, device types, environments, geography, participants, runtime, and generalization limits.
- Conclusion validity: sample size, variability, assumptions, multiple testing, uncertainty, and precision.
- For human participants, personal data, health/location trajectories, or private logs, check relevant authorization, consent, ethics and privacy constraints; use de-identified/minimized outputs. Never invent an approval number or exemption.

## Worked example (hypothetical, not project evidence)
RQ: Under matched cycling GNSS trajectories, how does a position filter affect horizontal positioning error and distance error relative to raw fixes? Use the same eligible samples/segments and reference for both methods; report error definition, aggregation level, units, dropout policy, paired differences and variability across routes. Discuss speed, reference quality, device and environment as limitations. If only a replay was performed, report replay evaluation, not field deployment.
