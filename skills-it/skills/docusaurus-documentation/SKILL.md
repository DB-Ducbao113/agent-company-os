---
name: docusaurus-documentation
description: Build and maintain Docusaurus documentation websites with React, Markdown/MDX, sidebars, routing, versioning, i18n, themes and deployment configuration. Use for docs portals, API and developer documentation websites, migrations to Docusaurus, or existing Docusaurus build/navigation defects. Verify the real static build and page routes before handoff; do not confuse Meta's contributor-only agent instructions with end-user site setup.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Docusaurus Documentation Engineering

## What this skill actually installs

Docusaurus is a **documentation-site framework**, not an executable Agent Skill
from Meta. This Agent Company OS specialist turns official Docusaurus site
workflows into a bounded, verifiable engineering role. The four original Meta
agent guides from `meta/docusaurus/.agents/skills` are archived as
[pinned upstream references](../../../vendor/approved-skill-sources/docusaurus/SOURCE-INDEX.json).
They primarily govern contributors to the **Docusaurus framework monorepo**.
Apply those guides only when the target task is explicitly modifying that
monorepo; do not impose maintainer-only PR, pnpm-catalog or release policy on
unrelated Docusaurus user websites.

## Inputs and ownership

- The approved spec, applicable API/UX contracts, documentation audience,
  language and version policy, hosting URL/base path, repository and intended
  publication target.
- Existing `package.json`, lockfile, `docusaurus.config.*`, `sidebars.*`,
  `docs/`, `src/pages/`, `src/theme/`, `static/`, `i18n/`, build scripts,
  CI workflows and project instructions when present.
- Any Docusaurus version already installed in the target project. Follow its
  version's official documentation; do not upgrade or reinstall packages
  automatically because a different version appears in an example.
- For new React or layout work, the UI/UX owner must supply the approved
  direction; this skill implements the approved docs design within Gate 5.
  Content-only corrections can use the canonical content fast lane instead.

## Select the task path

Read [Docusaurus operating playbook](references/DOCUSAURUS-PLAYBOOK.md).
Only activate the sections that match scope:

1. **Bootstrap:** a user-authorized new docs site or greenfield docs module.
   Current official Docusaurus 3 docs support Node.js 20+, and recommend
   `npx create-docusaurus@latest docs-site classic --typescript` for a new site.
   The command creates a directory; select the intended destination and
   check for existing files before running it.
2. **Existing site:** inspect config and keep the current package manager,
   plugins, docs IDs, internal links, versioned content and deployment base path.
   Make narrow, traceable edits; avoid refactoring unrelated site structure.
3. **Docs content:** author Markdown/MDX with stable IDs, clear metadata,
   heading hierarchy, code blocks and verified source links. Use the existing
   sidebars/metadata conventions; reserve `src/pages` for standalone pages
   without the docs sidebar.
4. **Navigation and branding:** adjust `sidebars.*`, `themeConfig`,
   `navbar`, `footer`, theme tokens and `src/css/custom.css` only within
   the approved scope. For a custom layout, prefer documented theme APIs
   before swizzling. Respect mobile navigation and keyboard accessibility.
5. **Versions and locales:** introduce `versioned_docs`,
   `versioned_sidebars`, `versions.json`, `i18n` or multi-instance docs
   only when the spec requires them. Keep current docs and historical snapshots
   distinct. Docusaurus recommends against needless versioning due to build
   cost and contributor overhead.
6. **Build and publication:** inspect `url`, `baseUrl`, `trailingSlash`
   and `onBrokenLinks` for the actual hosting target. Produce and verify the
   static `build/` output. Live deployment, DNS, GitHub Pages actions or
   external publication remain Gate 8 and require their own authority.

## Execution workflow

1. Read the approved requirement inventory and project conventions. Identify
   whether the target is an existing website, a new documentation site or a
   contribution to the Meta framework repository.
2. Make an inventory: Docusaurus version, Node/package-manager version,
   config, preset/plugins, route IDs, sidebar IDs, docs frontmatter, current
   links, baseUrl, locales and generated pages. Establish a recorded baseline
   (existing build and relevant failures, where runnable).
3. Split the authorized work into incremental pages/config changes; for each,
   record the exact file scope, expected generated route, acceptance conditions,
   and verification command in the assigned developer notes.
4. Produce or update content without losing existing frontmatter IDs, sidebar
   placements, translations, versioned snapshots, link targets or media
   licenses. Do not invent public API details: verify against actual source.
5. Run the project's matching quality commands. Prefer the repository's
   lockfile install process (after reviewing scripts and dependencies), then
   run its `build` script, normally `npm run build` or the matching
   `pnpm/yarn/bun` command. Check the **real** build logs and generated routes.
   A successful command alone does not prove content accuracy or visual QA.
6. Independently inspect affected routes and internal links. Verify
   `url/baseUrl` and asset paths at the intended subpath, sidebar navigation,
   MDX rendering, titles, code highlighting, mobile layout, accessibility,
   search behavior when provided, locale switching and version navigation
   when applicable. State exact environment/screens checked.
7. On errors, reproduce the target behavior from real site inputs, fix the
   owning cause, rebuild and rerun the affected regression suite. Do not
   waive broken links or loosen thresholds just to get a green build.
8. Hand updated code/content, precise build/route evidence, screenshots when
   applicable, affected URL list, remaining unverified items and rollback
   information to Developer/Code Review/QA. Update the Orchestrator's task
   ledger and move to the next ready work unit. Do not mark the parent task
   COMPLETE until all remaining gates and closure are independently verified.

## Separation from Meta's internal contributor skills

The archive includes `code-style`, `dependencies`, `verification`, and
`pull-requests` `UPSTREAM.md` references. Their contribution-specific
requirements (e.g., Docusaurus monorepo pnpm catalogs, maintainer-only PRs,
internal CI workflows) must not be applied to a normal docs site. Their
generally useful principles of readable code and direct reproduction can inform
the assigned work without overriding the user's repo-specific rules.

## Artifacts and acceptance

Produce a scoped documentation change report listing requirement IDs, updated
pages/components/configs, URL/base-path mapping, links/IDs and versions
affected, commands actually executed with exit codes and evidence, rendered
route inspection results, security/privacy/accessibility issues, and the
precise next step. Where a Node runtime or dependencies are unavailable, mark
the build and browser checks **NOT_VERIFIED** and keep dependent gates BLOCKED.

Primary sources: [Docusaurus framework](https://github.com/meta/docusaurus)
(MIT; docs separately CC-BY-4.0) and
[official docs](https://docusaurus.io/docs/installation).
