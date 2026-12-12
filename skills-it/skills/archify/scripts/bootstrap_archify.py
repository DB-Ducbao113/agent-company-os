#!/usr/bin/env python3
"""Fetch one reviewed Archify Git revision into an isolated local tool cache.

No global agents, hooks, PATH, Node packages or existing destination files are
modified. Nothing from the downloaded repository is executed by this script.
"""

from __future__ import annotations

import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import tempfile

UPSTREAM = "https://github.com/tt-a1i/archify.git"
REVISION = "e49d268e89f10970039b2e14975a2da39720fa73"
SHA256 = {
    "archify/SKILL.md": "f3f2d1f3c8f08a8ec506d340279d1eeff58265fd248c5c7edf8a647b5431ef3f",
    "archify/bin/archify.mjs": "01ce5174ad07d5715376a5bc0facc81170417d623ef24ed97b22913de62bb4de",
    "archify/LICENSE": "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30",
}


class BootstrapError(Exception):
    pass


def run(*args: str, cwd: Path) -> str:
    completed = subprocess.run(args, cwd=cwd, capture_output=True, text=True, check=False)
    if completed.returncode:
        raise BootstrapError(f"{args[0]} {args[1]} failed: {completed.stderr[:300]}")
    return completed.stdout.strip()


def verify(root: Path) -> None:
    if not (root / ".git").is_dir():
        raise BootstrapError("Not a standalone checkout of Archify")
    if run("git", "rev-parse", "HEAD", cwd=root) != REVISION:
        raise BootstrapError("Upstream revision differs from reviewed pin")
    if run("git", "status", "--porcelain", cwd=root):
        raise BootstrapError("Upstream checkout contains unreviewed changes")
    for name, expected in SHA256.items():
        file = root / name
        if not file.is_file() or file.is_symlink():
            raise BootstrapError(f"Missing or unsafe upstream file: {name}")
        if hashlib.sha256(file.read_bytes()).hexdigest() != expected:
            raise BootstrapError(f"Checksum mismatch: {name}")


def install(destination: Path) -> None:
    destination = destination.expanduser().resolve()
    if destination.exists() or destination.is_symlink():
        verify(destination)
        print(f"Verified pinned Archify source at {destination}")
        return
    parent = destination.parent
    if not parent.is_dir():
        raise BootstrapError("Destination parent directory does not exist")
    with tempfile.TemporaryDirectory(prefix=".archify-checkout-", dir=parent) as temporary:
        root = Path(temporary) / "source"
        root.mkdir()
        run("git", "init", "-q", cwd=root)
        run("git", "remote", "add", "origin", UPSTREAM, cwd=root)
        run("git", "sparse-checkout", "init", "--cone", cwd=root)
        run("git", "sparse-checkout", "set", "archify", cwd=root)
        run("git", "fetch", "--no-tags", "--depth", "1", "--filter=blob:none", "origin", REVISION, cwd=root)
        run("git", "checkout", "--detach", "FETCH_HEAD", cwd=root)
        verify(root)
        os.rename(root, destination)
    print(f"Verified pinned Archify source at {destination}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--destination", type=Path, required=True,
                        help="Absolute cache directory, outside tracked project source")
    args = parser.parse_args()
    if not args.destination.is_absolute():
        parser.error("--destination must be absolute")
    try:
        install(args.destination)
        return 0
    except (BootstrapError, OSError) as error:
        print(f"ARCHIFY BOOTSTRAP BLOCKED: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
