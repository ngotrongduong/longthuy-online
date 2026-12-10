# Image Manifest — <Business> (<slug>)

Rules: `webdesign/IMAGE-SYSTEM.md`. One row per image, filled in BEFORE the image goes into the HTML.
Validator: `node webdesign/tools/manifest.mjs clients/<slug>/IMAGE-MANIFEST.md [--html site/index.html]`.
An image on the page without a row is a FAIL. Keep the 12 columns exactly.

| ID | File/URL | Role | Subject | Art direction | Ratio | Focal point | Tone | Source | Licence | Viewed at ship crop | Approved |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| <hero-1> | <img/hero-1.webp or https://images.unsplash.com/photo-…> | <hero> | <what is in it> | <light / grade / styling> | <4:5 at 390, 16:9 at 1440> | <where the eye lands> | <warm 3200K, low contrast> | <stock https://… / AI / client> | <Unsplash licence / generated for this page / client permission 2026-..> | <yes 2026-.. at 390+1440> | <yes> |

Set check: <after viewing img/contact-sheet.png: do all images read as ONE shoot (light, grade, depth of field, styling)? Which one was swapped and why?>
