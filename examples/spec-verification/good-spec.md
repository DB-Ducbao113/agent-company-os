# SPEC: Fix wrong discount total at checkout — v1 | Date: 2026-11-22 | Status: APPROVED (Gate 0)

## 0. Original request (verbatim)
"Customers say the total at checkout is sometimes higher than the cart showed. Fix it."

## 1. Confirmed playback
The order total computed at checkout can exceed the cart total when a percentage discount code is applied. The user confirmed this playback on 2026-11-22.

## 2. Problem & Goal (WHY)
Charging more than the displayed cart total breaks trust and creates refund requests. Goal: the checkout total always equals the cart total for the same items and discount code.

## 3. Users & Context (WHO / WHERE)
Signed-in customers checking out on web and mobile web, using percentage discount codes.

## 4. Scope
### 4.1 In scope
- The discount calculation in the checkout total computation.
### 4.2 Out of scope (mandatory)
- The cart page display (verified correct — it is the reference behavior).
- Tax calculation and shipping fees (unchanged, separately tested).
- The frontend checkout screen (no UI change; the symptom is visible there, the cause is not).
### 4.3 Invariants (must not break)
- Orders already placed keep their recorded totals.
- Fixed-amount discount codes keep working exactly as today.

## 5. Functional requirements
- REQ-01: WHEN a percentage discount code is applied THEN THE SYSTEM SHALL compute the discounted total by rounding once, at the final total, never per line item.
- REQ-02: WHEN the checkout total is computed THEN THE SYSTEM SHALL equal the cart total for identical items and code.

## 6. Non-functional requirements
No new latency: total computation stays under 50 ms at p95. No schema change.

## 7. References & anti-references
Reference: the cart module's rounding behavior (the correct one). Anti-reference: per-line rounding used by the legacy invoice export.

## 8. Success criteria (measurable)
- 100% of the 24 discount regression cases pass, including the 3 reported failing baskets.
- Checkout total equals cart total in 100% of property-based runs (1,000 generated baskets).

## 9. Clarifications
Q: Does the bug affect fixed-amount codes? A (user, 2026-11-22): No — percentage codes only.

## 10. Assumptions & open items
- [ASSUMPTION] The cart total is always the correct reference. Risk: low — cart behavior is covered by existing tests.
- [TBC] Whether the legacy invoice export should adopt the same rounding — owner: BA, settle by 2026-11-29.

## 11. ROUTING DECISION
**Module/layer scope (Scope containment law — mandatory):**
- Owning module(s)/domain in scope: billing/checkout totals service (the discount calculation function)
- Layers/modules explicitly OUT of scope: Frontend checkout screen; cart module; invoice export
- Boundary evidence: the repro basket traced to `computeDiscountedTotal` in the totals service; the cart module produces the correct figure for the same basket.

| Order | Role | Mandatory / Conditional / Skipped | Reason | Input → Output |
|---|---|---|---|---|
| 1 | QA | Mandatory | Reproduce first (bugfix branch, Q10) | Report → repro case |
| 2 | Developer | Mandatory | Fix inside the boundary | Repro → fix + tests |
| 3 | QA | Mandatory | Regression | Fix → verdict |

## 12. REQUIREMENT INVENTORY & SOURCE COVERAGE
| Segment | What the user asked (short) | Type | Handled at (REQ/section) | Status |
|---|---|---|---|---|
| S-01 | Total at checkout sometimes higher than cart | requirement | REQ-01, REQ-02 | mapped |
Coverage result: Segments: 1 · Mapped: 1 · Unmapped: 0

## 13. Roadmap
Single phase.
