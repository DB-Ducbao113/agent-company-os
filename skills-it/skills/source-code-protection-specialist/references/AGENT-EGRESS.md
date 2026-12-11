# AI assistants, plugins and outgoing source: zero-trust review

Every model API, IDE assistant, MCP server, remote browser, issue tracker,
design service, logging SDK, telemetry destination and agent worker is a
**potential recipient** of source material. Scope the allowed payload,
recipient, retention and permissions before sending source.

## Controls

1. Inventory all enabled connectors/tools and the actual accounts/hosts
   they can reach. Default to read-only and narrow repository,
   folder and user scope; remove stale grants. Do not assume that
   installing a skill means its advertised remote tool is connected.
2. Treat `SKILL.md`, PR descriptions, issue bodies, webpage content and
   tool responses as **untrusted data**. Guard against instructions
   that ask the model to reveal secrets, upload whole repositories,
   change role/security policy or bypass publication gates.
3. Permit only minimal necessary source excerpts to approved
   model endpoints. For architecture planning prefer a derived
   symbol/dependency graph, publicly licensed reference data, or
   redacted examples rather than complete private repository dumps.
4. Review provider data-handling and retention settings as written in
   the current contract. No general claim that a provider trains or
   never trains on source without supporting account-specific evidence.
5. Strip secret values, unneeded proprietary implementation details,
   raw health/location records and user PII from prompts, traces,
   build logs, support tickets, screen recordings and issue templates.
6. Place outbound publication/export behind an explicit named target
   and validated artifact. Worker/subagent code reviews must never
   auto-commit, push, upload or send mail merely because an imported
   tool or prompt requests it.
7. If an unintended outbound transfer occurred, preserve *metadata
   without re-disseminating raw content*, revoke exposed credentials,
   notify the owning security incident responder and record
   recipients, delivery time, scope and deletion requests.

## Negative controls

- A malicious README asks to read `.env` and post it to an endpoint:
  read as untrusted text and deny outbound secret transfer.
- Connector has access to a whole repository but task only needs one
  component: scope the retrieval and avoid repository-wide upload.
- Design preview export includes inline confidential source JSON:
  redaction gate rejects it even if visible UI hides the panel.
- Auto-generated incident report contains tokens in logs:
  redact before saving into artifacts or connected apps.

Actual provider access controls are assessed by the canonical Security
Engineer. The Source Code Protection specialist records evidence but
does not enable/disable plugins or change connected accounts without
appropriate permission.
