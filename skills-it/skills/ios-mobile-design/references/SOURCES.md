# iOS reference sources

Reviewed 2026-12-09. Use the target OS documentation and SDK when applying current recommendations.

| ID | Source | Purpose |
|---|---|---|
| HIG | https://developer.apple.com/design/human-interface-guidelines/ | Normative platform design guidance |
| HIG-LAYOUT | https://developer.apple.com/design/human-interface-guidelines/layout | Safe areas, alignment, adaptation |
| HIG-TAB | https://developer.apple.com/design/human-interface-guidelines/tab-bars | Peer navigation and selection |
| HIG-SEARCH | https://developer.apple.com/design/human-interface-guidelines/search-fields | Search entry and keyboard |
| HIG-SHEET | https://developer.apple.com/design/human-interface-guidelines/sheets | Presentations and dismissal |
| HIG-TYPE | https://developer.apple.com/design/human-interface-guidelines/typography | Semantic type and scaling |
| HIG-MATERIAL | https://developer.apple.com/design/human-interface-guidelines/materials | Glass and content layering |
| HIG-A11Y | https://developer.apple.com/design/human-interface-guidelines/accessibility | Accessibility and settings |
| HIG-COLOR | https://developer.apple.com/design/human-interface-guidelines/color | Semantic colors and appearance |
| HIG-MOTION | https://developer.apple.com/design/human-interface-guidelines/motion | Motion and reduced motion |
| HIG-CHART | https://developer.apple.com/design/human-interface-guidelines/charts | Data presentation |
| HIG-ONBOARD | https://developer.apple.com/design/human-interface-guidelines/onboarding | First use |
| APPLE-GLASS | https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass | Platform adoption and availability |
| APPLE-RES | https://developer.apple.com/design/resources/ | Official iOS UI kits, icon and template resources (observe licenses) |
| APPLE-NEWS | https://developer.apple.com/design/whats-new/ | Version-specific updates, including iOS 27 UI kit |
| APPLE-WWDC | https://developer.apple.com/videos/play/wwdc2025/356/ | Design system rationale and motion |
| APPLE-AWARDS | https://developer.apple.com/design/awards/ | Curated shipped applications |
| FL-ADAPT | https://docs.flutter.dev/ui/adaptive-responsive/platform-adaptations | Flutter platform adaptation |
| FL-SAFE | https://docs.flutter.dev/ui/adaptive-responsive/safearea-mediaquery | Insets and accessibility settings |
| FL-A11Y | https://docs.flutter.dev/ui/accessibility/ui-design-and-styling | Flutter accessibility design |
| GALLERY-01 | https://mobbin.com/ | Real app screens and flows; access/terms apply |
| GALLERY-02 | https://pageflows.com/ | Flow recordings; access/terms apply |
| GALLERY-03 | https://www.mobileappdesign.io/patterns | Screen-level pattern discovery; access/terms apply |
| GALLERY-04 | https://framebin.co/ | Public-facing design discovery; access/terms apply |

Source priority: target project constraints and Apple platform guidance first, actual shipped-product observations second, curated galleries third. A concept is inspiration, not shipped-product evidence. App Store screenshots may contain marketing typography, device frames and composited backgrounds; inspect the in-app portion and do not infer an unshown state. Gallery sources are discovery links, not a claim that their entire libraries were downloaded.

## App reference seed list
The collection script uses public US App Store lookup records. These IDs are reproducible identifiers, not claims of current UI behavior.

| App ID | App | Research category |
|---|---|---|
| 1576857102 | Gentler Streak | Health and activity |
| 426826309 | Strava | Activity and social |
| 1454778585 | Waterllama | Wellness and habit |
| 387771637 | Nike Run Club | Guided activity |
| 405075943 | AllTrails | Map and discovery |
| 1499198946 | Structured | Timeline and planning |
| 904237743 | Things 3 | Task lists and detail |
| 1358823008 | Flighty | Travel status and detail |
| 1232780281 | Notion | Productivity and editing |
| 493145008 | Headspace | Wellness and content |
| 570060128 | Duolingo | Learning and progression |
| 1511601750 | 1Password | Structured utility |
| 324684580 | Spotify | Media and navigation |
| 401626263 | Airbnb | Discovery and booking |
| 961390574 | CARROT Weather | Data and dashboard |
| 585027354 | Google Maps | Map layers, routing and place details |
| 1130498044 | Apple Support | Support and reservation; landscape listing composites |
| 375380948 | Apple Store | Commerce, product discovery and order status |
| 1044867788 | Day One | Journal, media grid and calendar |
| 1016366447 | Bear | Rich-text editing and navigation |
| 572688855 | Todoist | Task capture, calendar and display preferences |
| 571800810 | Calm | Media discovery and playback |
| 429047995 | Pinterest | Visual discovery and filtering |
| 368677368 | Uber | Ride booking, map and scheduling |

Open `https://apps.apple.com/us/app/id<APP_ID>` for the listing. Record app version and screenshot ordinal from the actual lookup result, not from the seed list.

The v4 portable index records the exact public iPhone shelf assets, source pages, image dimensions, visual review tags and capture hashes for 24 apps and the HIG seed figures. The lookup ordinals and public shelf ordinals may differ; never assume the same ordinal identifies the same image across variants.
