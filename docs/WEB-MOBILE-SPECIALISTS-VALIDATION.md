# Web and mobile specialist delivery

## Delivered content

Added eight English specialist packages under `skills-it/skills/`: performance,
incident response, accessibility, and test automation for both web and mobile.
Each has an entry skill, a platform-specific checklist with primary references,
and three evaluation scenarios: 24 new files and 24 new specialist scenarios.

Mobile QA now selects the declared framework, including native Android/iOS, and
keeps Flutter-only commands conditional. One native-framework QA scenario and
two Orchestrator platform/incident-routing scenarios were also added. Existing
evaluation IDs were preserved.

## Integration

- The Skills IT marketplace plugin now registers all 30 imported skill packages.
- Root intake/routing and Skills IT routing/role-chain guidance reference the new
  specialist matrix and preserve existing development, QA, security and release
  ownership. The supplemental workspace role remains separately preserved.
- Performance architecture review is conditional on actual architecture/contract
  impact; native work routes to its real framework owner or generic OS developer.
- No new workflow gates, runtime adapters, application dependencies, accounts,
  production operations, or device toolchains were introduced.

## Verification

- Formal feature spec validation passed for `skills-it/specs/008-web-mobile-specialists/spec.md`.
- Root structure/version/checklist/language validation passed.
- Integration validation passed: 31 skill entrypoints including the supplemental
  role, 104 English Markdown/JSON files, 32 evaluation suites, and 120 relative
  skill-file links at the time of this delivery.
- The new-package audit checked all eight entrypoints/checklists/suites, matching
  names/descriptions, three unique cases per new suite, required fields, and
  marketplace registration.
- Independent content/routing review found one stale native-to-web owner mapping;
  it was corrected in the implementation row and role mapping, then re-reviewed
  with no remaining concrete findings.
- Final scoped whitespace checks passed. Raw mechanical check output is retained
  under `docs/specialist-evidence/`.

## Claim boundaries

Evaluation cases were authored and structurally checked, not benchmark-executed.
There was no live application, physical-device, accessibility compliance,
performance-load, incident-recovery, or store-release verification. Official
source review supports the authored guidance, not an executed app result.

## Publication result

Implementation `15e5502f66917cd933d1f4cfa05e47f0df073846` was pushed to main and matched the remote hash. GitHub CI completed successfully at https://github.com/DB-Ducbao113/agent-company-os/actions/runs/47975866858/job/147172963998, including both content validators and all 40 existing guard tests.
