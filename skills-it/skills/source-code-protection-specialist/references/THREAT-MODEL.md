# Source and research IP threat model

## Asset register template

For each asset record **asset ID, owner/rights basis, version/source,
classification, current storage, every legitimate recipient, forbidden
recipients, exposure events, and retention**. Do not gather the asset bytes
in the task report. Some research files may contain third-party material
with licenses that allow copying. Avoid false exclusive ownership.

| Surface | Attacker/accidental path | Boundary & actual defense | Proof |
| --- | --- | --- | --- |
| Public Git history | Anyone clones old commits/forks | Confidentiality already lost for published bytes; move future development to private access under owner control | Provider visibility, audit of history, documented old exposure |
| Private Git | Compromised PAT, broad collaborator, external fork | Scoped accounts, MFA, expiry, audit logs, private visibility, server-side restrictions | Allowed/denied account checks |
| Local workstation | Staged `.env`, copied archive, stolen laptop | Disk encryption, keychain, strict file permissions, staged DLP | Synthetic secret/force-add negative checks |
| CI/CD | PR workflow reads production secret, logs artifact | OIDC short-lived grants, restricted environments, artifact minimization, trusted runners | Provenance/CI permissions and redacted log review |
| Browser and mobile | Source map, JS, APK, WASM, 3D source mesh | Do not ship confidential original; backend service where feasible; compiled obfuscation only increases effort | Inspect shipped bytes and download endpoints |
| AI agents/MCP | Prompts or uploads carry source into service | Explicit provider allowlists, minimum file context, retention review, narrow plugin scopes | Outbound request/export inspection |
| Preview/screenshot | Hidden inline JSON, internal URL, full-resolution image | Separate redacted export, watermark for attribution, owner approval | Compare final artifact with asset inventory |
| Dependencies | Package install script or provenance tampering | Pinned source, attested/signed builds where supported, review/sandbox | Dependency and builder provenance |

## STRIDE and risk scoring

Apply Spoofing (token impersonation), Tampering (malicious source/dependency),
Repudiation (disputed export), **Information Disclosure (primary)**,
Denial of Service (release freeze), Elevation of Privilege (collaborator
exfiltration) against each boundary.

Rate risk using likelihood and impact, not numerical confidence theater:
`CRITICAL` = proven public exposure of restricted source or active secret;
`HIGH` = unrestricted direct path to restricted original;
`MEDIUM` = bypassable local defense/partial unknown with bounded impact;
`LOW` = defense-in-depth gap without an observed exposure.
Do not downgrade a confirmed public clone because a notice was added.

## Access matrix

| Actor | Original source | Redacted demo | CI secrets | Private build symbols |
| --- | --- | --- | --- | --- |
| Owner | Allow | Allow | Scoped via secure workflow | Allow in private storage |
| Approved engineer | Conditional least privilege | Allow | Deny plaintext | Conditional |
| CI runner | Job-scoped, limited | Build as needed | Short-lived scoped access | Upload to restricted storage |
| Public visitor | Deny | Allow only after approval | Deny | Deny |
| AI connector | Explicit task-scoped minimum only | Conditional | Deny | Deny |

Do not infer real permission from this sample. Verify the target's
actual access controls and contractual terms. Client access checks
cannot enforce permission for a server-hosted source file.
