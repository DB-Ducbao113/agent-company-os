# Spec verification examples

Two filled-in specs for the same fictional bug (a wrong discount total at
checkout), checked by `scripts/verify-spec.py`:

```bash
python3 scripts/verify-spec.py examples/spec-verification/good-spec.md   # exits 0
python3 scripts/verify-spec.py examples/spec-verification/bad-spec.md    # exits 1
```

- **good-spec.md** — every section substantive, requirements carry REQ IDs,
  success criteria are measurable, the one `[TBC]` has an owner and a settle
  date, §11 records the module/layer scope (billing totals service in;
  frontend explicitly out — the symptom is visible there, the cause is not),
  and coverage reads "Unmapped: 0".
- **bad-spec.md** — all 14 headings present, so it *looks* complete. The
  script rejects it: generic Out of Scope, no REQ IDs, unmeasurable success
  criteria, an unowned `[TBC]`, no module/layer scope in §11 (it even routes
  UI/UX in "because the problem shows on the screen" — the symptom ≠ cause
  failure), and coverage at "Unmapped: 2".

The script verifies formal completeness. Whether a formally complete spec
is also *deep* enough is judged by the checker roles and the user at Gate 0.
