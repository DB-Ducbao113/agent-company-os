# Crawling routes and states with Playwright

## Build the inspection inventory

- Start from the supplied URL. For multi-page inspection, identify routes through menus, in-flow links, and a published sitemap. Crawl only scoped routes/flows. Deduplicate repeated links, tracking queries, and shared-template pages where appropriate. Preserve queries/hashes that change content or state. Distinguish directly inspected routes from identified routes.
- Create a row for every important route/state pair. One URL may have default, menu-open, submenu-selected, Search-open, query-entered, and closed states. Record viewport, input, and selector/role. Identify the correct context for iframes, nested menus, or independently scrolling containers before interacting.
- Use the corresponding Rebuild Lens package for images, DOM, CSS, fonts, and region measurements. Call MCP with the capture ID to compare actual state and image limits. If the exact state has no package, measure it directly with Playwright and identify the evidence source.

## Run the browser and collect sources

1. Attach Console, Network, JavaScript error, and frame listeners before `goto`. Label each action, from `navigation` to menu opening, scrolling, or showing results. Use actual page controls. Wait for observable readiness such as a visible panel, loaded font/model, and rendered object. Trigger lazy loading by reaching the region or opening the relevant control before concluding a resource is absent.
2. Capture images and DOM per state. Read computed styles, matched rules, rendered fonts, and component display layers. Compare against the Capture Pack. Record the 3D canvas bounds separately and preserve images/clips as evidence of internal action. For iframes, record URL and visible controls; interact through Playwright when the frame is accessible within scope.
3. Collect JS/CSS actually received by Chrome when code collection is requested. Use `--devtools --save-sources` for Rebuild Lens helper route/scroll passes; use direct Playwright for Search or demo-opening clicks. Preserve source paths, response type/status, route, and first-triggering action. Add file size and SHA-256 to local files. Hashes may deduplicate identical bytes while retaining mappings to every URL/state. Record font, video, GLB, and WASM URLs, types, and actual roles for later investigation.
4. Distinguish built bundles, readable source maps, official repositories, and missing server code. For Search/dynamic data, record method, path, trigger, and displayed data needed by the frontend. Exclude credentials, cookies, token-bearing URLs, and private data from handoff. Verify reuse permissions for each interface/resource source.

## Review motion frame by frame

- Sweep both directions at the same actual scroll positions. Save two stationary images to identify autonomous motion. Inspect intermediate frames for rotation, layer changes, separation start, or completion. Narrow the interval and sample more densely around rapid changes.
- Record real input for hover, drag, inertia, or video. Wait for source readiness before recording. Inspect consecutive frames during transitions for motion order. Record scroll position, time, and loading state separately. If the same position differs by direction, retain both and retry with suitable waits before inferring a mechanism.
- Verified Anime.js examples: Home requires bidirectional scrolling and denser sampling where the model separates and transitions to Editor. Docs requires typing `timeline` to trigger Search requests. Editor requires bringing the demo iframe into view to trigger late-loaded modules. These require different actions despite all collecting browser evidence.

## Network failures and compatibility

- Capture the loaded state, take the browser context offline, and repeat a read action such as refreshing a list. Compare failed requests with UI messages, stale data, and genuinely empty states. Restore networking, try refresh, and confirm successful responses or changed data. A usable button establishes interaction availability only.
- Open the same route with JavaScript disabled to inspect fallback messaging. Record HTML response, visible content, and the JavaScript-enabled state. Distinguish intentional JavaScript-disabled tests from errors during normal execution.
- Record engine, desktop/mobile mode, viewport, and size-based restrictions. After a dialog, wait until it closes or start a new context. For click timeouts, inspect overlays, state, and element stability, then try standard keyboard input. Separate mouse, keyboard, and physical-device results. Flag automated checks needing human review, such as contrast on transparent backgrounds.

## Verify scope before handoff

Every inspected row needs route, viewport, state, action, and suitable evidence. Compare the manifest with actual files and hashes when bytes were saved. Identify missing screenshots, unloaded resources, Console errors, frames, and unverified server portions. For local delivery, start the server and repeat Playwright interactions, including narrow screens and important transition frames. Deliver the running URL, collected source package, images/clips, and measured scope. For analysis-only requests, deliver the evidence package and report.
