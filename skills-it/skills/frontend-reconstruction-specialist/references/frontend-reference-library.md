# Frontend reference library

Choose sources by the question to resolve. If a reference site is assigned, open that exact page and state first. For new design briefs, combine observed principles with the project's content and identity.

Companion analyses include measured examples, implementation approaches, and tests. Use [motion galleries and gestures](motion-preview-and-gestures.md) for MotionSites, Studio, and 60fps; [CTAs and footers](cta-footer-implementation.md) for CTA.gallery and Footer.design; and [actual font rendering](font-implementation.md) for Fontshare.

| Source | Research focus | Evidence and decisions to record |
| --- | --- | --- |
| [MotionSites](https://motionsites.ai/) · [3D Websites](https://motionsites.ai/3d-websites) | Heroes, multi-section scroll rhythm, 3D scenes, full-viewport motion. | Triggers, pinned/scrolling layers, scroll intervals, observable camera/mesh paths, text/CTA regions. Follow real demo links when browser behavior needs verification. |
| [MotionSites Studio](https://studio.motionsites.ai/) | Example designs, remixing, hero/background exploration for a brief. | For authorized previews/source exports, record version, project-supplied assets, responsive rules, and actual motion. Open exports and test interactions as on any website. |
| [60fps](https://60fps.design/) · [Storyboards](https://60fps.design/storyboards) | Micro-interactions, gestures, state changes, frame-by-frame storyboards. | Input, finger/contact location, before/mid/after states, feedback timing, layer order, reverse direction when visible. Clip timings apply to the recorded clip. Verify mechanisms/performance on the live site/app when needed. |
| [CTA.gallery](https://www.cta.gallery/) · [CTA writing tips](https://www.cta.gallery/cta-tips) | Buttons, forms, modals, signup, downloads, plan selection. | Choose matching goals. Record promises/destinations, primary/secondary relationships, viewport placement, and testable loading/success/error flows. Check hover, focus, click, touch, and actual build outcomes. |
| [Footer.design](https://www.footer.design/) · [Animated](https://www.footer.design/styles/animated) | Grid, large-type, illustrated, and animated footers. | Link groups, end-of-page information, CTAs, reading order, mobile column rearrangement. For motion, measure reveal start, final page position, click regions, and focus. |
| [Fontshare](https://www.fontshare.com/) · [Licenses](https://fontshare.com/licenses/sil-ofl) | Project-specific display, serif, script, sans, and font pairings. Try [Telma](https://www.fontshare.com/fonts/telma) and [Boska](https://www.fontshare.com/fonts/boska) for contrasting directions. | Test actual headlines, buttons, and descriptions. Check accented/stacked glyphs, weight/italic, wrapping, rendered fonts, and loading shifts. Record each family's license before use; Fontshare includes ITF FFL and SIL OFL. |

## Apply sources to design

1. Use Taste for overall direction and UI/UX Pro Max for primary tasks. Select research areas from the table when more examples are needed: MotionSites for hero reveal rhythm, 60fps storyboards for state-change feedback, then CTAs matching the user's task.
2. Record **example URL, inspected region, viewport/input, checkpoints or font family, applied decision, and unverified aspects**. Gallery images/clips support visual analysis. Hidden states, focus, timelines, and speed need the actual interactive implementation. For example, **60fps** is the source name; measure smoothness on the actual build using traces and playback.
3. Follow the [Taste, UI/UX Pro Max, and GSAP workflow](design-and-motion-stack.md). Test curved/swash lettering with actual short copy and accent/terminal spacing at narrow breakpoints. Verify button/footer destinations by keyboard/touch. For motion, use [interaction measurement](interaction-ux.md) and the [web motion map](web-motion.md).
