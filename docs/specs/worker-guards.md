# SPEC: Worker and gate guard rules - v1

## 0. Original request
The user requested rules preventing prerequisite bypass after asking whether the
Orchestrator owns worker supervision and awake checks. The original request is
retained in the conversation; this section is an English rendering.

## 1. Confirmed playback
Establish reusable English rules, strengthen existing gate checks, and provide a
fail-closed observation checker. The Orchestrator evaluates technical gates while
the user supervises. Missing evidence cannot become PASS through that delegation.

## 2. Problem and goal
Instructions alone permit accidental skipped checks; current report verification
can trust a fabricated tally or undefined case. Worker health is not currently
verified by a host integration. Make these boundaries explicit and reject invalid
recorded observations without claiming a live monitoring service.

## 3. Users and context
Coding agents use root OS roles or imported Skills IT roles. The Orchestrator
supervises workers supplied by the host and records decisions in task artifacts.

## 4. Scope
### 4.1 In scope
- Worker/routing/evidence/exception laws and ledger templates.
- Stronger report checks, a worker observation checker, negative-control tests,
  CI invocation, and English orchestration evaluation scenarios.
### 4.2 Out of scope
- Creating a daemon, remote worker service, authenticated host adapter, or state API.
- Provisioning branch protection, accounts, production credentials, or paid workers.
- Claiming cryptographic trust in records writable by the same unrestricted agent.

## 5. Requirements
- REQ-01: Define preconditions for dispatch, resume, acceptance, advancement and publication.
- REQ-02: Reject missing/unknown role keys, zero or inconsistent tallies, undefined
  or duplicate cases, failing cases, and incomplete mandatory coverage.
- REQ-03: Reject wrong task/worker/dispatch identities, expired observations or
  progress, future timestamps, modified evidence and missing tool responses.
- REQ-04: Require current digests and independent review as orchestration policy;
  changed evidence invalidates affected gates and dependencies.
- REQ-05: Preserve history and bound exceptions; no bare label grants PASS.
- REQ-06: Clearly state the difference between file validators and enforced host
  transitions, with no live-monitor claim.

## 6. Nonfunctional requirements
Use Python standard library with no network in the checkers. Invalid observations
fail closed. Diagnostics must not print secret-bearing raw tool responses.
Existing valid security-report fixtures remain eligible.

## 7. References
Authoritative rules: root AGENTS.md, workflow/MASTER-WORKFLOW.md,
workflow/WORKER-GUARDS.md and workflow/gate-checklists.json. The existing security
report is retained as the positive compatibility fixture.

## 8. Success criteria
At least 1 valid observation and 1 valid gate report pass. Each stated rejection
category has a negative test. Both repository validators and the complete guard
test suite exit 0. Skill JSON retains unique IDs and resolving links.

## 9. Clarifications
The user delegated routine technical gate decisions to the Orchestrator. This
does not authorize inventing observations or weakening tests. Real missing user
decisions remain distinct from routine technical recovery.

## 10. Assumptions and open items
Host adapters and independent state protection are future integration work.
The checker verifies normalized records against saved payloads, not the truth of
an arbitrary external system. These limits are documented, not counted as tested.

## 11. Routing and module boundary
Owning module(s)/domain in scope: OS workflow and verification scripts; imported orchestrator guidance and evaluations.
Layers/modules explicitly OUT of scope: live host worker services and application runtime integrations.
Orchestrator owns scope, Developer owns checkers, independent Code Review reviews
the changes, and QA exercises positive/negative fixtures. No UI design or live
deployment is applicable. Existing user authorization covers the repository update.

## 12. Requirement inventory and coverage
Worker supervision maps to REQ-01/03. Bypass prevention maps to REQ-02/04/05.
Honest automation claims map to REQ-06. English content and existing publication
context are preserved. Unmapped: 0.

## 13. Implementation sequence
Record rules and scope, strengthen verifier and observation contracts, add
negative fixtures, review, run final checks, regenerate distributed OS context,
and publish the reviewed repository update. A live host adapter is not delivered.
