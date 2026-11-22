#!/usr/bin/env python3
"""verify-spec.py — mechanical checker for SPEC files (Spec law).

Usage:  python3 scripts/verify-spec.py <spec.md>

A spec (templates/SPEC.template.md) may be presented for the user's Gate 0
approval only when this script exits 0. It enforces the mechanical half of
the Spec law (workflow/MASTER-WORKFLOW.md):

  1. The header is filled in (no template placeholder).
  2. All 14 sections (§0–§13) are present.
  3. Every section carries substantive content — not an empty body and not
     leftover template placeholders.
  4. §4.2 Out of Scope has at least one specific item and is not the generic
     "everything else".
  5. §5 names at least one requirement ID (REQ-xx).
  6. §8 Success criteria contain at least one measurable token (a number,
     a threshold, a percentage) — adjectives are not criteria.
  7. Every [TBC] line in §10 names an owner and a settle date.
  8. §11 records the module/layer scope (Scope containment law): the owning
     module(s) and the layers explicitly out of scope, both filled in.
  9. §12 coverage, when reported, reads "Unmapped: 0" (or the section is
     explicitly marked Not applicable).

What it cannot check: whether the content is TRUE or deep enough — a spec
can be formally complete and still shallow. Depth is judged by the checker
roles and the user at Gate 0; this script makes the formal gaps — the ones
agents most often skip — impossible to hide.

Exit codes: 0 = presentable · 1 = violations found · 2 = usage/file error.
Pure standard library; no network; deterministic.
"""
import os
import re
import sys


def get_section(lines, heading_re, stop_res):
    start = None
    for i, ln in enumerate(lines):
        if re.match(heading_re, ln):
            start = i + 1
            break
    if start is None:
        return None
    body = []
    for ln in lines[start:]:
        if any(re.match(p, ln) for p in stop_res):
            break
        body.append(ln)
    return body


def substantive_words(body):
    """Word count after removing placeholders, ellipses and table chrome."""
    text = "\n".join(body)
    text = re.sub(r"\[[^\]]*\]", " ", text)          # [placeholders]
    text = text.replace("…", " ").replace("...", " ")
    text = re.sub(r"\|?\s*:?-{3,}:?\s*", " ", text)  # table separators
    text = text.replace("|", " ")
    return len(re.findall(r"[A-Za-z0-9]+", text))


def main(argv):
    if len(argv) != 2:
        print("usage: python3 scripts/verify-spec.py <spec.md>")
        return 2
    path = argv[1]
    if not os.path.isfile(path):
        print(f"ERROR: spec not found: {path}")
        return 2
    text = open(path, encoding="utf-8").read()
    lines = text.splitlines()
    problems, oks = [], []

    # 1. header
    if "[Task name]" in text:
        problems.append("Header still carries the template placeholder '[Task name]'.")
    elif not lines or not lines[0].startswith("# SPEC:"):
        problems.append("First line is not a filled '# SPEC: <name>' header.")

    # 2 + 3. sections present and substantive
    sections = {}
    for n in range(14):
        body = get_section(lines, rf"^##\s*{n}\.", (r"^##\s",))
        sections[n] = body
        if body is None:
            problems.append(f"Section §{n} is missing.")
        elif substantive_words(body) < 2:
            problems.append(f"Section §{n} has no substantive content (empty or placeholders only).")
    if all(sections[n] is not None for n in range(14)):
        oks.append("All 14 sections present.")

    def sec_text(n):
        return "\n".join(sections[n] or [])

    # 4. out of scope specific
    s4 = get_section(lines, r"^###\s*4\.2", (r"^###\s", r"^##\s")) or []
    s4t = "\n".join(s4)
    if "everything else" in s4t.lower():
        problems.append("§4.2 Out of Scope is generic ('everything else') — name the specific exclusions.")
    bullets = [ln for ln in s4 if ln.strip().startswith(("- ", "* "))]
    if not bullets and substantive_words(s4) < 4:
        problems.append("§4.2 Out of Scope lists no specific excluded item.")

    # 5. requirement IDs
    if "REQ-" not in sec_text(5):
        problems.append("§5 names no requirement ID (REQ-xx) — requirements must be traceable.")

    # 6. measurable success criteria
    if not re.search(r"\d|%|<|>", sec_text(8)):
        problems.append("§8 Success criteria contain nothing measurable (no number, threshold or percentage).")

    # 7. TBC owner + date
    for ln in (sections[10] or []):
        if "[TBC]" in ln:
            if "owner" not in ln.lower() or not re.search(r"\d{4}-\d{2}-\d{2}", ln):
                problems.append(f"§10 [TBC] without owner and/or settle date: {ln.strip()[:80]}")

    # 8. module/layer scope in §11
    s11 = sec_text(11)
    for label, pat in (("Owning module(s)", r"Owning module\(s\)/domain in scope:\s*(.+)"),
                       ("Layers explicitly OUT", r"Layers/modules explicitly OUT of scope:\s*(.+)")):
        m = re.search(pat, s11)
        val = re.sub(r"\[[^\]]*\]", " ", m.group(1)) if m else ""
        if len(re.findall(r"[A-Za-z0-9]+", val)) < 2:
            problems.append(f"§11 module/layer scope: '{label}' is missing or unfilled (Scope containment law).")

    # 9. coverage zero-drop
    s12 = sec_text(12)
    m = re.search(r"Unmapped:\s*(\d+)", s12)
    if m:
        if int(m.group(1)) != 0:
            problems.append(f"§12 coverage reports Unmapped: {m.group(1)} — the zero-drop rule requires 0.")
        else:
            oks.append("§12 coverage: Unmapped: 0.")
    elif "Not applicable" not in s12:
        problems.append("§12 reports no coverage result and is not marked Not applicable.")

    for o in oks:
        print(f"  OK   {o}")
    for p in problems:
        print(f"  FAIL {p}")
    if problems:
        print(f"VERIFY-SPEC: FAIL — {len(problems)} violation(s). This spec is NOT complete and cannot be presented for Gate 0 approval.")
        return 1
    print("VERIFY-SPEC: PASS — spec is formally complete (all sections, measurable criteria, owned TBCs, module scope, zero-drop coverage).")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
