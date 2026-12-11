# Infisical secret management

Use Infisical as a secret-management control, not a substitute for application authorization. Verify product capabilities and defaults against the official documentation and the actual deployment/version.

- Separate development, staging, and production secrets. Give each workload a distinct machine identity with the minimum project, environment, path, and role permissions it needs; use broader organization scope only for a documented need. Review permissions regularly.
- Select a supported authentication method suited to the workload. Universal Auth uses a Client ID and Client Secret to obtain an access token; treat these as bootstrap credentials, protect them in an approved server-side mechanism, use bounded lifetimes, and review trusted-IP settings rather than assuming defaults are restrictive.
- Never place privileged secrets or tokens in source control, browser or mobile bundles, chat, logs, or analytics. Route client requests requiring privileged access through an authorized server-side service. Do not print secret values in tests or reports.
- Inventory consumers before rotation. Plan issuance, rollout, consumer refresh verification, revocation, incident response, and rollback or maintenance. Rotation behavior depends on the provider and integration; single-phase rotation may interrupt consumers. Do not promise zero downtime.
- Review access and change audit events and retention or streaming controls where available. Record redacted actor, event, resource, and time evidence without secret values. Verify the availability and behavior of controls for the deployed edition and version.

Official references: [machine identities](https://infisical.com/docs/documentation/platform/identities/machine-identities), [Universal Auth](https://infisical.com/docs/documentation/platform/identities/universal-auth), [rotation](https://infisical.com/docs/documentation/platform/secret-rotation/overview), and [audit logs](https://infisical.com/docs/documentation/getting-started/concepts/audit-logs).
