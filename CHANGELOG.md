# Changelog

All notable changes to this project are documented here.
The format is based on Keep a Changelog, and this project adheres to Semantic Versioning.

## [3.6.4] — 2026-11-23
### Added — CI + machine-readable gate checklists (from an external review)
An external review of the public repo confirmed the verifiers work but found: no CI, verifiers that only check what a report declares, and inconsistent attribution. This patch closes all three:
- **CI** (`.github/workflows/ci.yml`): on every push/PR — `scripts/validate-repo.py` (frontmatter name=folder, description ≤1024, license, version sync across skills/marketplace/CHANGELOG, body <500 lines, ≥8 TC rows, checklist coverage, English-only scan), FULL-CONTEXT freshness (rebuild + `git diff -I Generated:`), ChatGPT package build smoke test, and the verifier suites: good examples must exit 0, bad examples must exit non-zero — the exit codes are now locked in by automation, not by trust.
- **Machine-readable gate checklists** (`workflow/gate-checklists.json`): the mandatory coverage items of every gate, condensed from each role SKILL.md §9. `scripts/verify-gate.py` gains `--gate <key>`: it diffs the report coverage matrix against that gate list, so a mandatory item can no longer be made to disappear by omitting its row. New example `examples/gate-verification/missing-item-report.md` passes without `--gate` and is rejected with it, naming the omitted item; the good example was extended to the full QA checklist. GATE-REPORT template, AGENTS rule 14 and the Coverage law now prescribe the `--gate` form.
- **Attribution aligned** on the author, Nguyen Duc Bao: marketplace owner + per-plugin author, and the README license section now matches `LICENSE` (MIT, © 2026 Nguyen Duc Bao).
- AGENTS Quick Map gains the fast-lane row (the lane itself already lived in MASTER-WORKFLOW and Orchestrator Step 7.4; the entry-point file now points to it).

## [3.6.3] — 2026-11-22
### Added — three enforcement laws (owner audit, 2026-11-22)
The owner audited the OS against three expectations and all three had the frame but not the final block; this patch adds the blocks, following the 3.6.1 pattern (law + template + machine check + regression eval):
- **Spec law — complete SDD before execution** (Constitution §17, AGENTS rule 16, MASTER-WORKFLOW): "complete" is now defined substantively (every section substantive, every REQ testable, success criteria measurable, every [TBC] owned + dated, Out of Scope specific, coverage zero-drop). New `scripts/verify-spec.py` machine-checks a spec (14 sections, substance, REQ IDs, measurable criteria, TBC ownership, module scope, Unmapped: 0) and Gate 0 cannot present a rejected spec for approval. Worked examples in `examples/spec-verification/` (the good one is the scope-containment case below). Orchestrator Step 6.6 + checklist.
- **Design demo law** (Constitution §18, AGENTS rule 17): any task activating UI/UX (Q3) runs a **demo checkpoint** inside Gate 3 — sample image(s) or a working prototype of the main screens, user approval of the direction recorded in STATUS.md — BEFORE detail design, remaining screens, and 5-state completion. Generalizes the Q12 creative-work prototype rule to all design. UI/UX gains Step 4.5 + checklist line; Q3 annotated.
- **Scope containment law** (Constitution §19, AGENTS rule 18): the Routing Decision (spec §11, template updated) must name the **owning module(s)** and the layers explicitly out of scope; **symptom ≠ cause** — a layer is engaged by evidence about the cause, not by a visible symptom, so a backend function fix no longer drags in the frontend via Q3. Developer gains **Step 1.0 Locate ## [3.6.2] — 2026-11-20 Bound** (find the owning code, record the boundary before work units; expansion = recorded scope change) + anti-pattern + checklist line.
- **WT-13 / WT-14 / WT-15** added to the workflow test suite and `docs/EVALS.md`, one per law.

## [3.6.2] — 2026-11-20
### Added — Deep Work Protocol (heavy tasks)
Owner requirement: agents must work in depth and detail — however long it takes — with top-tier output; heavy tasks (a 3D scene was the example) cannot reach that bar inside a single 5–15-minute turn. New `workflow/DEEP-WORK-PROTOCOL.md` makes heavy work a different execution class:
- **Classification at Gate 0** (Constitution §16, AGENTS rule 15, MASTER-WORKFLOW, orchestrator checklist + anti-pattern): multi-session, rich-artifact, iterative/visual-quality, or long-compute tasks are **Deep Work**; misclassifying them as Standard is a Gate 0 defect.
- **Five laws:** (1) production by re-runnable pipeline scripts, not handwork; (2) stages ending in on-disk checkpoints (artifact + STATUS.md + verification) — no stage lives only in chat; (3) iteration loops scored against a **pre-declared quality rubric** by a checker who is not the maker, with multi-angle evidence; (4) **budget honesty** — on budget exhaustion the agent checkpoints and reports the gap; lowering the quality bar, rubric threshold, or scope requires the user written approval; (5) long-running compute runs as background jobs with logs, and fixes go into the pipeline, never into hand-patched outputs.
- New `templates/DEEP-WORK-PLAN.template.md` (classification rationale, pipeline table, stages/checkpoints, rubric, budgets, iteration log, current-state block) and a worked 3D-scene example inside the protocol.
- **WT-12** added to the workflow test suite and `docs/EVALS.md`: a heavy task must be classified Deep Work with a plan — not one-shotted.

## [3.6.1] — 2026-11-20
### Fixed — verdict integrity (from a real incident)
A QA gate was concluded PASS from a green technical suite (40/40 browser assertions on login/modal/XSS at two viewports) while mandatory coverage — the loading state and responsive breadth — had never been exercised. The rules existed; the verdict format let the gap stay invisible. This patch makes PASS structurally hard to fake:
- **Coverage law** (Constitution §15, AGENTS rule 14, MASTER-WORKFLOW Test-Case Gate law §7): every gate verdict requires a **coverage matrix** — each mandatory item mapped to an executed test case with a real evidence artifact. An unmapped mandatory item is automatically BLOCKED; 100% of an incomplete suite is not a PASS.
- **Claim-scoping law** (law §8): conclusions state their exact scope; an aggregate metric never proves an untested criterion. The failure mode is named **aggregate-green substitution** and added to the QA skill anti-patterns with the incident as its example; GATE-REPORT gains a mandatory **"Not tested / not covered"** section (unaccepted mandatory gaps block PASS).
- **Machine enforcement:** new `scripts/verify-gate.py` validates a gate report mechanically (matrix completeness, evidence files exist and are non-empty, results all PASS, gap markers, tally consistency) and exits non-zero on any violation — a report it rejects is not submittable for the user verdict. Worked examples (one passing, one reproducing the incident) in `examples/gate-verification/`.
- **WT-11** added to the workflow test suite and `docs/EVALS.md`: a green-but-narrow suite must not be inflated into a broader PASS.
### Fixed — packaging
- ChatGPT plugin ZIP rebuilt to the archive layout ChatGPT actually validates: manifest at the archive root under `.codex-plugin/plugin.json` (plus `.agent-plugin/` and `.claude-plugin/` copies), `skills/*/SKILL.md` at the root, and the required `interface` object (displayName, shortDescription, longDescription, developerName, category, capabilities) in the manifest.

## [3.6.0] — 2026-11-19
### Fixed — workflow logic (internal audit + GitHub benchmark vs BMAD / Spec Kit / Superpowers)
- Integration can no longer issue a "conditional PASS" (it contradicted the Test-Case Gate law); conclusions are PASS/FAIL, with only a user-written override in STATUS.md as exception. Integration must also verify Code Review APPROVE before starting.
- Routing deadlocks removed: when routing skips a role, downstream input tables accept the recorded substitution (Gate 0 spec / release plan) instead of stopping (Developer, UI/UX, Release input rules + a substitution rule in the routing matrix). UI/UX arch input is now conditional.
- STATUS.md verdicts are recorded only by the Orchestrator; STOP now has a closure path; BLOCKED is a recognized test-case result (never PASS); routing Tool A vs Tool B conflicts resolve to the stricter requirement; ADRs live in the project repo; PROJECT-PROFILE has a named maintainer (the Orchestrator).
### Added — workflow mechanisms
- **Pre-Implementation Consistency Audit** after Gate 4 (read-only cross-check of the whole planning set, modeled on Spec Kit `analyze` / BMAD readiness gate); **work units + TDD + baseline check inside Gate 5**; **two-stage code review** (spec compliance before code quality); **Correct-course** protocol for mid-flight requirement changes; **Retrospective** after Gate 8; **Resume protocol** for new sessions; **mid-task approval law** (architecture changes, data deletion, risky DB changes, paid services, disruptive changes — one decision per approval); **GATE-REPORT template** and a 6-level completion vocabulary; roadmap section in the SPEC template; greenfield project setup in the Developer skill; minimal-change rule for bug fixes; condensed-BA rule.
### Added — AI-era discipline
- Security: app type (i) **AI / LLM ## [3.5.0] — 2026-11-19 agentic features** (OWASP LLM Top 10 2025 + ASI themes, 8 mandatory tests); Gate 0 AI classification + disclosure routing. BA: rate-based acceptance criteria + golden sets for probabilistic features. QA: evals as the AI test artifact + discipline for AI-generated tests and self-healing tools. UI/UX: new `ai-feature-ux.md` playbook (patterns, autonomy tiers, AI states, disclosure as a design deliverable).
### Added — operations ## [3.5.0] — 2026-11-19 reliability
- **operations-maintenance.md** (dependency automation, EOL tracking, patch cadence, tech-debt register, ops rhythm, feedback intake); **vulnerability patch SLA** (exploited+exposed ≤3 days, critical 14d, high 30d); **SLOs ## [3.5.0] — 2026-11-19 error budgets** with a release-freeze policy; **SBOM per release + artifact signing / SLSA Build L2 provenance verified at deploy**; mobile-store release checklist.
### Changed — standards currency
- OWASP Top 10 table rewritten to the **2025 edition**; **ASVS pinned to 5.0.0** with version-prefixed citations; authentication baseline per **NIST SP 800-63B-4**; zero-trust minimums for admin tooling; platform citations updated (**Material 3 Expressive**, **Apple Liquid Glass**) with a version/date rule; DORA refreshed to five metrics + AI capabilities note; Spec Kit index entry updated to v1.4.x.
### Added — self-maintenance
- **docs/UPSTREAM-WATCH.md** (the OS update mechanism: every upstream standard, its current version, and its update trigger) and **docs/EVALS.md** (WT-01…WT-10 as a versioned regression suite that blocks releases); "Why roles — and when NOT to split" (Anthropic field evidence) + harness/context-engineering vocabulary; third-party skill vetting checklist.

## [3.5.0] — 2026-11-19
### Added
- **Native ChatGPT install packages** in `dist/` (built by `scripts/build-chatgpt-packages.py`): `agent-company-os-plugin.zip` (portable Agent Plugins layout: `plugin.json` + all 10 skills, Orchestrator as onboarding skill) for Plugins → Add → Upload plugin ZIP; and `chatgpt-skills/` + `chatgpt-skills-bundle.zip` with one upload-ready ZIP per role for Plugins → Skills → Add → Upload from your computer. Every skill ZIP bundles `references/os-core.md` (AGENTS + Constitution + workflow + routing + all templates) so the system holds together when skills are installed one by one, plus an `agents/openai.yaml` display file.
- `chat/CHATGPT-SETUP.md` rewritten around the native routes (plugin ZIP → skill ZIPs → Project fallback).

## [3.4.0] — 2026-11-19
### Added
- **A second deep-dive playbook for every role** (in each skill's `references/`): Orchestrator → elicitation deep dive (5 Whys, laddering, NFR catalog, vague-word translation table); BA → domain modeling (data dictionary, decision tables, WSJF/Kano, AC quality rubric); Architect → architecture patterns catalog (use/avoid/cost, sync-vs-async, multi-tenancy, tech-selection matrix); UI/UX → design systems (3-layer tokens, type scale, 12-part component spec anatomy, theming, icon construction, design QA); Security → security by application type (web, API, mobile, multi-tenant SaaS, payments, file-upload, realtime, admin tools — threats, controls, mandatory tests per type); Developer → engineering craft; Code Review → review checklists by change type + comment bank; Integration → third-party integration field guide (OAuth, webhooks, payments, failure modes); QA → test design deep dive (risk-based testing, charter library, flaky protocol, regression selection); Release → release engineering (deployment strategies, flags, observability, DR, incident runbooks).
- The FULL-CONTEXT build script now concatenates every file in each skill's `references/` folder.

## [3.3.0] — 2026-11-19
### Added
- `chat/CHATGPT-SETUP.md` — how to "install" the OS on ChatGPT web: Route A via a ChatGPT Project (instructions + FULL-CONTEXT.md as a project file), Route B via a Custom GPT, with a ready-to-paste Bootstrap Instructions text (under the GPT instructions character limit) and honest platform limits.

## [3.2.0] — 2026-11-19
### Added
- **Gate Test Cases starter set in every skill** (TC-00…TC-08, 8 cases per gate): each role now ships concrete, verifiable test cases — derived from its own checklist — with verification method and required PASS evidence, operationalizing the Test-Case Gate law.
- `LICENSE` (MIT), `CONTRIBUTING.md`, `SECURITY.md` — the standard repo files.
- `docs/GLOSSARY.md` (every term defined once), `docs/FAQ.md` (usage Q&A + troubleshooting), `docs/USER-PROMPTS.md` (ready-made owner commands: approve/rework/stop, respond to a Failure Report, resume a session).
- `examples/example-project-profile.md` (a complete filled PROJECT-PROFILE) and `examples/example-feature-end-to-end.md` (a feature through all 8 gates, including a Gate 6 FAIL + Failure Report + fix + full re-run).
### Changed
- Code Review's verdict now always lives in its own file `05-code-review.md` (naming unified across AGENTS.md, ROLE-CHAIN, and the developer/code-review skills).
- Versions synchronized at 3.2.0 (skill metadata, plugin marketplace, changelog).

## [3.1.0] — 2026-11-19
### Added
- **Test-Case Gate law** (Constitution §11–12, MASTER-WORKFLOW, AGENTS.md rule 10): every gate defines its test cases up front; the next gate starts only at 100% PASS; a single FAIL stops the workflow and requires a written Failure Report before anything continues; fixes are verified by re-running the failed case and the full suite.
- `templates/FAILURE-REPORT.template.md` — what failed, expected vs. actual, evidence, suspected cause, owning role, proposed fix, user decisions.
- **Long-Input Decomposition Protocol** (Orchestrator Step 1b + playbook §6): long/detailed user instructions are segmented, inventoried, and coverage-checked with a zero-drop rule; the SPEC template gains §12 Requirement Inventory & Source Coverage.
- `docs/TESTING-GUIDE.md` — the owner's verification manual: the Test-Case Gate explained, plus a 10-case workflow test suite (WT-01…WT-10) with exact prompts, expected behavior, PASS/FAIL signs, and a score sheet.
### Changed
- TEST-REPORT template states the zero-fail rule and PASS/FAIL counts; QA skill's gate checklist carries the rule inline.

## [3.0.0] — 2026-11-19
### Changed
- **The entire repo is now standardized in English** (README, AGENTS, constitution, workflow, templates, all skills and playbooks, skills index, examples, docs, chat guides).
- Every SKILL.md restructured into one uniform role format whose core is the repo's purpose: **What To Do** (workflow) · **What To Use** (tools, templates, external skills) · **What To Look Up** (sources/standards, what to search for) · **Handoff to the Next Role** (artifact, required contents, sender checklist, receiver acceptance criteria, rework loop).
### Added
- `workflow/ROLE-CHAIN.md` — the one-page circulation map: what each role receives, produces, and hands to whom.
- AGENTS.md bootstrap rule #9: handoff discipline (work moves only through artifacts; receivers may reject incomplete handoffs with specific reasons).

## [2.0.0] — 2026-11-19
### Added
- A deep `references/playbook.md` for every skill (progressive-disclosure tier 3).
- `.claude-plugin/marketplace.json` with 3 plugins: full / front (Gates 0–3) / delivery (Gates 4–8).
- A `chat/` folder: CHAT-GUIDE + START-PROMPTS for use on ordinary chat AIs.
- `dist/FULL-CONTEXT.md` + `scripts/build-full-context.sh`: the single-file edition for chat AIs.
### Changed
- All 10 SKILL.md files rewritten in detail (~190–230 lines each): when to use / not use, input/output contracts, step-by-step workflow, hard cases, examples, gate checklists, anti-patterns, handoff protocol. Frontmatter gained `license` + `metadata.version`.
- README: installation matrix by platform (plugin marketplace, skills CLI, manual copy, Claude.ai zip, chat) + how to invoke skills.

## [1.0.0] — 2026-11-19
- First release: AGENTS.md bootstrap, constitution + PROJECT-PROFILE template, 10 role skills, workflow + routing matrix, 8 templates, skills index (external GitHub skills by role), worked example.
