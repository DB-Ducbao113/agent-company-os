---
name: hackathon-delivery
description: Prepare and execute a bounded 24-hour team hackathon as a production-quality MVP sprint under Agent Company OS. Use when the owner is entering a 24-hour hackathon, adapting to an unreleased sponsor challenge, staffing 3-5 students, designing a minimal demo, coordinating UI/backend/AI specialists, testing acceptance requirements, recording demo proof, producing pitch and submission artifacts, or rehearsing an end-to-end sprint. Preserve the one-Orchestrator architecture and all applicable technical gates.
---

> Agent Company OS unified policy: this is a specialist owned by `orchestrator-intake` (Gate 0). Read [AGENTS.md](../../../AGENTS.md), [MASTER-WORKFLOW](../../../workflow/MASTER-WORKFLOW.md), [WORKER-GUARDS](../../../workflow/WORKER-GUARDS.md), and the [24-hour operating mode](../../../workflow/HACKATHON-24H.md). This is an operational playbook, **not** a second orchestrator, new gate, approval authority, background scheduler or bypass of mandatory QA and Security.

# Hackathon Delivery — Contest-to-Demo Readiness

## Objective

Deliver a demonstrably working, small, explainable product that addresses
the **actual organizer prompt** and survives a live demo. Prioritize
measured end-to-end behavior over slide polish, feature count or a
large agent organization. A 24-hour time budget does not convert missing
tests into PASS and does not authorize new scope or distribution.

## Source of truth and unknown rules

The organizer's published regulations/challenge, any event-specific
updates and explicit owner constraints outrank general hackathon habits.
Extract exact theme, sponsor problem, judging rubric, allowed AI tools,
use of pre-existing code/templates, external API/data rules,
IP ownership, licensing, submission format/deadline and hardware/
internet constraints. **Do not invent** any of them. If the sponsor
challenge is not yet released, build reusable infrastructure and
rehearse with a clearly marked **synthetic prompt** only. Do not
write pre-made product functionality and then claim it was created
under contest rules.

For IT Hackathon 2026, the owner-provided announcement states
**26–27 December 2026**, a **24-hour** challenge and **3–5 students
per team**. PPJ is named as exclusive sponsor and a special theme
is promised; no official judging criteria, registration rules or
permission to use AI/prebuilt code have been established by this
skill. See [event readiness](../../../docs/hackathon/IT-HACKATHON-2026.md).

## Workflow and mandatory handoffs

1. **Pre-event: standards and readiness.** Inventory each teammate's
   real availability, tools, device access, repo permissions,
   supported stack, installable dependencies, fallback hotspot and
   demo medium. Set repo ACLs and a single mainline integrator;
   check actual event rules before using previously built components.
   Prepare starter templates and a **separate synthetic rehearsal**,
   with no organizer-theme claim.
2. **H0–H2: prompt intake and freeze the slice.** Paste verbatim
   organizer rules and sponsor brief into a task-owned source, label
   source/authenticity and timestamp, decompose acceptance conditions
   into IDs, prioritize **one end-to-end user journey**, and record
   explicit non-goals. Choose an offline-safe fallback. Use the
   canonical `orchestrator-intake` and other owners; do not silently
   waive required Security, reviewer or QA coverage.
3. **H2–H4: make the contract and storyboard executable.**
   UI/UX supplies a quick demo checkpoint only if UI is in scope;
   Architect defines minimal interfaces and data boundaries;
   BA supplies business constraints if there are material rules;
   Security defines applicable secret/data/abuse cases; QA derives
   *test cases before implementation*. A single clickable/rendered
   happy path is not full implementation.
4. **H4–H13: vertical-slice delivery.** Assign disjoint, bounded
   work: presentation, feature/API, data/AI, integration and tests,
   depending on actual 3–5 teammates. Implement **one thing fully**
   before adding speculative features. Each owner supplies tested
   output, realistic mocks labeled, current source hashes and exact
   dependencies. Merge/integrate frequently; no unreviewed last-minute
   rewrite.
5. **H13–H18: real integration and adverse-path QA.** Execute the
   product on the actual presentation hardware. Check offline/error/
   empty states, authentication/privacy if relevant, slow responses,
   crash recovery, input validation and non-mocked backbone. Log
   failures and re-run the affected complete suite.
6. **H18–H21: demo hardening and freeze.** Keep a stable build,
   current source revision, separate known-good demo media and a
   fallback local screen recording with explicit labeling. Stop
   features that risk the core path; bugs remain blockers until
   repaired, not accepted by changing a checklist.
7. **H21–H23: pitch rehearsal.** Problem → affected user → actual
   workflow → working demo → measured evidence → limitations and
   next step. Prepare clear answers about data origin, architecture,
   novelty, security and what was built within the contest window.
8. **H23–H24: final acceptance, submission and buffer.** Read the
   official submission instructions again, run source/secret and
   archive checks, verify all required files/links and their access
   from a second device/account, keep an offline backup and submit
   only when actually authorized. A valid local archive is not proof
   of organizer submission. Store actual submission receipt if one
   exists. No auto-publish, no false external-success claim.

Time ranges are **planning targets**, not claimed official competition
checkpoints. Multiple approved roles may work concurrently on
independent branches; actual Gate dependencies remain sequential.

## Team topology (3–5 people)

| Capability | 3 people | 4 people | 5 people |
| --- | --- | --- | --- |
| Product, requirements, pitch | One hybrid lead | Product lead | Product/pitch lead |
| Interface and frontend | UI/frontend owner | UI/frontend owner | UI/UX owner + frontend owner |
| Backend/data/AI if in scope | Backend owner; product QA shares test creation | Backend/AI owner | Backend/AI owner |
| Integration, QA and demo | All contribute; a **different reviewer** checks each authored change | Rotating checker + demo lead | Integration/QA lead independent of authored slice |

These are **capability assignments**, not fake names or evidence that
an independent agent was actually dispatched. A human teammate can
own multiple capacities where appropriate but must not self-approve
the same implementation.

## Required checks and artifacts

- A current organizer source; distinguish verified official rules,
  owner-provided promotional copy, and unconfirmed assumptions.
- Selected challenge/source SHA; requirement inventory and
  `AC-xx` case IDs; explicit out-of-scope feature list.
- A ready-to-run primary demo, a minimal README/runbook, actual test
  evidence and an independently reviewed result.
- Presentation/pitch material and fallback playback where relevant.
- Reproducible dependency/build instructions, sanitized credentials,
  attribution/licenses, submission constraints and exact target.
- A failure report and retested regression for each encountered
  blocker, not an arbitrary green checklist.

The [portable sprint kit](../../../scripts/hackathon-kit.py) tracks
current local evidence and builds a **rehearsal artifact index**.
It never executes unchecked third-party scripts, sends a remote
submission, proves an external reviewer identity, or grants Gate
PASS. Use its [sample scenario](../../../examples/hackathon/synthetic-challenge.md)
for rehearsal. The [checklist](../../../templates/HACKATHON-RELEASE-CHECKLIST.template.md)
applies to an actual live contest; unresolved official rules block
contest eligibility checks.

## Testing agreement

The desired outcome is **conformance to the team's approved
requirements**: one runnable vertical slice, traceable AC cases,
actual E2E test logs, independent review, recovery demonstration,
pitch consistent with implementation, and submission proof.
Never rank this OS against ECC/Claude/other systems or substitute
`N/N unit tests PASS` for complete Gate coverage. A fixture-only
rehearsal has a narrower conclusion than contest readiness.

## Related capabilities

Use `graphify-codebase` before reading legacy code if source mapping
helps. Activate `stitch-design-integration` only if connected and
actually needed for UI; no reliance on live Stitch when blocked.
Select frontend/backend/cloud/AI specialists by actual requirements,
and `source-code-protection-specialist` for proprietary source or
secret leakage. `ai-agent-evaluation` applies only to actual
LLM/agent features. Keep the mandatory independent `code-review`
and `qa-tester` checks.
