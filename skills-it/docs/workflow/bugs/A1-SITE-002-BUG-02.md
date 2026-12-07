# SITE002 BUG02 — Chrome granted permission before the policy was saved

| Field | Value |
|---|---|
| Status | CLOSED / W7 native grant recheck PASS |
| Found | Native headed Chromium W4 |
| Evidence | site-permission-native-report.json |

The user granted optional host access. Chromium reported grant=true after 15 seconds, exact=false and zero policy rows. The toolbar popup is a transient page. The original flow required that page to resume from the Chrome prompt and send SET_ANALYSIS_SITE.

The toolbar popup now opens a persistent extension tab for a missing grant. The tab shows the selected origin, keeps the permission request tied to a direct click and checks the original tab before sending SET_ANALYSIS_SITE. A site whose browser permission is already present can still be enabled directly from the toolbar. The worker remains responsible for checking actual permission and writing the exact-origin setting.

The first handoff used a URL fragment. The native sender failed the exact popup URL check and generated no receipts. Moving the source binding into session storage keeps the confirmation document at plain `/popup.html` from its initial navigation. The tab consumes the stored binding and keeps it in its own history entry for reload. The handoff carries only tab, window and canonical origin. The classifier and manifest keep their existing security checks.

Automated recheck passed 13/13, including WK03 against the real worker, the exact handoff, source invalidation and existing-grant flow. Smoke passed 13/13 plus 36 Chromium assertions. The focused native grant run passed 3/3 on Chromium 158. It verified the toolbar handoff, actual permission plus the stored exact-origin policy, and disable retaining the host grant and the sibling-port policy. Source stability and profile cleanup passed. The full SITE002 gate still requires a native denial run.
