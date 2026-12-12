# agent-skills-dev — source-only skill branch

**Purpose:** Cross-cutting codebase navigation and developer-platform integrations.

## Included skills

- [`graphify-codebase`](skills-it/skills/graphify-codebase/SKILL.md) — owner `solution-architect`, Gate 2
- [`meta-developer-platform`](skills-it/skills/meta-developer-platform/SKILL.md) — owner `integration-engineer`, Gate 6

These are source snapshots for Agent Company OS, not a separate
Orchestrator or a QA-approved release. Publishing a Git branch does
not establish production readiness.

Import into a compatible core checkout, preserving original skill
IDs, owners and Gates. Verify the assembled registry, policy links,
scripts and tests. Relative links to core AGENTS.md / workflow can
be unresolved here by design. `pack.json` pins each exported file's
SHA-256 hash. The core remains the only workflow authority. A Git
branch is not an automatically loaded skill module.
