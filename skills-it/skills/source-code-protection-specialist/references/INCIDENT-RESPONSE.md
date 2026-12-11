# Source code or credential disclosure — incident response

## Severity

**Critical:** active credentials or proprietary restricted source
confirmed reachable by the public; ongoing unauthorized actor access.
**High:** unintended shareable package or exposed bucket/endpoint
containing protected implementation. **Medium:** local guard bypass or
unverified distribution with limited evidence. **Low:** policy/hook
defense-in-depth gap without a known disclosure.

## IR sequence

1. **Declare incident and scope.** Capture who observed it, the exact
   resource/commit/artifact, provider access level, first/last known
   publication and exposed audience. Do not copy credentials into
   incident logs or chat.
2. **Contain safely.** In coordination with the owner, stop new public
   uploads/releases; disable the offending public endpoint if
   authorized. Avoid deleting logs/evidence first. Do not rewrite
   public Git history as an automatic fix.
3. **Secrets:** revoke and rotate confirmed active credentials in the
   service they grant access to, then test old credentials are
   invalidated and new consumers use replacement scopes. Deleting a
   token from Git does not revoke it.
4. **Investigate:** inspect audited artifact access, Git commits/forks,
   CI logs, package registry/asset CDN, tool egress and affected
   downstream identities. Protect PII and confidential source in
   records. Mark unknown extent as unknown, not zero.
5. **Recover:** close leak path, move *future* proprietary work to
   access-controlled origin, review permissions, configure provider
   rulesets and push protection, build redacted outputs, run
   independent negative tests and record residual past copies.
6. **Notify and legal review:** decide contractual/customer/regulated
   notifications with responsible owner or counsel; don't make
   unsupported claims about legal exclusivity. DMCA/takedown requests
   may be possible where rights apply but do not ensure full removal.
7. **Postmortem:** identify root cause, affected releases and controls
   that failed; add regression tests, rotation/authorization
   verification and a monitoring/recheck plan with an owner.

## Incident evidence checklist

- Incident ID, timeline, reporter, source classification and allowed audience.
- Public visibility/endpoint proof and evidence capture method.
- SHA-256 of *privately retained* original and offending artifact,
  with timestamp/limits (not authorship proof).
- All affected keys, systems and owners by **identifier only**; never
  include secret bytes in reports.
- Revoke/rotate/access-rule changes each verified with date and
  check result, not assumed.
- Outstanding copies/forks, missing logs and unverified endpoints
  recorded as residual uncertainty.

Out-of-scope: bypassing other parties' access controls, covert
tracking, unauthorized exfiltration, credential disclosure to external
scanners, or destructive history rewrites without owner approval.
