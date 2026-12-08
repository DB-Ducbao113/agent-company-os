"""Validate imported skill language, evaluation integrity, links and registration."""
from pathlib import Path
import json
import re
import sys
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
VN = re.compile(r"[\u0102\u0103\u0110\u0111\u0128\u0129\u0168\u0169\u01a0\u01a1\u01af\u01b0\u1ea0-\u1ef9]")
errors = []
counts = {"packages": 0, "english_files": 0, "eval_suites": 0, "relative_links": 0}
for collection in (ROOT / "skills-it/skills", ROOT / "workspace-import/skills"):
    for p in collection.rglob("*"):
        if not p.is_file() or p.suffix not in (".md", ".json"):
            continue
        text = p.read_text(encoding="utf-8-sig")
        rel = p.relative_to(ROOT).as_posix()
        if VN.search(text):
            errors.append(f"Non-English prose remains: {rel}")
        else:
            counts["english_files"] += 1
        if p.name == "SKILL.md":
            counts["packages"] += 1
            if not text.startswith("---\n") or not re.search(r"^name:\s*" + re.escape(p.parent.name) + r"\s*$", text, re.M):
                errors.append(f"Invalid skill name/frontmatter: {rel}")
        if p.name == "evals.json":
            try:
                data = json.loads(text)
                ids = [e["id"] for e in data["evals"]]
                if len(ids) != len(set(ids)):
                    errors.append(f"Duplicate evaluation IDs: {rel}")
                if data["skill_name"] != p.parent.parent.name:
                    errors.append(f"Evaluation skill_name mismatch: {rel}")
                counts["eval_suites"] += 1
            except (ValueError, KeyError, TypeError) as e:
                errors.append(f"Invalid evaluation JSON: {rel}: {e}")
        if p.suffix == ".md":
            for link in re.findall(r"\]\(([^)\s]+)\)", text):
                if ":" in link or link.startswith(("#", "/")):
                    continue
                target = unquote(link.split("#", 1)[0])
                if not target:
                    continue
                counts["relative_links"] += 1
                if not (p.parent / target).exists():
                    errors.append(f"Missing relative link: {rel}: {link}")

marketplace = json.loads((ROOT / ".claude-plugin/marketplace.json").read_text(encoding="utf-8"))
plugin = next((p for p in marketplace["plugins"] if p["name"] == "agent-company-os"), None)
expected = {"./skills-it/skills/" + p.parent.name for p in (ROOT / "skills-it/skills").glob("*/SKILL.md")}
if plugin is None or {p for p in plugin["skills"] if p.startswith("./skills-it/skills/")} != expected:
    errors.append("Marketplace does not register the complete imported skill collection")
security = ROOT / "skills-it/skills/web-asset-security-specialist"
if (security / "SKILL.md").read_text(encoding="utf-8").count("references/infisical-secret-management.md") != 1:
    errors.append("Expected exactly one Infisical reference link")

print(json.dumps({"counts": counts, "errors": errors}, ensure_ascii=True, indent=2))
sys.exit(bool(errors))
