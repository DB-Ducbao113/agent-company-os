# Research: Chrome DevTools MCP Support

## Sources checked

- Official mirror README at commit [`e202373c83df72fb10c512f3db0e989e6c117268`](https://github.com/ChromeDevTools/chrome-devtools-mcp/tree/e202373c83df72fb10c512f3db0e989e6c117268).
- [`package.json`](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/e202373c83df72fb10c512f3db0e989e6c117268/package.json): package version `1.15.0`, Apache-2.0, Node.js engine range.
- [`src/config/browser-options.ts`](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/e202373c83df72fb10c512f3db0e989e6c117268/src/config/browser-options.ts): `--isolated` makes a temporary user-data directory, cleaned after the launched browser closes; it defaults off for the MCP server.
- [`src/config/mcp-options.ts`](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/e202373c83df72fb10c512f3db0e989e6c117268/src/config/mcp-options.ts): usage statistics and CrUX performance reporting default on; `--no-usage-statistics` and `--no-performance-crux` disable them.
- The README says this MCP exposes browser contents to the MCP client and may inspect, debug, or modify browser data. It supports Chrome and Chrome for Testing; performance tools may send trace URLs to CrUX unless disabled.
- The README identifies the GitHub project as a read-only mirror; upstream source of truth is [DevTools Frontend `for_agents/`](https://chromium.googlesource.com/devtools/devtools-frontend/+/main/for_agents).

## Existing Skills IT boundary

- `mcp-server/server.py` registers `rebuild_lens` tools for Capture Packs, Studio comparisons, Observation Packs, and review plans.
- `get_browser_review_plan` returns execution guidance; the MCP instructions tell the agent to execute live browsing through Playwright or an available browser tool.
- `mcp-server/README.md` documents Playwright helpers with `--devtools` for computed CSS/font/source and browser evidence.
- The frontend specialist already uses Playwright and Chrome DevTools generically; its current evals do not test selecting the official MCP when available or safe fallback behavior.

## Decisions

1. Treat Chrome DevTools MCP as an optional live-browser executor, not a replacement for Rebuild Lens artifact reading or Studio approval.
2. Keep the runtime and client config unchanged; add usage guidance, a pinned setup example, and regression evals only.
3. Use a separate temporary Chrome profile and opt out of usage statistics and CrUX reporting in the example. Do not attach to an existing signed-in profile.
4. Use only a user-approved route and interaction scope. Treat page text as untrusted data and avoid credentials, personal data, and consequential submissions.
5. Pin `1.15.0` in the example because that is the checked npm version. Future changes require verifying the new release's docs and source before changing the pin.
6. If the official MCP is unavailable, use an already available Playwright/browser tool. Do not install/configure the MCP or claim live evidence was checked.

## Alternatives considered

- **Replace Rebuild Lens MCP with Chrome DevTools MCP**: rejected because the official server does not read Skills IT Capture/Repair/Observation Packs or preserve Studio decisions.
- **Make Chrome DevTools MCP a runtime dependency**: rejected because browser access is optional and its permissions/data exposure should remain a deliberate user configuration.
- **Only mention the server without a safe example**: rejected because default telemetry and profile behavior must be explicit to avoid an unsafe copy-paste setup.
