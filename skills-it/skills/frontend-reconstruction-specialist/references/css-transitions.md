# CSS transitions for UX

Every transition should communicate feedback users actually see or need to understand. Record state pairs and directions, such as dropdown open/close, button press/release, tab change, focus/blur, or an interrupted drawer close.

## Inspect and measure

1. Identify the trigger, moving node, children, pseudo-elements, and clipped regions. Before input, record DOM/ARIA state, focus, rect, and relevant CSS values. In DevTools **Elements → Styles**, find rules for both states. Record changing properties, `transition-property`, duration, delay, easing, CSS variables, and media conditions. For value lists, map each value to its property. Run the interaction to confirm which properties interpolate when `all` is used.
2. Open **Animations** before clicking to replay and inspect timing. In Playwright, use real input and register `transitionrun`, `transitionstart`, `transitionend`, and `transitioncancel` listeners beforehand. Record monotonic timestamps relative to input, property names, pseudo-elements, and `elapsedTime` in seconds. `elapsedTime` measures active transition time; use event timestamps to check delays and sequencing between layers. Inspect `element.getAnimations({ subtree: true })`, identify `CSSTransition`, and record `transitionProperty` and `effect.getTiming()`. A CSS declaration or isolated intermediate screenshot does not establish the mechanism.
3. Save before/mid/after images through video or checkpoints, recording rect, opacity, transform, and interaction state at relevant moments. Use `animations: 'allow'` for Playwright motion screenshots. `'disabled'` may fast-forward to completion and emit `transitionend`. Label any Web Animations pause/seek as frame inspection. Run an independent real-speed pass to check rhythm and reversal.
4. Test open/close, hover/leave, focus/blur, or tab switching as applicable. Reverse input before completion. Record the reversal frame, cancellation events, remaining time, and final state. Browsers may shorten reverse transitions. Test reduced motion, keyboard, touch, and breakpoints in the actual flow. Separate data-arrival time from CSS start when new data changes motion.

The following JavaScript can run through Playwright before input. Attach tracing to a container holding inspected nodes, then read the returned array in page context. It supports event verification; use separate video or images for pixel comparison.

```js
(root) => {
  const log = [];
  for (const type of ['transitionrun', 'transitionstart', 'transitionend', 'transitioncancel']) {
    root.addEventListener(type, (event) => {
      log.push({
        type,
        atMs: performance.now(),
        node: event.target.id || event.target.tagName,
        property: event.propertyName,
        pseudo: event.pseudoElement,
        elapsedSeconds: event.elapsedTime,
      });
    });
  }
  return log;
}
```

For example, retain the returned value as a `JSHandle` with `locator.evaluateHandle(...)`, then call `handle.jsonValue()` after interaction. For nodes without IDs or repeated tags, narrow the container or identify nodes by DOM structure.

## Implementation and acceptance

- Choose properties intentionally. Prefer `transform` and `opacity` for suitable slide/fade effects. When layout must resize, inspect reflow, clipping, focus position, and frame timing at target viewports. For multiple layers, record each property's duration, delay, easing, and direction in the UX table. Match measured timings for reconstruction; for new designs, select timings by function and review at real speed.
- Synchronize visual and interaction state. A closing drawer may need to stop receiving focus/input immediately while its exit animation continues. `pointer-events: none` and `opacity: 0` can still leave elements in Tab order. Check `aria-expanded`, focus entry/exit, Escape where appropriate, and focus restoration to the trigger. Correct state must be reached even if transitions cancel, emit no event, or have zero duration.
- For transitions into/out of `display: none`, use `@starting-style` and `transition-behavior: allow-discrete` where supported, or retain the node through a cancellation-aware exit lifecycle. Test actual open/close fallbacks. Under `prefers-reduced-motion: reduce`, remove large movements while preserving state cues such as borders, color, or immediate changes.
- Repeat matching input/viewports locally. Compare before/mid/final states, both directions, and rapid reversals. Separate verified CSS, measured values, intentional differences, and unobserved behavior. View Transitions, CSS keyframes, WAAPI, and canvas require their own evidence.

| Test case | Minimum evidence |
| --- | --- |
| Button, tab, or checkbox | Press/release, keyboard focus, selected state after completion or motion disabling. |
| Menu, dialog, or drawer | Open/close, mid-animation reversal, focus/input regions while closed, backdrop brightness, panel entry/exit timing. |
| Accordion or height-changing layout | Readable content, clipping, focus position, before/mid/after rects, and rapid repeated input. |

References: [CSS Transitions 1](https://www.w3.org/TR/css-transitions-1/), [CSS Transitions 2](https://www.w3.org/TR/css-transitions-2/), [Chrome DevTools Animations](https://developer.chrome.com/docs/devtools/css/animations/), and [Playwright screenshot](https://playwright.dev/docs/api/class-page#page-screenshot).
