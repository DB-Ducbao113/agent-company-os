# agent-skills-cloud — source-only skill branch

**Purpose:** Cloud platforms, edge infrastructure, reliability and operations.

## Included skills

- [`google-cloud-engineering`](skills-it/skills/google-cloud-engineering/SKILL.md) — owner `developer`, Gate 5
- [`microsoft-azure-engineering`](skills-it/skills/microsoft-azure-engineering/SKILL.md) — owner `developer`, Gate 5
- [`aws-platform-engineering`](skills-it/skills/aws-platform-engineering/SKILL.md) — owner `developer`, Gate 5
- [`cloudflare-edge-engineering`](skills-it/skills/cloudflare-edge-engineering/SKILL.md) — owner `developer`, Gate 5
- [`site-reliability-engineer`](skills-it/skills/site-reliability-engineer/SKILL.md) — owner `release-devops`, Gate 8

These are source snapshots for Agent Company OS, not a separate
Orchestrator or a QA-approved release. Publishing a Git branch does
not establish production readiness.

Import into a compatible core checkout, preserving original skill
IDs, owners and Gates. Verify the assembled registry, policy links,
scripts and tests. Relative links to core AGENTS.md / workflow can
be unresolved here by design. `pack.json` pins each exported file's
SHA-256 hash. The core remains the only workflow authority. A Git
branch is not an automatically loaded skill module.
