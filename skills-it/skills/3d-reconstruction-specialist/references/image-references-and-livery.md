# Reference image research and 3D livery creation

## Lock the vehicle, version, and required views

Use a consistent team, chassis, season, event, and driver within each set. Record image date/type, such as studio render, track photograph, or video frame. Separate launch, testing, special-event liveries, and car numbers. For new designs inspired by references, establish retained aspects and creative freedom. Use the user-specified or confirmed suitable model. If the target chassis differs geometrically, record required placement adaptations.

| Required view per vehicle | Details to identify |
| --- | --- |
| Straight front and rear | Nose, front-wing tips, endplates, rear wing, and rear-facing paint regions. |
| Left and right profile | Sidepods, body seams, side lettering, names, and numbers. Define left/right from driving direction. |
| Top and front/rear three-quarter views on both sides | Halo, airbox, engine cover, curved-surface livery, and regions continuing across edges. |
| Close-ups of missing regions | Front/rear wings, numbers, halo, mirrors, intakes, floor, diffuser, and inner endplates visible in the product. |

Create a view/component matrix with image IDs, visible surfaces, occluded details, and reasons for substitute images. Find missing views in same-event galleries, technical images, track photographs, or official video. Label video stills with timecodes. Mark hidden areas unverified for faithful recreation and self-designed for original work.

## Acquire genuinely detailed images

1. Find galleries, press sets, official downloads, and team/brand identity assets. Follow search images to their publication pages. Record author/publisher, reference-use rights, and embedding rights when distributing the actual file. Distinguish observation references from shipped assets.
2. Open galleries with Playwright/DevTools. Check slides, zoom, lazy loading, and downloads. Inspect Network `Img`, `currentSrc`, `srcset`, `<picture>`, and file links. For backgrounds/viewers inspect computed `background-image`, viewer requests, and fullscreen images. Prefer official downloads. Use actually published or documented CDN variants and verify downloaded dimensions. Preserve necessary signature, crop, and quality URL parameters. If a static file is unavailable, capture the required view and label it a screenshot.
3. Save selected bytes and a manifest with source, actual asset URL, vehicle edition, view, format, decoded dimensions, byte count, and hash. Deduplicate byte-identical files by hash. For resized/cropped variants of one view, inspect at 100% and retain readable lettering, low compression, correct perspective, and minimal occlusion. Keep whole-vehicle frames for placement context. An 8K image can lack detail if the vehicle occupies little of the frame.
4. Use contact sheets for relationships and native-size crops for small logos, paint boundaries, and artifacts. Keep originals in a source folder; place crops, profile adjustments, and restorations in a working folder. If upscaling for presentation, retain originals as evidence to avoid interpreting generated detail as actual lettering/logos.

### Reusable commands

From the skill directory, inventory images with Playwright and installed Chrome. `--selector` targets `img` elements. Repeat `--click` for specific necessary controls and use `--ready` for gallery readiness. Inventory records candidate URLs and DOM information only; inspect Network for images outside selected elements.

```powershell
uv run --no-project --with playwright python scripts/collect_image_references.py inventory $galleryUrl --selector 'main img' > candidates.json
uv run --no-project --with pillow python scripts/collect_image_references.py save selected.json references-download
```

`selected.json` is an agent-selected array following inventory review. Each item contains `pageUrl` and `assetUrl`; optional `car`, `edition`, `driver`, `view`, `label`, and `usage` fields accompany the manifest. `save` downloads selected raster URLs into a new output directory, verifies decoding, preserves bytes, and records per-item errors. For URLs requiring page context, save image-response bytes from the working Playwright session. Store trusted SVG logos separately and retain their provenance in the decal table.

## Design colors and logos by surface

1. Build a panel map from the model and a UV checker. Identify nose, sidepods, halo, airbox, front wing, each flap, endplates, rear wing, and other required regions. Mark overlapping/mirrored UVs, seams, low-density islands, and separable panels. Use an editable working copy preserving IDs, pivots, and rest transforms.
2. Separate base paint, color regions/borders, exposed materials, logos, numbers, and technical marks. Use brand/design-pack swatches where available. When estimating from photographs, sample multiple paint regions away from shadows/highlights, label estimates, and review under neutral and target lights. Separate base color, roughness, metallic, normal, and clearcoat. glTF base-color texture RGB uses sRGB; roughness/metallic channels are linear data. [glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materialpbrmetallicroughnessbasecolortexture)
3. Create a decal table: vector source, color variant, panel/side, reading direction, two geometric placement landmarks, size or panel-relative ratio, rotation, and reference image ID for each logo/number. Use supplied or confirmed vectors; leave obscured lettering unresolved. Place major color regions/logos first, then inspect small logos per surface. Keep driver numbers/names in separate variant layers and verify all vehicle-specific differences.
4. Give lettering/logos separate UVs on symmetric panels or place independent decals per side to preserve reading direction. Project onto the correct curved component and check oblique distortion and bleed onto opposite faces. Align cross-seam regions in the assembled pose. Bake per panel or use assembled coordinates so paint stays attached during disassembly.
5. Retain layered masters and vector logos. Choose texture resolution from decal texel coverage, closest view, and target rendered pixels. Enlarge UV regions or use independent decals when small logos lack texels. Pad for the lowest supported mip level. Check compressed web textures at close and distant views, especially small lettering, seams, and color streaks.

## Delivery quality review

- Render matching angles and comparable focal lengths, clearly identifying reference regions. Use neutral lighting for color and grazing light for distortion/highlights, then inspect target lighting. Rotate 360 degrees; compare both sides and wing upper/lower surfaces where visible. Check reading direction, clearances, proportions, color continuity, and materials by component. Inspect cross-seam color and reflected-light direction separately: colors can align while panel normals still form a ridge.
- Reopen the exact exported GLB/package in the target renderer. Check mipmaps, compression, colors, both-side logos, inner wings, decals on moving parts, and mobile framing where applicable. For 4K delivery export the actual target resolution and inspect 1:1 crops. Separate measured results from regions lacking reference views.
- Deliver the material-applied model, editable design source, and panel/decal map. Include provenance, QA images for the correct edition, and missing-reference regions so later revisions target the right layers.

## McLaren MCL39 2025 example

- Playwright and a contact sheet verified six launch-gallery views. Norris images supplied front, left profile, and top views; Piastri images supplied right profile, front three-quarter, and rear three-quarter views. Straight rear, underside, and sufficiently detailed small-logo views remained missing. Two-driver images supported overall composition; driver-specific numbers/details required separate evidence. [McLaren MCL39 gallery](https://www.mclaren.com/racing/formula-1/2025/mcl39-launch/)
- One front three-quarter preview was WebP at 640 x 427. Six JPEGs from the CDN paths without resizing decoded at 1800 x 1200 despite `_8K` filename suffixes. Record measured dimensions and inspect crops before placing small text. Silverstone testing used a separate camouflage livery. [Contentful CDN documentation](https://www.contentful.com/developers/docs/references/images-api/images/) | [McLaren Silverstone camouflage](https://www.mclaren.com/racing/formula-1/2025/why-are-mclaren-running-a-camo-livery/)
- Placement examples from profile/top views: `Chrome` appears on the engine-cover side between the area below the airbox and the rear body; `OKX` occupies the outer sidepod, located using the intake opening and rear body seam. Verify each side against its images. Keep `4` and `81` in separate layers. [McLaren MCL39 gallery](https://www.mclaren.com/racing/formula-1/2025/mcl39-launch/)
- A texture test used four custom curved panels, two 2048 x 512 textures, and numbers on each side. After GLB export/reopening in Chrome, stripes continued across two panels and text read correctly on both sides. Lighting still revealed a slight seam. This test covered UVs, lettering layers, and export only within the panel sample.
