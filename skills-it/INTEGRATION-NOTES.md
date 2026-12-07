# Skills IT integration notes

The repository combines Agent Company OS with the Skills IT workspace. The initial subtree import excluded demos; the user subsequently authorized the full workspace and publication to `main`.

## Layout

- Root roles and workflows remain canonical Agent Company OS content.
- `skills-it/` contains Git-visible source files from the sibling workspace, including the two local demo directories, extension, MCP server, specifications, and historical documentation.
- `workspace-import/skills/` and `workspace-import/qa/` preserve the sibling supplemental roles and QA artifacts without replacing existing root roles.
- Nested `.git` metadata, ignored caches, dependency installations, and local logs are excluded.

## Language and authority

Skill definitions, references, and evaluation prose are translated to English. Historical project documentation may remain Vietnamese. The existing security role is extended with Infisical guidance; no account or live runtime configuration is provisioned.

The user delegated technical gate decisions to the Orchestrator and authorized publication to `main`. Root `AGENTS.md` defines the current policy; historical records describe earlier decisions.
