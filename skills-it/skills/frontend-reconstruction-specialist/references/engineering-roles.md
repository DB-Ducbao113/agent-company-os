# Using job descriptions to establish engineering scope

## Compared job-description examples

| Company and role | Responsibilities in the description |
| --- | --- |
| GitLab, Frontend Engineer | Browser platform, semantic HTML, CSS, JavaScript, frameworks, automated tests, Git, code review, performance diagnosis. [GitLab](https://handbook.gitlab.com/job-description-library/engineering/development/frontend/) |
| Stripe, Frontend Engineer UI Platform | Reusable components, UI APIs, design systems, accessibility, responsive behavior, i18n, performance, tests, documentation, rollout. [Stripe](https://stripe.com/careers/listing/frontend-engineer-ui-platform/8226890) |
| Stripe, Backend Engineer UI Platform | Dashboard/mobile APIs and GraphQL, data, reliability, observability, migrations, operations. [Stripe](https://stripe.com/careers/listing/backend-engineer-ui-platform/8212319) |
| Cloudflare, Distributed Systems Engineer Data Platform | Data ingestion/storage/query, APIs, query performance, integrity, retry/idempotency, SLOs, monitoring, and incident handling at the described scale. [Cloudflare](https://job-boards.greenhouse.io/cloudflare/jobs/7462801) |
| Amazon, Software Development Engineer AWS | Design, implement, test, deploy, and maintain software; measure quality with data, review code, coordinate deployment, document, and operate according to team needs. [Amazon](https://www.amazon.jobs/en/jobs/10607584/software-development-engineer-aws) |

These team/seniority-specific examples suggest tasks to clarify and verify. Frontend and backend are software-engineering specialties. A Software Engineer title may describe another specialty or cross-layer ownership, depending on the product. For new descriptions, extract delivery verbs, owned systems, quality standards, operational expectations, and failure scenarios. Record tools/languages exactly as attributed to that role.

## Turn requirements into acceptance criteria

| Scope | Questions and checks |
| --- | --- |
| Frontend | Flows, semantics, design system; JS/TS runtime, state, routing, data/APIs, loading/empty/error states, responsive behavior, keyboard/touch, motion/reduced motion. Check performance and real flows on relevant devices. |
| Backend | API contracts, data models/permissions, validation, multi-step transactions, errors/retries. Select consistency/concurrency/cache/migration checks from plausible failure modes. Explain observability and operation at the assigned scale. |
| Software lifecycle | Clarify acceptance, dependencies, compatibility. Deliver maintainable design/code, main/error/regression checks, and reviewable changes. Where runtime environments are in scope, document appropriate build/deploy, logs/metrics, and recovery. |

**Video-review submission example.** Frontend shows progress, supports cancellation/retry, preserves focus, and provides readable status. Backend owns upload contracts, viewing permissions, job state, and safe retries after a request reaches the server. Verify the flow from upload until an authorized reviewer opens the result, including failure paths and deployment scope.
