# Deep Work protocol

Use this protocol for work spanning sessions, producing a rich artifact (full UI, 3D, video, long-form document), requiring repeated visual/quality iterations, or running long computations. It supplements WF-01; it does not create another gate sequence.

## W2 — classify and plan

The Orchestrator records `FAST`, `STANDARD` or `DEEP` in the task card. For DEEP, complete [DEEP-WORK-PLAN.template.md](DEEP-WORK-PLAN.template.md) before production. It names:

- outcome, scope, non-goals, owner and actual dependencies;
- reproducible pipeline/commands and required environment;
- stage checkpoints and paths that can be resumed;
- quality rubric with observable thresholds, independent checker and review cadence;
- iteration/time/session budget, known risks, user approval points and stop/resume rule;
- acceptance/check matrix and what is explicitly not tested.

## W3 — produce in checkpoints

1. Work only in the approved task scope. Save intermediate source and evidence at each planned checkpoint.
2. Make each checkpoint usable and labeled with its source/version, inputs, command and status. Never overwrite the last known-good checkpoint without preserving it.
3. Run the predeclared rubric after each meaningful iteration. Record score, evidence, changes and next hypothesis; the maker does not self-approve visual quality.
4. If a scope, quality threshold, budget or major architecture decision must change, stop and ask the user; record the decision before continuing.

## W4/W7 — verify and recheck

Run the planned functional and quality checks on the final source, record exact environment and coverage, and include a `not tested` list. A good aggregate score cannot compensate for a missing mandatory criterion. After clean or a fix, rerun affected checks against the final checkpoint.

## Budget exhaustion and handoff

At budget exhaustion, preserve the last checkpoint and report completed scope, rubric results, remaining gap and nextAction. Do not silently lower thresholds, remove requirements or claim the whole artifact complete. User may choose to stop, extend budget or approve a scoped reduction.
