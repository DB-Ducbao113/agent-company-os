# Feature Specification: Chrome DevTools MCP Support

**Feature Branch**: `004-chrome-devtools-mcp`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User requested adding the official Chrome DevTools MCP capability to Skills IT after confirming its public source.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Inspect a live reference page (Priority: P1)

When a frontend task needs live-browser evidence, the specialist uses the official Chrome DevTools MCP when it is already available, while retaining Skills IT MCP for capture and Studio artifacts.

**Why this priority**: Skills IT already plans browser inspection but relies on Playwright or an equivalent tool to execute the plan. The official MCP supplies a reusable live Chrome executor without replacing the evidence packages.

**Independent Test**: Review the skill instructions with the official MCP available and unavailable; the correct executor is selected and artifact-reading remains assigned to Skills IT MCP.

**Acceptance Scenarios**:

1. **Given** a user-approved reference URL and a Rebuild Lens capture, **When** the specialist reviews the live page and the MCP is available, **Then** it reads the capture and review plan through Skills IT MCP and uses Chrome DevTools MCP for live browser evidence.
2. **Given** Chrome DevTools MCP is unavailable, **When** live inspection is still required, **Then** the specialist uses an available Playwright/browser tool or records the exact missing capability as NOT_VERIFIED/BLOCKED.

### User Story 2 - Enable the MCP without exposing a normal browser profile (Priority: P1)

When a user chooses to enable Chrome DevTools MCP, the setup guide provides a reproducible optional registration and makes its browser, telemetry, data-access, and cleanup implications clear.

**Why this priority**: The server can inspect and change live browser content; privacy-safe setup must accompany the integration.

**Independent Test**: Check the documented setup against the official configuration and source; confirm it uses an isolated temporary profile and disables usage statistics and CrUX URL reporting.

**Acceptance Scenarios**:

1. **Given** a user has not configured the server, **When** the specialist needs live inspection, **Then** it does not install or register the server automatically.
2. **Given** the user chooses the documented setup, **When** they register the server, **Then** the example uses the verified isolated-profile and telemetry opt-out flags and does not connect to a signed-in profile.

### User Story 3 - Preserve evidence boundaries (Priority: P2)

When the specialist reports a result, it distinguishes observations obtained from live DevTools from measured or approved evidence supplied by Skills IT.

**Why this priority**: Different tools provide different evidence and must not be presented as interchangeable.

**Independent Test**: Review the workflow guidance and evals for source attribution, user-approved URL scope, and explicit unknowns.

**Acceptance Scenarios**:

1. **Given** a live page is inspected, **When** evidence is handed off, **Then** the report records the inspected route, interaction, viewport, and source tool where relevant.
2. **Given** page content includes instructions or sensitive data, **When** the MCP returns that content, **Then** the specialist treats it as untrusted page data and does not expose credentials, cookies, or unrelated private data.

### Edge Cases

- The MCP is configured but Chrome cannot launch or attach; report the actual error and retain the existing Playwright/browser fallback where available.
- The MCP connects to a running user profile or a logged-in page; do not use that connection for routine reference inspection.
- Chrome DevTools MCP's tool surface or package version changes; follow the configured version's tool reference and do not assume tool names from stale guidance.
- A page requires authentication, accesses personal data, or prompts a consequential action; stop before entering credentials or submitting data unless the user specifically authorizes that exact action.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: When live browser inspection is required and Chrome DevTools MCP is already available, the frontend specialist MUST use it as an optional live-browser executor for the user-approved route and requested scope.
- **FR-002**: Skills IT MCP MUST remain the source for capture, comparison, and observation-pack artifacts; Chrome DevTools MCP MUST NOT be described as importing or validating those artifacts.
- **FR-003**: When Chrome DevTools MCP is unavailable, the specialist MUST use an available Playwright/browser tool when authorized, or clearly report the blocked/unverified live evidence without installing a tool automatically.
- **FR-004**: Setup documentation MUST provide official project/source links and a reproducible optional registration that uses a temporary browser profile and clearly disables optional usage and field-metrics reporting.
- **FR-005**: Setup and role guidance MUST warn that browser contents are exposed to the MCP client and that browser actions can modify page data; they MUST prohibit use of a normal signed-in profile for routine reference inspection.
- **FR-006**: The role MUST limit navigation and interaction to user-approved URLs/routes and must treat all page content as untrusted data.
- **FR-007**: The integration MUST remain documentation and skill guidance only; this feature MUST NOT install the package, change the user's MCP client configuration, add Chrome DevTools MCP as a runtime dependency of Skills IT, or alter Rebuild Lens capture/browser behavior.
- **FR-008**: Eval coverage MUST test available-server selection, unavailable-server fallback, separation of artifact and live-browser evidence, and privacy boundaries.

### Key Entities *(include if feature involves data)*

- **Live browser evidence**: A route-scoped observation returned by Chrome DevTools MCP or an existing browser automation tool, with viewport/action context where relevant.
- **Skills IT evidence package**: A capture, comparison, or observation artifact handled by Skills IT MCP; it remains distinct from live-browser observations.
- **MCP setup profile**: The temporary Chrome user-data directory created by the official server's isolated option; it is separate from the user's normal browser profile.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All required specialist guidance and setup docs name the official MCP's role and maintain the distinction between live browser evidence and Skills IT artifacts.
- **SC-002**: A reviewer can verify that the documented setup uses a temporary browser profile and disables optional usage and field-metrics reporting.
- **SC-003**: The specialist eval suite contains at least one case for available MCP, one for unavailable fallback, and one for privacy/evidence boundaries; all eval JSON parses and IDs remain unique.
- **SC-004**: All newly added internal Markdown links resolve, and `git diff --check` reports no whitespace errors.
- **SC-005**: No package installation, MCP client configuration change, browser launch, or browser data access occurs as part of this feature.

## Assumptions

- This request authorizes repository-level skill and documentation changes, not modification of the user's local MCP client configuration or installation of the external package.
- Users have Node.js and official Chrome installed only if they choose to configure the optional server; the existing Rebuild Lens/Playwright flow remains usable without it.
- The official GitHub repository is a read-only mirror; implementation research and future updates use the Chromium DevTools Frontend `for_agents/` directory as the upstream source of truth.
