# Research: Infisical Security Guidance

**Feature**: [Infisical Security Guidance](spec.md)
**Date**: 2026-03-16

## Decision 1: Describe Infisical as an optional secret-management control, not a complete security boundary

**Finding**: Infisical documents central storage and delivery of application secrets. Its hierarchy is Project → Environment → Folder → Secret, and it supports multiple delivery methods.

**Decision**: The skill will position Infisical as one way to manage server-side secrets. It will still require application authorization at the API/storage boundary and will not treat possession of a difficult-to-guess URL or access to Infisical as end-user authorization.

**Rationale**: Central storage helps reduce secret sprawl but does not replace per-user/per-resource authorization in the application.

**Source**: [Secrets management overview](https://infisical.com/docs/documentation/getting-started/choose-a-product/secrets-management/overview.md)

## Decision 2: Scope machine identities to the workload

**Finding**: Infisical machine identities can be project- or organization-scoped. Project identities access their project; organization identities can be added to multiple projects and can perform organization-level actions. An identity has a role and an authentication method.

**Decision**: Recommend a project identity with the minimum required role when the workload serves one project. Use organization scope only when verified cross-project needs require it. Separate environments and avoid sharing production credentials with development or staging.

**Rationale**: The narrowest practical identity and environment boundary reduce the impact of a compromised workload credential.

**Source**: [Machine identities](https://infisical.com/docs/documentation/platform/identities/machine-identities.md)

## Decision 3: Choose authentication based on the workload; protect Universal Auth bootstrap credentials

**Finding**: Universal Auth exchanges a Client ID and Client Secret for an access token. The documentation describes token TTLs and trusted-IP settings; the documented default for Client Secret trusted IPs is broad (`0.0.0.0/0`).

**Decision**: Tell maintainers to choose an authentication method supported by the actual workload. When Universal Auth is appropriate, treat its Client Secret as a bootstrap credential, keep it in an approved secret store rather than code or client bundles, use bounded token lifetimes, and explicitly configure trusted IP ranges where the deployment supports them. Verify current defaults before use.

**Rationale**: A central manager can still have a bootstrap secret; it must not be presented as secretless. Broad defaults must not be assumed safe.

**Source**: [Universal Auth](https://infisical.com/docs/documentation/platform/identities/universal-auth)

## Decision 4: Describe rotation as provider-dependent

**Finding**: Infisical documents dual-phase and single-phase rotation models. Dual-phase rotation overlaps credential validity; single-phase rotation invalidates old credentials immediately and may interrupt dependent services.

**Decision**: The guidance will require a consumer inventory, coordinated credential rollout, verification of all consumers, and a revoke/rollback plan. It will not promise zero downtime or universal automatic rotation.

**Rationale**: Rotation depends on the provider's capabilities and the application's refresh behavior.

**Source**: [Secret rotation](https://infisical.com/docs/documentation/platform/secret-rotation/overview.md)

## Decision 5: Use audit evidence without copying secret values

**Finding**: Infisical documents immutable audit events with actor, event type, affected resource, timestamp, IP, and client-source metadata; it also documents external audit streaming.

**Decision**: Recommend reviewing relevant access/change events and retention/streaming controls for the deployment. Reports must cite event metadata or redacted locations, never copy secret values or authentication tokens.

**Rationale**: Audit evidence supports incident response without creating another secret disclosure path.

**Source**: [Audit logs](https://infisical.com/docs/documentation/getting-started/concepts/audit-logs.md)

## Alternatives considered

- **Standalone Infisical skill**: rejected because the user selected extending the existing security specialist and no new role is needed.
- **Live Infisical integration or account setup**: out of scope; no target project, approved account, or credentials were provided.
- **Prescribe Universal Auth for all workloads**: rejected because the official docs describe multiple authentication methods and workload environments differ.
- **Promise automatic, zero-downtime rotation**: rejected because the official docs distinguish dual-phase and single-phase behavior.

## Research limitations

- No Infisical account or target workload was available; no permissions, actual policies, versions, or live behavior were inspected.
- Official documentation was read on 2026-03-16. Maintainers must verify the docs for their chosen deployment/version before applying settings.
- No identity-provider federation method is prescribed here; the reference will direct maintainers to select a currently supported method for their workload.
