# S4 lessons (one line each; the templates are updated in the same commit)

- 2026-12-15 (inner pages of the P0 shop, 74 → 80 in five critique rounds): (a) an orchestrator override of ART-DIRECTION
  (the Wedding two-column opening) cost a whole round; amend the direction in writing or follow it. (b) A fix that moves
  content can push the Call out of the first screen on a phone (Curtains 390, round 2): every fix brief names the Call
  bottom per language as a number to report. (c) A shared component (the counter slip) fixes or breaks 16 pages at
  once; fix there first. (d) Agents raised "Allow once" boxes with comma lists, scratchpad paths, `node -e` and
  Monitor; the agent files forbid them and a transcript watcher (tool call without a result for 12 minutes) catches
  the rest. (e) A real phone photo at 210 px per item caps image quality; ask the owner early for item shots.
  (f) Another session had pushed 3 commits to the live repo during the build; the push was refused, not lost. Fetch
  the live repo at stage 8 and again before deploy, and merge before the final QA.

- 2026-12-09: stream designed. Spam Act basis verified (inferred consent, conspicuous publication,
  message must be relevant to the recipient's business — Oneflare fined AUD 75,600 for missing that).
- 2026-12-09 batch 1 build: footer standard settled — "Website preview prepared by Long Thuy Web
  (Long Thuy Pty Ltd, Victoria)", NO email on public pages (contact lives in the outreach email);
  REVIEW.md template updated. Builder briefs must carry this exact line.
- 2026-12-09: preview banner is position:sticky (not fixed + body padding) — survives narrow screens
  where the banner wraps to 3 lines.
- 2026-12-09: builders invent soft absolutes ("every cup", "reviewers keep naming", "to get to the
  fault") — reviewer catches them; keep the independent review step, and briefs should say "no
  superlatives or quantifiers beyond the dossier".
- 2026-12-09: hidden Browser-pane screenshots pause CSS load animations (fill-mode both holds
  opacity 0) — a blank hero on the first screenshot after load is an artifact; scroll once and
  re-shoot before calling it a bug.
- 2026-12-09 (the owner's feedback on batch 1): every page embeds a SMALL MAP showing the exact
  location (people locate visually, not by reading an address) and has SMOOTH MOTION (scroll reveals,
  gentle transitions) for a wow feeling — both are now house standards in PLAYBOOK stage D and
  CRITIQUE.md; keyless Google Maps embed iframe, lazy-loaded; IntersectionObserver reveals guarded by
  prefers-reduced-motion, cheap on phones.
- 2026-12-09: GitHub CLI is signed in (repo+workflow scopes) but creating a NEW repo needs the
  owner's chat approval (permission classifier). Cloudflare Pages needs an owner sign-in; GitHub
  Pages under ngotrongduong.github.io is the autonomous path once the repo exists.
- 2026-12-09 critique round 2 (all 3 pages failed on 1 blocker each — every one preventable):
  (a) contrast is MEASURED by the builder before handoff, never eyeballed — #8A6A23 "dark gold" still
  only hit 4.33:1 on cream; when in doubt, ink text and accent only on a glyph;
  (b) an accent/inverted card must restyle its child text AFTER the generic text rules in the cascade —
  equal specificity + earlier position silently lost once;
  (c) NO photo ships unseen: the "bakery" pool was all takeaway cups, one with another café's brand
  printed on it, and it survived build + review + critique round 1. View every photo at shipping crop.
- 2026-12-09 (the owner): content is driven by CUSTOMER INTENT per industry — role-play the customer,
  list what they want to find (restaurant: menu, prices, food photos), researcher answers every question,
  reviewer checks coverage. Sheets live in templates/industry/<ind>/INTENT.md, written once per industry.
- 2026-12-09 (the owner): ChatGPT (owner's account, browser pane) is a standing co-worker — generated
  imagery, cross-critique, drafts; costs us no tokens; its facts get verified, our critic gate decides.
- 2026-12-10 (outside review, 7.5/10): our line made CORRECT pages, not EXCELLENT ones. Wrong:
  12 equal categories + an average let weak imagery hide (8.3 page, 51 machine FAILs); picking
  palette/font/hero was treated as art direction; a photo quota stood in for an image system; tool taste
  (Inter, cream) was treated as an error; templates only swapped tokens. Right (kept): A/B split, builder ≠
  critic, rescore loop, live-page Playwright, lessons file. → v3: concept first (ART-DIRECTION.md), image
  manifest + one-shoot rule, hero gate, blind weighted rubric with floors, objective vs taste split,
  fixes by root cause.
- 2026-12-10 (the owner made V3 the permanent standard): rules kept only in documents and in the orchestrator's
  memory were skipped under pressure, for example a gate called PASS without a fresh check. V3 puts the
  sequence in `tools/s4.mjs`, which owns STATUS.json, recomputes the critique total and refuses failed or
  stale gates. The machine checks are in `tools/qa/qa.mjs`, and each known past bug is a fixture that must
  FAIL. A convention a script can check becomes that script.
- 2026-12-14 (P0 pilot, the first full V3 run: a redesign that went from 55.0 to 80.0 in six critiques):
  (a) QA tool bugs found and fixed: a lazy photo came out blank in the full-page shot; LCP was read after our own
  scroll and gave a false 5 s warning (fixture `slow-lcp`). Still missing: focus-ring contrast, and focus hidden
  behind fixed bars. A critic found both by hand, so every Tab walk checks them until qa.mjs does;
  (b) blind critics differ by about 1.5 points and sometimes contradict each other. Fix root causes, not scores. A
  pass on the line is reported as a pass on the line;
  (c) measure the paper or background tone of every photo in a set. Props and light matched, but two tables were
  darker, and it showed where the photos sat next to each other;
  (d) AI photos of sewing: ask for pins in uneven clusters at mixed angles, ticks on the tape, and one dark object in
  a pale scene. ChatGPT's largest picture is 1536 px on the long side;
  (e) a photo beside a text column takes the text's height, with `object-position` protecting the subject. Top-aligned
  at a fixed ratio it left a 320 px hole;
  (f) a price headline names the COMMON job. Naming the cheapest one is misleading, and it failed the facts review;
  (g) big condensed numerals need looser tracking than headlines: "4.8" read as "48" at -0.035em;
  (h) real shop photos are the ceiling. Ask the owner for them at stage 1, not at the end.
- 2026-12-14 (P0 went live over an existing site): read the old site's REPO at stage 1, not only its pages. It held facts
  the dossier had marked as gaps (public holidays, Christmas), the visit counter, the search-engine tags and the price
  data, and all of that would have been lost in the swap. A redesign lists what the old head and scripts do, and the
  release step carries it over. Release edits (banner off, tags, footer) are scripted, must each match exactly once, and
  get full QA on the built site and again on the live address.
