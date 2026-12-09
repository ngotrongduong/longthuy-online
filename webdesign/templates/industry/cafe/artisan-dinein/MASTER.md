# MASTER: cafe / artisan-dinein

Specialty-coffee, sit-in cafe with a calm, crafted feel. Promoted 2026-12-09 from the Native Circles preview
(`clients/native-circles/site/index.html`), which passed critique round 3. Dark ink hero with gold rings, serif
display type (Fraunces) over Inter body.

Intent reference: `templates/industry/cafe/INTENT.md` (`../INTENT.md`). Every MUST question in it must be answered
on a customized copy before the page goes to critique.

## Placeholders (41)

Each token is filled from the dossier. Example values are from the source page.

| Token | Fills | Example |
|---|---|---|
| `{{BUSINESS_NAME}}` | Brand name: banner, header and footer brand, map title | Native Circles |
| `{{META_TITLE}}` | `<title>` (before " \| Website preview") and og:title | Native Circles — Specialty Coffee, Geelong |
| `{{META_DESC}}` | meta description (state it is a preview prepared by Long Thuy Web) | Preview website for Native Circles, a specialty coffee house at ..., open weekdays 7 am to 3 pm. Prepared by Long Thuy Web. |
| `{{OG_DESC}}` | og:description | Exceptional coffee. Genuine hospitality. A calm little coffee house ... |
| `{{HEADLINE_1}}` `{{HEADLINE_2}}` | The two H1 lines (each its own block line) | Exceptional coffee. / Genuine hospitality. |
| `{{SUBHEAD}}` | Hero paragraph, max about 42ch wide | A calm little coffee house at the foot of Wurriki Nyal, Geelong — ... weekdays from 7 am. |
| `{{EMAIL}}` | Email (hero "Say hello", visit link, footer). No email: see Missing facts | connect@nativecircles.com.au |
| `{{IMG_HERO}}` `{{IMG_HERO_ALT}}` | Hero photo URL (also og:image) and alt, alt ends "— placeholder photo" | Latte art in a ceramic cup — placeholder photo |
| `{{RATING}}` | Rating number | 5.0 |
| `{{REVIEW_COUNT}}` | Google review count | 91 |
| `{{QUOTE_1}}` | Proof quote under the hero (no quote marks, they are in the markup) | The most perfect coffee I've ever had ... |
| `{{OFFERS_HEADING}}` | Heading of the four-up offer row | On the counter |
| `{{OFFER_1_NAME}}` ... `{{OFFER_4_NAME}}` | Offer titles | Specialty coffee |
| `{{OFFER_1_BLURB}}` ... `{{OFFER_4_BLURB}}` | One-line blurbs | Poured with care and finished with latte art. |
| `{{ABOUT_HEADING}}` | About section H2 | A circle around community |
| `{{IMG_2}}` `{{IMG_2_ALT}}` | Large about photo | Warm café interior with seating — placeholder photo |
| `{{IMG_3}}` `{{IMG_3_ALT}}` | Small inset ring photo | Heart poured in latte art — placeholder photo |
| `{{ABOUT_QUOTE}}` | Owner or venue pull quote (use a real, sourced line) | a space that evolved around community ... |
| `{{ABOUT_QUOTE_CITE}}` | Attribution, no leading dash | Mary-Jane Hua, owner |
| `{{ABOUT}}` | Story paragraph | Native Circles is Mary-Jane Hua's tiny coffee house ... |
| `{{QUOTE_2}}` `{{QUOTE_3}}` `{{QUOTE_4}}` | Three review quotes in the reviews grid | Hands down the absolute best coffee ... |
| `{{ADDRESS}}` | Full address in the visit block | Unit 3/8 Bayley St, Geelong VIC 3220 |
| `{{ADDRESS_NOTE}}` | Second line under the address (landmark, parking) | At the base of the Wurriki Nyal Civic Precinct ... |
| `{{ADDRESS_SHORT}}` | Street and suburb, for the footer link and map title | Unit 3/8 Bayley St, Geelong |
| `{{HOURS_ROWS}}` | One or more `<tr><td>Days</td><td>Times</td></tr>` rows | `<tr><td>Monday – Friday</td><td>7 am–3 pm</td></tr>` + a Closed row |
| `{{MAPS_LINK}}` | Google Maps search URL (visit button and footer) | https://www.google.com/maps/search/Native+Circles+Geelong |
| `{{MAP_EMBED_Q}}` | URL-encoded query for the embed (`+` for spaces) | Native+Circles+8+Bayley+St+Geelong+VIC+3220 |
| `{{IG_URL}}` `{{IG_HANDLE}}` | Instagram link and visible handle | https://www.instagram.com/native.circles / @native.circles |

New tokens added to the library vocabulary by this master: `META_TITLE`, `META_DESC`, `OG_DESC`, `HEADLINE_1`,
`HEADLINE_2`, `OFFERS_HEADING`, `OFFER_n_NAME`, `OFFER_n_BLURB`, `ABOUT_HEADING`, `IMG_n_ALT`, `IMG_HERO_ALT`,
`ABOUT_QUOTE`, `ABOUT_QUOTE_CITE`, `ADDRESS_NOTE`, `ADDRESS_SHORT`, `IG_HANDLE`.

## Missing facts (never invent)
- No Instagram: delete the `btn-line` Instagram link.
- No email: drop the "Say hello" button (keep "Visit us"), the email link and the footer email half.
- Fewer than 4 offers or 3 review quotes: drop the extra blocks; the grids handle 2 or 3 items. Never pad with invented ones.
- No sourced owner quote: replace the about blockquote with a plain paragraph (keep the ruled `::before` bar only if a quote remains).

## Customization checklist
May change:
- Palette variables in `:root` (`--ink`, `--cream`, `--gold`, `--gold-deep`, and the two rgba derivatives; update the
  favicon and brand-mark SVG hex values to match).
- Font pair (display serif plus Inter), keeping a Google Fonts link.
- Imagery subjects and the rest of the copy tone.
- Brand mark (the circle SVG) may be redrawn to suit the business.

Must NOT change:
- Layout: hero grid, ring photo frames, offer grid, about grid, review grid, visit grid.
- Motion: the `.reveal` CSS and the IntersectionObserver script, plus the reduced-motion rules.
- The map-card block (iframe, 280px height, border, title, lazy load).
- The sticky preview banner, `noindex, nofollow`, the footer line "Website preview prepared by Long Thuy Web (Long Thuy Pty Ltd, Victoria)" and the placeholder-photos line.
- Contrast-safe colour pairings. Rules learnt in critique (PLAYBOOK "Design rules fed back by the critique rounds"):
  - Measured contrast at least 4.5:1 for all text (computed style, not eyeballed); decorative glyphs at least 3:1.
  - Accent/inverted cards restyle all child text in the same rule block, placed after the generic text rules in the cascade.
  - One text-safe accent token; the decorative accent never colours body or figure text (here `--gold-deep` for the star, ink for text).
  - No photo is used unseen.
- A palette swap needs the measured contrast re-run on every text/background pair.

## Known open polish (accepted in critique round 3)
- At 768px the decorative hero ring can run near the "Say hello" button. It is tuned via the 600–1100px media query; re-check per client.
- The footer is short.

## Passed
Critique round 3 (accepted items above). Date promoted: 2026-12-09.
