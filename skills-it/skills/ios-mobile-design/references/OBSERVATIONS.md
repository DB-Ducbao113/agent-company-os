# Observed iPhone reference patterns

Reviewed 2026-12-09 using the four-image App Store sample per app. The local manifest records actual app version, source URL, date and hash. Observations refer only to visible in-app regions of listing images; do not measure native points or infer interaction behavior from marketing composites.

| App / reference ID(s) | Visible design evidence | Transferable design principle | Do not transfer |
|---|---|---|---|
| Gentler Streak: app-1576857102-01, -03, -04 | Health and activity overview, tab navigation, dark sleep details with metrics and chart | Prioritize a health summary and separate detailed trends; maintain readable units | Character artwork and brand styling |
| Strava: app-426826309-02, -03, -04 | Dark activity discussion, route map with sport chooser, strength summary | Separate recording setup, social detail and post-workout analysis | Brand colors, imagery and proprietary metrics |
| Waterllama: app-1454778585-03, -04 | Hydration value, goal progress, selectable drink illustrations and widget presentation | Give progress a clear unit and an understandable goal | Mascot, branded illustrations and artwork |
| Nike Run Club: app-387771637-02, -03, -04 | Activity totals and chart, prominent Start button, training plan overview | Clear primary action and a distinct analysis view | Nike marks, photography, copy |
| AllTrails: app-405075943-02, -03, -04 | Search and discovery cards, trail detail metrics, photo view with elevation panel | Separate discovery, decision detail and contextual map/photo content | Trail photography or proprietary data |
| Structured: app-1499198946-02, -03, -04 | Date strip, vertical timeline, habit calendar, conversational scheduling | Use temporal alignment and a consistent action hierarchy | Pastel palette and proprietary illustrations |
| Things 3: app-904237743-01, -02, -03, -04 | Grouped task destinations, Today and Upcoming lists, entry sheet over keyboard | Use restrained list grouping and keyboard-aware editing | Exact task icons and layout replication |
| Flighty: app-1358823008-02, -03, -04 | Map with flight list, system status presentations, flight delay detail | Prioritize changing status and drill-down; coordinate transient and persistent surfaces | Exact status copy and imagery |
| Notion: app-1232780281-02, -03, -04 | Workspace home, page hierarchy and list-like travel detail | Use content hierarchy and progressive disclosure | Brand icons and editorial copy |
| Headspace: app-493145008-02, -03, -04 | Search and category choices, sleep list, course detail and teacher selection | Use labeled categories and a clear primary action on detail | Character illustrations and color identity |
| Duolingo: app-570060128-01, -02, -03, -04 | Language list, lesson progress, choices and selected states | Make task progress and answer state clear | Characters, exact lesson design and gamification rules |
| 1Password: app-1511601750-02, -03, -04 | Item detail, password generation settings and share form | Group fields; distinguish sensitive data and explicit actions | Credentials, brand icons, security behavior inferred from image |
| Spotify: app-324684580-01, -02, -03, -04 | Media browsing, playback, playlist detail, persistent playback control | Preserve the primary task while supporting persistent playback | Album artwork, brand color and content |
| Airbnb: app-401626263-01, -02, -03, -04 | Search and category tabs, discovery cards, trip map and services | Distinguish search, categories, results and itinerary detail | Property photos and booking claims |
| CARROT Weather: app-961390574-01, -02, -04 | Current weather value, radar map and widget collections | Lead with a current value, then forecast and map detail | Artwork, humor and weather data |

IDs abbreviated with a trailing ordinal share the full app ID of the first reference in that row.

## Exclusions and limitations
Marketing-only or award imagery without usable iPhone screen evidence: app-1454778585-01/-02, app-387771637-01, app-405075943-01, app-1499198946-01 (only a partial device edge), app-1358823008-01, app-1232780281-01, app-493145008-01, app-961390574-03. app-1576857102-02 shows Watch marketing, not an iPhone UI; app-1454778585-04 and app-961390574-04 show widgets, not full in-app flows. app-1358823008-03 shows system status surfaces. Some images are promotional frames around real UI, and several are cropped or too small for pixel measurement. No accessibility conformance, animation, navigation behavior, app-state coverage or device runtime was tested.

## Useful HIG evidence
- hig-tab-bars-01/-02: portrait and landscape tab arrangements; badges.
- hig-search-fields-01/-02: search suggestions, scope, keyboard and tab integration.
- hig-sheets-01/-02: contextual formatting sheet examples.
- hig-typography-01/-02: text hierarchy and body presentation.
- hig-materials-02: example of insufficient contrast on translucent material.
- hig-charts-01: segmented storage chart.
- hig-toolbars-01/-02: control grouping alternatives.
- hig-lists-and-tables-02: grouped rows with trailing actions.
- hig-buttons-02 and hig-alerts-01: alert actions and destructive appearance.

The remaining HIG files are general topic illustrations, icons, or examples that do not establish iPhone screen layout. In particular hig-layout-02 is a TV safe-zone example and must not be used for iPhone inset values. Always consult the source page for current platform guidance.
