# Image system (S4 Visual Excellence V3)

Images decide most of a page's quality. Four excellent images that belong together beat fifteen mixed
ones. **There is no image quota:** the concept sets the count, and ART-DIRECTION §8 says why.

## The rule

**Every image on one page reads as ONE shoot**: the same light temperature, grade, depth-of-field range,
styling and kind of props. A warm 3200K bench shot next to a cool blue studio shot next to a bright
advertising shot fails, even if each one is sharp.

## Every image has

| Requirement | Recorded in |
| --- | --- |
| A visual purpose (hero, product, detail, texture, people, background) | manifest: Role |
| A suitable subject, which is what the INTENT sheet says customers look for (the food, the workshop) | Subject |
| A composition, aspect ratio and focal point that suit its slot at 390 and at 1440 | Ratio, Focal point |
| Light and colour treatment matching the set | Art direction, Tone |
| A recorded source and permission to use it | Source, Licence |
| A verified final crop, viewed at the size it ships at | Viewed at ship crop |
| Approval | Approved |

The manifest is `clients/<slug>/IMAGE-MANIFEST.md` (template: `templates/IMAGE-MANIFEST.md`). Validate it with
`node webdesign/tools/manifest.mjs <manifest> [--html site/index.html]`. Stage 5 needs the manifest to pass.
Stage 9 needs every image on the page to have a row.

## Sources, in order of preference

1. **The client's own photos**, but only after they agree to the preview and give written permission. Until
   then, never use them.
2. **Licensed stock.** Use Unsplash or Pexels (`photos.mjs search` from taste-skill, or the sites directly).
   Record the photo URL and the licence. Search by the shot list, not by the trade name: "bakery" once
   returned only takeaway cups, one of them printed with another café's brand.
3. **AI images from ChatGPT** (the owner's account in the browser pane), used for the specific items the
   dossier names that stock cannot match. Each one needs an **AI shot brief**.

## AI shot brief: `clients/<slug>/img/prompts/<ID>.md`

A generic prompt such as "beautiful photo of a bagel" is refused by the validator. Every brief has these
lines:

```
Subject: <exactly what, in what state>  (sesame bagel wrapped in brown paper, half open)
Camera: <angle, lens feel, depth of field>  (45°, 50 mm feel, f/2.8)
Light: <direction, quality, colour temperature, time of day — same as the set>
Composition: <placement, negative space for text, crop for each ratio>
Palette: <the set's colours and props>
Exclude: no text, no logos, no brand marks, no extra hands/fingers, no printed cups
```

Add a reference to the set as well: attach the hero, or the strongest image so far, to the ChatGPT chat as
the style lock, and ask for a match to its light and grade. Ask for each picture at its largest shipping
size. Save the result as `img/<ID>.webp`, around 1600–2400 px on the long side and quality 75–82.

## Quality control: any failure means swap or regenerate

- The subject is what the row says. Never trust a filename or a search result title.
- No text, logo, watermark or brand mark that is not the client's.
- The country, era and setting are right for an Australian business.
- The image is sharp at its shipped size. The QA `images` check fails an upscale beyond 1.5×.
- AI images show no artefacts: hands, cutlery, lettering, melted edges, impossible reflections.
- The focal point stays in frame at every width. Use `object-position` per breakpoint where needed.
- Text placed on an image has a scrim or a solid ground, so its contrast can be measured.

## Contact sheet and set check

1. Run `node webdesign/tools/manifest.mjs <manifest> --sheet` to build `img/contact-sheet.png`, which shows
   every image side by side.
2. LOOK at it.
3. When the images share a background (a table, paper, a wall), measure its colour in the same area of each one and
   write the values down. A picture that is visibly darker or lighter is graded to match before it ships.
4. Write the `Set check:` line: do they read as one shoot? Which image was swapped, and why?

The validator fails a manifest with two or more images that has no sheet and no set check.

## Delivery format

- Use `<img>` with `width`/`height` (or `aspect-ratio`) set, so nothing shifts while loading. QA check
  `performance` measures layout shift (CLS).
- Give every image meaningful alt text, or `alt=""` when it is decorative.
- Lazy-load images below the first viewport. The hero image gets `fetchpriority="high"`.
- Use `srcset` where one file would be soft at 1440 or heavy at 390.
