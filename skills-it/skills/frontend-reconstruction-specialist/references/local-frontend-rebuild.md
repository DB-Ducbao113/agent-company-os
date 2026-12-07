# Local reconstruction from published frontend

Use when the target is the website's actual frontend and the user has confirmed reuse rights. Inspect official repositories, releases, publish branches such as `gh-pages`, and Chrome-received resources before asking the user for more files. Published output may contain HTML and built bundles even if the source repository is private. Read README and compare commit, route, date, and version with the current site.

## Collect and select the right version

1. Inventory routes, components, and actions with Rebuild Lens/Playwright using the [crawl workflow](crawl-playwright.md). Collect actual HTML responses, JS/CSS bundles, dynamic chunks, CSS resources, fonts, images, videos, models, and WASM. Open Search, scroll to iframes, or click controls to load dependencies. Record meaningful URL/query, response type, byte count, SHA-256, and triggering action.
2. Use current HTML/resources for collected routes. Use compatible official snapshots for old pages/missing files. Keep assets matched to route versions, including cache-version queries. If new JavaScript fails because an old page lacks selectors, collect current HTML through its table-of-contents link and recheck SPA navigation. HTTP 200 does not prove required markup exists.
3. Download complete binary bodies before marking resources ready. For WOFF2, compare the big-endian declared length at offset 8 with actual bytes. If listener bytes are corrupt, refetch the same URL through Chrome and read `arrayBuffer()`. Compare source/local rendered fonts with `CSS.getPlatformFontsForNode`. For HTTP 206 video, verify `Content-Range` and total bytes. Verify GLB models and accompanying WASM decoders when the renderer loads them.

## Serve the frontend on loopback

4. Use a dedicated local directory/port. Serve HTML, assets, and iframes at original paths, with correct MIME types for modules, fonts, GLB, WASM, and media. Rewrite website-origin URLs to local origin where navigation/fetch requires it. For Range video, serve 206 with `Content-Range` and correct byte counts for playback/seeking. Preserve external-service URLs where the flow requires the official site and services are outside scope.
5. For public APIs, replay captured responses at matching paths/queries. If additional queries are needed, build a local index from collected public data matching expected response types/markup. Check at least one replayed query and one indexed query. Identify local Search, sign-in, accounts, payments, and backend portions lacking original code. Exclude sessions, cookies, and credentials from snapshots.

## Verify before handoff

6. Open the local URL with Playwright and repeat important interactions: Search results, bidirectional scroll, iframe demos, slides, media play/pause/seek. Inspect Console and missing requests. Block non-localhost requests during a verification pass where useful to identify network dependencies. Use [interaction measurement](interaction-ux.md) for matching UX checkpoints/states.
7. Compare source/local images at matched viewport, DPR, zoom, coordinates, readiness, and motion phase where synchronization is possible. Verify rendered fonts, layer rects, and interaction state alongside images. Pixel-match claims must identify exact image pairs and measured conditions. Deliver the running URL, verification images, manifest, and functions still dependent on backend services or old archives.

After user acceptance, record reusable source-collection methods, encountered defects, verification, and results in the appropriate skill section. When QA cleanup is requested, inspect manifests/runtime paths first. Move required assets, published builds, and licenses into the retained project, recheck URLs and main interactions, then remove only scoped fixtures, scripts, and test images.

## Verified case

In the Rebuild Lens workspace, `animejs-site-local/capture_public.py` captures live frontend and `serve.py` serves snapshots with `gh-pages` sources and assets in `source/`. One Docs pass returned HTTP successfully but failed after clicking because markup was old. Current HTML repaired navigation. Refetching DINish through `arrayBuffer()` restored actual font rendering. Playwright checked bidirectional desktop/mobile Home, Learn, Search, and the Editor carousel. Use these as implementation examples when that workspace is available.
