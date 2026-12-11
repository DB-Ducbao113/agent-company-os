# CI/CD, software supply chain and build provenance

Treat **software integrity** as a separate goal from **source
confidentiality**. An attestation can verify who/what built a release;
it does not remove embedded source from that release.

## Supply-chain workflow

1. Identify the protected source revision, trusted builder, CI runner
   ownership, workflow triggers, package/dependency registries and
   build inputs. Map secrets and private asset paths separately.
2. Pin third-party CI actions by commit SHA where appropriate,
   lock dependencies and review install/postinstall scripts.
   Allow read-only code checkout on untrusted PRs; deny production
   credentials to untrusted contributors and forks.
3. Use least-privilege GitHub Actions `permissions`, environment
   approval for sensitive deployments, secrets via vault/OIDC
   identity, network egress restrictions where available, separate
   build and deploy jobs, and disposable build runners.
4. For each artifact, compute a digest **after its exact final bytes
   are built**, link it to the source revision and workflow, and
   optionally generate attestation/provenance via a trusted build
   service. If the host supports signing, store signing authority
   separately from untrusted build workloads.
5. Verify the attestation subject digest, builder trust, expected
   source location and build conditions before distributing.
   Record mismatch as a release blocker; never infer that signed
   means free of source maps, credentials, or unsafe code.
6. Inspect the actual distribution output and cached downloads:
   HTML, scripts, source maps, archives, Docker layers, manifests,
   generated docs, crash logs, symbols and intermediate assets.
   A debug build or forgotten source map can undo all UI watermark work.

## SLSA and SBOM distinctions

**SLSA Build provenance:** who built an artifact, from which inputs
and using which process; attestation must be verified against a
trusted builder identity. **SBOM:** what components/dependencies were
included; it is not proof of provenance or security. Neither prevents
someone from copying bytes supplied to them.

Be conservative with feature entitlements: GitHub artifact attestation
and SLSA levels can vary by host, plan and workflow. Do not claim a
SLSA Build level without documented constraints and independent
verification. Use explicit `NOT_VERIFIED` for signature checks
that were not executed.

## QA matrix

| Negative case | Expected |
| --- | --- |
| Build from unexpected ref | Reject before publish |
| Missing/mismatched artifact digest | Reject |
| Wrong builder identity | Reject |
| Attempt to expose secret on fork PR | Not accessible |
| Source map or private research file in release ZIP | Block |
| Public CDN serves internal original | Block and investigate caching |
| Unverified artifact claimed signed | Finding remains open |

References: [SLSA v1.2 provenance](https://slsa.dev/spec/v1.2/build-provenance),
[SLSA source verification](https://slsa.dev/spec/v1.2/verifying-source),
[GitHub artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations),
[NIST SSDF](https://csrc.nist.gov/projects/ssdf).
