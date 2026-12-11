# Figma design system v6

The original starter system contains three component families: Action, Metric and Navigation. Its palette is a proposal for this kit, not Aetron branding, not Apple's exact system palette and not a comprehensive Material 3 Expressive library. The canonical data is `design-system/tokens.json`; use `scripts/generate_design_tokens.py` to regenerate Flutter tokens and `--check` to detect drift.

## Foundations

Two platform contracts with Light/Dark appearance, nine opaque color roles, five geometry roles and four typography roles. Figma uses primitive/semantic color variables with aliases, explicit scopes and geometry bindings. The connected Figma Starter plan supports one mode per collection, so there are four single-mode collections. On a plan supporting multiple modes, migrate each platform's Light/Dark collections into one two-mode collection, preserve aliases and verify all bindings. The local source already models both modes per platform.

Figma uses Inter as a substitute for SF Pro, which was not returned by font discovery; Roboto is used for Android. Runtime typography is platform-dependent. Reference geometry: iOS button radius 12, card radius 16, touch goal 44; Android button radius 24, card radius 24, touch goal 48. The platform font and actual native widget sizes require target-app inspection. The review uses text-only navigation state specimens, not pixel-equivalent native tabs.

## Figma file and verification

Open https://www.figma.com/design/MI8En1ajcVTQfqrMoZ3kqN and the review board at https://www.figma.com/design/MI8En1ajcVTQfqrMoZ3kqN?node-id=4-2.

The file contains 4 collections, 92 variables (36 primitive color + 36 semantic color + 20 geometry), 8 text styles, 3 Auto Layout component sets (12 Action, 8 Metric, 12 Navigation variants) and 32 instances across four specimen boards. The visual inspection found the shared text property default overriding the Busy label and Empty metric. The Starter call quota prevented correction; **Figma visual QA is not complete**. Do not mark the Figma phase complete or publish the library until the two states are fixed and verified. No Figma prototype interaction links were added. The local Flutter demo and tests are independent.

Recovery when Figma editing is available: inspect exact component and instance text property definitions using the recorded IDs in `design-system/figma-map.json`. Make Busy explicitly render Saving… (or the host-supplied busy label), and Empty explicitly render —, without changing the shared default state. Verify all four Busy and all four Empty instances at normal zoom and on a new instance for each affected variant; recheck default/disabled variants. Preserve the existing 32 variants and theme bindings. Then add and test prototype interaction links as needed and complete the official Code Connect mapping against published/reachable source if approved. The portable file already maps source components, but it is not a claim that Figma Code Connect has been configured.

## Integration and reuse

Read DUAL-PLATFORM.md for boundaries. Inspect the existing project's components and approved tokens before reusing this starter. Code mapping is stored in `design-system/figma-map.json`, including real node IDs and open defects. For any adaptation, update the canonical token manifest, regenerate source, recheck all text contrast pairs and actual runtime geometry, and separately verify Figma aliases and variant labels. Do not distribute Apple/Google proprietary design assets; this file uses original starter components.
