# Design Critique Rubric — landing-page previews

Applied by an independent design-critic agent in TWO mandatory rounds before any outreach:
round 1 = full critique → builder fixes → round 2 = fresh-eyes verification + re-score. No page
is shown to a prospect without a round-2 PASS. This rubric judges design quality; the technical
and compliance gate is `templates/REVIEW.md` (both must pass).

## How the critic works
- View the LIVE page with Playwright MCP: `browser_navigate` → `browser_resize` →
  `browser_take_screenshot` at **375×812**, **768×1024**, **1440×900**. Full-page shot plus a
  shot of the first viewport (what a visitor sees without scrolling) at each width.
- Read `clients/<slug>/DOSSIER.md` and `STYLE-BRIEF.md` first: industry fit and factual claims
  are judged against them, not against taste alone.
- The critic NEVER edits the page. It writes `clients/<slug>/CRITIQUE-<round>.md` only.
- Round 2 is a fresh pass: re-score every category from the live page, then check each round-1
  fix was actually applied. Do not copy round-1 scores.

## Scoring — 12 categories, each 1–10
For each: 9–10 is what a top studio would ship; 5–6 is competent but unremarkable.

1. **First impression (5-second test).** 9–10: at 375 px, within one viewport a stranger can say
   what the business is, where it is, and what to do next, and the page feels instantly "for this
   business". 5–6: it reads as a generic nice website; you must scroll or hunt to learn who/where.
2. **Visual hierarchy.** 9–10: one clear focal point per screen; eye path headline → proof →
   action with nothing competing; size/weight/colour encode importance. 5–6: several elements of
   equal weight fight for attention; the primary action does not visually win.
3. **Typography craft.** 9–10: deliberate typeface choice that carries the business's personality;
   clear scale; body 16px+; line length under ~75 characters; headlines set as designed objects.
   5–6: default-feeling fonts, uniform weights, awkward wraps or orphans on mobile.
4. **Colour & contrast.** 9–10: a palette drawn from the client's world (their van, food, signage,
   suburb) used with discipline — one accent doing the work; all text ≥ 4.5:1. 5–6: pleasant but
   arbitrary palette, accent sprayed everywhere, or any sub-4.5:1 text.
5. **Spacing & rhythm.** 9–10: consistent spacing scale; sections breathe; related items grouped,
   unrelated separated; nothing cramped at 375 px. 5–6: inconsistent gaps, dense walls of content,
   sections that all have identical padding regardless of weight.
6. **Imagery quality & fit.** 9–10: images look like THIS business (real photos when supplied;
   otherwise stock that could pass for the real shop — right era, country, lighting); sharp, well
   cropped, subjects facing the content. 5–6: obviously generic stock, wrong region or vibe,
   stretched/soft images, or decorative images that say nothing.
7. **Industry & audience fit.** 9–10: a mechanic's page feels like a workshop you'd trust a car
   to, a café's makes you hungry; tone, imagery and structure match what that trade's customers
   check first (menu, services + pricing, booking). 5–6: the layout could be swapped onto any
   other industry unchanged.
8. **Copy quality & credibility.** 9–10: specific, plain, local ("Brake service in Frankston,
   same-day") — every claim traceable to the dossier; CTA verbs say what happens ("Call Dave",
   "Book a table"). 5–6: interchangeable marketing filler ("Quality service you can trust"),
   vague superlatives, AI-sounding cadence.
9. **Trust signals & conversion path.** 9–10: one high-impact trust element above the fold
   (review stars, years in business, certification e.g. ASE/I-CAR for mechanics), real reviews
   word-for-word, hours/address/phone visible, ONE primary action repeated — phone number
   tappable everywhere. 5–6: trust items buried below the fold, competing CTAs, contact details
   only in the footer.
10. **Mobile experience.** 9–10: at 375 px — no horizontal scroll, CTA in the first viewport and
    reachable by thumb (sticky or repeated low), tap targets ≥ 44 px, readable without zoom,
    pinch-zoom not disabled. 5–6: works but feels like a shrunk desktop page.
11. **Distinctiveness (not template-like).** 9–10: one memorable move specific to this client
    (named in STYLE-BRIEF.md); you could pick this page out of ten competitors. 5–6: the AI-default
    kit — cream background + terracotta accent, all-caps eyebrow labels, identical rounded cards
    with the same soft shadow, gradient washes, "→" glued to every link, one italic word in the
    headline.
12. **Accessibility basics.** 9–10: semantic headings in order, meaningful alt text (alt="" on
    decorative), visible keyboard focus, text contrast ≥ 4.5:1, meaning never by colour alone,
    reduced motion respected. 5–6: mostly fine with a few misses.

## Gate
**PASS** = every category ≥ 7 **AND** average ≥ 8.0 **AND** zero factual or visual errors
(wrong/dossier-mismatched fact, typo, broken image or link, overlap, clipped text, layout break
at any of the three widths — any one of these fails the round regardless of scores).
**House standards (the owner, 2026-12-09) — missing either also fails the round:**
- a small embedded map of the exact location in the visit/contact section (visual location beats a
  text address; keyless Google Maps embed, lazy-loaded, with the text address + maps link beside it);
- smooth motion that earns a quiet "wow": scroll-triggered reveals and gentle hover states,
  `prefers-reduced-motion` guarded, transform/opacity only (cheap on low-end phones).
Otherwise **FAIL**, with a prioritised fix list; each fix states:
- **What** is wrong (one line) — **Where** (section + viewport, with screenshot reference)
- **Why** it matters (effect on the visitor or on trust)
- **Concrete suggestion** (the specific change to make, not "consider improving")

## Report skeleton — `clients/<slug>/CRITIQUE-<round>.md`

```markdown
# Critique — <Business> (<slug>, round <n>, <date>)
Verdict: PASS | FAIL   ·   Average: <x.x>/10   ·   Lowest: <category> <n>/10

| # | Category | Score | One-line note |
|---|----------|-------|---------------|
| 1 | First impression | | |
| 2 | Visual hierarchy | | |
| 3 | Typography craft | | |
| 4 | Colour & contrast | | |
| 5 | Spacing & rhythm | | |
| 6 | Imagery quality & fit | | |
| 7 | Industry & audience fit | | |
| 8 | Copy & credibility | | |
| 9 | Trust & conversion path | | |
| 10 | Mobile experience | | |
| 11 | Distinctiveness | | |
| 12 | Accessibility basics | | |

## Factual/visual errors (each one = automatic FAIL)
- <error, or "none found — checked facts against DOSSIER.md and all three viewports">

## Per-category notes
<For every category under 9: what was seen (cite screenshot + viewport), what holds it back.>

## Top 5 improvements (prioritised)
1. What / Where / Why / Concrete suggestion
...

## Round-2 delta (round 2 only)
- Score change per category (r1 → r2) and overall average.
- Each round-1 fix: applied / partly applied / not applied / made things worse.
- New issues introduced by the fixes, if any.
```

## Critic's discipline
- Judge the rendered page, never the source code's intentions. Screenshots are the evidence.
- Be specific: "the hero headline", not "some text". Name elements and viewports.
- Score honestly: most first drafts land 6–7; a 9 means a design-studio client would pay for it.
- Do not soften round 2 to make the gate: a fresh FAIL is cheaper than a prospect seeing a weak page.
