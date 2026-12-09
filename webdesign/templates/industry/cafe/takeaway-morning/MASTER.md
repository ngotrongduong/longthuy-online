# MASTER: cafe / takeaway-morning

Window or takeaway cafe that sells early starts. Bold, playful: giant "From 6 am." type, ticket-style offer cards, tilted
photo frames, espresso and marigold palette (Bricolage Grotesque over Inter). Promoted 2026-12-09 from the Molly n Me
preview (`clients/molly-n-me/site/index.html`), which passed critique round 3.

Intent reference: `templates/industry/cafe/INTENT.md` (`../INTENT.md`). Every MUST question in it must be answered
on a customized copy before the page goes to critique.

## Placeholders (40)

| Token | Fills | Example |
|---|---|---|
| `{{BUSINESS_NAME}}` | Brand name in the banner and map title | Molly n Me coffee co. |
| `{{META_TITLE}}` | `<title>` (before " \| Website preview") and og:title | Molly n Me coffee co. — Coffee to go from 6 am, Geelong |
| `{{META_DESC}}` | meta description (say it is a preview by Long Thuy Web) | Molly n Me coffee co., 53 Gheringhap St, Geelong — ... Website preview by Long Thuy Web. |
| `{{OG_DESC}}` | og:description | Coffee they call award-winning, bagels and homemade slices — to go ... |
| `{{HERO_KICKER}}` | Small line above the giant type | Up early? So are we. |
| `{{HERO_GIANT_SMALL}}` | Small word of the giant pair | From |
| `{{HERO_GIANT_BIG}}` | Giant marigold word, use `&nbsp;` between number and unit | 6&nbsp;am. |
| `{{HERO_GIANT_ARIA}}` | Plain-text aria-label of the giant pair | From 6 am. |
| `{{SUBHEAD}}` | Hero paragraph (use `&nbsp;` to keep address pieces together) | Coffee they call award-winning, bagels and homemade slices — to go, from 6 am weekdays. ... |
| `{{EMAIL}}` | Email (hero ghost button, find buttons). See Missing facts | mollyandmecoffeeco@gmail.com |
| `{{MAPS_LINK}}` | Google Maps search URL | https://www.google.com/maps/search/Molly+n+Me+coffee+co+53+Gheringhap+St+Geelong |
| `{{MAP_EMBED_Q}}` | URL-encoded embed query | Molly+n+Me+coffee+co+53+Gheringhap+St+Geelong+VIC+3220 |
| `{{RATING}}` `{{REVIEW_COUNT}}` | Hero proof line and reviews strip | 5.0 / 67 |
| `{{IMG_HERO}}` `{{IMG_HERO_ALT}}` | Tilted hero photo, 4:5 portrait crop (also og:image) | Takeaway coffee cup, placeholder photo |
| `{{OFFERS_HEADING}}` `{{OFFERS_LEDE}}` | Ticket-row H2 and lede | Morning favourites / Everything is made to travel — ... |
| `{{OFFER_1_NAME}}` ... `{{OFFER_4_NAME}}` | Ticket titles | Bagels |
| `{{OFFER_1_BLURB}}` ... `{{OFFER_4_BLURB}}` | Ticket blurbs (sourced from reviews or the menu) | Toasted and wrapped to go, ... |
| `{{REVIEWS_HEADING}}` | Reviews H2 | What Geelong says |
| `{{QUOTE_1}}` `{{QUOTE_2}}` `{{QUOTE_3}}` | Three review quotes (no quote marks, the CSS adds the glyph) | The best bagels in town ... |
| `{{ABOUT_HEADING}}` | About H2 | The homey little window on Gheringhap Street |
| `{{ABOUT}}` `{{ABOUT_2}}` | Two short about paragraphs | Quick to pour, quick to toast, ... / Even the 6:30 am running crew starts here. |
| `{{IMG_2}}` `{{IMG_2_ALT}}` | About photo, 4:3 | Tray of fresh cinnamon scrolls with icing, placeholder photo |
| `{{HOURS_HEADLINE}}` `{{HOURS_NOTE}}` | Big hours line (use `&nbsp;`) and the small line under it | Mon–Fri, 6&nbsp;am – 2&nbsp;pm / Weekdays only. |
| `{{ADDRESS}}` | Address in the find block | 53 Gheringhap St, Geelong VIC 3220 |
| `{{ADDRESS_SHORT}}` | Street and suburb for the map title | 53 Gheringhap St, Geelong |
| `{{FIND_NOTE}}` | Note under the buttons: how to reach them (phone, email, walk up) | There's no phone to call — come by the window, or email ... |

New tokens added to the library vocabulary by this master: `META_TITLE`, `META_DESC`, `OG_DESC`, `HERO_KICKER`,
`HERO_GIANT_SMALL`, `HERO_GIANT_BIG`, `HERO_GIANT_ARIA`, `OFFERS_HEADING`, `OFFERS_LEDE`, `OFFER_n_NAME`,
`OFFER_n_BLURB`, `REVIEWS_HEADING`, `ABOUT_HEADING`, `ABOUT_2`, `IMG_HERO_ALT`, `IMG_2_ALT`, `HOURS_HEADLINE`,
`HOURS_NOTE`, `ADDRESS_SHORT`, `FIND_NOTE`.

## Missing facts (never invent)
- No email: change both ghost buttons to the business's real contact route (phone `tel:` link) or drop them; rewrite `{{FIND_NOTE}}` to match.
- No phone: say so in `{{FIND_NOTE}}` as the source page did; do not make one up.
- Fewer than 4 offers or 3 quotes: drop the extra tickets or figures; the grids handle it.
- Opens later than 6 am: re-word `HERO_GIANT_*` around the real opening time, or the strongest true early/morning fact (keep it big). If there is no real hook, this master is the wrong variant.

## Customization checklist
May change:
- Palette variables in `:root` (`--cream`, `--espresso`, `--marigold`, `--card`, `--espresso-soft`), plus the hover tint
  `#F0B45C`, the soft hero text `#EDE2D2`, the footer text `#C9B9A6`, and the favicon colours.
- Font pair, imagery subjects, copy tone, the favicon letter.
- The giant-type wording.

Must NOT change:
- Layout: hero grid, ticket grid, quote grid, about grid, find grid, tilted photo frames.
- Motion: the hero `rise` animation (no-preference only), the `.reveal` CSS and IntersectionObserver script.
- The map-card block, the sticky preview banner, `noindex, nofollow`, the footer line "Website preview prepared by Long Thuy Web (Long Thuy Pty Ltd, Victoria)" and the placeholder-photos line.
- Contrast-safe colour pairings. Rules learnt in critique (PLAYBOOK "Design rules fed back by the critique rounds"):
  - Measured contrast at least 4.5:1 for all text; decorative glyphs (the big quote mark) at least 3:1.
  - Accent/inverted blocks restyle all child text after the generic rules in the cascade (the `.find` block does this for `h2`, `.hours small`, `.find-note`).
  - One text-safe accent token: marigold is used only on the dark espresso ground, never as text on cream.
  - No photo is used unseen.
- A palette swap needs the measured contrast re-run on every text/background pair.

## Known open polish (accepted in critique round 3)
- At 768px the hero's right half is empty. A future upgrade is a second hero element (photo or hours card) at tablet widths.
- The "to go" chips repeat 4 times.

## Passed
Critique round 3 (accepted items above). Date promoted: 2026-12-09.
