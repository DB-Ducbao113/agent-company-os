# Choosing, inspecting, and verifying web motion

Describe effects through user behavior before selecting a library. Record trigger, actual state, moving properties/objects, progress controller, and endpoint. One component may use JavaScript for open state, CSS for backdrop fading, and a timeline for an internal rotating model.

| Mechanism | Use and evidence to find |
| --- | --- |
| CSS transitions/keyframes | Transitions connect two states; keyframes provide multiple phases, loops, or preset rhythm. Find matched rules and `CSSTransition`/`CSSAnimation`, then inspect running values. [Transition workflow](css-transitions.md) |
| Web Animations API | JavaScript play, pause, reverse, cancel, or seek control. Inspect handles in `getAnimations()`, `effect.getKeyframes()`, `getTiming()`, `playState`, and timelines. Compare call sites when distinguishing CSS declarations. |
| View Transitions/layout animation | Page changes, detail opening, or grid rearrangement with shared elements. View Transitions uses old/new snapshots and `::view-transition-*` layers. For FLIP, measure before/after layout rects and compensating transforms. Check focus, repeat input, and usable fallbacks when unsupported. |
| Scroll-driven/scroll-triggered | Record actual scroller, start/end, and layer coordinates. Test matching positions in both directions and while stationary. Progress may follow position, or position may only trigger a time-based timeline. For inertia/snap, also record speed and settling time. |
| JavaScript timelines | Anime.js, GSAP, or an existing runtime supports stagger, multiple objects, springs, drag, and scrub. Verify imports/call sites and actual state/timeline mutations. Record time units, track offsets, property ownership, and unmount cleanup. Canvas/DOM may share a timeline. |
| SVG, Canvas, animation files, WebGL, video | Distinguish SVG vectors, 2D canvas, media playback, and 3D rendering. Use relevant source/runtime evidence and frame images. For 3D models/cameras, use [Three.js and Anime.js](../../3d-reconstruction-specialist/references/three-animejs.md). |

## Review procedure

1. With real input, record UI state, render timing, rects, and timeline data together. Measure DOM through Elements, CSS Animations/WAAPI through DevTools, and JavaScript/rAF through Performance. Inspect both canvas bounds and moving internal content. A bundled library is a clue; attribute an effect through call-site or suitable runtime evidence.
2. Verify **over time** with normal-speed playback and **by progress** with intentional seeking. For scroll, use real wheel/touch and positional checkpoints as needed. For delay, asynchronous work, or springs, record an event axis of input, state change, and settling. Identify debug pauses, seeks, or speed changes.
3. Test interruption, changed decisions, reverse scroll, tab departure, or component unmount where relevant. Inspect frame time, dropped frames, and layout/paint/GPU trace sections supported by the tool. Compare matched device, viewport, DPR, and loading conditions. Gaps between rAF callbacks help locate main-thread jank; use traces/video to conclude displayed-frame behavior.
4. In reconstruction, keep DOM semantics, focus, keyboard, touch, reduced motion, and business outcomes aligned with visuals. Assign one writer to each property/transform per phase. Combine motion using wrappers, child nodes, or explicit blending. Repeat interactions and before/mid/after comparisons.

For GSAP projects, select core/timeline, ScrollTrigger, plugins, and framework integration through the [combined skill workflow](design-and-motion-stack.md).

Sources: [Web Animations](https://www.w3.org/TR/web-animations-1/), [Scroll-driven Animations](https://www.w3.org/TR/scroll-animations-1/), [View Transitions](https://www.w3.org/TR/css-view-transitions-1/), and [Chrome Performance](https://developer.chrome.com/docs/devtools/performance/reference).
