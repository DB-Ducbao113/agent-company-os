# Git, branch, secret and CI enforcement

## Pre-commit and staged bytes

- Inspect Git **index** blob contents after `git add`, not only current
  working-tree files. Test `git add -f` to defeat `.gitignore`.
- Reject private paths, credentials, source maps, build symbols, oversized
  unknown payloads and symlinks escaping the repository. Check Unicode
  and escaped filenames. Do not print token values.
- Local hooks help developers, but `--no-verify`, alternative Git clients,
  direct API calls and compromised machines can bypass them.
- Install hooks only after inspecting pre-existing hook managers; never
  overwrite global hooks or untrusted `core.hooksPath`. Do not modify
  the user's `.git` without authorized task scope.

## Provider-side GitHub controls

1. Verify **repository visibility** via authenticated provider API,
   not by URL naming or `git remote -v`. Unknown/offline = BLOCKED
   under private-only policy.
2. Check organization/team entitlements, MFA, collaborator permissions,
   PR reviewer count, CODEOWNERS, signed-commit requirements where
   suitable, protected branches and repository rulesets including
   bypass actors. For secrets use GitHub-supported secret scanning,
   push protection and custom patterns where available; feature
   availability can vary by repository ownership and plan.
   Protect the **source-guard policy itself** with CODEOWNERS/reviewer
   requirements and controlled branch rules: a PR that quietly removes
   `protected_paths` or disables private remote checks must not gain
   protection merely by running the weakened policy.
3. Apply least-privilege tokens, preferably short-lived OIDC where
   hosted deployment supports it. Avoid long-lived PATs in CI and
   developer console logs. Review GitHub Actions permission scopes,
   event triggers, third-party pinned actions, workflow approvals and
   whether untrusted PR code can access release credentials.
4. Test required checks from a non-privileged account in an
   **authorized fixture repository**; a green CI check after a public
   push cannot undo the push.
5. Audit **entire history** for exposed secrets with approved tools;
   rotate/revoke confirmed credentials first, then assess Git history
   rewrite and notifications. Private visibility does not recall clones.

## Common false beliefs

- `.gitignore` does not remove files already tracked.
- A branch rule on `main` does not automatically prevent pushing to
  another exposed ref without a matching rule.
- GitHub secret scanning does not classify arbitrary algorithms as
  confidential.
- A signed commit attests the signing identity/key, not algorithm
  authorship nor the absence of source leakage.
- Git LFS does not itself make public content private.

## GitHub verification record

Record timestamp, repo slug, API-driven `visibility`,
`security_and_analysis` availability, branch protection/ruleset
IDs/enforcement/bypass actors, CI check names, permission matrix,
audit evidence and unconfigured controls. Omit token values and
confidential collaborator personal details from public reports.

Official guidance: [GitHub Secret Protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection),
[supported patterns](https://docs.github.com/en/code-security/reference/secret-security/supported-secret-scanning-patterns),
[repository rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets).
