# Quickstart: Flutter Mobile Skills

## Integration checklist

1. Add `skills/flutter-developer/SKILL.md` and its `evals/evals.json`.
2. Add `skills/mobile-qa-engineer/SKILL.md` and its `evals/evals.json`.
3. Route Flutter/Dart mobile implementation to `flutter-developer`; route mobile test planning and platform/device verification to `mobile-qa-engineer`.
4. Preserve handoffs to existing architecture, UX, backend, security, review, general QA, and release roles.
5. Keep Flutter Web-specific frontend work on the existing web frontend route.

## Validation

- Parse both evaluation files as JSON and check required fields/unique IDs against neighboring eval files.
- Check skill frontmatter and referenced repository paths/role names.
- Confirm routing covers Flutter implementation, mobile QA, handoffs, and Flutter Web distinction.
- Run the repository's focused Skills IT validation and Spec Kit convergence checks.
- Do not run Flutter app tests: this feature adds skills and routing documentation, not application code. If a future target repository is available, the QA skill must state which target, device/emulator, commands, and results were actually used.

## Expected outcome

An orchestrator can assign Flutter implementation and mobile verification to clear specialist roles without replacing the existing Spec Kit workflow or claiming platform coverage that was not tested.

## Validation Results

- **PASS**: Both evaluation files parse as JSON; each has the matching `skill_name`, four unique case IDs, and non-empty prompts, expected outputs, and expectations.
- **PASS**: Both new `SKILL.md` files have matching Agent Skills frontmatter and role names.
- **PASS**: Scoped Markdown links resolve; no trailing whitespace was found in the changed feature, skill, and routing documents.
- **PASS**: Dispatcher, role chain, and routing matrix include Flutter implementation, mobile QA, Flutter Web, security, architecture, and general QA ownership.
- **PASS**: Task list has six unique, correctly formatted task entries; all implementation and static-validation tasks are complete.
- **NOT_RUN**: Flutter app tests, emulator/simulator/physical-device checks, and behavior eval benchmark. This feature changes no Flutter app or runtime configuration, and no behavior benchmark was available in scope.

## Spec Kit Analysis and Convergence

The cross-artifact analysis mapped FR-001–FR-007, SC-001–SC-004, and the three user stories to implementation or validation tasks. No uncovered requirement, blocking ambiguity, conflicting role boundary, or constitution violation was found. Convergence confirms that the implementation matches the spec and plan; no additional convergence tasks are required.
