#!/usr/bin/env python3
"""Build a unified portable plugin and optional standalone core-role ZIPs.

The full plugin has all registry skills at archive-root skills/<id>/, with
rewritten paths, shared operating law and validators. Standalone role ZIPs
are partial references and require the full checkout for registry validation.
"""
from pathlib import Path
import copy
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
REGISTRY = ROOT / "skills-index/SKILL-REGISTRY.json"
MARKETPLACE = ROOT / ".claude-plugin/marketplace.json"
LINK = re.compile(r"(\]\()([^)\s]+)\)")
EXCLUDE = {".git", "__pycache__", ".DS_Store", "node_modules", ".venv"}


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=2, ensure_ascii=True) + "\n")


def zip_tree(source, destination):
    destination.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=destination.parent, suffix=".zip", delete=False) as temp:
        scratch = Path(temp.name)
    try:
        with zipfile.ZipFile(scratch, "w", zipfile.ZIP_DEFLATED) as archive:
            for path in sorted(source.rglob("*")):
                if path.is_file() and not EXCLUDE.intersection(path.relative_to(source).parts):
                    archive.write(path, path.relative_to(source).as_posix())
        os.replace(scratch, destination)
    finally:
        scratch.unlink(missing_ok=True)


def build():
    subprocess.run([sys.executable, str(ROOT / "scripts/validate-skill-registry.py")], check=True)
    registry = json.loads(REGISTRY.read_text())
    market = json.loads(MARKETPLACE.read_text())
    version = market["metadata"]["version"]
    DIST.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="agent-company-os-package-") as temp:
        package = Path(temp).resolve() / "plugin"
        package.mkdir()
        sources = {
            ROOT / Path(item["path"]).parent: package / "skills" / item["id"]
            for item in registry["skills"]
        }

        def mapped(source):
            for old, new in sources.items():
                if source.is_relative_to(old):
                    return new / source.relative_to(old)
            return package / source.relative_to(ROOT)

        def copy_file(source):
            destination = mapped(source)
            destination.parent.mkdir(parents=True, exist_ok=True)
            if source.suffix == ".md":
                text = source.read_text(encoding="utf-8-sig")
                def rewrite(match):
                    url = match.group(2)
                    base, sep, fragment = url.partition("#")
                    if not base or ":" in base or base.startswith("/"):
                        return match.group(0)
                    target = (source.parent / base).resolve()
                    if not target.is_relative_to(ROOT):
                        return match.group(0)
                    relative = os.path.relpath(mapped(target), destination.parent)
                    return match.group(1) + relative + (sep + fragment if sep else "") + ")"
                text = LINK.sub(rewrite, text)
                # Update literal references to moved entrypoints and skill directories.
                for old, new in sources.items():
                    old_rel = old.relative_to(ROOT).as_posix()
                    new_rel = new.relative_to(package).as_posix()
                    if old_rel != new_rel:
                        text = text.replace(old_rel + "/", new_rel + "/")
                destination.write_text(text, encoding="utf-8")
            else:
                shutil.copy2(source, destination)

        def copy_tree(source):
            for file in sorted(source.rglob("*")):
                if file.is_file() and not file.is_symlink() and not EXCLUDE.intersection(file.relative_to(source).parts):
                    copy_file(file)

        for directory in sources:
            copy_tree(directory)
        for name in ("AGENTS.md", "LICENSE", "CLAUDE.md"):
            copy_file(ROOT / name)
        for name in ("constitution", "workflow", "templates", "skills-index", "examples"):
            copy_tree(ROOT / name)
        copy_file(ROOT / "docs/GLOSSARY.md")
        for name in ("validate-skill-registry.py", "verify-spec.py", "verify-gate.py", "verify-worker.py"):
            copy_file(ROOT / "scripts" / name)
        copy_file(ROOT / "skills-it/docs/workflow/WEB-MOBILE-SPECIALISTS.md")
        for item in registry["retired"]:
            copy_file(ROOT / item["path"])

        portable = copy.deepcopy(registry)
        for item in portable["skills"]:
            item["path"] = f"skills/{item['id']}/SKILL.md"
        write_json(package / "skills-index/SKILL-REGISTRY.json", portable)
        market["plugins"][0]["skills"] = [
            "./" + item["path"].removesuffix("/SKILL.md") for item in portable["skills"]
        ]
        write_json(package / ".claude-plugin/marketplace.json", market)

        manifest = {
            "name": "agent-company-os", "version": version,
            "description": "Unified Agent Company OS: core roles, specialists and Spec Kit tools.",
            "author": {"name": "Nguyen Duc Bao"}, "skills": "./skills/",
            "onboardingSkill": "./skills/orchestrator-intake/SKILL.md",
        }
        for name in (".codex-plugin", ".agent-plugin", ".claude-plugin"):
            value = copy.deepcopy(manifest)
            if name != ".claude-plugin":
                value["interface"] = {
                    "displayName": "Agent Company OS",
                    "shortDescription": "Unified skill registry and evidence-based workflow.",
                    "longDescription": "One Orchestrator, canonical gates, domain specialists and Spec Kit tools. Route tasks using the registry and validate evidence before progressing.",
                    "developerName": "Nguyen Duc Bao", "category": "Productivity",
                    "capabilities": ["Read"],
                }
            write_json(package / name / "plugin.json", value)

        # Shared policy snapshot for hosts that expose only a selected skill.
        policy_files = [package / "AGENTS.md", package / "constitution/CONSTITUTION.md"]
        policy_files += sorted((package / "workflow").glob("*.md"))
        policy_files += sorted((package / "templates").glob("*.md"))
        def snapshot_text(path):
            def plain_reference(match):
                url = match.group(2)
                base, sep, fragment = url.partition("#")
                if not base or ":" in base or base.startswith("/"):
                    return match.group(0)
                target = (path.parent / base).resolve()
                if not target.is_relative_to(package):
                    return match.group(0)
                # A concatenated snapshot is not the original document; retain
                # explicit root-relative source paths instead of broken links.
                return "] (source path: `" + target.relative_to(package).as_posix() + (sep + fragment if sep else "") + "`)"
            return LINK.sub(plain_reference, path.read_text())

        shared = ("# Agent Company OS — Shared core\n\n"
                  "A standalone role is a partial reference, not the full operating system. "
                  "Use the full plugin checkout to discover and validate all skills. "
                  "If the host cannot expose the filesystem or execute validators, report the limitation.\n"
                  "Source paths below are relative to the full plugin root; consult the original document for navigation.\n"
                  + "\n\n".join(f"# {p.relative_to(package)}\n\n{snapshot_text(p)}" for p in policy_files))
        (package / "README.md").write_text(
            "# Agent Company OS — Portable unified plugin\n\n"
            "All active skills are registered in skills-index/SKILL-REGISTRY.json. "
            "Read AGENTS.md and workflow/UNIFIED-SKILLS.md before routing. "
            "Run python3 scripts/validate-skill-registry.py from this root. "
            "Project-specific tooling and historical workspace materials may require the full source checkout. "
            "Native host activation must be verified separately.\n",
            encoding="utf-8",
        )
        for item in portable["skills"]:
            skill = package / "skills" / item["id"]
            refs = skill / "references"
            refs.mkdir(exist_ok=True)
            (refs / "os-core.md").write_text(shared, encoding="utf-8")
            agents = skill / "agents"
            agents.mkdir(exist_ok=True)
            (agents / "openai.yaml").write_text(
                f'display_name: "{item["id"]} (Agent Company OS)"\n'
                f'default_prompt: "Use the registered {item["id"]} skill within the canonical workflow."\n'
            )

        # The extracted package must satisfy the same validator, not just contain ZIP entries.
        subprocess.run([sys.executable, str(package / "scripts/validate-skill-registry.py")], check=True)
        checked_links = 0
        for item in portable["skills"]:
            directory = (package / item["path"]).parent
            for doc in directory.rglob("*.md"):
                for match in LINK.finditer(doc.read_text(encoding="utf-8")):
                    base = match.group(2).split("#", 1)[0]
                    if not base or ":" in base or base.startswith("/"):
                        continue
                    target = (doc.parent / base).resolve()
                    if not target.is_relative_to(package) or not target.exists():
                        raise ValueError(f"Broken packaged skill link: {doc.relative_to(package)} -> {base}")
                    checked_links += 1
        zip_tree(package, DIST / "agent-company-os-plugin.zip")

        standalone = Path(temp) / "standalone"
        standalone.mkdir()
        core_zips = []
        for item in portable["skills"]:
            if item["kind"] != "core":
                continue
            name = item["id"]
            role_root = standalone / name
            role_root.mkdir()
            shutil.copytree(package / "skills" / name, role_root / name)
            write_json(role_root / name / "references/SKILL-REGISTRY.json", portable)
            destination = DIST / "chatgpt-skills" / (name + ".zip")
            zip_tree(role_root, destination)
            core_zips.append(destination)
        bundle = Path(temp) / "bundle"
        bundle.mkdir()
        for path in core_zips:
            shutil.copy2(path, bundle / path.name)
        zip_tree(bundle, DIST / "chatgpt-skills-bundle.zip")
        print(f"Built unified plugin ({len(portable['skills'])} skills, {checked_links} checked skill links) "
              f"and {len(core_zips)} standalone core-role references.")


if __name__ == "__main__":
    build()
