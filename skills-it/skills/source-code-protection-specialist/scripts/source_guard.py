#!/usr/bin/env python3
"""Portable source/IP disclosure preflight (Python stdlib only).

No network unless verify-remote is explicitly invoked. No scanning beyond
the named repo/artifact. Never emits matched secret values. Exit 0 = checks
passed within this limited scanner; exit 2 = blocked/unverifiable.
"""
from __future__ import annotations

import argparse
import fnmatch
import hashlib
import json
from pathlib import Path
import re
import stat
import subprocess
import sys
import tarfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_POLICY = ROOT / "examples" / "policy.example.json"
ARCHIVE_EXT = (".zip", ".apk", ".aab", ".ipa", ".jar", ".tar", ".tgz", ".tar.gz")
SECRET_PATTERNS = (
    ("PRIVATE_KEY", rb"-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----"),
    ("GITHUB_TOKEN", rb"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{25,}\b|\bgithub_pat_[A-Za-z0-9_]{50,}\b"),
    ("OPENAI_KEY", rb"\bsk-(?:proj-)?[A-Za-z0-9_-]{30,}\b"),
    ("GOOGLE_KEY", rb"\bAIza[0-9A-Za-z_-]{35}\b"),
    ("AWS_ACCESS_ID", rb"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b"),
    ("SUPABASE_SECRET", rb"\bsb_secret_[A-Za-z0-9_-]{20,}\b"),
    ("STRIPE_LIVE_SECRET", rb"\bsk_live_[A-Za-z0-9]{20,}\b"),
)
SECRETS = [(label, re.compile(pattern)) for label, pattern in SECRET_PATTERNS]
GITHUB_URL = re.compile(
    r"^(?:https://github\.com/|git@github\.com:|ssh://git@github\.com/)"
    r"(?P<owner>[A-Za-z0-9_.-]+)/(?P<repo>[A-Za-z0-9_.-]+?)(?:\.git)?/?$"
)
ALLOWED_MODES = {"PRIVATE", "REDACTED_PREVIEW", "PUBLIC_OPEN_SOURCE"}


class GuardError(Exception):
    pass


def git(repo: Path, *args: str, check: bool = True) -> bytes:
    result = subprocess.run(
        ["git", "-C", str(repo), *args], capture_output=True,
        check=False, timeout=30
    )
    if check and result.returncode:
        raise GuardError("Git operation unavailable: " + " ".join(args[:2]))
    return result.stdout


def policy_at(path: Path) -> dict:
    try:
        config = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, ValueError) as exc:
        raise GuardError("Policy cannot be read: " + type(exc).__name__) from exc
    if config.get("schema_version") != 1 or config.get("exposure_mode") not in ALLOWED_MODES:
        raise GuardError("Unsupported or missing policy schema/exposure mode")
    for field in ("protected_paths", "public_artifact_allow", "deny_content_patterns"):
        value = config.get(field)
        if not isinstance(value, list) or not all(isinstance(x, str) and x for x in value):
            raise GuardError("Policy requires valid list: " + field)
    if not config["protected_paths"]:
        raise GuardError("Protected paths cannot be an empty list")
    limits = config.get("limits")
    for key in ("max_blob_bytes", "max_files", "max_archive_entries",
                "max_archive_uncompressed_bytes", "max_archive_ratio"):
        if not isinstance(limits, dict) or type(limits.get(key)) is not int or limits[key] <= 0:
            raise GuardError("Policy requires positive integer limit: " + key)
    if type(config.get("require_private_git_remote")) is not bool:
        raise GuardError("Explicit remote policy is required")
    if config["exposure_mode"] == "PRIVATE" and not config["require_private_git_remote"]:
        raise GuardError("PRIVATE classification requires verifying private Git remotes")
    if type(config.get("require_preview_notice")) is not bool:
        raise GuardError("Explicit preview watermark policy is required")
    blocked = config.get("git_blocked_archive_extensions")
    if not isinstance(blocked, list) or not blocked or not all(
            isinstance(x, str) and x.startswith(".") and x == x.lower()
            for x in blocked):
        raise GuardError("Nonempty lowercase Git archive-extension denial list required")
    fingerprints = config.get("confidential_sha256", [])
    if not isinstance(fingerprints, list) or not all(
        isinstance(x, str) and re.fullmatch(r"[a-fA-F0-9]{64}", x)
        for x in fingerprints
    ):
        raise GuardError("Invalid confidential SHA-256 fingerprint list")
    config["confidential_sha256"] = [x.lower() for x in fingerprints]
    if config["require_preview_notice"] and not isinstance(config.get("preview_notice_marker"), str):
        raise GuardError("Required preview notice marker must be string")
    try:
        config["_deny_regex"] = [re.compile(s.encode("utf-8")) for s in config["deny_content_patterns"]]
    except re.error as exc:
        raise GuardError("Invalid deny-content regex") from exc
    return config


def basename(path: str) -> str:
    return path.replace("\\", "/").rsplit("/", 1)[-1].lower()


def unsafe_path(path: str) -> bool:
    normalized = path.replace("\\", "/")
    return (not normalized or normalized.startswith("/") or
            any(component in ("", "..") for component in normalized.split("/")) or
            bool(re.match(r"^[A-Za-z]:", normalized)))


def matches(path: str, patterns: list[str]) -> bool:
    return any(fnmatch.fnmatchcase(path, pattern) or
               (pattern.startswith("**/") and fnmatch.fnmatchcase(path, pattern[3:]))
               for pattern in patterns)


def is_protected(path: str, config: dict, *, git_scope: bool = False) -> bool:
    name = basename(path)
    return ((git_scope and name.endswith(tuple(config.get(
                "git_blocked_archive_extensions", [])))) or
            unsafe_path(path) or
            matches(path, config["protected_paths"]) or
            name in (".env", "id_rsa", "id_ed25519", "service-account.json",
                     "service_account.json") or name.startswith(".env.") or
            name.endswith((".map", ".map.json", ".pem", ".p12", ".pfx",
                           ".jks", ".keystore", ".symbols")) or
            "/.ssh/" in "/" + path)


def scan_bytes(path: str, content: bytes, config: dict,
               *, public_export: bool = False) -> list[dict]:
    issues = []
    if len(content) > config["limits"]["max_blob_bytes"]:
        return [issue("OVERSIZED", path, "Payload exceeds configured scan byte limit")]
    is_disguised_archive = (
        content.startswith((b"PK\x03\x04", b"PK\x05\x06", b"PK\x07\x08", b"\x1f\x8b")) or
        (len(content) >= 262 and content[257:262] == b"ustar")
    )
    if is_disguised_archive and not is_archive(path):
        issues.append(issue("DISGUISED_ARCHIVE", path, "Compressed or archived content disguised as a regular file"))
    for name, expression in SECRETS:
        if expression.search(content):
            issues.append(issue("SUSPECTED_SECRET", path, "Pattern " + name))
    if (public_export and hashlib.sha256(content).hexdigest() in
            config.get("confidential_sha256", [])):
        issues.append(issue("CONFIDENTIAL_FILE_FINGERPRINT", path,
                            "Exact bytes match a protected original"))
    # A private source tree naturally contains legitimate internal paths.
    # Deny-content expressions and visible watermark checks are applied to
    # proposed *distribution artifacts*, not private commits.
    if public_export:
        for i, expression in enumerate(config["_deny_regex"]):
            if expression.search(content):
                issues.append(issue("DENIED_CONTENT", path, "Policy pattern #" + str(i + 1)))
    if (public_export and config["require_preview_notice"] and
            path.lower().endswith((".html", ".htm")) and
            config["preview_notice_marker"].encode() not in content):
        issues.append(issue("NO_PREVIEW_NOTICE", path, "Missing static preview notice"))
    return issues


def issue(code: str, path: str, detail: str) -> dict:
    # Do not put matched content or secret bytes in findings.
    return {"code": code, "path": path, "detail": detail}


def scan_index(repo: Path, config: dict, mode: str) -> tuple[list[dict], int]:
    if mode not in ("scan-staged", "scan-tracked"):
        raise GuardError("Invalid index scan mode")
    data = git(repo, "ls-files", "-s", "-z")
    index = {}
    for entry in data.split(b"\0"):
        if not entry:
            continue
        try:
            metadata, name = entry.split(b"\t", 1)
            filemode, oid, stage = metadata.decode("ascii").split(" ")
            path = name.decode("utf-8", errors="surrogateescape")
        except (ValueError, UnicodeError) as exc:
            raise GuardError("Cannot parse staged Git index") from exc
        if stage != "0":
            raise GuardError("Unmerged staged path cannot be validated")
        index[path] = (filemode, oid)
    if mode == "scan-staged":
        change = git(repo, "diff", "--cached", "--name-only", "-z", "--diff-filter=ACMR")
        names = [entry.decode("utf-8", errors="surrogateescape")
                 for entry in change.split(b"\0") if entry]
    else:
        names = sorted(index)
    if len(names) > config["limits"]["max_files"]:
        return [issue("TOO_MANY_FILES", "<index>", "Index scope exceeds file limit")], len(names)
    findings = []
    for path in names:
        if path not in index:
            findings.append(issue("MISSING_STAGED_ENTRY", path, "Expected index entry absent"))
            continue
        modebits, oid = index[path]
        if is_protected(path, config, git_scope=True):
            findings.append(issue("PROTECTED_PATH", path, "Restricted file in Git index"))
            continue
        if modebits in ("120000", "160000"):
            findings.append(issue("SPECIAL_GIT_OBJECT", path, "Symlink or submodule requires explicit review"))
            continue
        if modebits not in ("100644", "100755"):
            findings.append(issue("UNKNOWN_GIT_MODE", path, "Unrecognized mode"))
            continue
        raw_size = git(repo, "cat-file", "-s", oid).decode("ascii", errors="replace").strip()
        try:
            size = int(raw_size)
        except ValueError as exc:
            raise GuardError("Cannot verify blob size") from exc
        if size > config["limits"]["max_blob_bytes"]:
            findings.append(issue("OVERSIZED", path, "Git blob exceeds scan limit"))
            continue
        content = git(repo, "cat-file", "blob", oid)
        if len(content) != size:
            findings.append(issue("INCOMPLETE_BLOB", path, "Git blob size mismatch"))
        else:
            findings.extend(scan_bytes(path, content, config))
    return findings, len(names)


def is_archive(path: str) -> bool:
    return path.lower().endswith(ARCHIVE_EXT)


def content_allowed(path: str, config: dict) -> bool:
    if is_protected(path, config):
        return False
    if config["exposure_mode"] == "PRIVATE":
        return True
    return matches(path, config["public_artifact_allow"])


def scan_archive(path: Path, config: dict) -> tuple[list[dict], int]:
    """Scan ZIP/TAR members without extracting any archive entry."""
    issues, checked = [], 0
    budget = config["limits"]["max_archive_uncompressed_bytes"]
    max_members = config["limits"]["max_archive_entries"]
    try:
        if zipfile.is_zipfile(path):
            with zipfile.ZipFile(path) as archive:
                entries = archive.infolist()
                if len(entries) > max_members:
                    return [issue("ARCHIVE_TOO_MANY_ENTRIES", path.name, "Archive entry limit exceeded")], len(entries)
                size = sum(item.file_size for item in entries)
                if size > budget:
                    return [issue("ARCHIVE_UNCOMPRESSED_LIMIT", path.name, "Archive expanded size exceeds limit")], len(entries)
                seen = set()
                for item in entries:
                    if item.is_dir():
                        continue
                    checked += 1
                    target = item.filename
                    normalized = target.casefold()
                    if normalized in seen:
                        issues.append(issue("DUPLICATE_ARCHIVE_MEMBER", target,
                                            "Overlapping names create ambiguous extraction"))
                        continue
                    seen.add(normalized)
                    filemode = item.external_attr >> 16
                    if stat.S_ISLNK(filemode):
                        issues.append(issue("ARCHIVE_LINK", target, "Archive symlink forbidden"))
                        continue
                    if unsafe_path(target):
                        issues.append(issue("ARCHIVE_PATH", target, "Path traversal or absolute path"))
                        continue
                    if not content_allowed(target, config):
                        issues.append(issue("PROTECTED_ARTIFACT", target, "Archive contains disallowed path"))
                        continue
                    if is_archive(target):
                        issues.append(issue("NESTED_ARCHIVE", target, "Nested archive not inspected"))
                        continue
                    if item.flag_bits & 1:
                        issues.append(issue("ENCRYPTED_ARCHIVE_ENTRY", target, "Encrypted entry unverifiable"))
                        continue
                    ratio = item.file_size / max(1, item.compress_size)
                    if ratio > config["limits"]["max_archive_ratio"]:
                        issues.append(issue("ARCHIVE_EXPANSION_RATIO", target, "Compression ratio exceeds limit"))
                        continue
                    if item.file_size > config["limits"]["max_blob_bytes"]:
                        issues.append(issue("OVERSIZED", target, "Archive member exceeds scan limit"))
                        continue
                    with archive.open(item) as handle:
                        payload = handle.read(config["limits"]["max_blob_bytes"] + 1)
                    issues.extend(scan_bytes(target, payload, config, public_export=True))
        elif tarfile.is_tarfile(path):
            with tarfile.open(path, "r:*") as archive:
                entries = archive.getmembers()
                if len(entries) > max_members:
                    return [issue("ARCHIVE_TOO_MANY_ENTRIES", path.name, "Archive entry limit exceeded")], len(entries)
                size = sum(item.size for item in entries if item.isfile())
                if size > budget:
                    return [issue("ARCHIVE_UNCOMPRESSED_LIMIT", path.name, "Archive expanded size exceeds limit")], len(entries)
                seen = set()
                for item in entries:
                    if item.isdir():
                        continue
                    checked += 1
                    target = item.name
                    normalized = target.casefold()
                    if normalized in seen:
                        issues.append(issue("DUPLICATE_ARCHIVE_MEMBER", target,
                                            "Ambiguous archive destination"))
                        continue
                    seen.add(normalized)
                    if not item.isfile():
                        issues.append(issue("ARCHIVE_SPECIAL", target, "Link/device/special archive entry rejected"))
                        continue
                    if unsafe_path(target):
                        issues.append(issue("ARCHIVE_PATH", target, "Path traversal or absolute path"))
                        continue
                    if not content_allowed(target, config):
                        issues.append(issue("PROTECTED_ARTIFACT", target, "Disallowed archive member"))
                        continue
                    if is_archive(target):
                        issues.append(issue("NESTED_ARCHIVE", target, "Nested archive not inspected"))
                        continue
                    if item.size > config["limits"]["max_blob_bytes"]:
                        issues.append(issue("OVERSIZED", target, "Archive member exceeds scan limit"))
                        continue
                    handle = archive.extractfile(item)
                    if handle is None:
                        issues.append(issue("UNREADABLE_ARCHIVE_ENTRY", target, "Entry cannot be read"))
                        continue
                    with handle:
                        payload = handle.read(config["limits"]["max_blob_bytes"] + 1)
                    issues.extend(scan_bytes(target, payload, config, public_export=True))
        else:
            return [issue("UNSUPPORTED_ARCHIVE", path.name, "Archive cannot be fully inspected")], 0
    except (OSError, EOFError, RuntimeError, ValueError, zipfile.BadZipFile, tarfile.TarError) as exc:
        return [issue("CORRUPT_ARCHIVE", path.name, "Unable to inspect: " + type(exc).__name__)], checked
    return issues, checked


def scan_artifact(target: Path, config: dict) -> tuple[list[dict], int]:
    if not target.exists() and not target.is_symlink():
        return [issue("ARTIFACT_MISSING", target.name, "Target does not exist")], 0
    if target.is_symlink():
        return [issue("SYMLINK_TARGET", target.name, "Target is a symlink")], 0
    files = ([target] if target.is_file() else sorted(target.rglob("*")))
    if len(files) > config["limits"]["max_files"]:
        return [issue("TOO_MANY_FILES", target.name, "Artifact tree file count exceeds policy")], len(files)
    problems, count = [], 0
    for item in files:
        relative = item.name if target.is_file() else item.relative_to(target).as_posix()
        if item.is_dir() and not item.is_symlink():
            continue
        count += 1
        if item.is_symlink():
            problems.append(issue("SYMLINK_TARGET", relative, "Artifact symlink forbidden"))
            continue
        if not item.is_file():
            problems.append(issue("SPECIAL_FILE", relative, "Non-regular artifact entry"))
            continue
        if is_archive(relative):
            if is_protected(relative, config):
                problems.append(issue("PROTECTED_ARTIFACT", relative, "Restricted archive path"))
                continue
            found, nested_count = scan_archive(item, config)
            problems.extend(found)
            count += nested_count
            continue
        if not content_allowed(relative, config):
            problems.append(issue("PROTECTED_ARTIFACT", relative, "File not allowed by distribution policy"))
            continue
        size = item.stat().st_size
        if size > config["limits"]["max_blob_bytes"]:
            problems.append(issue("OVERSIZED", relative, "File exceeds scan limit"))
            continue
        problems.extend(scan_bytes(relative, item.read_bytes(), config, public_export=True))
    return problems, count


def github_slug(url: str) -> str | None:
    match = GITHUB_URL.fullmatch(url.strip())
    return None if match is None else match.group("owner") + "/" + match.group("repo")


def verify_github_private(slug: str) -> bool:
    try:
        result = subprocess.run(
            ["gh", "api", "repos/" + slug, "--jq", ".private"],
            text=True, capture_output=True, timeout=20, check=False
        )
    except (OSError, subprocess.TimeoutExpired):
        return False
    return result.returncode == 0 and result.stdout.strip().lower() == "true"


def verify_remote(repo: Path, config: dict, url: str | None) -> tuple[list[dict], int]:
    if not config["require_private_git_remote"]:
        return [], 0
    urls = [url] if url else [
        item.decode("utf-8", errors="replace") for item in
        git(repo, "remote", "get-url", "--push", "--all", "origin").splitlines()
    ]
    if not urls:
        return [issue("REMOTE_MISSING", "origin", "No configured push destination")], 0
    findings = []
    for remote in urls:
        slug = github_slug(remote)
        if not slug:
            findings.append(issue("REMOTE_UNSUPPORTED", "remote", "Cannot verify push destination"))
        elif not verify_github_private(slug):
            findings.append(issue("REMOTE_NOT_PRIVATE", slug, "Private status not confirmed by provider"))
    return findings, len(urls)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--policy", type=Path, default=DEFAULT_POLICY)
    parser.add_argument("--repo", type=Path, default=Path.cwd())
    parser.add_argument("--report", type=Path, help="Write redacted JSON findings")
    sub = parser.add_subparsers(dest="operation", required=True)
    sub.add_parser("scan-staged", help="Examine actual Git staged blobs")
    sub.add_parser("scan-tracked", help="Examine all currently tracked Git index blobs")
    artifacts = sub.add_parser("scan-artifact", help="Review final folder, ZIP/APK/IPA or TAR")
    artifacts.add_argument("target", type=Path)
    remote = sub.add_parser("verify-remote", help="Read-only GitHub private status")
    remote.add_argument("--url", default=None, help="Remote URL override, otherwise actual origin push URLs")
    args = parser.parse_args(argv)
    findings, count = [], 0
    try:
        config = policy_at(args.policy)
        if args.operation in ("scan-staged", "scan-tracked"):
            findings, count = scan_index(args.repo.resolve(), config, args.operation)
        elif args.operation == "scan-artifact":
            findings, count = scan_artifact(args.target, config)
        else:
            findings, count = verify_remote(args.repo.resolve(), config, args.url)
    except (GuardError, OSError, subprocess.SubprocessError, ValueError) as exc:
        findings = [issue("UNVERIFIABLE", "<gate>", "Guard error: " + type(exc).__name__)]
    status = "BLOCKED" if findings else "PASS"
    record = {
        "schema_version": 1, "operation": args.operation,
        "status": status, "checked_items": count,
        "findings": findings,
        "limitation": "Scoped preflight; no guarantee of source confidentiality or absence of secrets"
    }
    if args.report:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(json.dumps(record, ensure_ascii=True, indent=2) + "\n", encoding="utf-8")
    print("SOURCE_GUARD_" + status + ": " + args.operation + ", items=" + str(count) +
          ", findings=" + str(len(findings)))
    for finding in findings[:40]:
        print(f"  {finding['code']}: {finding['path']} ({finding['detail']})", file=sys.stderr)
    if len(findings) > 40:
        print("  Further findings omitted from stdout", file=sys.stderr)
    return 2 if findings else 0


if __name__ == "__main__":
    raise SystemExit(main())
