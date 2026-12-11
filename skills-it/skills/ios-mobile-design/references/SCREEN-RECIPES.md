# Screen recipes for iPhone design

These recipes are original design deductions from the v4 screenshot review and Apple HIG, not copied layouts. Start from the project's requirements, existing components, supported OS and brand. Reference IDs point to the portable reference index; inspect the full image before committing a decision. Where behavior is not visible, specify and verify it independently.

| Recipe | Screen structure and decision | Observed references | Review focus |
|---|---|---|---|
| R01 Activity dashboard | Primary status or metric, a compact context label, then trend and recent activity; drill down into details. | app-1576857102-05; store-387771637-02; store-961390574-01 | Units, date range, trend semantics, empty/stale data |
| R02 Workout setup | Route preview when relevant, activity choice, one explicit primary start action. Preserve existing recording-state rules. | store-426826309-03; store-387771637-03; app-405075943-03 | Permissions, offline behavior, no unintended start; map attribution |
| R03 Detail with map | Map or image context above a summary sheet; prioritize status, essential metrics and one next action. | app-1358823008-04; app-585027354-04; store-368677368-02 | Map legibility, safe areas, sheet detents, loading and denial |
| R04 Time-based work | Date strip or calendar, chronologically ordered tasks, visible current period and contextual editing. | store-1499198946-02; app-904237743-03; app-572688855-03 | Date boundaries, time zones, localization, scroll position |
| R05 Task entry | Focused entry surface with essential fields first; provide keyboard-aware save/cancel; expose optional properties progressively. | app-904237743-04; store-1511601750-04; app-572688855-02 | Input focus, validation, accidental dismissal, persistence |
| R06 Browsing and discovery | Search and useful categories, prioritized results, clear card titles, stable navigation. Use cards only where visual comparison matters. | app-401626263-01; app-405075943-02; app-375380948-01 | Query/filter states, results and empty states, accessible labels |
| R07 Content detail and playback | Lead with title and useful context; dedicate one prominent action to playback, preserve persistent controls only when appropriate. | store-493145008-04; store-324684580-04; store-571800810-06 | Play/pause, progress, interruption, offline and controls |
| R08 Settings and selection | Group related options, show current value and selection, provide explicit confirmation where a committed change is needed. | app-572688855-05; app-585027354-06; store-1511601750-03 | Selection semantics, toggles, reset, dismissal, VoiceOver |
| R09 Status outside the app | Present the minimum time-sensitive status on system surfaces; open the relevant detail when acted on. | app-1358823008-03; store-961390574-02; store-961390574-05 | Native platform availability, updates, privacy, expired/stale state |
| R10 Editorial and editing | Let readable content dominate; align editing controls with actual text and content actions. | app-1232780281-06; store-1016366447-03; store-1016366447-05 | Keyboard, semantic headings, text scaling, undo and autosave |
| R11 Progress and learning | Make a single task and current progress easy to understand; show the result and available next action. | app-570060128-02; app-570060128-06; store-1511601750-05 | Accessible progress, feedback, error recovery, avoid coercive patterns |
| R12 Order, booking and scheduling | Keep the current transaction and status legible; show date/time selection and consequences before confirmation. | app-375380948-06; store-368677368-05; store-1130498044-03 | Price/time accuracy, locale, cancellation and confirmation; Apple Support image is a landscape marketing composite |

## Reference decision record

For every materially different screen, fill one record before the main-screen demo:

| Field | Required evidence |
|---|---|
| Purpose | User goal and primary action from the approved scope |
| Existing constraints | Reusable components, product tokens, navigation, target iOS versions |
| References | Three distinct shipped apps, image IDs and source page URLs; applicable HIG topic |
| Observation | What is actually visible in each reference |
| Design decision | Adopted principle and why it fits this product |
| Rejected elements | Brand-specific visual assets, marketing frames, irrelevant interactions or unsuitable density |
| Screen anatomy | Header, content, primary and secondary actions, navigation, sheets, scroll regions |
| State coverage | Applicable data, loading, error, empty, offline, permission, disabled, interruption and success states |
| Verification | Demo approval, target device and OS, theme, text size, interaction and accessibility checks |

## Visual quality rules

- The product screen is not a research report. Keep capture timestamps, source hashes, experiment labels, review banners, implementation notes and internal diagnostics in evidence files, unless explicitly requested as a product feature.
- Use hierarchy and typography before decorative effects. A glass treatment is a functional material decision, not a reason to give every section translucent cards. Check contrast against changing content.
- Use real, meaningful labels and representative data in a design demo. Verify existing identity assets and remove obsolete branding in the changed scope. Preserve the approved navigation structure and primary controls.
- Do not claim a public listing demonstrates actual native interaction, layout points, motion duration, or accessibility conformance. Test those on the implementation and label simulator or real-device evidence.
