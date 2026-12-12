# agent-skills-security — source-only skill branch

**Purpose:** Source protection, web asset security and enterprise skill supply-chain review.

## Included skills

- [`source-code-protection-specialist`](skills-it/skills/source-code-protection-specialist/SKILL.md) — owner `security-engineer`, Gate 4
- [`web-asset-security-specialist`](skills-it/skills/web-asset-security-specialist/SKILL.md) — owner `security-engineer`, Gate 4
- [`enterprise-skill-security`](skills-it/skills/enterprise-skill-security/SKILL.md) — owner `security-engineer`, Gate 4

These are source snapshots for Agent Company OS, not a separate
Orchestrator or a QA-approved release. Publishing a Git branch does
not establish production readiness.

Import into a compatible core checkout, preserving original skill
IDs, owners and Gates. Verify the assembled registry, policy links,
scripts and tests. Relative links to core AGENTS.md / workflow can
be unresolved here by design. `pack.json` pins each exported file's
SHA-256 hash. The core remains the only workflow authority. A Git
branch is not an automatically loaded skill module.
