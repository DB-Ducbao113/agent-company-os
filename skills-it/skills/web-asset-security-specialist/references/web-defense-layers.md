# Designing web defenses and verifying deployment

Establish hostnames, app/API/admin/storage routes, authorized audiences, and protected data. For each layer record enforcement location, configuration/code evidence, and one allowed plus one denied case in the assigned environment.

| Layer | Design and verification |
| --- | --- |
| Edge/origin | Use TLS to the edge and origin as appropriate. Restrict origin via private networking, tunnels, origin authentication, firewall, or suitable mechanisms. Apply flow-specific rate limits/WAF with false-positive measurement. Verify correct hosts and roll out layers while preserving legitimate flows. |
| Browser | Build CSP from actual script/style/font/media/connect/worker sources, starting with Report-Only if appropriate. Check framing, referrer, and MIME policy. Before broad HSTS scope verify all affected hostnames support HTTPS. Test actual font, video, GLB, and WASM routes. |
| Sessions/identity | Use the project's approved login/session mechanism. Set cookie `Secure`, `HttpOnly`, `SameSite`, and minimal domain/path for actual flows. Renew/revoke sessions on suitable events. Verify CSRF for cookie-authenticated mutations. Admin authorization/access controls follow business rules. |
| API/business logic | Authorize every action/resource, from lists/details to downloads, edits, jobs, and admin. Enforce input types/limits, parameterized queries, suitable output encoding, and server quotas. Test cross-account/tenant isolation including caches/background jobs. |
| DB/objects/replicas | Separate app, worker, migration, and backup identities. Store secrets in the environment's secret manager. Restrict DB/bucket access by network/permissions, apply appropriate encryption, and test recovery. See [private asset pipeline](protected-asset-pipeline.md). |
| Build/operations | Inspect sensitive build data, environment separation, dependencies, and third-party code. Alert on authorization events, errors, access rates, and admin changes according to risk. Prepare grant/session revocation, key rotation, cache purge, and origin isolation for incidents. |

WAF acts at the edge; data authorization belongs at APIs, storage, or designed edge gates. CSP controls browser behavior; private file authorization belongs at the serving boundary. Assign owners so enforcement paths remain covered.

## Implementation order

1. Inventory all paths exposing protected data, including previews, source maps, storage origins, and URL-grant endpoints. Prioritize server authorization and origin restrictions. Publish only purpose-appropriate minimal assets.
2. Establish sessions, cache policy, and permission lifecycle. Test in staging with two users and fake assets. Warm caches with valid requests, then repeat denied cases including actual media behavior.
3. Add/harden headers, monitoring, and load controls for the stack. Recheck UI/auth, uploads/downloads, streaming, and admin. Select ASVS requirements by risk/scope and record executed cases, inspected configuration, and gaps.

Sources: [OWASP ASVS](https://asvs.owasp.org/), [OWASP CSP](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [OWASP Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), and [Cloudflare Authenticated Origin Pulls](https://developers.cloudflare.com/ssl/origin-configuration/authenticated-origin-pull/).
