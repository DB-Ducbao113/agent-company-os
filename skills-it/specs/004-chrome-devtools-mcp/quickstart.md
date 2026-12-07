# Quickstart: optional Chrome DevTools MCP

This guide is a manual smoke test for a user who chooses to enable the optional official server. It is not run during the documentation-only feature implementation.

## Prerequisites

- Node.js LTS supported by the pinned package and Google Chrome Stable.
- Codex CLI, if using the registration command below.
- A user-approved public or local page that contains no sensitive information.

## Register the optional server

Run this only when you choose to add the server to your Codex configuration:

```powershell
codex mcp add chrome-devtools -- npx -y chrome-devtools-mcp@1.15.0 --isolated --no-usage-statistics --no-performance-crux
codex mcp get chrome-devtools
```

`--isolated` launches a temporary Chrome profile that is cleaned up when the launched browser closes. The two opt-out flags disable usage statistics and CrUX URL reporting. Do not add `--browserUrl`, `--wsEndpoint`, `--autoConnect`, or a normal profile path for routine reference review.

## Safe smoke test

1. Start a new Codex session after registration.
2. Ask it to inspect a harmless `about:blank` or local test page using the available Chrome DevTools MCP page and screenshot tools.
3. Verify that only the isolated browser is used and that no sign-in, credentials, or personal data are present.
4. Close the launched browser and confirm the isolated profile is no longer used.
5. For a Skills IT capture task, separately use `rebuild_lens` to read the selected capture, image, comparison, or observation package. The live-browser smoke test does not validate those artifacts.

## Fallback and evidence

If Chrome DevTools MCP is unavailable or fails to start, use an already available Playwright/browser tool. If neither is available, mark live-browser evidence NOT_VERIFIED/BLOCKED and continue only with artifact analysis allowed by the task. Do not install or register a missing server automatically.

## Implementation checks

Completed 2026-12-07 for the documentation-only feature:

- Eval JSON parsed successfully: 6 cases with unique IDs.
- All 9 new/changed relative documentation links checked for this feature resolve.
- The pinned package version and isolated/telemetry opt-out flags were checked against the official package/source at commit `e202373c83df72fb10c512f3db0e989e6c117268`.
- Scoped `git diff --check` passed; newly created documents contain no trailing whitespace.
- No package was installed, no MCP client configuration was changed, and Chrome was not launched. Live-browser smoke checks remain NOT_RUN until the user chooses to register the optional server.
