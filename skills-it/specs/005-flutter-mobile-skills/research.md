# Research: Flutter Mobile Skills

## Decisions

### Flutter implementation guidance

- **Decision**: The `flutter-developer` skill owns Flutter/Dart application changes and follows the target project's existing architecture, state management, navigation, dependency, and testing conventions.
- **Rationale**: Flutter's architecture guidance describes separable UI/data responsibilities and common patterns, but the skills must not force a new architecture or package into an existing project.
- **Source**: [Flutter app architecture](https://docs.flutter.dev/app-architecture)

### Mobile test layers

- **Decision**: The `mobile-qa-engineer` skill chooses unit, widget, and integration tests according to risk and feature boundaries, and distinguishes local tests from emulator/simulator and physical-device coverage.
- **Rationale**: Flutter documents these testing layers with different scopes and environments; a successful local test does not establish platform/device coverage.
- **Source**: [Flutter testing overview](https://docs.flutter.dev/testing/overview)

### Accessibility and platform behavior

- **Decision**: Both skills consider accessibility, lifecycle, permissions, and Android/iOS differences where relevant to the feature and the project's declared targets. QA reports untested platform/device cases explicitly.
- **Rationale**: Flutter accessibility and platform integration guidance emphasizes platform-aware behavior; applicable checks depend on the app's targets and available environment.
- **Sources**: [Flutter accessibility](https://docs.flutter.dev/ui/accessibility), [Flutter platform integration](https://docs.flutter.dev/platform-integration)

### Role boundaries

- **Decision**: Add only `flutter-developer` and `mobile-qa-engineer`. Keep architecture, UX, backend, security, review, general QA, and release ownership in their existing roles. Route Flutter Web-specific work to the existing web frontend role when the work is web-specific.
- **Rationale**: The repository already has cross-cutting roles; the gap is Flutter implementation and mobile-specific test expertise.
- **Source**: Existing Skills IT role chain, routing matrix, and role skill definitions.

## Clarify Scan

No blocking ambiguity remains. The user identified Flutter as the target; the feature spec limits scope to Flutter/Dart mobile work and uses each target project's declared Android/iOS targets rather than assuming every project ships both. The deliverables, exclusions, and role boundaries are explicit in `spec.md`.

## Alternatives Considered

- **Add one broad mobile skill**: rejected because implementation and test ownership need separate routing and handoffs.
- **Add separate Android and iOS roles**: rejected because the requested stack is Flutter and the necessary platform-specific coverage fits one mobile QA role.
- **Create a new state-management or architecture standard**: rejected because this would conflict with existing project choices and exceed the requested scope.
- **Add React Native/native Swift/Kotlin roles**: rejected as out of scope.
