# From design intent to motion choreography

## Understand before searching for examples

1. Read the request and revisions, and inspect existing content/assets. Write one sentence: "What should viewers feel or understand about the subject, and what should they do next?" Identify user decisions, delegated creative choices, and real constraints such as devices, copy, data, or brand assets. When an early experiment can use a reversible assumption, record it and proceed.
2. Derive ideas from project-specific details: product shape, a place, an assembly sequence, or a latch-opening sound. For a new design with several plausible directions, sketch two distinct narratives, structures, or motion approaches. Choose according to the objective, explain specific reasons, and implement. Taste supports idea development and viewport-specific composition review.
3. Once direction is chosen, write a question for each reference need: "How can viewers recognize the same object when moving from wide to close view?", "How should a button acknowledge input while content enters?", or "Where can a swash sit without obscuring Vietnamese accents?" Find examples of the same problem in the [frontend library](frontend-reference-library.md). Record the lesson, project-specific adaptations, and evidence for validating the decision.
4. Combine principles into one coherent composition, type system, palette, and motion language. Use a central idea to organize sections. Draw examples from project data, story, and assets. For close reconstruction of a specified reference, use that reference as the standard and identify permitted discretion.

## Combine animation and transitions

Write `action → state → immediate cue → visual guidance → resting point`. Identify what anchors orientation and what must change to communicate the result.

| Role | Selection approach |
| --- | --- |
| State feedback | CSS transitions or immediate changes for color, borders, opacity, or local button/selection geometry. DOM/ARIA state reflects input promptly according to the flow. |
| Guide attention across parts | GSAP, Anime.js, WAAPI, or 3D clip timelines coordinate milestones, such as object rotation followed by headings/captions. Time actions by purpose: viewers may need to see a detail before reading its name. |
| Context change | Preserve a shared object, alignment point, or image across states. For layout changes, measure before/after geometry and choose suitable techniques such as FLIP, View Transitions, or a continuous camera. |
| Background motion | A subtle loop, video, or lighting can sustain atmosphere. Pause/reduce it during primary interaction, offscreen, or under reduced motion where useful. |

- Assign each node property to one mechanism per phase. For example, CSS owns button color while GSAP controls model-group transforms and separate caption transforms/opacity. If two stages affect the same transform, use wrappers/children or one timeline.
- Design both directions for user-controlled opening/closing. On mid-animation reversal, reverse or retarget from the displayed pose. Support completion with zero duration. Synchronize focus and input regions with state even on cancellation or reduced motion.
- Verify in two passes. Checkpoint seeking confirms order and pose. Real input verifies rhythm, changed decisions, keyboard, scroll/drag, and relevant viewports. If motion loses the subject, overloads information, or fails to clarify the task, adjust order/amplitude or remove layers.

## F1 page concept example

For the brief "explore the car through its assembly", two plausible directions are **open the car on an engineering bench** or **follow airflow through the car**. The first suits structure/component placement; the second suits aerodynamic content.

For the engineering bench, begin with the complete car as the subject. On "Explore construction", acknowledge the button immediately, guide the camera toward the selected assembly, separate parts along mounting points, then reveal annotations. Reassembly begins from the current pose. Use MotionSites to research preserving the subject across layout regions, 60fps for state-change feedback, and Fontshare after typography roles are defined. Verify both directions and disabled motion with the project's actual model and scale.

[CSS Transitions](https://www.w3.org/TR/css-transitions-1/) · [GSAP Timeline](https://gsap.com/docs/v3/GSAP/Timeline/) · [Browser motion measurement](web-motion.md)
