# agent-skills-backend-data — source-only skill branch

**Purpose:** Backend services, data systems, APIs and payment integrations.

## Included skills

- [`backend-developer`](skills-it/skills/backend-developer/SKILL.md) — owner `developer`, Gate 5
- [`backend-system-design`](skills-it/skills/backend-system-design/SKILL.md) — owner `solution-architect`, Gate 2
- [`database-engineer`](skills-it/skills/database-engineer/SKILL.md) — owner `developer`, Gate 5
- [`stripe-payments-integration`](skills-it/skills/stripe-payments-integration/SKILL.md) — owner `integration-engineer`, Gate 6

These are source snapshots for Agent Company OS, not a separate
Orchestrator or a QA-approved release. Publishing a Git branch does
not establish production readiness.

Import into a compatible core checkout, preserving original skill
IDs, owners and Gates. Verify the assembled registry, policy links,
scripts and tests. Relative links to core AGENTS.md / workflow can
be unresolved here by design. `pack.json` pins each exported file's
SHA-256 hash. The core remains the only workflow authority. A Git
branch is not an automatically loaded skill module.
