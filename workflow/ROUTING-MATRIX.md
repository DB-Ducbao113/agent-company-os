# ROUTING MATRIX — Route to the right roles, and enough of them

**Precedence rule:** when Tool A (the questions) and Tool B (the task types) disagree, the **stricter requirement wins** — a role marked mandatory by either tool is mandatory.

**Module scope (Scope containment law):** routing decides roles; the Routing Decision in the spec (§11) must ALSO name the owning module(s)/domain and the layers explicitly out of scope. A visible symptom does not activate the layer it appears in — evidence about the cause does (symptom ≠ cause).

## Tool A — The 12-question decision tree (the Orchestrator answers these for every task)
| # | Question | If YES → activate |
|---|---|---|
| 1 | Is the business logic ambiguous, open to multiple interpretations, or does it involve money / states / multi-step processes? | BA mandatory |
| 2 | Does it change system structure, the layout system, shared components, routing, or state — or must it comply with an existing architecture/design system? | Architect mandatory, goes first |
| 3 | Will users see or touch the change? | UI/UX mandatory — and Gate 3 runs the demo checkpoint (Design demo law): sample/prototype of the main screens approved before detail design |
| 4 | Is there new or changed server-side logic / APIs? | Architect BE + Developer BE |
| 5 | Does it change the DB (tables/columns/migrations/existing data)? | Architect BE mandatory + Release must include data backup/rollback |
| 6 | Login, permissions, sensitive data, money/payments, file uploads, or API keys? | Security mandatory — no exceptions |
| 7 | Must FE↔BE (or your system ↔ a third party) be joined or re-joined? | Integration mandatory |
| 8 | Will real users use it (not a throwaway prototype)? | QA mandatory (prototype: reduced QA) |
| 9 | Does it go to production / real users? | Release mandatory |
| 10 | Is it a bug fix? | Bugfix branch: QA reproduces first → Developer fixes → QA regression |
| 11 | Content/text/data only, no behavior or layout change? | Fast lane + QA still verifies against the official source |
| 12 | Open creative work (video, 3D, motion, brand)? | UI/UX research first + a prototype approved before production |

**Trigger — AI features:** does the product include AI features that interact with users or generate content? → Security (Gate 4) must apply the AI/LLM checklist, and the spec must include AI disclosure items: users are told they are interacting with AI, and AI-generated content is marked as such. Classify the feature during intake (see the AI rows of the NFR catalog in `skills/orchestrator-intake/references/elicitation-deep-dive.md`): does it consume a third-party model or provide/host one, and is the use case high-risk (e.g. hiring, credit, education)?

## Tool B — Routing by task type
✅ mandatory · ◐ conditional · — skipped (state the reason in the Routing Decision)

| Task type | BA | Arch | UI/UX | Sec | Dev | Integ | QA | Release |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| UI redesign | ◐ if flows change | ✅ FE first | ✅ | ◐ auth/data screens | ✅ FE | ◐ API usage changes | ✅ | ◐ |
| New feature, FE+BE | ✅ | ✅ | ✅ | ◐ Q6 | ✅ | ✅ | ✅ | ✅ |
| FE-only feature (existing API) | ◐ | ◐ FE | ✅ | — | ✅ FE | ◐ | ✅ | ◐ |
| BE/API-only feature | ✅ | ✅ BE | — | ✅ | ✅ BE | ✅ | ✅ | ✅ |
| Bug fix | — | ◐ architectural bug | — | ◐ permission/data bug | ✅ | ◐ | ✅ | ◐ |
| Content/data update | — | — | — | — | ◐ | — | ✅ verify vs source | ◐ |
| Security work | — | ◐ | — | ✅ leads | ◐ | ◐ | ✅ re-test | ◐ |
| Performance optimization | — | ◐ contract/shared architecture | ◐ UI impact | ◐ sensitive telemetry | ✅ actual owner | ◐ | ✅ re-measure specialist evidence | ◐ |
| Prototype/demo | ◐ | — | ✅ | — | ◐ | — | ◐ | — |
| Infrastructure/deploy | — | ◐ | — | ◐ env/secrets | — | ◐ | ◐ smoke | ✅ leads |
| Documentation/report | ◐ | — | — | — | — | — | ◐ check figures | — |

> **Substitution rule (no deadlocks):** when routing skips a role, downstream input tables treat the missing artifact as substituted — the Gate 0 spec stands in for the BA document (see the Orchestrator's condensed-BA rule in `skills/orchestrator-intake/SKILL.md`, Step 7.6), and the release plan stands in for a full QA report on smoke-only routes. The substitution is recorded in STATUS.md. A skipped role's artifact must never deadlock a routed task.

## Web and mobile domain specialists

For performance, incidents, accessibility, and test automation, use the
[web/mobile specialist routing table](../skills-it/docs/workflow/WEB-MOBILE-SPECIALISTS.md).
These roles supplement the selected development, QA, security, and release owners.
Choose browser versus Android/iOS application scope from repository evidence;
route both only when both are affected. Each specialist attaches evidence to the
existing gate and follows worker guards; it does not introduce a parallel gate.

## All domain specialists and tools

Use [UNIFIED-SKILLS.md](UNIFIED-SKILLS.md) and [SKILL-REGISTRY.json](../skills-index/SKILL-REGISTRY.json) to select specialists and tool stages from the complete catalog. The canonical owner retains gate responsibility. Record selected IDs, owner, trigger, prerequisites and evidence destination. Do not dispatch retired roles. For scientific work use independent method review and model validation where applicable; for web/mobile select the affected platform from repository evidence. For Spec Kit select the SDD mode at intake and use the gate mapping in the unified policy.
