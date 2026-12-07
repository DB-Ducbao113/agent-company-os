# SITE002 BUG01 — popup QA adapter and first screen

| Field | Value |
|---|---|
| Status | CLOSED in automated popup scope |
| Found | W4/W5 |
| Scope | Popup QA and visual acceptance |
| Evidence | qa/artifacts/site-permission-report.json and popup-site screenshots |

The first test adapter missed the Promise storage interface and passed a Playwright argument positionally. The popup finished with the initial disabled label. The test adapter now implements the complete read interface, rejects writes and uses the expected Playwright call. Chrome's actual extension APIs were exercised by the separate worker checks.

The first rendered layout put the toggle below 600 px. The revised layout keeps the scope explanation above the button while removing the redundant eyebrow and reducing spacing. UI01 now checks the button position at 364×600. UI08 checks the long origin at widths 320, 364 and 390. All eight popup checks passed on the revised layout.
