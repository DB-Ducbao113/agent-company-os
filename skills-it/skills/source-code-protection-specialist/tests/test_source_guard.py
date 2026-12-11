"""Negative controls for the portable source disclosure guard."""
from pathlib import Path
import hashlib
import importlib.util
import io
import json
import os
import subprocess
import sys
import tarfile
import tempfile
import unittest
import warnings
from unittest.mock import patch
import zipfile

SPECIALIST = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location(
    "portable_source_guard", SPECIALIST / "scripts" / "source_guard.py"
)
guard = importlib.util.module_from_spec(spec)
spec.loader.exec_module(guard)
HOOK_SPEC = importlib.util.spec_from_file_location(
    "portable_install_hooks", SPECIALIST / "scripts" / "install_hooks.py"
)
sys.path.insert(0, str(SPECIALIST / "scripts"))
installer = importlib.util.module_from_spec(HOOK_SPEC)
HOOK_SPEC.loader.exec_module(installer)


def git(repo, *args):
    return subprocess.run(["git", "-C", str(repo), *args], check=True,
                          capture_output=True).stdout


class PortableGuardTests(unittest.TestCase):
    def setUp(self):
        self.work = tempfile.TemporaryDirectory(prefix="source-guard-test-")
        self.addCleanup(self.work.cleanup)
        self.root = Path(self.work.name)
        self.repo = self.root / "git"
        self.repo.mkdir()
        git(self.repo, "init", "-q")
        git(self.repo, "config", "user.email", "test@example.invalid")
        git(self.repo, "config", "user.name", "Guard Test")
        self.policy = json.loads((SPECIALIST / "examples/policy.example.json").read_text())
        self.policy["_deny_regex"] = [guard.re.compile(p.encode()) for p in
                                      self.policy["deny_content_patterns"]]

    def stage(self, name, data):
        p = self.repo / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data if isinstance(data, bytes) else data.encode())
        git(self.repo, "add", "--", name)
        return p

    def test_schema_and_explicit_private_mode(self):
        config = guard.policy_at(SPECIALIST / "examples/policy.example.json")
        self.assertEqual(config["exposure_mode"], "PRIVATE")
        self.assertTrue(config["require_private_git_remote"])

    def test_invalid_policy_without_archive_gate_fails_closed(self):
        invalid = {k:v for k,v in self.policy.items() if k != "_deny_regex"}
        invalid.pop("git_blocked_archive_extensions")
        path = self.root / "unsafe.json"
        path.write_text(json.dumps(invalid))
        with self.assertRaises(guard.GuardError):
            guard.policy_at(path)

    def test_private_mode_cannot_disable_private_remote_protection(self):
        policy = {k:v for k,v in self.policy.items() if k != "_deny_regex"}
        policy["require_private_git_remote"] = False
        path = self.root / "relaxed.json"
        path.write_text(json.dumps(policy))
        with self.assertRaisesRegex(guard.GuardError,"PRIVATE classification"):
            guard.policy_at(path)

    def test_normal_staged_source_passes(self):
        self.stage("lib/ui/widget.dart", "class Widget {}\n")
        self.assertEqual(guard.scan_index(self.repo, self.policy, "scan-staged"), ([], 1))

    def test_forced_private_file_is_blocked(self):
        self.stage("internal-preview/index.html", "<html>source</html>")
        issues, n = guard.scan_index(self.repo, self.policy, "scan-staged")
        self.assertEqual(n, 1)
        self.assertEqual(issues[0]["code"], "PROTECTED_PATH")

    def test_index_blob_not_modified_worktree(self):
        path = self.stage("lib/ui/widget.dart", b"ghp_" + b"A" * 40)
        path.write_text("clean after staging")
        issues, _ = guard.scan_index(self.repo, self.policy, "scan-staged")
        self.assertTrue(any(i["code"] == "SUSPECTED_SECRET" for i in issues))
        self.assertNotIn("ghp_", repr(issues))

    def test_all_supported_secret_patterns(self):
        tokens = [
            b"-----BEGIN PRIVATE KEY-----",
            b"ghp_" + b"a" * 40,
            b"github_pat_" + b"a" * 62,
            b"sk-proj-" + b"A" * 45,
            b"AIza" + b"1" * 35,
            b"AKIA" + b"C" * 16,
            b"sb_secret_" + b"A" * 30,
            b"sk_live_" + b"A" * 28
        ]
        for token in tokens:
            with self.subTest(token=token[:6]):
                issues = guard.scan_bytes("safe.js", token, self.policy)
                self.assertTrue(any(x["code"] == "SUSPECTED_SECRET" for x in issues))
                self.assertNotIn(token.decode(), repr(issues))

    def test_tracked_after_commit(self):
        self.stage("lib/ui/widget.dart", "clean code")
        git(self.repo, "commit", "-qm", "test")
        issues, count = guard.scan_index(self.repo, self.policy, "scan-tracked")
        self.assertEqual((issues, count), ([], 1))

    def test_symlink_in_git_index_blocked(self):
        (self.repo / "external").symlink_to("../../outside")
        git(self.repo, "add", "external")
        issues, _ = guard.scan_index(self.repo, self.policy, "scan-staged")
        self.assertEqual(issues[0]["code"], "SPECIAL_GIT_OBJECT")

    def test_oversized_git_blob_blocked(self):
        self.policy["limits"]["max_blob_bytes"] = 128
        self.stage("lib/notes.md", "text" * 100)
        issues, _ = guard.scan_index(self.repo, self.policy, "scan-staged")
        self.assertEqual(issues[0]["code"], "OVERSIZED")

    def test_git_stage_limit_blocked(self):
        self.policy["limits"]["max_files"] = 1
        self.stage("one.js", "a")
        self.stage("two.js", "b")
        issues, _ = guard.scan_index(self.repo, self.policy, "scan-staged")
        self.assertEqual(issues[0]["code"], "TOO_MANY_FILES")

    def test_staged_archive_is_not_allowed_to_hide_secret_in_zip(self):
        package = self.create_zip("private.zip", {"secret.env": "ghp_" + "a" * 40})
        (self.repo / "private.zip").write_bytes(package.read_bytes())
        git(self.repo, "add", "--", "private.zip")
        issues, _ = guard.scan_index(self.repo, self.policy, "scan-staged")
        self.assertEqual(issues[0]["code"], "PROTECTED_PATH")

    def test_absolute_and_traversal_paths(self):
        for path in ("../secret", "/secret", "C:/secret", "ok/../bad", "ok//bad"):
            self.assertTrue(guard.unsafe_path(path), path)
        self.assertFalse(guard.unsafe_path("docs/readme.html"))

    def test_safe_public_preview_directory(self):
        self.policy["exposure_mode"] = "REDACTED_PREVIEW"
        folder = self.root / "dist"
        folder.mkdir()
        (folder / "index.html").write_text("<html>demo</html>")
        (folder / "app.js").write_text("console.log('demo')")
        self.assertEqual(guard.scan_artifact(folder, self.policy), ([], 2))

    def test_unexpected_release_extension_denied(self):
        self.policy["exposure_mode"] = "REDACTED_PREVIEW"
        file = self.root / "binary.bin"
        file.write_bytes(b"payload")
        issues, _ = guard.scan_artifact(file, self.policy)
        self.assertEqual(issues[0]["code"], "PROTECTED_ARTIFACT")

    def test_redacted_preview_still_blocks_embedded_source(self):
        self.policy["exposure_mode"] = "REDACTED_PREVIEW"
        file = self.root / "public.html"
        file.write_text('<script>const secret="lib/features/workout/a.dart";</script>')
        issues, _ = guard.scan_artifact(file, self.policy)
        self.assertEqual(issues[0]["code"], "DENIED_CONTENT")

    def test_confidential_exact_byte_fingerprint_blocks_leaked_original(self):
        raw = b"class ProprietaryAlgorithm { static const x = 100; }"
        self.policy["confidential_sha256"] = [hashlib.sha256(raw).hexdigest()]
        self.policy["exposure_mode"] = "REDACTED_PREVIEW"
        leaked = self.root / "demo.js"
        leaked.write_bytes(raw)
        issues, _ = guard.scan_artifact(leaked, self.policy)
        self.assertTrue(any(x["code"] == "CONFIDENTIAL_FILE_FINGERPRINT" for x in issues))
        self.assertNotIn("ProprietaryAlgorithm", str(issues))

    def test_notice_required_is_visible_in_static_html(self):
        self.policy["require_preview_notice"] = True
        file = self.root / "preview.html"
        file.write_text("<html>without copyright</html>")
        issues, _ = guard.scan_artifact(file, self.policy)
        self.assertEqual(issues[0]["code"], "NO_PREVIEW_NOTICE")
        file.write_text('<html data-ip-watermark="© project">OK</html>')
        self.assertEqual(guard.scan_artifact(file, self.policy)[0], [])

    def create_zip(self, name, entries, compression=zipfile.ZIP_DEFLATED):
        archive = self.root / name
        with zipfile.ZipFile(archive, "w", compression=compression) as z:
            for path, value in entries.items():
                z.writestr(path, value)
        return archive

    def test_zip_clean_public_files(self):
        self.policy["exposure_mode"] = "REDACTED_PREVIEW"
        archive = self.create_zip("public.zip", {"index.html": "OK", "app.js": "demo"})
        self.assertEqual(guard.scan_artifact(archive, self.policy)[0], [])

    def test_zip_proprietary_source_denied(self):
        self.policy["exposure_mode"] = "REDACTED_PREVIEW"
        archive = self.create_zip("public.zip", {"index.html": "OK", "lib/private.dart": "code"})
        issues, _ = guard.scan_artifact(archive, self.policy)
        self.assertEqual(issues[0]["code"], "PROTECTED_ARTIFACT")

    def test_zip_path_traversal_denied(self):
        archive = self.create_zip("escape.zip", {"../secret.html": "hidden"})
        issues, _ = guard.scan_artifact(archive, self.policy)
        self.assertEqual(issues[0]["code"], "ARCHIVE_PATH")

    def test_zip_member_count_limit_denied(self):
        self.policy["limits"]["max_archive_entries"] = 1
        archive = self.create_zip("too_many.zip", {"a.js": "a", "b.js": "b"})
        issues, _ = guard.scan_artifact(archive, self.policy)
        self.assertEqual(issues[0]["code"], "ARCHIVE_TOO_MANY_ENTRIES")

    def test_zip_high_compression_ratio_denied(self):
        self.policy["limits"]["max_archive_ratio"] = 10
        archive = self.create_zip("expansion.zip", {"index.html": "A" * 120000})
        issues, _ = guard.scan_artifact(archive, self.policy)
        self.assertEqual(issues[0]["code"], "ARCHIVE_EXPANSION_RATIO")

    def test_zip_nested_archive_denied(self):
        archive = self.create_zip("nested.zip", {"payload.zip": b"inner"})
        issues, _ = guard.scan_artifact(archive, self.policy)
        self.assertEqual(issues[0]["code"], "NESTED_ARCHIVE")

    def test_archive_duplicate_names_blocked(self):
        archive = self.root / "ambiguous.zip"
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            with zipfile.ZipFile(archive,"w") as z:
                z.writestr("index.html", "one")
                z.writestr("INDEX.html", "two")
        issues,_=guard.scan_artifact(archive,self.policy)
        self.assertTrue(any(x["code"]=="DUPLICATE_ARCHIVE_MEMBER" for x in issues))

    def test_archive_with_fake_js_extension_denied(self):
        zip_file = self.create_zip("real.zip", {"internal.js": "secret"})
        disguised = self.root / "mislabelled.js"
        disguised.write_bytes(zip_file.read_bytes())
        issues, _ = guard.scan_artifact(disguised, self.policy)
        self.assertEqual(issues[0]["code"], "DISGUISED_ARCHIVE")

    def test_tar_symlink_denied(self):
        archive = self.root / "data.tar"
        with tarfile.open(archive, "w") as t:
            symlink = tarfile.TarInfo("link")
            symlink.type = tarfile.SYMTYPE
            symlink.linkname = "../../secret"
            t.addfile(symlink)
        issues, _ = guard.scan_artifact(archive, self.policy)
        self.assertEqual(issues[0]["code"], "ARCHIVE_SPECIAL")

    def test_artifact_symlink_denied(self):
        file = self.root / "link.html"
        file.symlink_to("missing.html")
        issues, _ = guard.scan_artifact(file, self.policy)
        self.assertEqual(issues[0]["code"], "SYMLINK_TARGET")

    def test_invalid_archive_fails_closed(self):
        file = self.root / "fake.zip"
        file.write_bytes(b"not really zip")
        issues, _ = guard.scan_artifact(file, self.policy)
        self.assertEqual(issues[0]["code"], "UNSUPPORTED_ARCHIVE")

    def test_known_remote_url_forms_and_no_creds(self):
        self.assertEqual(guard.github_slug("https://github.com/acme/private.git"), "acme/private")
        self.assertEqual(guard.github_slug("git@github.com:acme/private.git"), "acme/private")
        self.assertIsNone(guard.github_slug("https://token@github.com/acme/private.git"))
        self.assertIsNone(guard.github_slug("https://evil.example.com/acme/private"))

    @patch.object(guard, "verify_github_private", return_value=True)
    def test_remote_private_mock(self, verify):
        self.assertEqual(guard.verify_remote(self.repo, self.policy,
                          "https://github.com/acme/private.git"), ([], 1))
        verify.assert_called_once_with("acme/private")

    @patch.object(guard, "verify_github_private", return_value=False)
    def test_remote_public_mock_blocked(self, verify):
        issues, n = guard.verify_remote(self.repo, self.policy,
                                        "https://github.com/acme/public.git")
        self.assertEqual((issues[0]["code"], n), ("REMOTE_NOT_PRIVATE", 1))

    def test_report_json_contains_no_secret(self):
        policy = self.root / "policy.json"
        p = {k: v for k, v in self.policy.items() if k != "_deny_regex"}
        policy.write_text(json.dumps(p))
        file = self.root / "public.html"
        secret = "ghp_" + "A" * 40
        file.write_text(secret)
        report = self.root / "report.json"
        rc = guard.main(["--policy", str(policy), "--report", str(report),
                         "scan-artifact", str(file)])
        self.assertEqual(rc, 2)
        content = report.read_text()
        self.assertEqual(json.loads(content)["status"], "BLOCKED")
        self.assertNotIn(secret, content)

    def test_hook_installer_idempotent_and_executable(self):
        policy_path = self.root / "policy.json"
        policy_path.write_text(json.dumps({k:v for k,v in self.policy.items()
                                          if k != "_deny_regex"}))
        files = installer.install(self.repo, policy_path)
        self.assertEqual(len(files), 2)
        self.assertEqual(files, installer.install(self.repo, policy_path))
        for file in files:
            self.assertTrue(file.stat().st_mode & 0o111)
            self.assertIn(installer.MARKER, file.read_text())
        self.stage("src/app.js", "const good = true")
        result = subprocess.run([str(files[0])], cwd=self.repo,
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        denied = subprocess.run([str(files[1]), "origin",
                                 "https://not-github.example.com/public"],
                                cwd=self.repo, capture_output=True, text=True)
        self.assertEqual(denied.returncode, 2)
        self.assertIn("REMOTE_UNSUPPORTED", denied.stderr)

    def test_hook_installer_refuses_existing_custom_hook(self):
        hooks = installer.git_dir(self.repo)
        hooks.mkdir(exist_ok=True)
        (hooks / "pre-push").write_text("#!/bin/sh\necho custom\n")
        policy_path = self.root / "policy.json"
        policy_path.write_text(json.dumps({k:v for k,v in self.policy.items()
                                          if k != "_deny_regex"}))
        with self.assertRaisesRegex(installer.source_guard.GuardError, "must not be overwritten"):
            installer.install(self.repo, policy_path)
        self.assertFalse((hooks / "pre-commit").exists())

    def test_hook_installer_refuses_configured_hook_manager(self):
        git(self.repo, "config", "core.hooksPath", ".managed-hooks")
        with self.assertRaises(installer.source_guard.GuardError):
            installer.git_dir(self.repo)


if __name__ == "__main__":
    unittest.main()
