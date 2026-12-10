# S4 QA gate

Automated visual and technical checks for one static landing page (a single `index.html`, no framework).
It runs the page in headless Google Chrome at five sizes, takes deterministic screenshots and judges 15 checks.
It does not judge taste, composition or copy: that is the critic's job.

## Setup

```
npm install --prefix webdesign/tools
```

Uses `playwright-core` (no browser download: it drives the installed Google Chrome, `channel: 'chrome'`) and
`axe-core`. Pixel diffs run inside the browser with canvas, so there is no image library.

## Usage

```
node webdesign/tools/qa/qa.mjs <site-dir | index.html | url> --out <dir>
     [--baseline <dir>] [--update-baseline] [--hero-only] [--check-external]
```

- A folder or file is served by a small local HTTP server, so relative assets resolve. A URL is opened as is.
- Viewports: 1440x900, 1024x768, 820x1180, 768x1024, 390x844 (all at device pixel ratio 1).
- `--hero-only`: first-viewport shots at 390 and 1440 only; element checks look at the first screen only. Used for the hero gate.
- `--baseline <dir>`: compare every shot with the same-named PNG in `<dir>` (visual-regression becomes required).
- `--update-baseline`: copy this run's shots into the baseline dir, only when the verdict is PASS. The diff
  against the old baseline is still written as evidence, but counts as WARN (you are accepting the change).
- `--check-external`: also fetch external links (HEAD, GET on 403/405).

Output: `<out>/qa-report.json`, `<out>/qa-report.md`, screenshots in `<out>/shots/` (`<w>x<h>-first.png`,
`<w>x<h>-full.png`), diff images in `<out>/diff/` and `shots/*-UNSTABLE-diff.png`.

## Deterministic capture (every viewport)

`document.fonts.ready`; scroll top to bottom and back (lazy images and reveal observers fire); wait until every
painted `<img>` is complete (10 s cap, late ones recorded); wait until no animation runs (4 s cap, still-running ones
recorded); network idle 500 ms (8 s cap). Then the first-viewport shot is taken twice, 300 ms apart, and compared:
more than 0.1 % different pixels = UNSTABLE. Iframes (Google Maps) are masked magenta in every shot.

## Checks

| id | FAIL when | WARN when |
|---|---|---|
| capture-stability | the two first-viewport shots differ > 0.1 % | an animation still runs after 4 s |
| horizontal-overflow | `scrollWidth > clientWidth` at any size (names the widest boxes) | boxes stick out but html/body clip them |
| images | broken / not loaded; distorted > 3 % (object-fit fill); upscaled > 1.5x | upscaled > 1.0x (soft) |
| fonts | a family used by visible text is a declared webfont that did not load, or neither loaded nor installed | a weight is not loaded (nearest / synthetic drawn) |
| contrast | WCAG AA: < 4.5:1, or < 3:1 for large text (>= 24px, or >= 18.66px bold); default, :hover and :focus of links/buttons in the first two screens at 1440 | text over an image, gradient or overlay: listed as unverified, never passed silently |
| text-overflow | text clipped by an overflow-hidden/ellipsis box, or a text box running past the viewport edge | |
| type-scale | main body text < 16px; a paragraph of running text (>= 40 chars, not footer/caption/nav) < 16px; h2 <= body; h1 <= largest h2 | |
| tap-targets | a control smaller than 44x44 at 390 (inline links inside text excluded) | |
| links | `#id` target missing; local link not 200; a page resource request fails | placeholder `#` links; failed requests inside third-party iframes |
| external-links | (only with `--check-external`) an external link does not answer 2xx/3xx | |
| console | console error or uncaught exception from the page | errors from third-party iframes, the browser's own favicon request |
| a11y | axe-core violation, impact serious/critical (1440 and 390) | impact moderate |
| reduced-motion | under `prefers-reduced-motion: reduce`: any animation/transition > 10 ms starts on load or scroll, script animation, or content stays invisible / off-position compared with normal motion (1440 and 390) | |
| performance | CLS (largest session window) > 0.1 at any size | CLS > 0.05; LCP at 390 > 2.5 s (local serving) |
| visual-regression | (with `--baseline`) a shot changed > 0.5 % of pixels, or changed size: "unreviewed visual change" | any smaller change (identical renders diff at exactly 0; a one-word headline edit measured 0.26-0.49 %) |

Every check reports concrete evidence: selector, viewport, measured value, colours, screenshot path.
"Image upscaled" means rendered px x assumed device pixel ratio / natural px, with 2x assumed below 1024 wide
(1x when the image has `srcset`, since the browser picks per density) and SVG skipped.

## JSON contract (parsed by other scripts; keep stable)

```json
{"tool":"s4-qa","version":1,"target":"...","at":"ISO","viewports":["1440x900", "..."],
 "verdict":"PASS|FAIL|INCOMPLETE",
 "checks":[{"id":"contrast","status":"PASS|FAIL|WARN|NOT_RUN","required":true,"summary":"...","evidence":[]}]}
```

Verdict: FAIL if any check FAILs; else INCOMPLETE if a required check is NOT_RUN; else PASS. WARN never blocks.
Required: all checks except `external-links`, and `visual-regression` only when `--baseline` is given (and not
`--update-baseline`). A check that throws, or whose page did not load, becomes NOT_RUN with the error as evidence,
so a crash can never pass.

Exit code: 0 PASS, 1 FAIL, 2 INCOMPLETE, 3 the run itself crashed (bad arguments, Chrome missing; no report).

## Selftest

```
node webdesign/tools/qa/selftest.mjs            # all fixtures
node webdesign/tools/qa/selftest.mjs good       # one fixture
```

Runs the gate on every folder in `fixtures/` and checks that each bad fixture FAILs the check it was built for
and that `good/` (the control) PASSes. Prints a table, exits 1 if any expectation is wrong. Fixtures are synthetic
pages only (the repo is public): no real business, name or photo. Output goes to `qa/.out/` (git-ignored).
Regression copies of real pages belong in `webdesign/clients/_regress/` (git-ignored), never here.

## Limits

- No judgement of taste, composition, hierarchy, copy or brand fit.
- Contrast is measured at one point per text element (first line); text over photos, gradients and pseudo-element
  overlays is flagged unverified, not measured. `text-shadow`, `mix-blend-mode` and `filter` are ignored.
- CSS background images are not checked for loading or sharpness (only `<img>`); request failures still show in `links`.
- Fonts: platform names (Segoe UI, Roboto, -apple-system, ...) are allowed to be missing; the check runs on this
  Windows machine's installed fonts, so a system font present here may be missing on a phone.
- Reduced-motion compares layout with normal motion; script animation is detected only when it writes inline styles.
- LCP and transfer sizes are from local serving with an empty cache: relative numbers, not field data.
- Focus styles are measured after a programmatic `focus()`; outline visibility itself is not judged.
