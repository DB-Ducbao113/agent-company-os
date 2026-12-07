# Gate 2 repository survey evidence

Captured 2026-03-16 after Gate 0 approval. No files were copied or changed in either source project or destination repository.

## Destination

Repository: `E:\Automation-AI-Skills\agent-company-os`
Remote: `https://github.com/DB-Ducbao113/agent-company-os.git`
Current branch: `it-skills`; upstream: `origin/it-skills`.

Observed refs:

```text
origin/HEAD -> origin/main
origin/it-skills
origin/main
```

`git diff --name-status origin/main...origin/it-skills`:

```text
M README.md
```

The branch comparison therefore shows the earlier `it-skills` commit changes only the README; it does not contain the new Skills IT subtree. The destination has no `skills-it/` directory. Existing root directories include `skills/`, `docs/`, `tasks/`, `workflow/`, and other Agent Company OS modules.

Relevant target evidence:

- `AGENTS.md` — user approval is required at every gate; no autonomous push.
- `skills/solution-architect/SKILL.md` and `workflow/gate-checklists.json` — Gate 2 design/checklist requirements.
- `tasks/2026-03-16-skills-it-integration/00-spec-and-routing.md` — approved branch, subtree, and exclusions.

## Source

Repository: `E:\Automation-AI-Skills\skills-it`
Current branch: `master`; no remote is configured.
The source working tree contains local changes and must remain unchanged.

The approved source allowlist is the output of:

```text
git ls-files --cached --others --exclude-standard
```

after excluding paths beginning with:

```text
animejs-site-local/
animejs-fp04rb-local/
```

Result: 491 files, 3,264,237 bytes; largest included file is `docs/workflow/EXECUTION_LOG.md` at 160,417 bytes. Nested `.git`, ignored state, local demos, and workspace sibling `skills/`/`qa/` are excluded.

## Module map

| Category | Scope |
|---|---|
| New | `agent-company-os/skills-it/`: approved source snapshot, with the two excluded local demo directories omitted; add an integration note identifying the snapshot boundary. |
| Modified | No existing Agent Company OS source module. Add only task-scoped entry-point notes if needed to avoid claiming omitted local demos are shipped. |
| Do Not Touch | `main`, existing `skills/`, `docs/`, runtime modules, source `skills-it/` working tree, sibling workspace `skills/` and `qa/`, ignored files, and both excluded local demo directories. |

## Contracts, data, and C4 applicability

- No application API endpoint, data contract, FE/BE interface, database, or live-data migration is added or changed. API contract conventions and FE/BE sign-off are not applicable.
- No running system/container changes; a C4 context/container diagram would misrepresent this repository-content operation.
- The package contract is file-based: source-relative path, SHA-256, file size, and explicit exclusions.

## Main flow and failure flow

1. Main flow: enumerate the source allowlist → copy each path under destination `skills-it/` → compare path inventory, sizes, and SHA-256 → run scoped content/JSON/link checks → request subsequent gate approvals.
2. Copy/hash/size failure: stop before staging or commit; preserve source and destination; report the exact mismatched path and evidence.
3. Authentication/push failure: retain the reviewed local commit only if authorized; do not retry with another branch or alter remote state; report the exact Git error and require the user to restore authorized write access.

## Decisions and ADR assessment

- User decisions recorded in the approved spec: branch `it-skills`, top-level subtree `skills-it/`, no sibling workspace folders, and exclusion of both local demos.
- The import is additive, reversible, and introduces no service/API/data/auth strategy. No hard-to-reverse architecture decision was identified; no ADR is required.
- No Git LFS configuration, repository settings, or deployment behavior will be changed.

## Compliance boundaries

- Developer may add the scoped subtree and task-approved integration notes only; no existing Agent Company OS role or runtime files are to be overwritten.
- Security review is skipped: no authentication mechanism, sensitive-data flow, or endpoint changes are in scope; accidental-secret scanning remains part of QA.
- No included file may exceed 100,000,000 bytes. Third-party local demo assets are excluded.
