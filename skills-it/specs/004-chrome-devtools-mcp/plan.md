# Implementation Plan: Chrome DevTools MCP Support

**Branch**: `004-chrome-devtools-mcp` | **Date**: 2026-12-07 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/004-chrome-devtools-mcp/spec.md`

## Summary

Add optional operating guidance for the official Chrome DevTools MCP to Skills IT's existing frontend specialist. Use it for live Chrome inspection when it is already configured; keep `rebuild_lens` responsible for capture/Studio artifacts and retain Playwright/browser fallback. Document safe, pinned Codex setup instructions without installing the server or changing client configuration.

## Technical Context

**Language/Version**: Markdown and JSON; no runtime source changes

**Primary Dependencies**: Existing Skills IT and Codex MCP instructions; optional `chrome-devtools-mcp` package version `1.15.0` verified from the official mirror at implementation research time

**Storage**: N/A

**Testing**: Parse the skill eval JSON; validate changed Markdown links; verify documented arguments against the upstream source; run `git diff --check`

**Target Platform**: Windows, Chrome Stable, and Codex CLI for the documented registration example; guidance remains client-agnostic for browser execution

**Project Type**: Skills/documentation and evaluation definitions

**Performance Goals**: No runtime performance change

**Constraints**: Do not install packages, edit the user's MCP client config, launch Chrome, attach to a user's profile, or change Rebuild Lens runtime behavior. The optional example must use the official isolated profile and disable usage statistics and CrUX reporting.

**Scale/Scope**: One specialist skill, its focused reference/evals, and the two frontend workflow guides plus MCP README setup

## Constitution Check

- Spec Kit SDD is used for this implementation: PASS.
- Reviewed Spec Kit stages precede implementation: specify and clarify complete; plan in progress; tasks/analyze required before W3.
- Scope and authority: PASS when limited to docs/evals and no local MCP installation/configuration.
- Evidence/privacy: PASS when browser use is route-scoped and the documentation keeps browser content untrusted.
- No runtime, schema, permission, or storage changes: PASS.

## Research Summary

See [research.md](research.md). The official GitHub repository is a read-only mirror of DevTools Frontend's `for_agents/` source. The checked package version is 1.15.0. Upstream code confirms `--isolated` creates a temporary user-data directory, while usage statistics and CrUX URL reporting are enabled by default and have explicit opt-out flags. Skills IT's MCP supplies evidence packages and review plans, not live browser control, so the two MCPs are complementary.

## Design and Integration

1. Add a focused reference under `skills/frontend-reconstruction-specialist/references/` that defines tool selection, scope, safe setup, evidence attribution, and fallback.
2. Update the frontend specialist skill to prefer the official live-browser MCP only when already available; use Skills IT MCP for artifacts and an existing Playwright/browser tool otherwise.
3. Add a pinned optional Codex registration example and privacy warnings to `mcp-server/README.md`. Do not execute it as part of this feature.
4. Link the same evidence separation and fallback into `docs/workflow/FRONTEND-EXTRACTION.md` and `docs/workflow/COMPONENT-REBUILD.md`.
5. Add specialist eval cases covering MCP available/unavailable, evidence separation, route scope, and privacy.

No application data model, API contract, schema, or migration is introduced.

## Validation Design

- Parse `skills/frontend-reconstruction-specialist/evals/evals.json` as JSON and check unique IDs and matching `skill_name`.
- Resolve all changed relative Markdown links against the repository.
- Compare the documented package version, isolated-profile behavior, and opt-out flags with the official `package.json`, `src/config/browser-options.ts`, and `src/config/mcp-options.ts` at the reviewed commit.
- Review the staged diff against FR-001–FR-008 and SC-001–SC-005.
- Run `git diff --check`.
- Do not claim browser runtime verification: no MCP server is registered or launched by this task.

## Project Structure

### Documentation (this feature)

```text
specs/004-chrome-devtools-mcp/
├── spec.md
├── plan.md
├── research.md
├── quickstart.md
└── tasks.md
```

### Source and documentation

```text
skills/frontend-reconstruction-specialist/
├── SKILL.md
├── evals/evals.json
└── references/chrome-devtools-mcp.md
docs/workflow/
├── FRONTEND-EXTRACTION.md
└── COMPONENT-REBUILD.md
mcp-server/README.md
```

**Structure Decision**: Documentation-only change in the current specialist and canonical workflow guides; no new runtime server or package dependency.

## Complexity Tracking

No constitution violations or additional architecture complexity.
