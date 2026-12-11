# Docusaurus site engineering playbook

This file contains **original Agent Company OS instructions derived from
official Docusaurus documentation** for users building websites, not a verbatim
copy of Meta's site documentation. Check the target package version and its
matching documentation before running commands.

## 1. Determine existing vs. new site

Existing site: find `package.json`, `docusaurus.config.{js,ts}`,
`sidebars.{js,ts}`, `docs`, `src/pages`, `src/css/custom.css`,
`static`, `i18n`, `versioned_docs`, `versioned_sidebars`,
`versions.json` and the lockfile. Capture local build status before editing.

New site: Node.js >=20 is the documented prerequisite for Docusaurus 3 at
the source revision reviewed. In a clean, authorized destination:

```sh
npx create-docusaurus@latest docs-site classic --typescript
cd docs-site
npm run start
npm run build
```

The `@latest` initializer is only appropriate for *explicitly new* sites.
Existing sites use their lockfile and package manager. Runtime installation
may require Internet and reviewed npm lifecycle scripts. Record exactly what
was installed; don't claim the initializer ran unless the command succeeded.

## 2. Source and navigation

| Surface | Expected contract |
| --- | --- |
| `docs/**/*.md(x)` | Documentation pages, frontmatter IDs and slugs |
| `sidebars.js/ts` | Ordered docs navigation; automatic or explicit sidebar |
| `src/pages/*` | Standalone React/MDX pages outside docs sidebar |
| `src/css/custom.css` | Theme-specific styles and token overrides |
| `docusaurus.config.js/ts` | URL, deployment base, docs preset, navbar, footer, locale settings |
| `static/` | Site assets; links must respect deployed baseUrl |
| `i18n/` | Translated docs/UI content, only if requested |
| `versioned_docs/` and `versioned_sidebars/` | Preserved historical docs, only if enabled |

Keep docs IDs stable when a route has external links. Check `slug`, sidebar
metadata, `routeBasePath` and duplicate route conflicts before renaming.

## 3. Build configuration

For a site hosted at `https://example.com/my-docs/`, use
`url: 'https://example.com'` and `baseUrl: '/my-docs/'`. For root hosting
use `baseUrl: '/'`. Verify the resulting HTML/image URLs in the built site.
Enable a broken-link policy suitable for build-time enforcement rather than
disabling failures to conceal defects. Validate external links separately
when practical; a local Docusaurus build may not validate remote responses.

## 4. Incremental verification matrix

| Change | Verify |
| --- | --- |
| Documentation page | Build succeeds; headings, code, internal links, slug and source facts are correct |
| Sidebar/nav | Target routes resolve, active state and section order match the spec |
| CSS/theme | Expected responsive states, contrast, reduced motion and keyboard focus |
| Versioning | Current and historical routes exist; correct versions appear |
| i18n | Locale routes, translated strings, untranslated fallback and switcher |
| Deployment config | Production path, trailing slash and static asset URLs |
| Plugin/MDX | Build logs, runtime execution and expected component output |

For defect fixes, demonstrate the original failure on a real Docusaurus site
input and the successful result after repair; a unit test using a contrived
internal input alone is not a full reproduction.

## 5. Source links

- [Installation](https://docusaurus.io/docs/installation)
- [Creating pages](https://docusaurus.io/docs/creating-pages)
- [Sidebar](https://docusaurus.io/docs/sidebar)
- [Versioning](https://docusaurus.io/docs/versioning)
- [Internationalization](https://docusaurus.io/docs/i18n/introduction)
- [Deployment](https://docusaurus.io/docs/deployment)

## 6. Meta's repository-only skill archive

The following are original Meta contributor guides, copied with the parent
repo's MIT license and pinned source commit:

| Guide | Use only for tasks on meta/docusaurus itself |
| --- | --- |
| [Code style](../../../../vendor/approved-skill-sources/docusaurus/.agents/skills/code-style/UPSTREAM.md) | Code structure conventions for framework contribution |
| [Dependencies](../../../../vendor/approved-skill-sources/docusaurus/.agents/skills/dependencies/UPSTREAM.md) | Monorepo pnpm catalog dependency maintenance |
| [Pull requests](../../../../vendor/approved-skill-sources/docusaurus/.agents/skills/pull-requests/UPSTREAM.md) | Docusaurus maintainer PR workflow only |
| [Verification](../../../../vendor/approved-skill-sources/docusaurus/.agents/skills/verification/UPSTREAM.md) | Framework reproducibility and platform checks |

The complete source identity and content checksums are in
[SOURCE-INDEX.json](../../../../vendor/approved-skill-sources/docusaurus/SOURCE-INDEX.json).
The sources are reference-only and never grant permissions to publish,
modify the Meta repository, execute scripts, or run unapproved deployment.
