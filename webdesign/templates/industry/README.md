# Industry master templates (build once, copy ever after)

One folder per industry variant: `<industry>/<variant>/` (e.g. `cafe/artisan-dinein/`,
`cafe/takeaway-morning/`, `auto-repair/independent-workshop/`). Each holds:

- `index.html` — the full master page, with `{{TOKEN}}` placeholders for every client fact:
  `{{BUSINESS_NAME}} {{SUBURB}} {{ADDRESS}} {{PHONE}} {{PHONE_TEL}} {{EMAIL}} {{HOURS_ROWS}}
  {{RATING}} {{REVIEW_COUNT}} {{QUOTE_1..n}} {{HEADLINE}} {{SUBHEAD}} {{ABOUT}} {{OFFER_1..n}}
  {{MAP_EMBED_Q}} {{MAPS_LINK}} {{IMG_HERO}} {{IMG_2..n}} {{IG_URL}}` — plus the preview banner
  and noindex, which every preview keeps.
  Added by the first three masters (2026-12-09): `{{META_TITLE}} {{META_DESC}} {{OG_DESC}} {{HEADLINE_1}}
  {{HEADLINE_2}} {{KICKER}} {{OFFERS_HEADING}} {{OFFERS_LEDE}} {{OFFER_n_NAME}} {{OFFER_n_BLURB}}
  {{REVIEWS_HEADING}} {{REVIEWS_LEDE}} {{ABOUT_HEADING}} {{ABOUT_2}} {{ABOUT_QUOTE}} {{ABOUT_QUOTE_CITE}}
  {{VISIT_HEADING}} {{IMG_HERO_ALT}} {{IMG_n_ALT}} {{ADDRESS_SHORT}} {{ADDRESS_NOTE}} {{HOURS_SHORT}}
  {{HOURS_HEADLINE}} {{HOURS_NOTE}} {{IG_HANDLE}} {{CALL_LABEL}} {{HERO_KICKER}} {{HERO_GIANT_SMALL}}
  {{HERO_GIANT_BIG}} {{HERO_GIANT_ARIA}} {{FIND_NOTE}} {{STAT_n_NUM}} {{STAT_n_LABEL}} {{PHOTO_REPLACE_NOTE}}`.
  Each master's MASTER.md says which of these it uses.
- `MASTER.md` — the placeholder list with the dossier section each comes from; the customization
  checklist (palette swap points, font pair, imagery subjects, the distinctive move and how it may
  be re-themed); what must NOT change (layout bones, motion system, map block, accessibility
  features); date and critique scores it passed with.

## Promotion (how a page becomes a master)
A from-scratch page that passes critique round 2 is copied here with client facts replaced by
tokens, client-specific flourishes generalised, and `MASTER.md` written. Promotion is part of the
batch, not a separate task.

## Customization (the daily path)
site-customizer copies the master into `clients/<slug>/site/`, fills every token from the dossier,
applies the style-delta brief (palette/type/imagery/move), and never touches the layout bones.
Then stage E review + ONE critique round. A customized page that needs layout surgery means the
business was misclassified — go back to the dossier §1b, or declare a new variant.

A missing placeholder (business has no phone, no quotes...) is handled the way the master's
MASTER.md says (drop the block / swap the alternative), never by inventing the fact.
