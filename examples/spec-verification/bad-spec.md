# SPEC: Fix checkout — v1 | Date: 2026-11-22 | Status: DRAFT / APPROVED (Gate 0)

> This example is a BAD spec: every section heading is present, so it looks
> complete — but the content is vague, unmeasurable, unscoped, and leaves an
> unowned open item. `scripts/verify-spec.py` rejects it on several grounds.

## 0. Original request (verbatim)
"Customers say the total at checkout is sometimes higher than the cart showed. Fix it."

## 1. Confirmed playback
We will fix the checkout total problem.

## 2. Problem & Goal (WHY)
The checkout total is wrong sometimes and that is bad for customers.

## 3. Users & Context (WHO / WHERE)
Customers.

## 4. Scope
### 4.1 In scope
- Checkout.
### 4.2 Out of scope (mandatory)
- Everything else is out of scope.
### 4.3 Invariants (must not break)
- Nothing important should break.

## 5. Functional requirements
The system should calculate the discount properly so the total is right.

## 6. Non-functional requirements
Should stay fast and secure.

## 7. References & anti-references
The current app.

## 8. Success criteria (measurable)
Users are happy with the result and the total looks correct.

## 9. Clarifications
None needed.

## 10. Assumptions & open items
- [TBC] Whether fixed-amount codes are also affected.

## 11. ROUTING DECISION
| Order | Role | Mandatory / Conditional / Skipped | Reason | Input → Output |
|---|---|---|---|---|
| 1 | Developer | Mandatory | Fix it | Spec → code |
| 2 | UI/UX | Mandatory | The problem shows on the checkout screen | Spec → design check |
| 3 | QA | Mandatory | Test it | Code → verdict |

## 12. REQUIREMENT INVENTORY & SOURCE COVERAGE
Coverage result: Segments: 4 · Mapped: 2 · Unmapped: 2

## 13. Roadmap
Single phase.
