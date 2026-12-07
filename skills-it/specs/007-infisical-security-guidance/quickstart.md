# Quickstart: Infisical Security Guidance

## Apply the guidance to a workload

1. Identify the service that consumes the secret, the protected resource, and the environment. Keep development, staging, and production values distinct.
2. Choose the narrowest suitable project/identity scope and role. Use organization-level access only when the workload demonstrably needs cross-project access.
3. Select an authentication method supported by the workload. If Universal Auth is selected, protect the Client Secret as a bootstrap credential, avoid broad trusted-IP defaults, and use the shortest practical access-token lifetime.
4. Keep privileged secrets on the server side. Do not place them in browser/mobile bundles, source control, chat, logs, or analytics. Route client requests through an authorized backend.
5. Before rotation, identify consumers and determine whether the provider supports overlapping credentials. Rotate or revoke, verify all consumers, and review redacted audit evidence.
6. Confirm every product-specific setting in official documentation for the deployed Infisical version and hosting model. Do not infer that this guidance has configured an account.

## Acceptance checks

- The skill package includes the existing security skill, a link to `references/infisical-secret-management.md`, and at least one dedicated evaluation case.
- The reference covers each control in `spec.md` and cites official Infisical documentation.
- The evaluation case rejects client-side secrets and asks for least privilege, environment separation, workload-appropriate authentication, and a rotation/revocation plan.
- The full evaluation JSON parses; case IDs are unique; the new reference link resolves.
- A scoped scan finds no Vietnamese-specific diacritics or high-confidence credential patterns in the newly authored reference and evaluation content.
- No Infisical account, secret, identity, live integration, or runtime test is created or claimed.

## Limits

This feature changes only role guidance and evaluation content. It does not configure a workload, validate a production policy, or prove that a particular authentication or rotation method is available in every Infisical deployment.
