# Worker guard implementation and verification

## Delivered scope

The user requested rules against bypassing orchestration conditions. The
implementation adds eight supervision/handoff laws, a worker observation
contract and checker, stricter gate-report verification, linked role guidance,
five additional orchestration evaluation scenarios, and CI regression checks.

The Orchestrator owns task/worker/dispatch identities, dependencies, observations,
review decisions, digest comparisons, recovery, and the audit ledger. A worker's
completion message cannot itself grant gate PASS. Technical decisions remain
autonomous within the user's authorization.

## Requirement and check coverage

| Spec requirement | Executed check or review | Result |
| --- | --- | --- |
| REQ-01 action preconditions | Workflow action matrix and role/template link review | PASS for authored policy |
| REQ-02 gate report validity | 26 gate-verifier positive/negative unittest cases, including the existing security report | PASS |
| REQ-03 worker records | 14 worker-verifier tests: exact IDs, freshness/progress, evidence binding, statuses, malformed records, UTC dates, bounds and schema types | PASS |
| REQ-04 current evidence and independent review | Authored policy and assignment/report template review | PASS for policy; no live transition engine is delivered |
| REQ-05 exception boundary | Gate tests reject bare/mixed/non-bullet ACCEPTED GAP labels; policy preserves decision history | PASS |
| REQ-06 truthful boundaries | Independent read-only code/documentation review | PASS; authenticated host integration is explicitly absent |

## Commands executed

- `python -m unittest discover -s scripts/tests -v`: 40 tests passed.
- `python scripts/verify-spec.py docs/specs/worker-guards.md`: formal spec checks passed.
- `python scripts/validate-repo.py`: structure/version/checklist/language checks passed.
- `python scripts/validate-integration.py`: imported skill JSON, links, registration and language checks passed.

Independent review found worker-checker defects: a boolean schema version
was accepted as integer 1, and evidence was read before its size limit. Both record and snapshot schema checks and bounded reads were fixed and covered by regression tests; the full 40-test suite passed afterward.
CI runs the same guard tests on pushes and pull requests.

## Compatibility and limits

All callers now must supply `--gate`. Reports need a positive tally and explicit
matching execution rows; older incomplete reports fail closed. Accepted-risk
labels cannot grant technical PASS. The existing legitimate security report
still passes.

Worker tests use synthetic saved observations, not actual awake workers. The
checker compares a normalized record with a hashed snapshot but cannot prove a
tool was queried honestly. Source invalidation, ownership, independent review,
and transition invocation are mandatory rules for a host integration, not an
already deployed state machine. There is no daemon, authenticated adapter,
protected state store, or branch protection provisioning in this change.
The five skill evaluation scenarios are authored cases, not a behavioral model
benchmark. No untested live-monitor claim is made.

Raw local check outputs are saved under `docs/guard-evidence/`. GitHub CI independently reruns both repository validators and all guard tests.
