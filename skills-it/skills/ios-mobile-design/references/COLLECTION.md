# Local reference collection

The collector fetches a fixed, small public seed list and Apple HIG illustration references from their public documentation. It does not crawl authenticated galleries, enumerate unknown endpoints, bypass access controls, or use credentials. Stop on access denial or a source restriction; do not retry via another identity.

Run from the repository root with Python 3 and Pillow installed:

```sh
python3 skills-it/skills/ios-mobile-design/scripts/collect.py --output ../ios-ui-reference-library
```

The output is a local research cache outside the tracked repository. It contains `manifest.json`, `index.html`, source screenshots/illustrations and a collection log. Open index.html locally. Each image has source URL, page URL, image dimensions, SHA-256 and capture date. App Store images are listing/marketing images; Apple illustrations are design guidance, not proof of actual app behavior. The source's license and usage terms govern any copying or redistribution. Keep third-party screenshots and illustrations out of skill releases, git and published products unless separately authorized. Use original artwork and project components for final designs.

The local research snapshots (2026-12-09) are sibling folders relative to the Agent Company OS checkout:

| Snapshot | Purpose | Contents |
|---|---|---|
| `../ios-ui-reference-library-v2` | Original reviewed seed | 60 listing images, 28 HIG illustrations |
| `../ios-ui-reference-library-v3` | Broader lookup corpus | 190 portrait listing images from 23 apps, 28 HIG illustrations; 5 excluded landscape Apple Support results recorded as gaps |
| `../ios-ui-reference-library-v4` | Primary high-resolution, visually tagged iPhone gallery | 136 public iPhone shelf images from 24 apps (132 portrait, 4 landscape composites), 28 HIG illustrations; no collection gaps |

The snapshots overlap. Do not sum their image counts as unique screens. The v4 images are sized from public storefront srcset URLs (typically around 600 × 1300 px), not original design files or measured logical points. Apple Support's four landscape marketing composites are explicitly identified. The index is portable metadata; the local images are not bundled with the skill.

Default collection: up to four portrait iPhone listing screenshots for each of fifteen apps, and up to two relevant raster figures per selected HIG topic. A later refresh should use a new destination to preserve the prior capture. Failures are reported in the manifest; success requires at least one verified image, and completeness is a separate check. The collector verifies actual image decoding and records hashes; a successful network response alone is insufficient. No automated visual interpretation is claimed.

For future research, view image files or the contact sheet, then write a separate observation record for each actually inspected reference. Do not use the category seed as a verified screen tag. For flows not visible in public screenshots, use permitted live-app observations or licensed gallery access and document limitations.

## Expanded collection and search

`scripts/reference_library.py` can refresh into new snapshot folders, verify image hashes and decoding, regenerate the offline gallery, and find tagged references.

```sh
python3 skills-it/skills/ios-mobile-design/scripts/reference_library.py collect --base ../ios-ui-reference-library-v2 --output ../ios-ui-reference-library-new-lookup
python3 skills-it/skills/ios-mobile-design/scripts/reference_library.py collect-storefront --base ../ios-ui-reference-library-v3 --output ../ios-ui-reference-library-new-storefront
python3 skills-it/skills/ios-mobile-design/scripts/reference_library.py verify --library ../ios-ui-reference-library-v4
python3 skills-it/skills/ios-mobile-design/scripts/reference_library.py search --library ../ios-ui-reference-library-v4 --reviewed --exclude-marketing 'map sheet'
python3 skills-it/skills/ios-mobile-design/scripts/reference_library.py search --catalog skills-it/skills/ios-mobile-design/references/reference-index.json --kind app-store --reviewed --exclude-marketing 'analytics chart'
```

The storefront collector uses only image variants advertised in the public iPhone screenshot shelf. It does not fabricate image resize URLs or access other devices' galleries. When a different published asset appears, assign a distinct reference ID; carry earlier observations only for the same source identity. New assets remain unreviewed until an actual visual inspection. The v4 `observations.json` is bound to image hashes. The portable index contains reviewed tags, source links, dimensions and hashes, not image bytes. Use a local file when available; otherwise open the public source directly. Browser filters and image zoom are rendered offline; no external JS or analytics are required.
