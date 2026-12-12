---
name: graphify-codebase
description: Build and query a local, persistent code knowledge graph so agents can find symbols, imports, callers, dependency paths, subsystem boundaries, and change impact without scanning the entire repository. Use for onboarding, code navigation, architecture inspection, refactoring, debugging, and impact analysis in an existing codebase.
---

> Agent Company OS unified policy: this is a specialist owned by `solution-architect` (Gate 2). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# Graphify — Codebase Knowledge Graph

## Objective and ownership

Provide a **query-first, source-verifiable map** of a particular repository. The graph is a navigation index, **not** a substitute for reading the small set of actual source files involved in a change, running tests, or following mandatory Agent Company OS skill discovery, approved specs and gate evidence. This specialist contributes architecture/navigation evidence; other roles may **reuse the resulting graph as read-only context** without creating an extra worker or bypassing the Orchestrator.

Upstream: [Graphify Labs / graphify](https://github.com/Graphify-Labs/graphify). The official Python distribution is `graphifyy` (**two y characters**); its executable is `graphify`. Use pinned, locally installed code-only Graphify by default. Do not automatically install external third-party skills, invoke Graphify's cloud service, enable LLM backends, install hooks, edit user global agent instructions, or transmit private source. External upgrades and semantic indexing require a separate supply-chain and data-handling review.

## How to use — target repository matters

Commands run from the **Agent Company OS repository root**, but `--repo` points to the **actual source repository** being analyzed. Never assume the orchestration repository is the application being changed. For example, to map a Flutter app, set `--repo` to the actual Flutter repository checkout, not this skill directory.

```bash
# One-time, code-only map (repository is read, output stays in its graphify-out/)
python3 scripts/graphify-codebase.py --repo /absolute/path/to/project build

# Agent session start: check/reuse the persisted graph (build/update only when needed)
python3 scripts/graphify-codebase.py --repo /absolute/path/to/project status
python3 scripts/graphify-codebase.py --repo /absolute/path/to/project query "Which files implement session persistence?"

# Narrow explanation and dependency tracing
python3 scripts/graphify-codebase.py --repo /absolute/path/to/project explain "WorkoutRepository"
python3 scripts/graphify-codebase.py --repo /absolute/path/to/project path "TrackingService" "WorkoutRepository"
python3 scripts/graphify-codebase.py --repo /absolute/path/to/project callers "WorkoutRepository"
python3 scripts/graphify-codebase.py --repo /absolute/path/to/project affected "WorkoutRepository"
python3 scripts/graphify-codebase.py --repo /absolute/path/to/project def "WorkoutRepository"

# Explicit incremental refresh after a branch switch, rebase, pull, or major edits
python3 scripts/graphify-codebase.py --repo /absolute/path/to/project update
```

The helper locates the installed CLI on `PATH` or in this repository's `.venv/graphify-venv/`. For a new machine, use **Python 3.11.5–3.14** and install the verified pinned version:

```bash
python3.11 -m venv .venv/graphify-venv
.venv/graphify-venv/bin/python -m pip install 'graphifyy[sql,r]==0.9.129'
```

SQL and R extras cover database schemas and optional R source analysis; they do not enable semantic LLM extraction. The installed binary is local to the tool environment; the graph artifacts are local to the target repository. Do not use the similarly named unrelated PyPI `graphify` package.

## Required agent procedure

1. Identify the authorized repository and checkout. Resolve Git worktree boundaries; never cross into another repo or private sibling by guessing. Check `status`, including map existence and freshness. If missing, run `build`; if stale, use `update`. Source edits and branch changes invalidate affected graph evidence. A graph from a different checkout, branch, or root is not authoritative.
2. **Query the graph before broad search:** use `query` for the smallest relevant subgraph; `explain` for direct neighbors; `def` and `outline` for file:line lookups; `callers`, `callees`, `importers`, `affected` and `tests` for impact analysis; `path` or `chain` for dependency chains; `cycles` for import-cycle checks. Read `graphify-out/GRAPH_REPORT.md` only for broad architecture work, not on every task. Open `graphify-out/graph.html` for human visual navigation; `graphify-out/graph.json` is the machine-readable index. Above 5,000 nodes, Graphify's HTML may show an **aggregated community view** rather than every symbol; the JSON and scoped CLI queries retain detailed nodes.
3. Select the few returned source files and verify their **current bytes**. Graph edges may be inferred, ambiguous or absent; `EXTRACTED` and `INFERRED` are different confidence levels. Confirm the actual declarations, callers and tests before changing behavior. Do not interpret a missing graph edge as proof that a dependency is absent.
4. For refactors, record the affected symbols, upstream callers, downstream dependencies and tests. If query misses a needed file, fall back to targeted `rg`/file reads, then refresh the graph as appropriate. Never block necessary direct reading just to preserve a token-saving metric.
5. After edits, refresh the graph before citing it as new impact evidence. Validation still requires the real test suite, spec coverage, code review and applicable workflow gates; an HTML diagram is not functional verification.

## Safety and output policy

- Default to **offline AST / `--code-only`**. The helper enforces `GRAPHIFY_BACKEND=none` and disables query logs. Docs, images, PDFs and other semantic inputs are intentionally skipped. A future opt-in semantic pass needs authorization and explicit provider/data handling.
- Do not parse `.env`, secrets, private keys, credentials, generated files, dependency caches or device data; maintain `.graphifyignore` for project-specific sensitive paths. The graph itself may expose symbols and paths: keep `graphify-out/` ignored and local unless publication is separately authorized.
- Keep graph files and disposable caches distinct from source and test artifacts. Do not delete unrelated QA evidence or modify original project behavior. For multi-worktree projects, each checkout owns its own graph.
- On missing CLI, incompatible Python, failed indexing, corrupt graph or ambiguous graph result, report the exact blocker and use scoped source search. Never claim a complete code graph or guaranteed token reduction without measurement.

## Evidence and handoff

Record repository absolute path, branch/commit/worktree, Graphify CLI version, graph generation time, graph file path, build/update exit code, representative query output, relevant verified source paths, and known omissions. Handoff only the relevant subgraph and source references to the actual code owner; do not dump the entire repository or entire `graph.json` into agent context.
