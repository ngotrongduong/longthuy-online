# Review — <Business>  (<slug>, round <n>, date)

Independent reviewer agent; read-only on `site/`. Put the verdict at the top as exactly
`## VERDICT: PASS` or `## VERDICT: FAIL`, then the fix list. `webdesign/tools/s4.mjs` reads that line at stage 10.

## Facts (against DOSSIER.md — any mismatch is a FAIL)
- [ ] Name, phone, address, hours, suburb exactly as the dossier
- [ ] Every claim on the page traceable to a dossier fact; no invented claims or awards
- [ ] Review quotes word-for-word, attributed
- [ ] AU English spelling; no lorem ipsum; no template leftovers

## Compliance (COMPLIANCE.md — any miss is a FAIL)
- [ ] Preview banner visible on every viewport
- [ ] `noindex, nofollow` meta present
- [ ] No photos/text copied from the business or competitors; stock licences OK
- [ ] Footer: "Website preview prepared by Long Thuy Web (Long Thuy Pty Ltd, Victoria)" — no email on
      the page (contact lives in the outreach message; keeps the owner's address off public pages)

## Quality
- [ ] Lighthouse mobile ≥ 90 × 4 (record the numbers)
- [ ] Total transfer < 1 MB, LCP image sized and compressed
- [ ] 375 px: no horizontal scroll, CTA above the fold, tap targets ≥ 44 px
- [ ] `tel:` / `mailto:` / Maps links work; favicon + OG tags set
- [ ] Matches ART-DIRECTION.md (concept, tokens, section order, the not-a-template moves) and every image has an IMAGE-MANIFEST.md row
- [ ] Looked at with eyes (screenshots at 375 / 768 / 1280) — not just scores

## Lessons for the next build
-
