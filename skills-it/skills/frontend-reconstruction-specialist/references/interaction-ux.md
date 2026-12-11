# Measuring UX and motion with Rebuild Lens

Build a table by route and component. Each row needs a user task, initial state, specific input, visible feedback, and outcome. Choose the matching capture/state/viewport. Retrieve `interactionReviewPlan` and `componentStatePlan` through MCP.

When DOM state changes and CSS interpolates between values, use the [CSS transition workflow](css-transitions.md) to measure properties, reversal, focus, and reduced motion.

For scroll, JavaScript, route, canvas, or combined timelines, use the [web motion map](web-motion.md).

## Run real interactions

1. Confirm visible UI readiness, then save a before PNG. Use suitable buttons, mouse, keyboard, touch, wheel, or drag. In embedded frames, identify the correct frame and visible control. Record selector/label, input, focus, and input start time.
2. Record intermediate frames and a stable after image. For fast motion, use Playwright video and inspect consecutive frames. Measure rect, transform, opacity, clipping, and layer order. Record `aria-expanded`, `aria-selected`, or `aria-pressed`, focus, and UI results. Event-based samples help interpret motion; video supplies actual running pixels.
3. Test reverse paths, repeated input, and mid-transition changes where supported. For menus, modals, and dropdowns, check focus entry/exit and closing. For dynamic data, correlate effects with action-specific network activity and reproduce waiting, empty, or error states through normal use where possible.
4. For video, wait for metadata/rendering. Record poster/first frame, autoplay versus explicit play, pause, seek, loop, crop, and offscreen behavior. For images, identify layers that translate, rotate, blur, scale, or change crop. For canvas, distinguish bounds from internal pose. For layout, measure before/during/after reflow, reading order, and focus.
5. Repeat relevant desktop, mobile, keyboard, touch, and reduced-motion checks. Verify feedback remains under reduced motion. When implementation is requested, choose mechanisms by UX meaning and repeat local tests. Separate observed behavior, verified implementation, and build-specific decisions.

## Run the action helper

In `skills-it`, `mcp-server/browser_ux_trace.py` reads JSON steps containing `name`, `action`, `selector`, and a `watch` list. Use CSS selectors, add `value` for `fill`/`press`, and `durationMs` to extend sampling if needed. Example Search-opening step:

```json
[
  {
    "name": "open-search",
    "action": "click",
    "selector": "button[aria-controls='search-panel']",
    "watch": ["#search-panel", "#search-panel input"]
  }
]
```

Run `python mcp-server/browser_ux_trace.py URL --actions actions.json --out evidence --video`. Replace URL/selectors with the inspected page/DOM. The helper supports `click`, `tap`, `press`, `fill`, `hover`, and `focus` within one document. Use `--touch` for tap. Use direct Playwright for navigation, complex nested interaction, or dragging, retaining corresponding before/after video.

At handoff, identify exercised states, viewport, input, images/clips, measurement confidence, and unverified aspects. Check logos, assets, and source against verified reuse scope.
