# SPEC: Web and mobile specialist skills - v1

## 0. Original request
The user requested the previously identified specialist skills and corresponding
mobile skills. This is an English rendering of the conversation request.

## 1. Confirmed playback
Add performance, incident response, accessibility, and test-automation specialists
for web and mobile, keeping all authored skill content in English. Integrate the
packages into routing, handoffs, and the installed Skills IT catalog.

## 2. Problem and goal
General QA, UI, development, and release roles cover parts of these domains but
lack distinct specialist workflows. Mobile work must distinguish OS, framework,
build mode, simulator/emulator, and actual device evidence from browser evidence.

## 3. Users and context
The Orchestrator selects specialists by task risk and module ownership. Web and
mobile teams receive scoped specialist findings and test evidence without adding
an unrelated workflow or changing product acceptance criteria.

## 4. Scope
### 4.1 In scope
- Eight skill packages: four web and four mobile specialists, each with an entry
  skill, focused reference checklist, and three evaluation scenarios.
- Routing, role handoffs, marketplace registration, and catalog documentation.
- Platform-aware mobile QA guidance for repository-declared frameworks.
### 4.2 Out of scope
- Testing or changing an application, provisioning infrastructure or worker adapters.
- Installing device/browser toolchains or accessing production/store accounts.
- Promising compliance, physical-device verification, or benchmarked agent behavior.

## 5. Requirements
- REQ-01: Provide separate web/mobile performance workflows with representative
  measurements, controlled environments, and scoped conclusions.
- REQ-02: Provide separate web/mobile incident response with evidence preservation,
  privacy, escalation, and authorized mitigation/release ownership.
- REQ-03: Provide separate accessibility workflows combining suitable automated
  checks and manual assistive-technology verification without false compliance.
- REQ-04: Provide separate automation workflows for deterministic state, isolation,
  appropriate harnesses, CI evidence, and flaky-test investigation.
- REQ-05: Support declared Android/iOS frameworks without assuming Flutter or
  claiming one platform or emulator proves another device/platform.
- REQ-06: Keep product acceptance with QA, implementation with its owning layer,
  security with its specialist, and publication with the authorized release owner.
- REQ-07: All eight packages must be English, registered, reachable from routing,
  and include three unique, structurally valid observable evaluation cases each.

## 6. Nonfunctional requirements
Keep entry skills concise and specific; put detailed checks in references. Follow
existing worker guards and WF-01. Do not create parallel gates or install tools.

## 7. References
Use existing QA, mobile QA, Flutter, release, and orchestrator boundaries. Each
specialist reference cites primary official platform/tool documentation and
identifies settings/tool versions to verify in the target repository.

## 8. Success criteria
Exactly 8 new packages and 24 new specialist evaluation cases are present. Every
package has a resolving checklist reference and is registered in the marketplace.
English/JSON/link/catalog checks and independent scope review pass. Existing
evaluation IDs remain stable and mobile QA gains native-framework coverage.

## 9. Clarifications
The user authorized both web and mobile additions. Mobile specialists are
framework-aware, not eight duplicate web workflows with renamed headings.

## 10. Assumptions and open items
Android and iOS are supported according to each target repository, not assumed
available in this authoring environment. Real workload, device, incident, and
assistive-technology results require separate authorized tasks and evidence.

## 11. Routing and module boundary
Owning module(s)/domain in scope: Skills IT packages, routing and marketplace catalog documentation.
Layers/modules explicitly OUT of scope: application runtimes, production services and physical device environments.
Orchestrator defines boundaries; web/mobile authors work on separate directories;
independent review checks specialized content and handoffs. Mechanical checks
verify package integrity, not actual app functionality or behavior benchmarks.

## 12. Requirement inventory and coverage
The four earlier specialist gaps map to REQ-01 through REQ-04; mobile counterparts
map to REQ-05; integration and English constraints map to REQ-06/07. Unmapped: 0.

## 13. Delivery sequence
Record the spec and scoped plan, author web/mobile branches independently, review
official sources and package boundaries, integrate routing/catalogs, validate the
final source, and publish to the previously authorized main branch.
