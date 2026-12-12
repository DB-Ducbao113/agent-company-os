#!/usr/bin/env python3
"""Verify relative Markdown links within the actively maintained core."""
from pathlib import Path
import re
import sys
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
GROUPS = ("skills", "workflow", "templates", "docs", "constitution", "skills-it/.github/skills")
SINGLES = ("README.md", "AGENTS.md", "CONTRIBUTING.md", "SECURITY.md")
LINKS = re.compile(r"\]\(([^)]+)\)")


def check():
    paths = [ROOT / name for name in SINGLES]
    for group in GROUPS:
        paths.extend((ROOT / group).rglob("*.md"))
    broken = []
    examined = 0
    for path in paths:
        if not path.is_file():
            continue
        for raw in LINKS.findall(path.read_text(encoding="utf-8")):
            target = unquote(raw.strip().split("#", 1)[0])
            if not target or target.startswith(("http://", "https://", "mailto:", "/", "data:")):
                continue
            examined += 1
            if not (path.parent / target).exists():
                broken.append(f"{path.relative_to(ROOT)} -> {target}")
    return examined, broken


if __name__ == "__main__":
    count, errors = check()
    for error in errors:
        print("BROKEN: " + error)
    print(f"Core Markdown links: {count} relative targets checked; {len(errors)} missing.")
    sys.exit(bool(errors))
