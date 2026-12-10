# Visual Quality Rubric (v3) — design critique for landing pages

Rewritten 2026-12-10 after the owner's external review. Two problems with v2: it scored 12 equal
categories by eye, and it let a high average hide one serious weakness. The fix is a weighted
100-point rubric, hard gates per category, concrete questions for each category, and a strict split
between **objective errors** and **aesthetic preference**.

The critic judges **visual quality** only. Three other gates judge the rest, and every gate must pass:

- facts, compliance and intent coverage → `templates/REVIEW.md` (site-reviewer);
- objective machine checks (contrast, overflow, tap size, fonts, console, a11y, reduced motion, CLS,
  visual regression) → `webdesign/tools/qa/qa.mjs` (VISUAL-QA.md);
- the conversion path and copy → REVIEW.md and copy-lint.

`webdesign/tools/s4.mjs` reads this report and **recomputes** the weighted total and the floors from the
table. A verdict line the critic types is never trusted on its own. Keep the table format exactly: the row
number in column 1, the weight in column 3 and the score in column 4. Keep the `## Objective errors` heading,
with `- none found …` when there are none.

## How the critic works

1. **Inputs.** The critic receives:
   - the Art Direction brief (`ART-DIRECTION.md`);
   - the dossier;
   - the Image Manifest;
   - the page (a local site dir or a live URL);
   - the latest `qa/full/` (or `qa/hero/`) report and shots.

   It never receives the builder's notes, self-assessment or explanation of its choices: the critique is
   blind. It judges what is on the screen against what the direction promised.
2. **Deterministic capture.** Use the shots that `qa.mjs` produced. It waits for fonts, images, a full
   scroll, finished animations and network idle; it shoots twice and flags an unstable capture. The five
   widths are 1440×900, 1024×768, 820×1180, 768×1024 and 390×844, each as a first viewport and a full page.
   If the critic needs more shots (states, details), it takes them with Playwright after the same waits.
   If two captures of an unchanged page differ, report the capture as unstable instead of scoring it.
   **The hero gate** (stage 7) uses the `--hero-only` shots at 390 and 1440. It scores categories 1–5 in
   the same table format and writes `HERO-CRITIQUE.md`.
3. **States.** Hover and focus are captured on the primary button, a card and a nav link at 1440, and
   the focus ring is captured at 390.
4. **Measure, don't eyeball.** Every text/background pair is measured with `getComputedStyle`,
   including:
   - text on images (sample the image area under the text);
   - hover and focus states;
   - disabled states, where they exist.
5. **Output.** The critic never edits the page. It writes `clients/<slug>/CRITIQUE-<round>.md`.
   Round 2 and later re-score from fresh screenshots; scores are never copied forward.

## Two kinds of finding: keep them apart

- **Objective error.** It is wrong by measurement or by fact: text contrast under 4.5:1 (3:1 for
  large text and non-text UI), overflow or clipped text, overlap, a broken or stretched image, a
  layout break at any width, a wrong fact, a visible watermark, a logo or text in a stock or AI image,
  a tap target under 44 px, motion that ignores reduced-motion. **Any one fails the round.**
- **Aesthetic judgement.** It is a matter of taste: "Inter is overused", "cream reads as a default",
  "scroll reveals look templated", "one section per screen". These **are scored inside the categories
  below, never as automatic fails.** A tool opinion from taste-skill or impeccable becomes a note for
  the Art Director, who keeps the choice or changes it and writes down why. A common font used with an
  excellent hierarchy beats a rare font used badly.

## The 10 categories (weights sum to 100)

Each category is scored 1–10:

| Score | Meaning |
| --- | --- |
| 1–2 | Fails the brief |
| 3–4 | Many problems |
| 5–6 | Competent but average; needs work |
| 7–8 | Good, professional quality |
| 9 | Excellent |
| 10 | Exemplary, studio-showcase level |

Weighted total = Σ(score × weight) / 10, giving a number out of 100.

| # | Category | Weight |
| --- | --- | --- |
| 1 | Art direction & brand identity | 15 |
| 2 | Visual composition | 15 |
| 3 | Image quality & art direction | 15 |
| 4 | Typography | 10 |
| 5 | Visual hierarchy | 10 |
| 6 | Color & materials | 10 |
| 7 | Responsive visual quality | 10 |
| 8 | Spacing & grid | 5 |
| 9 | Component design | 5 |
| 10 | Motion & interaction | 5 |

The critic answers every question below in its notes. A score without answers is not accepted.

1. **Art direction & brand identity (15).**
   - Is there one clear concept (named in ART-DIRECTION.md), and does the page deliver it?
   - What feeling does the first viewport create, and is it the intended one?
   - Could this page be mistaken for a template or for a competitor?
   - Does it feel made for THIS business: its trade, suburb, personality?

   9–10: a coherent visual language that a studio would sign. 5–6: tidy parts that add up to no
   particular idea.
2. **Visual composition (15).**
   - Is each screen balanced, or does weight pile up on one side or leave dead areas? (The empty right
     half of a hero at 768 or 1440 counts against this.)
   - Do scale contrasts (big vs small) create rhythm down the page, or is every section the same
     shape?
   - Do image and text interlock deliberately, or just sit side by side?
   - Does the page end with a resolved close?
3. **Image quality & art direction (15).**
   - Do all images form ONE set: same light temperature, grade, depth of field and styling? Mixed
     warm, cool, studio and snapshot shots fail this.
   - Is each crop right, with the focal point where the layout needs it and subjects facing into the
     content?
   - Do the images show what the INTENT sheet says customers look for (the food, the workshop)?
   - Are they sharp at the shipped size?
   - Do any look like stock or AI ("generic smiling barista", plastic AI texture)?

   Cross-check against the Image Manifest.
4. **Typography (10).**
   - Is there a real scale (display, h1–h3, body, caption, button) with clear steps?
   - Does a heading always read larger than its body?
   - Line length ~45–75 characters; body ≥ 16 px; line-height and letter-spacing tuned per size?
   - No orphans or widows in headlines at any width?
   - Does the face suit the concept, and is it used with craft (weights, figures, tracking)?
5. **Visual hierarchy (10).**
   - What does the eye land on first, second, third at each width, and is that the intended order?
   - Does the headline win? Is the primary CTA findable in under 2 seconds, or does it sink?
   - Do too many elements compete for attention?
   - Does every image support the message beside it?
6. **Color & materials (10).**
   - Is the palette tied to the concept and the client's world: their signage, van, food, logo?
   - Is there one accent with a job, used with discipline?
   - Surface colours give depth without muddiness?
   - Are interactive states (hover, focus, active) designed, not left to defaults?
   - Measured contrast of every text pair, including on images. Any under 4.5:1 is an objective error.
7. **Responsive visual quality (10).** Is each width DESIGNED, not just reflowed?
   - 390: the first viewport says who, what and where with the action in thumb reach, and nothing is
     cramped.
   - 768: no stretched or empty half-layouts.
   - 1440: no thin content floating in a wide void.
8. **Spacing & grid (5).**
   - Are edges equal, with everything on the grid lines?
   - Is there one spacing scale?
   - Are related items grouped and unrelated ones separated?
   - Section padding varies with each section's weight, not identical everywhere.
9. **Component design (5).**
   - One button family, one card family, one link style?
   - Is the nav clear?
   - Are the map card and the call bar designed into the system, not bolted on?
10. **Motion & interaction (5).**
    - Does motion follow the Motion section of ART-DIRECTION.md (purpose, duration, easing, distance,
      order)?
    - Is it coordinated rather than a pile of effects?
    - Is it interruptible, layout-shift-free and reduced-motion safe?

    More motion is not a higher score: a premium page may need one subtle move.

## Gates

A page PASSES only when ALL of these hold:

1. **Zero objective errors**, from this critique and from the machine gate.
2. **Weighted total ≥ 80/100.**
3. **Floors.**
   - Art direction, Composition and Image quality are each ≥ 7: these are the priority trio, and a
     weak one cannot be averaged away.
   - Every other category is ≥ 6.
   - Any category ≤ 4 fails the page outright.
4. **House standards** (the owner's orders, 2026-12-09):
   - an embedded map of the exact location: its size and placement follow the art direction, but it is
     present;
   - motion consistent with the art direction: at least the entrance or hero motion and designed hover
     and focus states, reduced-motion safe.

**Hero gate (stage 5 of the v3 pipeline).** Before the full build, the hero and first viewport are
scored on categories 1–5 only, at 390 and 1440. Each must be ≥ 7 or the full build does not start.

## Fix discipline (from the review: fix causes, not symptoms)

The report groups findings by **root cause**, not by symptom. For example, "accent token fails
contrast on cream" is one cause behind three symptoms. Each group states:

- **What** is wrong;
- **Where** it appears (section, width, screenshot);
- **Why** it matters to the visitor;
- **The cause**;
- **The fix at the system level** (a token, the image set, the grid), not a one-off patch.

The fixer fixes each group at its cause, then the critic re-scores.

## Report skeleton — `clients/<slug>/CRITIQUE-<round>.md`

```markdown
# Critique — <Business> (<slug>, round <n>, <date>)
Verdict: PASS | FAIL · Weighted: <xx>/100 · Lowest: <category> <n>/10 · Capture: stable | unstable

| # | Category | Weight | Score | Weighted | One-line note |
|---|---|---|---|---|---|
| 1 | Art direction & brand identity | 15 | | | |
| 2 | Visual composition | 15 | | | |
| 3 | Image quality & art direction | 15 | | | |
| 4 | Typography | 10 | | | |
| 5 | Visual hierarchy | 10 | | | |
| 6 | Color & materials | 10 | | | |
| 7 | Responsive visual quality | 10 | | | |
| 8 | Spacing & grid | 5 | | | |
| 9 | Component design | 5 | | | |
| 10 | Motion & interaction | 5 | | | |

## Objective errors (each = FAIL)
## Gates: total / floors / house standards — each pass or fail
## Answers to each category's questions (cite screenshot + width)
## Findings grouped by root cause (What / Where / Why / Cause / System fix)
## Aesthetic notes for the Art Director (taste, not errors; tool opinions go here)
## Round delta (round 2+): per-category change, each previous group fixed / partly / not / worse
```

## Critic's discipline

- Judge the rendered page, never the code's intentions or the builder's explanation.
- Be specific: name the element and the width.
- Score honestly. Most first drafts land at 60–70/100; an 85+ is a page a design studio would put in
  its portfolio.
- Do not soften a later round to make the gate. A FAIL now is cheaper than a prospect seeing a weak
  page.
