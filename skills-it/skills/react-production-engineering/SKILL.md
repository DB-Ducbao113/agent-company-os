---
name: react-production-engineering
description: Implement and optimize React/Next.js production frontends using Vercel Engineering's official performance, composition and web UI guidance. Use for React render architecture, Next.js data boundaries, hydration, bundle reduction, caching, interaction correctness, measurable frontend optimization and accessible production handoff.
---

> Agent Company OS unified policy: this is a specialist owned by `developer` (Gate 5). Follow the root [AGENTS.md](../../../AGENTS.md) and [unified workflow](../../../workflow/UNIFIED-SKILLS.md). The core owner and Orchestrator retain gate authority. Use this capability only within the routed scope; do not start a second workflow, approve a gate, or publish independently.

# React and Next.js Production Engineering

## Selective use

Select only when the assigned implementation is actually React or Next.js
and benefits from specialized rendering/performance architecture. For a
non-React frontend use the appropriate existing developer specialist. The
architecture and design system remain those approved by prior gates; do
not replace a working stack solely because Vercel publishes a new pattern.

## Execution

1. Inspect project React/Next.js version, router, SSR/RSC/client boundaries,
   data/cache strategy, build tooling, UI patterns and performance targets.
   Use the version's actual framework behavior, not assumptions from a newer
   release or generic benchmark.
2. Read [Vercel React Best Practices](https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/SKILL.md)
   and [composition guidance](https://github.com/vercel-labs/agent-skills/tree/main/skills/composition-patterns)
   for scope-specific trade-offs. The source is cataloged with a pinned
   SHA but was **not redistributed** without a confirmed repository-level
   license. Check the current official version before applying a pattern.
3. Identify runtime ownership: server, browser, edge and build-time code.
   Preserve privacy of server secrets and protect event handlers, generated
   HTML and cache keys against tenant leakage. Prefer explicit data
   boundaries over implicit hydration behavior.
4. Establish a measured baseline with the target browser, viewport, route
   and network/CPU profile. Capture bundle sizes, route waterfalls, LCP,
   INP, CLS and user flows where measurable. A code diff or synthetic score
   does not prove a user-perceived improvement.
5. Implement small vertical slices: accessible components, stable semantic
   DOM, data-fetch ownership, error/loading/empty/success states, focus,
   keyboard navigation, reduced motion and responsive behavior.
6. For optimizations, address observed bottlenecks: unnecessary client
   bundles, waterfalls, repeated computation, hydration mismatches and
   improperly scoped caches. Maintain correctness and avoid introducing
   brittle cache/state invalidation. Benchmark the same scenarios before
   and after, documenting noise and measurement limits.
7. Run project unit/type/lint/build checks and actual route/browser tests.
   Confirm no regressions in accessibility, focus, mobile layout,
   navigation or security-sensitive data boundaries. Route a separate,
   independent performance/browser audit to the existing QA specialists.

## Handoff

Provide component and route diffs, versioned measurement methodology,
before/after evidence, pass/fail matrix, user-facing states and
unverified platform limitations. Release remains dependent on the
normal Code Review, Integration, QA and Gate 8 checks.

Source: [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills),
see [pinned catalog](../../../skills-index/OFFICIAL-SOURCE-CATALOG.json).
