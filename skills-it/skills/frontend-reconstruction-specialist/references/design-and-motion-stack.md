# Combining Taste, UI/UX Pro Max, GSAP, and Rebuild Lens

Choose tools for the task and existing project. For reconstruction, use Rebuild Lens measurements for layout, type, states, and interaction rhythm that must match. For new interfaces or an authorized change of direction, use Taste for art direction and UI/UX Pro Max for design systems, patterns, accessibility, and stack guidance. Maintain one coherent token system and base decisions on actual content and flows.

Read [design intent and motion choreography](design-intent-and-choreography.md) for new designs. Once the intended audience understanding is clear, use the [frontend reference library](frontend-reference-library.md) for motion, CTA, font, or footer decisions.

| Task | Skill and required output |
| --- | --- |
| Visual language | `design-taste-frontend` for composition, typography, images, palette, and browser screenshot review. Curved or swash lettering may suit selected headlines; test Vietnamese diacritics, wrapping, and mobile rendering. |
| Design system and UI flows | `ui-ux-pro-max` for systems, states, accessibility, responsive behavior, and patterns. Use related skills such as `design-system`, `ui-styling`, `design`, `brand`, `banner-design`, and `slides` where relevant. Search by industry, screen type, and stack; select, adapt, and record recommendations actually used. |
| Multi-layer timeline | If GSAP is chosen, read `gsap-core` and `gsap-timeline`; add `gsap-scrolltrigger` for scrolling. Use `gsap-react`/`gsap-frameworks` for framework lifecycle, then `gsap-plugins`, `gsap-utils`, or `gsap-performance` according to the feature/issue. Verify versions and plugins present in the repository. |
| UX measurement and verification | Rebuild Lens and Playwright measure triggers, states, properties, progress, and before/mid/after frames. Check real input, reverse direction, interruption, focus, touch, resize, and reduced motion within scope. [Web motion map](web-motion.md) |
| Interactive 3D hero | Render with Three.js. Use an existing timeline; choose GSAP or Anime.js based on verified mechanisms and project constraints. Assign one controlling source per transform per phase, including scroll, drag, and reset. For new mechanical models, see [Forma CAD](../../3d-reconstruction-specialist/references/forma-cad.md). |

## Practical flow

1. Establish goals, tasks, and readable content. For an authorized aesthetic change, use Taste to select a direction with specific reasons. Search design systems and type/state/device constraints with `ui-ux-pro-max/scripts/search.py`. Integrate with the existing system and test real content.
2. Express motion as triggers, states, tracks, checkpoints, and reduced-motion alternatives. In GSAP, use meaningful markers/labels, compare matching points when seeking forward/backward, and cancel animation on unmount. With ScrollTrigger, preserve content accessibility through resize and reduced-motion branches. Refresh positions when fonts, images, or models change layout or pinned-region dimensions.
3. Verify the actual build by user flow. Use scroll direction, DOM/ARIA, and video with coordinates as evidence. For 3D, record camera and mesh transforms separately. Compare styling against the source or selected design direction.

Sources: [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) and [GreenSock GSAP Skills](https://github.com/greensock/gsap-skills).
