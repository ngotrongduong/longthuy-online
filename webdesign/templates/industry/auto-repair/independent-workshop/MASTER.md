# MASTER: auto-repair / independent-workshop

Independent owner-operator mechanic with a phone-first page. A number-plate call button, a four-stat strip, service cards
and a sticky call bar on mobile (Barlow Condensed over Inter, green on warm grey). Promoted 2026-12-09 from the Mycar
Mobile Automotive preview (`clients/mycar-mobile/site/index.html`), which passed critique round 3.

Intent reference: `templates/industry/auto-repair/INTENT.md` (`../INTENT.md`). Every MUST question in it must be
answered on a customized copy before the page goes to critique.

## Placeholders (42)

| Token | Fills | Example |
|---|---|---|
| `{{BUSINESS_NAME}}` | Brand name in the banner and map title | Mycar mobile automotive |
| `{{META_TITLE}}` | `<title>` (before " \| Website preview") and og:title | Mycar Mobile Automotive — Mechanic, South Geelong |
| `{{META_DESC}}` | meta description (preview, services, phone) | Website preview: Mycar Mobile Automotive, ... Call 0499 241 877. |
| `{{OG_DESC}}` | og:description | An honest mechanic in South Geelong. ... 4.8 stars on Google. |
| `{{KICKER}}` | Kicker line above the H1 | Independent South Geelong workshop — Brendan Simpson |
| `{{HEADLINE}}` | H1 (max 14ch wide, keep it short) | An honest mechanic in South Geelong. |
| `{{SUBHEAD}}` | Hero paragraph | Brendan fixes all makes and models — ... |
| `{{PHONE}}` | Display phone number | 0499 241 877 |
| `{{PHONE_TEL}}` | `tel:` digits, no spaces | 0499241877 |
| `{{CALL_LABEL}}` | Label on the plate top and the call bar | Call Brendan |
| `{{HOURS_SHORT}}` | One-line hours (under the plate and in the contact list) | Mon–Fri 8 am–5 pm |
| `{{ADDRESS}}` | Full address | Shed 4/168 Fyans St, South Geelong VIC 3220 |
| `{{ADDRESS_SHORT}}` | Street and suburb for aria-label and map title | Shed 4/168 Fyans St, South Geelong |
| `{{RATING}}` `{{REVIEW_COUNT}}` | First two strip stats | 4.8 / 37 |
| `{{STAT_3_NUM}}` `{{STAT_3_LABEL}}` | Third strip stat | 2015 / Sole trader since |
| `{{STAT_4_NUM}}` `{{STAT_4_LABEL}}` | Fourth strip stat | All / Makes &amp; models |
| `{{OFFERS_HEADING}}` `{{OFFERS_LEDE}}` | Services H2 and lede | What Brendan does / All mechanical repairs — ... |
| `{{OFFER_1_NAME}}` ... `{{OFFER_4_NAME}}` | Card titles; the fourth is the green accent card (use it for the mobile/call-out or main differentiator) | Servicing |
| `{{OFFER_1_BLURB}}` ... `{{OFFER_4_BLURB}}` | Card blurbs | Regular servicing that keeps small problems small. |
| `{{REVIEWS_HEADING}}` `{{REVIEWS_LEDE}}` | Quotes H2 and lede | Why Brendan / From his Google reviews — ... |
| `{{QUOTE_1}}` `{{QUOTE_2}}` `{{QUOTE_3}}` | Review quotes (no quote marks) | One of the most honest people I've encountered ... |
| `{{VISIT_HEADING}}` | Visit H2 | Find the workshop |
| `{{ABOUT}}` | About paragraph | Mycar Mobile Automotive is Brendan Simpson's independent workshop ... |
| `{{EMAIL}}` | Email row | mycarmobile@hotmail.com |
| `{{MAPS_LINK}}` | Google Maps search URL (address row) | https://www.google.com/maps/search/Mycar+mobile+automotive+South+Geelong |
| `{{MAP_EMBED_Q}}` | URL-encoded embed query | Mycar+mobile+automotive+168+Fyans+St+South+Geelong+VIC+3220 |
| `{{IMG_HERO}}` `{{IMG_HERO_ALT}}` | The single workshop photo (3:2, greyed and tinted by CSS) and also og:image | Mechanic working on a car in a workshop — placeholder photo |
| `{{PHOTO_REPLACE_NOTE}}` | Ends the placeholder caption "to be replaced with shots of ..." | the Fyans Street workshop |

New tokens added to the library vocabulary by this master: `META_TITLE`, `META_DESC`, `OG_DESC`, `KICKER`, `HEADLINE`,
`CALL_LABEL`, `HOURS_SHORT`, `ADDRESS_SHORT`, `STAT_3_NUM`, `STAT_3_LABEL`, `STAT_4_NUM`, `STAT_4_LABEL`,
`OFFERS_HEADING`, `OFFERS_LEDE`, `OFFER_n_NAME`, `OFFER_n_BLURB`, `REVIEWS_HEADING`, `REVIEWS_LEDE`, `VISIT_HEADING`,
`IMG_HERO_ALT`, `PHOTO_REPLACE_NOTE`.

## Missing facts (never invent)
- No phone: this master is phone-first; if there is none, the plate, the call bar and the phone row must be re-planned
  (use a quote form or email as the main action) and the page re-critiqued. Say so in the dossier.
- Stats the business cannot back (no start year, no count): replace the strip stat with a true fact from the dossier
  (for example a service area or a warranty) or drop to a 3-stat strip.
- Fewer than 4 cards or 3 quotes: drop the extras; keep the accent card for the best differentiator.
- No email: delete the Email row.

## Customization checklist
May change:
- Palette variables in `:root` (`--ground`, `--ink`, `--green`, `--green-deep`, `--green-pale`, `--line`, and the rgba
  tints derived from green and ink, and the favicon fill). `--green-pale` is the text-safe accent on dark.
- Font pair, imagery subjects, copy tone, the accent card's subject.
- The favicon glyph.

Must NOT change:
- Layout: hero, plate button, strip, cards, quotes, two-column visit block, sticky call bar (hidden at 720px and up).
- Motion: the `.reveal` CSS and IntersectionObserver script, the plate press effect, the card hover.
- The map-card block, the sticky preview banner, `noindex, nofollow`, the footer line "Website preview prepared by Long Thuy Web (Long Thuy Pty Ltd, Victoria)" and the placeholder-photos line.
- Contrast-safe colour pairings. Rules learnt in critique (PLAYBOOK "Design rules fed back by the critique rounds"):
  - Measured contrast at least 4.5:1 for all text (computed style); decorative glyphs at least 3:1.
  - Accent/inverted cards restyle all child text in the same rule block, placed after the generic text rules (`.card-accent h3,.card-accent p` sits after `.card p`; keep that order).
  - One text-safe accent token per ground: green on light, `--green-pale` on dark. The decorative accent never colours body text.
  - No photo is used unseen.
- Card body text stays at 14.7px or larger (the floor; do not shrink).
- A palette swap needs the measured contrast re-run on every text/background pair.

## Known open polish (accepted in critique round 3)
- At 1440px the hero's right half is empty. A future upgrade is a second hero element (photo or hours card) at wide widths.
- There is no brand mark.
- Card body text is 14.7px: this is the floor, do not shrink it.

## Passed
Critique round 3 (accepted items above). Date promoted: 2026-12-09.
