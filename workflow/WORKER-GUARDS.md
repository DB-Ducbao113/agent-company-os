# Orchestrator and worker guard rules

The Orchestrator owns assignments, worker supervision, technical gate decisions,
and recovery. A worker produces work and evidence; it cannot authorize its own
handoff, redefine its prerequisites, or mark the task complete.

## Mandatory checks before each action

| Action | Preconditions | Failure route |
| --- | --- | --- |
| Start/resume assigned work | Authorized scope, complete routing and prerequisites, fresh running-worker observation, matching task/worker/dispatch IDs | Keep the dependent branch BLOCKED; inspect its owner and continue independent work |
| Accept worker output | Fresh completed-worker observation, exact assignment IDs, current input/output digests, independent review, successful gate verification | Reject the handoff; retain evidence and return to the owning role |
| Mark gate PASS | Every mandatory case executed and PASS, full coverage, nonempty evidence, no unresolved required check, independent checker | REWORK or BLOCKED with owner/resumeStage/nextAction |
| Advance to dependent work | All declared prerequisites PASS for their current input versions; explicit applicability decisions for skipped roles | Do not dispatch that branch |
| Publish | Required final gates PASS, current source checked, explicit publication authorization | Preserve the prepared result and report the actual missing condition |

1. **Fail closed.** Missing, malformed, expired, unavailable, UNKNOWN, NOT_RUN,
   NOT_VERIFIED, FAIL, BLOCKED, or STALE evidence cannot satisfy a prerequisite.
   A missing worker API or unsupported heartbeat remains UNKNOWN; never invent it.
2. **Bind every attempt.** Each assignment has a task ID, worker ID, unique dispatch
   ID, owner role, allowlist, dependencies, input versions/digests, output contract,
   check plan, and resume route. Reassignment creates a new dispatch ID. Ignore
   late results from an old attempt even if their filenames match.
3. **Observe workers through their tool.** Query the actual host worker API before
   dispatch/resume and acceptance; save its response through the host adapter.
   Observation age is at most 120 seconds; running progress/heartbeat age is at
   most 300 seconds, with at most 10 seconds of future clock tolerance. During
   active supervision re-query within 60 seconds or use the tool's event/wait
   mechanism with a timeout no longer than 60 seconds. Timestamps describe actual
   observations/progress, never the time an old record was reread.
4. **Handle stalled work explicitly.** Expired observations or progress block new
   dependent work. Inspect tool state and preserve partial output. Resume the same
   attempt when supported. Before replacement, cancel or quarantine the prior
   attempt and revoke its ownership so two workers cannot write the same scope.
   Do not relaunch a paid or irreversible operation whose outcome is unknown.
5. **Keep verification independent.** Author and checker must be different agents
   or separately recorded review executions; the maker's own PASS is a submission,
   not an Orchestrator verdict. If independent review is unavailable, record the
   gap and keep the required review BLOCKED. Never relabel a worker as a reviewer
   merely to satisfy a field.
6. **Invalidate changed evidence.** Record SHA-256 for inputs, outputs, reports, and
   observation payloads. Recompute before accepting or advancing. Changed source,
   contract, scope, report, or required check makes affected gates and dependent
   work STALE until the owning checks and independent review are rerun. Unaffected
   branches may continue. A raw log/file existing does not prove its claim true.
7. **No silent exceptions.** Do not omit required tests, change expected results,
   lower thresholds, hide failures in aggregate totals, classify mandatory work
   out of scope, or use a skip to erase a dependency. Record role applicability
   in routing before dispatch. A material scope change or accepted risk needs the
   user's explicit decision, reason, affected requirements, and an audit record;
   it is not a technical PASS and cannot bypass missing publication permission.
8. **Record every decision.** The Orchestrator writes the action, assignment IDs,
   input/output versions, checker, command and exit code, evidence paths/digests,
   result, time, failure owner, blockedAtStage, resumeStage, and nextAction. Keep
   prior attempts and failures; corrections append a superseding record.

## Required verifier calls

After obtaining an observation from the real worker tool, the host adapter writes
the record described in `templates/WORKER-OBSERVATION.md`. Run:

```sh
python scripts/verify-worker.py TASK/worker.json --task TASK_ID --dispatch DISPATCH_ID --worker WORKER_ID --expect running
python scripts/verify-worker.py TASK/worker.json --task TASK_ID --dispatch DISPATCH_ID --worker WORKER_ID --expect completed
python scripts/verify-gate.py TASK/gate-report.md --gate ROLE_KEY
```

Use the first worker check before start/resume, the second before acceptance, and
the gate check before PASS/handoff. All applicable commands must exit zero. The
assignment IDs come from the Orchestrator's ledger, not from a worker's proposed
result. A worker-check success means only that the recorded observation is
eligible; it does not establish gate PASS or authorize publication.

## Enforcement boundary

These scripts validate files and return failure codes. The current repository
does not provide a daemon, authenticated worker adapter, state-transition API,
or GitHub branch protection configuration. A host integration must invoke the
checks at every transition, retain authoritative assignments outside worker
write access, and enforce artifact ownership. An agent with unrestricted write
access to all records and verifier code can still tamper with them. Host access
controls and protected required CI checks are necessary for a security boundary.
Do not describe these rules or successful CI as an already running worker monitor.
