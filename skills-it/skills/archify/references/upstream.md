# Archify upstream provenance and usage

Source: [tt-a1i/archify](https://github.com/tt-a1i/archify), release line `v3.3.5`, reviewed commit `e49d268e89f10970039b2e14975a2da39720fa73` (2026-12-12). License: Apache-2.0; see upstream `LICENSE`, `NOTICE`, and `THIRD_PARTY_NOTICES.md`. This integration does not redistribute the upstream CLI or claim authorship of it.

The bootstrap verifies the SHA-256 digests of three checked-out upstream files:

| File | SHA-256 |
| --- | --- |
| `archify/SKILL.md` | `f3f2d1f3c8f08a8ec506d340279d1eeff58265fd248c5c7edf8a647b5431ef3f` |
| `archify/bin/archify.mjs` | `01ce5174ad07d5715376a5bc0facc81170417d623ef24ed97b22913de62bb4de` |
| `archify/LICENSE` | `cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30` |

**Runtime:** Node.js 18 or newer. The actual upstream skill and CLI may require additional browser tools to pass automated render review. A successful bootstrap only validates the downloaded source and is not proof that the generator or a browser export ran.

Typical commands after bootstrap (`RUNTIME` is the checked-out Archify directory):

```sh
ARCHIFY_UPDATE_CHECK_DISABLED=1 ARCHIFY_UPDATE_NOTICE_DISABLED=1 node "$RUNTIME/archify/bin/archify.mjs" doctor
ARCHIFY_UPDATE_CHECK_DISABLED=1 ARCHIFY_UPDATE_NOTICE_DISABLED=1 node "$RUNTIME/archify/bin/archify.mjs" finalize architecture candidate.json architecture.html --repo-root /absolute/project --quality showcase --json
ARCHIFY_UPDATE_CHECK_DISABLED=1 ARCHIFY_UPDATE_NOTICE_DISABLED=1 node "$RUNTIME/archify/bin/archify.mjs" code-analysis prepare /absolute/project --out /absolute/project/.archify/analysis
```

Always read the upstream skill's [authoring workflow](https://github.com/tt-a1i/archify/blob/e49d268e89f10970039b2e14975a2da39720fa73/archify/SKILL.md) and references for data schemas, path conventions and proof requirements. Cite actual repository evidence before using `--repo-root`. Where a runtime feature cannot be exercised, explicitly distinguish lack of verification from a product defect.
