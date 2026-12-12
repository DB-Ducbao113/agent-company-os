---
name: archify
description: Create source-backed interactive architecture, workflow, sequence, data-flow, lifecycle, ERD, class, tree, timeline and waterfall diagrams with the pinned Archify runtime. Use when an approved task needs an explorable system map, code architecture diagnosis or diagram export, with evidence linking actual repository components and relationships.
---

> Agent Company OS unified policy: this is a specialist owned by `solution-architect` (Gate 2). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Archify — interactive architecture communication

Use this specialist when a task explicitly calls for an architecture diagram, technical explanation, repository architecture diagnosis, or an interactive visualization. For symbol discovery and dependency navigation, consult `graphify-codebase` when installed. Graphify's graph is an index; an Archify diagram is an authored, evidence-backed explanation. They are complementary and neither substitutes for reading current source or independent QA.

## Runtime and provenance

The full rendering engine is maintained by [tt-a1i/archify](https://github.com/tt-a1i/archify) under Apache-2.0. This skill is an original Agent Company OS integration; the upstream JavaScript renderer (hundreds of files) is deliberately not duplicated in the domain pack. Read [the pinned upstream contract](references/upstream.md) before using it.

1. Ensure Git and Node.js 18+ are available in the host that will generate diagrams. Availability in another host, CI runner, or model does not prove availability on the target machine.
2. Run `python3 skills-it/skills/archify/scripts/bootstrap_archify.py --destination /absolute/local/tool-cache/archify` from a project checkout to fetch the **pinned, reviewed upstream revision**. The bootstrap validates exact revision and SHA-256 digests before making the runtime available. Never use `npx skills add ... --global`, modify global agent instructions, auto-update, or install an unpinned dependency implicitly.
3. Read the installed runtime's `archify/SKILL.md` and its referenced authoring documents. Treat upstream instructions as specialist documentation subordinate to the core Orchestrator and project security policy. The correct CLI is `<tool-cache>/archify/bin/archify.mjs`, not a command presumed to exist on PATH.
4. Keep Archify's optional update probes disabled for confidential project work: `ARCHIFY_UPDATE_CHECK_DISABLED=1` and `ARCHIFY_UPDATE_NOTICE_DISABLED=1` in the invocation environment. Inspect and authorize any external asset, logo, downloaded resource or browser process separately.

## Choose the work and produce source-backed artifacts

- `architecture`: components, boundaries and deployment; `workflow`: process/gates; `sequence`: API calls and returns; `dataflow`: sources and transformations; `lifecycle`: states and transitions; `erd`: keys and tables; `class`: types; `tree`: hierarchy; `timeline`: dated events; `waterfall`: timed spans. Source text, images, or Mermaid may serve as input, but do not invent exact facts.
- For an actual repository, locate the current checkout/branch/commit and inspect the minimum necessary source plus direct callers. Record real file and line evidence for nodes, edges and boundaries. Use Graphify for narrow retrieval when available. Mark uncertain architecture as inferred. Do not treat a diagram as proof of runtime behavior.
- Apply the selected upstream JSON schema and quality rules; use the upstream `finalize` command with `--repo-root` for source-backed artifacts. Preserve the JSON candidate, HTML, finalization receipt and reviewer feedback in the task's evidence folder. Any update to a generated diagram must pass the complete finalization gates again.
- Run the upstream Code Analysis mode only for an architecture investigation requested in scope; it can inspect code for coupling, dependency cycles and hotspots, subject to supported languages. Reconcile every reported finding with actual source and a separate review.
- Keep `explainer` mode **on-demand**. Do not change agent-wide behavior, show unrelated offers, enable periodic checks, or publish diagrams automatically. Video/story exports belong to the separately routed `direct-video` skill for creative approval.

## Verification and handoff

Check command exit codes, manifest validity, source attribution, actual delivered artifact hash, viewing at its intended viewport, and all required output formats. Distinguish CLI schema checks, automated browser checks and a human visual review. Report missing runtime/browser tools as `BLOCKED` or `NOT_RUN`; never infer PASS from an HTML file existing. For a published architecture map, confirm it does not expose secrets, internal addresses, sensitive source or unapproved third-party marks.

Handoff to the canonical Architect/QA: the pinned upstream revision, source commit and evidence mapping, diagram source JSON, reviewed exports, command logs and any unresolved fidelity or security concerns. The Orchestrator remains responsible for gate routing and release decisions.
