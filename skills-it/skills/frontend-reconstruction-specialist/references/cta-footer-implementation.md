# Building actionable CTAs and footers

## CTA.gallery · Connect examples to real flows

The Bannerbear gallery entry links to the company's homepage. On the live site, the primary hero button leads to the same signup destination at desktop 1440 × 900 and mobile 390 × 844. Both are 60 CSS px tall. Measured widths are approximately 263 px desktop and 293 px mobile, following content width. Reassurance copy sits directly below. [CTA.gallery entry](https://www.cta.gallery/cta/bannerbear-new) · [Bannerbear](https://www.bannerbear.com/)

1. Write `intent → label → placement → destination → feedback`. Choose one primary task in the decision region. Use links with href for navigation and buttons for state changes or form submission. Follow the CTA to its destination at target viewports when behavior needs verification.
2. On narrow screens, use content-width buttons where appropriate. Keep labels/destinations consistent for repeated header/hero CTAs. Put trial terms, costs, access permissions, or additional requirements near the button when they affect decisions. State verified promises only.
3. For asynchronous actions, define ready, pending, success, and error states. Preserve focus, prevent duplicate submission, and retain entered data on retry as appropriate. Test Enter, click, and touch. A still image establishes hierarchy/copy only; verify destinations/states on the live site where available.

## Footer.design · Closing scene and functional layer

TerraFirma places recruiting content in its closing scene, followed by Careers/Contact, social, and legal links. The background uses a separate canvas. Desktop/mobile end-of-page scrolling shows the footer moves with the page. At the final mobile checkpoint, two content links measure 50 CSS px tall and two legal links 44 CSS px. These are measurements of this example. [Animated gallery](https://www.footer.design/styles/animated) · [TerraFirma](https://terrafirma.inc/)

1. Establish content order in HTML first. Add a final CTA group where needed, then discoverable links, accessibly named social links, and legal content. Use a footer landmark and distinct navigation group names where multiple navs exist.
2. Keep canvas, video, and text reveals in decorative layers. Maintain text contrast at the beginning, middle, and end. Purely decorative canvas can use `pointer-events: none` and be hidden from the accessibility tree. Keep active controls, legal links, and logos in real DOM. Provide a static background for reduced motion or failed media.
3. Scroll into the footer, to the end, and backward on desktop/mobile. Check rects, clicks, Tab order, and social link names. Measure background/content separately to distinguish reveals from layout jumps. With overlays, hit-test link centers to confirm the intended target receives input. Check end-of-page and long content for horizontal overflow.
