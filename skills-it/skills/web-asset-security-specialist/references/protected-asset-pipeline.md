# Delivering and protecting original assets

## Match quality to authorized audiences

| Asset | Delivery route |
| --- | --- |
| Public preview | Create purpose-appropriate derivatives such as images/clips or reduced-detail GLB. Use versioned object keys and contracted public caching. Include only chosen assets and required metadata in builds. |
| Restricted original/HD | Keep in a private bucket/origin. Map asset, version, owner/ACL, and object key in the DB. APIs derive principals from actual sessions, authorize the exact asset, and grant only needed method/object/expiry scope. |
| Private workspace asset | Upload into owner/project scope using server-chosen keys. Bound size/type by flow. Verify multipart completion, content, and authorization before publication or preview-worker processing. |

Any bytes delivered to viewers can be retained. To protect original geometry, publish rendered video/images or simplified models instead. Use watermarks for attribution or release tracing as appropriate.

## Authorization enforcement chain

1. **Prevent origin bypass.** Review bucket ACLs, default endpoints, custom domains, origin access policy, and backup paths. Select stack-appropriate backend/CDN origin access, such as a private bucket with origin access control. Verify intermediary identities and required object scope.
2. **Authorize before granting files.** Signed URLs are temporary bearer grants. Sign the correct key, version, HTTP method, and playback/download lifetime. For immediate permission-change revocation, validate grants/sessions on every serving request or use suitable provider revocation controls. Consider grant refresh for segmented/Range video and keep signed URLs out of logs/analytics.
3. **Cache by response type.** Separate publicly cacheable content from link-grant responses, session data, and private assets. For private edge caching prove entitlement/signature checks occur before cache-hit delivery. Until demonstrated, use no-store or shared-cache bypass there. Apply policy to `GET`, `HEAD`, `Range`, and conditional responses.
4. **Preserve client usability.** Set `Content-Type`, CORS, and CORP for actual player/viewer hostnames. Test images, fonts, video, GLB, WASM decoders, and iframes with deployment settings. Distinguish authorization failures from media-loading/decoding failures.

## Acceptance matrix in the assigned environment

| Case | Expected observation |
| --- | --- |
| Guest catalog viewing | Receives chosen derivatives. Public exports, bundles, and Network contain only intended public versions. |
| Authorized owner download | Correct version/MIME; video seeking/model viewing succeeds where supported, including Range requests. |
| Other/revoked user | Denied before origin reads or grant issuance. Test initially and after authorized owner access to verify caches. |
| Expired/wrong-scope grant | Denied at the correct time/scope. Auxiliary methods expose no private content/metadata. |
| Direct storage/origin URL | Guest access denied. Verify configuration and assigned fixture/staging requests while ensuring valid backend/CDN requests still succeed. |

Sources: [CloudFront private content](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-overview.html) and [Cloudflare R2 presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/).
