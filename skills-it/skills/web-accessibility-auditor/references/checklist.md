# Web accessibility audit checklist

## Establish the audit contract

- Record the declared standard/version/level, user requirements, browser and assistive-technology targets, routes/states, locales, and sampling exclusions.
- Identify complete user tasks such as sign-in, search, form validation, checkout, and recovery; sample reusable components and their changed states.
- Automated tools identify a subset of issues. Combine their results with informed manual evaluation; do not convert a zero-issue scan into a conformance claim.

## Manual and semantic checks

- Navigate without a pointer. Check reachability, operation, focus order, focus visibility, overlays, focus restoration, and escape paths without keyboard traps.
- Inspect names, roles, states, headings/landmarks, labels, instructions, errors, alternative text, and status changes. Native HTML semantics are preferred where they satisfy the interaction.
- Verify the declared screen-reader/browser task using the actual combination and record announcements and focus behavior. Distinguish it from static semantic inspection.
- Check zoom/reflow and text settings, contrast and non-color cues, target sizing, motion controls/reduced motion, and captions/transcripts where relevant, using the selected acceptance criteria rather than invented universal thresholds.
- Include loading, validation, error/retry, disabled controls, and success feedback; a static initial screenshot cannot establish interaction accessibility.

## Findings and retest

Map each finding to a criterion/requirement, state, steps, user impact, evidence, owner, and expected fix behavior. Retest the original failure and adjacent interaction after changes. List tools, environments, dates, sample coverage, and untested areas in the handoff. A sampled audit is not a universal certification or a legal opinion.

## Official references

- [W3C WAI: Evaluating Web Accessibility](https://www.w3.org/WAI/test-evaluate/): evaluation scope, approaches, and tooling limits.
- [W3C ARIA APG: Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/): focus and keyboard interaction design.

Use the applicable normative standard for conformance criteria; APG interaction guidance does not replace it.
