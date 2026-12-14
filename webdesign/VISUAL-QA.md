# Visual QA: the mandatory gates (S4 Visual Excellence V3)

No stage is complete without evidence. `webdesign/tools/s4.mjs advance <slug>` runs each stage's gate and
refuses to move on when it fails. Nothing is marked PASS by hand.

**An untested condition is never PASS.** A check that could not run is `NOT_RUN`, and a required `NOT_RUN`
makes the verdict `INCOMPLETE`, which blocks just as a FAIL does. If a tool is unavailable, say so in the
report and in the reply to the owner.

## The gates, by stage

| Stage | Gate (s4.mjs) | Evidence it reads |
| --- | --- | --- |
| 1 Research | dossier ≥ 30 lines; ≥ 3 reference shots in `refs/` (new direction); redesign: audit QA report + AUDIT-CRITIQUE.md of the old site | DOSSIER.md, refs/, audit/ |
| 2 Concepts | 2–3 `### Concept` headings; copy: `Inherited concept:` + `Fit check:` | ART-DIRECTION.md §3 |
| 3 Selection | `Chosen concept: … — because …` | ART-DIRECTION.md |
| 4 Design system | type table complete; every `text…` token on every `surface…` token ≥ 4.5:1 (**computed**); template level stated; motion table filled | ART-DIRECTION.md §5–§9 |
| 5 Images | manifest valid: complete rows, source + licence, art-directed AI briefs, viewed, approved, contact sheet, set check | IMAGE-MANIFEST.md, img/ |
| 6 Hero prototype | `qa.mjs --hero-only` PASS, newer than the page | qa/hero/qa-report.json |
| 7 Hero gate | HERO-CRITIQUE.md, categories 1–5 each ≥ 7, no objective errors, newer than the page | HERO-CRITIQUE.md |
| 8 Full build | no `{{TOKENS}}` left; house standards present: map embed, noindex, preview banner, footer line, reduced-motion guard | site/index.html |
| 9 Automated QA | `qa.mjs` full run PASS (approved exceptions applied), newer than the page; every page image has a manifest row | qa/full/qa-report.json, manifest |
| 10 Critique | the latest CRITIQUE-n.md, **recomputed by the script**: weighted ≥ 80, floors met, no objective errors; REVIEW.md `VERDICT: PASS`; both newer than the page | CRITIQUE-n.md, REVIEW.md |
| 11 Refinement | QA and critique are current for the final page; any edit after them reopens this gate | the same |
| 12 Final | the above, plus baseline shots in `qa/baseline/` and FINAL.md | qa/baseline/, FINAL.md |

`s4.mjs can-deploy <slug>` exits 0 only when stages 1–11 are complete and the QA and critique gates are
still fresh. Deploying a preview still needs the owner's permission.

## Automated QA: `webdesign/tools/qa/qa.mjs`

```
node webdesign/tools/qa/qa.mjs webdesign/clients/<slug>/site --out webdesign/clients/<slug>/qa/full [--baseline …/qa/baseline] [--update-baseline]
node webdesign/tools/qa/qa.mjs webdesign/clients/<slug>/site --hero-only --out webdesign/clients/<slug>/qa/hero
```

- **Viewports (the five configured sizes):** 1440×900, 1024×768, 820×1180, 768×1024, 390×844.
  A sixth pass at 320×640 checks sideways scroll only (small phones, 400 % zoom); it takes no shot.
- **Deterministic capture.** Before any shot the tool waits for:
  - all fonts ready;
  - a full scroll down and back, so lazy images and reveals fire;
  - every image complete;
  - no running animations;
  - 500 ms of network idle.

  It then shoots the first viewport twice. If the two shots differ, the capture is UNSTABLE, and that is a
  FAIL.
- **Checks** (each reports PASS, FAIL, WARN or NOT_RUN, with selectors, values and screenshot paths):

  | Check | What it tests |
  | --- | --- |
  | horizontal-overflow | the page is wider than the viewport |
  | images | loaded, not broken, not upscaled beyond 1.5×, not distorted |
  | fonts | every used family actually loads |
  | contrast | every visible text, including hover and focus; text on images is "unverified" and reported as WARN, never PASS |
  | text-overflow | clipped text |
  | type-scale | body ≥ 16 px, h2 > body, h1 > h2 |
  | tap-targets | ≥ 44 px at 390 |
  | links | anchors and local resources resolve |
  | console | errors and page errors |
  | a11y | axe-core; serious or critical = FAIL |
  | reduced-motion | no movement and no hidden content under reduce |
  | performance | CLS ≤ 0.1; LCP of the opening view (first 3 s, before any scroll) and page weight as evidence |
  | visual-regression | in-browser diff against the approved baseline; > 0.5% change = FAIL until the change is reviewed and the baseline is updated |
- **Output:** `qa-report.json` (contract in `tools/qa/README.md`), `qa-report.md` and `shots/`. Exit codes:
  - 0 PASS;
  - 1 FAIL;
  - 2 INCOMPLETE;
  - 3 the run itself crashed, so no report exists, which counts as a FAIL.
- **Settled details:**
  - `capture-stability` is a required check of its own.
  - A decorative glyph (aria-hidden, no letters or digits, like a ★) is held to 3:1. Words are always held to
    4.5:1.
  - External links are recorded, and fetched only with `--check-external`.
  - Font availability is judged on this Windows machine.
  - Only `<img>` sharpness is measured. CSS background images are not, so the critic judges them.
- **Visual regression after an intended change.** A diff above 0.5% FAILs as "unreviewed". Smaller diffs are
  a WARN, always with a diff image. To accept an intended change:
  1. look at the diff image;
  2. record `s4.mjs except <slug> visual-regression "reviewed: <what changed>" --by orchestrator`;
  3. at stage 12, `--update-baseline` stores the new approved shots (it accepts the diff as a WARN).
- **Self-test:** `node webdesign/tools/qa/selftest.mjs` runs synthetic fixtures. Each bad fixture must FAIL
  its check (including the real past bugs: 4.33:1 gold on cream, the 1.07:1 cascade card, 15.2 px body text
  with a flat h2), and the good fixture must PASS. Run it after any change to qa.mjs.
- **taste-skill gate** (`gate.mjs`, `consistency.mjs` at its five widths) is an optional extra opinion on a
  page built with its kit. Its standing waivers (real address and phone, the map, the banner) live in the
  site's `.taste-skill/waivers.json`. Its taste findings go to the art director as notes, not as fails.

## Exceptions

`s4.mjs except <slug> <check-id> "reason" --by owner|orchestrator` records an approved exception in
STATUS.json. A QA check that FAILs only for an excepted reason no longer blocks. Two limits:

- The rubric gate (critique totals and floors) can never be excepted.
- The house standards (`house-map`, `house-noindex`, `house-banner`, `house-footer`, `house-reduced-motion`)
  can be excepted only by the owner.

Every exception is listed in STATUS.md and FINAL.md.

## Human and second eyes

The design critic judges the rendered page against the weighted rubric (`templates/CRITIQUE.md`). Two more
reviews add independent opinions:

- impeccable `critique`, for taste notes only;
- ChatGPT, given the same screenshots and the rubric.

The critic rules on disagreements and writes down why. For a new master, the owner sees the hero screenshot
and the final old-vs-new comparison. A serious design failure, such as a weak concept, a mixed image set or a
broken composition, goes **back to its stage** (`s4.mjs back <slug> <stage> "reason"`). It is never patched
with CSS.
