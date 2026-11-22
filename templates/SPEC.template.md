# SPEC: [Task name] — v1 | Date: [ ] | Status: DRAFT / APPROVED (Gate 0)

## 0. Original request (verbatim)
> [The requester's exact words]

## 1. Confirmed playback
[5-7 lines + confirmation date]

## 2. Problem & Goal (WHY)
- Real problem: · Goal: · If we don't do it: 

## 3. Users & Context (WHO / WHERE)
## 4. Scope
### 4.1 In scope · ### 4.2 Out of scope (mandatory) · ### 4.3 Invariants (must not break)
## 5. Functional requirements (EARS: WHEN … THE SYSTEM SHALL …)
- REQ-01: …
## 6. Non-functional requirements (performance / security / platforms — whichever apply)
## 7. References & anti-references
## 8. Success criteria (measurable)
- [ ] SC-01: …
## 9. Clarifications
| # | Question | Answer | Impact |
|---|---|---|---|
## 10. Assumptions & open items
- [ASSUMPTION] … · [TBC] …
## 11. ROUTING DECISION (per workflow/ROUTING-MATRIX.md)
**Module/layer scope (Scope containment law — mandatory):**
- Owning module(s)/domain in scope: [name the code/business module that owns this change]
- Layers/modules explicitly OUT of scope: [e.g. "Frontend — symptom is visible there, cause is in the billing module"]
- Boundary evidence: [how the owning code was located — file/function/repro]

| Order | Role | Mandatory / Conditional / Skipped | Reason | Input → Output |
|---|---|---|---|---|
## 12. REQUIREMENT INVENTORY & SOURCE COVERAGE (mandatory for long/detailed input — Orchestrator Step 1b)
| Segment | What the user asked (short) | Type | Handled at (REQ/section) | Status |
|---|---|---|---|---|
| S-01 | … | requirement / constraint / preference / clarify / out-of-scope / conflict | REQ-01 | mapped |
Coverage result: Segments: [N] · Mapped: [N] · Unmapped: [must be 0]
## 13. Roadmap (phases — fill in when the work ships in more than one phase; otherwise "Single phase")
| Phase | Scope | Acceptance milestone |
|---|---|---|
| 1 | … | … |

---
**Completeness rule (Spec law):** this spec is complete only when every section above carries substantive content, every REQ is testable as written, success criteria are measurable, every [TBC] has an owner + settle date, Out of Scope is specific, §12 reads "Unmapped: 0" (when applicable), and §11 records the module/layer scope. Before presenting the spec for approval, run `python3 scripts/verify-spec.py <this-file>` — a spec the script rejects is not complete, whatever its prose claims.
