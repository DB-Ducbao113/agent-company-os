#!/usr/bin/env python3
"""Install optional project-scoped Git hooks without overwriting existing ones.

This script is not called by importing/activating the skill. The owner must
invoke it on the intended repository. Local hooks are bypassable, so configure
provider-side branch/ruleset and secret protections separately.
"""
from __future__ import annotations

import argparse
from pathlib import Path
import shlex
import subprocess
import sys

import source_guard

MARKER = "SOURCE_CODE_PROTECTION_MANAGED_V1"
GUARD = Path(__file__).resolve().with_name("source_guard.py")


def git_dir(repo: Path) -> Path:
    result = subprocess.run(
        ["git", "-C", str(repo), "config", "--get", "core.hooksPath"],
        capture_output=True, text=True, timeout=15, check=False
    )
    if result.returncode == 0 and result.stdout.strip():
        raise source_guard.GuardError("core.hooksPath already managed; do not override it")
    common = subprocess.run(
        ["git", "-C", str(repo), "rev-parse", "--git-common-dir"],
        capture_output=True, text=True, timeout=15, check=True
    ).stdout.strip()
    return (repo / common).resolve() / "hooks"


def hook_content(mode: str, policy: Path) -> str:
    command = ("python3 " + shlex.quote(str(GUARD)) +
               " --policy " + shlex.quote(str(policy)) +
               ' --repo "$(git rev-parse --show-toplevel)" ')
    if mode == "pre-commit":
        command += "scan-staged"
    elif mode == "pre-push":
        command += 'verify-remote --url "$2"'
    else:
        raise source_guard.GuardError("Unknown Git hook type")
    return ("#!/bin/sh\nset -eu\n# " + MARKER +
            "\nexec " + command + "\n")


def install(repo: Path, policy: Path) -> list[Path]:
    repo, policy = repo.resolve(), policy.resolve()
    source_guard.policy_at(policy)
    if not GUARD.is_file():
        raise source_guard.GuardError("Portable guard executable is missing")
    hooks = git_dir(repo)
    desired = {hooks / name: hook_content(name, policy)
               for name in ("pre-commit", "pre-push")}
    # Inspect *all* targets before writing a single file.
    for filename, content in desired.items():
        if filename.exists() and filename.read_text() != content:
            raise source_guard.GuardError("Existing custom Git hook must not be overwritten: " +
                                          filename.name)
        if filename.is_symlink():
            raise source_guard.GuardError("Symlink hook target is forbidden")
    hooks.mkdir(parents=True, exist_ok=True)
    for filename, content in desired.items():
        if not filename.exists():
            filename.write_text(content)
        filename.chmod(filename.stat().st_mode | 0o111)
    return list(desired)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True)
    parser.add_argument("--policy", type=Path, required=True)
    args = parser.parse_args()
    try:
        hooks = install(args.repo, args.policy)
    except (source_guard.GuardError, subprocess.SubprocessError, OSError, ValueError) as exc:
        print("SOURCE_HOOK_INSTALL_BLOCKED: " + type(exc).__name__, file=sys.stderr)
        return 2
    for path in hooks:
        print("SOURCE_HOOK_INSTALLED: " + path.name)
    return 0


if __name__ == "__main__":
    sys.exit(main())
