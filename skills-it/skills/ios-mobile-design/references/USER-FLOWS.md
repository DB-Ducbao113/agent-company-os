# User flow library

The canonical machine-readable catalogue is [user-flows.json](../components/flutter/assets/user-flows.json). It contains eight original proposed flows, 45 states and 63 directed transitions. Each flow links at least three reviewed reference IDs to the portable screenshot index. Those references support visual decisions only: they do not establish the original app's full flow, business behavior, or interaction timings.

| Flow | Entry | Happy path | Recovery and exceptional paths |
|---|---|---|---|
| Onboarding | Welcome | Contextual permission → ready | Skip, deny, retry, continue without location |
| Workout | Activity setup | Start → recording → pause → finish → confirm → saved | Permission denied, explicit restart, resume, cancel finish, offline save and retry |
| Search | Search | Submit → loading → results → detail | Empty, error, retry, change query |
| Editing | Edit details | Validate → save → success | Invalid input, discard confirmation, cancel, failed save, retry |
| Analytics | Overview | Choose period → load → overview or detail | Empty data, error, retry, change period |
| Booking | Choose service | Schedule → review → confirm | Edit time, slot unavailable, select another time |
| Settings | Settings | Choose preference → confirm → applied | Cancel, failure and retry; retain previous value |
| Media | Browse | Detail → playback → completion | Pause/resume, interruption, connection loss and retry |

## Use in a project

1. Identify the user goal and the existing navigation, domain state and permissions. Select a reference flow; do not replace the project's actual state machine.
2. Define each state, trigger, preconditions, visible hierarchy, primary action, recovery path and expected side effect. Specify entry and exit conditions and how interrupted work is restored.
3. Map the visual screen anatomy to actual reference IDs and the component/motion library. Add project-specific validation, keyboard, locale, accessibility, loading and offline behavior.
4. Review the primary path and exceptions before the design approval checkpoint. Confirm destructive operations and ensure user decisions, not motion completion or OS settings returns, cause consequential actions.
5. Generate acceptance cases from the flow and independent product requirements. Exercise normal, cancel, retry, interruption and recovery paths. Check actual data effects separately. Never use the demo's simulated events as proof of real network, GPS, authentication, booking or media behavior.

## Interactive demonstration

The Flutter library provides `FlowLabApp` in `components/flutter/lib/flow_lab.dart`, and `components/flutter/example/lib/flows.dart` is the entry point. It reads the same canonical JSON packaged as an asset. All actions are local simulated events. Labels such as "Network error" are test controls for exploring a state, not controls intended for a production screen. No actual permission, workout, booking or synchronization operations occur.

From the skill root, validate the graph:

```sh
python3 scripts/design_qa.py flows
```

The validator checks reference IDs, duplicate states and actions, transition endpoints, terminal state behavior, reachability, and a path to a terminal from every state. Run Flutter widget tests to exercise each edge through the rendered controls; a separate workout case checks explicit start and recovery, cancellation, offline and completion. Structural validation and simulated widget interaction do not verify live third-party app flows.

For an iOS demo, create an isolated Flutter iOS host as described in COMPONENT-LIBRARY.md, use the flow entry point and a path dependency to the library. Do not install demo controls into a product. On SwiftUI projects use the catalogue as a specification and existing SwiftUI primitives to implement the approved flows; a SwiftUI flow runner is not included in this release.
