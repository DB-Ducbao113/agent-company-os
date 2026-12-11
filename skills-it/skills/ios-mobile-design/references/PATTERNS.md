# iPhone screen and component pattern catalogue

This is a design decision library, not a specification for copying a particular app. Candidate apps are starting points for visual inspection. Confirm the visible pattern before using it as evidence.

| ID | Pattern | Structure / design decision | Inspect | Main failure to avoid |
|---|---|---|---|---|
| P01 | Home/dashboard | Clear title, primary status/action, prioritized summaries and drill-down | Gentler Streak, CARROT | Equal-weight cards, redundant charts |
| P02 | Tab navigation | Stable peer destinations, selected state, preserved tab history | Spotify, Airbnb; HIG-TAB | Treating a command as a destination |
| P03 | Hierarchical navigation | Back, meaningful title, contextual action, predictable transition | Things 3, 1Password | Nested nav stacks without purpose |
| P04 | Search/discovery | Query, results, suggestions, empty/no-match and filters | Airbnb, AllTrails | Search hidden or obscured by keyboard |
| P05 | Lists | Repeating rows, clear grouping, one scan rhythm | Things 3, Notion | Excessive borders and cards |
| P06 | Detail | Primary identity/status, key action, secondary sections | Flighty, AllTrails | Burying actionable information |
| P07 | Forms | Label, value, validation, keyboard type, save/cancel | 1Password, Structured | Placeholder-only labels |
| P08 | Sheet | Task-oriented context, appropriate detent, clear dismissal | HIG-SHEET | Sheet stack, lost unsaved edits |
| P09 | Onboarding | Value, concise steps, skip if optional, contextual permission | Duolingo, Headspace | Permission wall before context |
| P10 | Settings/profile | Grouped rows, account and system settings distinguished | 1Password, Spotify | Custom toggles without semantics |
| P11 | Activity recording | Primary metric/action, safe pause/stop, persistent status | Strava, Nike Run Club | Tiny controls, accidental termination |
| P12 | Workout history | Chronological list, summary, detail and filter | Gentler Streak, Strava | Repetitive decorative panels |
| P13 | Metrics/analytics | Primary value, unit, time range, trend, accessible text equivalent | Gentler Streak, CARROT | Unlabeled axes, false precision |
| P14 | Maps | Edge-to-edge map, readable controls, contextual sheet, location status | AllTrails, Flighty | Overlay hides critical map info |
| P15 | Timeline/calendar | Time ordering, today marker, selection and detail | Structured, Flighty | Ambiguous date/time and timezone |
| P16 | Media | Content-first browse, playback state and controls | Spotify, Headspace | Persistent player obscures navigation |
| P17 | Progress/habit | Current state, actionable next step, accessible progress | Waterllama, Duolingo | Color-only status, coercive streaks |
| P18 | Empty state | Explanation, one relevant next action, appropriate restraint | Inspect current target app | Invented sample data |
| P19 | Loading | Preserve stable geometry; show useful progress or skeleton | Inspect current target app | Fake progress, layout jumps |
| P20 | Error/offline | Plain cause where known, retained input, retry/recovery | Inspect real target behavior | Silent failures, lost user data |
| P21 | Confirmation/destructive | Clear consequence, explicit action, cancel or undo where valid | HIG-SHEET; target app | Unclear irreversible action |
| P22 | Paywall | Transparent plan/price/terms, close, restore where applicable | App listing and verified flow | Hidden costs or misleading buttons |
| P23 | Dark appearance | Semantic surfaces, legible contrast, status colors adjusted | HIG-COLOR, HIG-MATERIAL | Inverting all colors mechanically |
| P24 | Glass/navigation layer | Separate functional controls from content; test scrolling under bars | HIG-MATERIAL, APPLE-GLASS | Glass on every card and text block |

## Observation record
For each inspected image: reference ID, app/version, source URL, captured date, visible screen type, hierarchy, navigation, alignment, visual density, material, typography roles, relevant adaptation, unknowns. Record an interaction only if observed in a flow recording or real app. Never infer pixel units from screenshot dimensions without knowing device scale and crop.

## State matrix
For each screen specify default, loading, empty, error, success; extend for offline, permission, disabled, interruption and destructive cases only when relevant. Each state needs trigger, visible UI, available actions, navigation and recovery. Mark nonapplicable states with reason.
