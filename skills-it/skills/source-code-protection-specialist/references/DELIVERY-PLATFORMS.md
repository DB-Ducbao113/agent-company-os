# Preventing source disclosure across delivery platforms

## Web / frontend / static demo

**Assume anything sent to the browser is obtainable.** Never ship
proprietary algorithms, secret API keys, privileged business rules,
full source snippets, unreleased models or sensitive datasets in
HTML/JS/CSS, inline JSON, WASM, source maps or downloadable archives.

Use a separate public build that consumes demonstrative values and
owner-approved derivatives. Treat DevTools, `curl`, offline archive
downloads, cache/CDN and view-source as equivalent access routes.
Remove unnecessary production source maps; if private maps are required
for error symbolication, store them in restricted error-monitoring
service storage. Review `GET`, `HEAD`, `Range`, conditional caching,
CDN cache keys, object-store origin policy and error pages.

Copyright notice and a repeated watermark may help identify a stolen
image. Watermarks are not access control, and branding must respect
existing public licenses.

## Android / iOS Flutter

- Release compilation and Flutter's supported
  `--obfuscate --split-debug-info=<private-dir>` for applicable native
  targets may increase reverse-engineering effort. Verify supported
  flags using the actual installed Flutter version. Keep matching
  symbol files private for crash decoding and backup.
- Obfuscation may change stack traces and plugin/reflective behavior;
  run release-mode integration tests before adopting it. It is not
  available as a generic solution for Flutter Web.
- Android R8/proguard and Apple release stripping are defense in depth,
  not source secrecy. A determined user can analyze binaries, network
  traffic, decompiled pseudocode, and runtime memory.
- Keep only logic that **must function offline** on device. A
  server-side licensed/model algorithm can be withheld from a
  client, but do not move essential fitness safety/measurement logic
  server-side without analyzing offline, latency, consent and privacy.
- Never embed service-role keys/private signing keys in mobile apps;
  restrict public client tokens by backend authorization and policy.

Official Flutter guide: https://docs.flutter.dev/deployment/obfuscate

## Backend / cloud / private assets

Protected server-side code must live behind private source control,
scoped CI credentials and access-controlled infrastructure. Review
container `COPY` instructions, multi-stage builds, image layer history,
debug endpoints, public logs, backups, storage buckets, OCI registries
and deployment artifact ACLs. Use user/tenant authorization on every
restricted download and keep private originals outside public bucket
paths. Signed URLs are temporary bearer grants, not content encryption
once delivered.

## 3D, design, documents and academic work

Do not publish original `.blend`, high-resolution textures, model rigs,
commercial assets without redistribution rights, unpublished equations,
private datasets or raw GPS traces as part of a web demo. Share
reviewed 2D captures, lower-detail derivatives or sanitized datasets
instead. A visual watermark cannot defend an actual GLB/FBX delivered
to the device.

## Validation instructions

1. Build **private** and **public** outputs independently.
2. Inspect final file listings, content, embedded source strings,
   `.map` files, metadata, nested ZIP/TAR entries and suspicious keys.
3. Test unauthorized viewer requests in a permitted staging fixture,
   including cache-hit, expired and revoked privileges.
4. Exercise public UI and private UI separately (small/large screen,
   print, JS-off where relevant) to verify no sensitive functionality
   was accidentally left in shareable files.
5. Link each finding to an actual artifact and save a redacted report.

If any confidential code is **legitimately required on the device**,
record that confidentiality is limited; do not invent cryptographic
protection to disguise the unavoidable exposure.
