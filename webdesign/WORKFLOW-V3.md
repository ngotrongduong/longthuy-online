# Build workflow v3 — Visual Excellence (2026-12-10)

**Why v3 exists.** The owner had an outside reviewer read the v2 workflow doc. The reviewer scored it
7.5/10 and found that it builds pages that are *correct* rather than *excellent*. The reviewer's main
points:

- no real art direction;
- a weak image system;
- templates that only swap tokens, so pages share one skeleton;
- tool taste treated as law;
- motion counted by number of effects instead of designed;
- a critic whose average can hide a weak spot.

v3 keeps what the reviewer rated well:

- the A/B split;
- builder, reviewer and critic kept apart;
- the fix-and-rescore loop;
- Playwright on the live page;
- LESSONS.md.

It also keeps v2's tool roles: taste-skill builds and runs the machine gate, impeccable is the second
eye, emil handles motion, ChatGPT supplies imagery and a third opinion. It does **not** add agents
beyond one art director role. It adds an art-direction stage, an image system, a hero gate and a
stricter visual QA.

v2 (`WORKFLOW-V2.md`) stays as history. Where they differ, this file wins.

## What changed, rule by rule

| v2 rule | v3 rule | Why |
| --- | --- | --- |
| Style picked or dealt (palette, font, hero) | **An art director writes `ART-DIRECTION.md`**: a named concept, references, then type, colour, layout, image and motion systems derived from it. 2–3 concepts for a new industry or master | Picking parts is not a concept |
| 8–12 images per page | **Image count follows the concept.** Every image gets a row in `IMAGE-MANIFEST.md` and must pass the set rule (all images read as one shoot, checked on a contact sheet) | Four images in one style beat fifteen mixed ones |
| Copy = swap master tokens, keep the layout | **L2 Adaptive Layout is the default.** Section order, grid, hero composition, image ratios, CTA and header/footer can change within the master's system. L1 token swap is only for the simplest jobs; L3 is fully custom | One skeleton under many pages reads as a template |
| A font must be distinctive; tool findings are fails | **A font must fit and be used with craft.** Tool taste (Inter "overused", cream "default") goes to the art director as a note, never an automatic fail | Objective errors and taste must be kept apart |
| Fixed motion recipe | **Motion system in the brief:** each layer is used or not, with duration, easing and distance. House minimum: an entrance or hero move plus designed hover and focus states | Quality is in coordination, not count |
| 12 equal categories, each ≥ 7, average ≥ 8.0 | **Weighted 100-point rubric** (`templates/CRITIQUE.md`): ≥ 80, art direction, composition and image quality each ≥ 7, others ≥ 6, any ≤ 4 fails; zero objective errors | A high average hid weak images (Molly n Me 8.3 with 51 machine FAILs) |
| Fix each finding, rescore | **Findings grouped by root cause, fixed at the system level** (a token, the image set, the grid) | Patching symptoms brings bugs back |
| Critic reads the brief and the builder's notes | **Blind critic:** it gets the art direction, the dossier, the manifest and the live URL, never the builder's explanation | Builder framing biases the score |
| Full build, then critique | **Hero gate first:** the hero and first viewport are built and scored at 390 and 1440 before the rest | A wrong direction is found before ten sections are built on it |
| Embedded map in the visit section, fixed size | **The map is still required (the owner's order), but the art direction chooses its size and place** | The reviewer suggested "only when it fits"; the map rule is the owner's order, so it stays until he changes it |

## Path A — new website (per business)

| # | Stage | What happens | Tools | Who (model) | Output |
| --- | --- | --- | --- | --- | --- |
| 1 | Prospect | Unchanged: find businesses without a website and score them 0–10 | browser | prospect-scout (sonnet) | PIPELINE.md |
| 2 | Research and visual analysis | Customer intent sheet (once per industry). Dossier answers every MUST question. **New:** 3–5 studio-grade references in this trade, viewed and saved, with the specific thing to borrow from each | browser, CUSTOMER-INTENT.md | dossier-researcher (sonnet) | DOSSIER.md, refs/ |
| 3 | **Art direction** | Concept name, feeling, direction family. **2–3 concepts for a new industry or master**, then one chosen with a reason. For a copy: inherit the master's concept and write only the L2 deltas | ART-DIRECTION.md; taste `deal.mjs` as a starting palette/type proposal, not the answer; impeccable `layout`/`typeset` as advisors | **art-director (opus for masters; inline for copies)** | ART-DIRECTION.md |
| 4 | Design system | Type scale, colour tokens (contrast measured, states included), spacing scale, grid, components, motion table, all in ART-DIRECTION.md §5–9 | taste kit tokens, emil `choreograph` for the motion plan | art-director | the same file |
| 5 | Image production | Stock search (taste `photos.mjs`), then **ChatGPT shot-by-shot briefs** for the specific items the dossier names. Every image viewed at its shipping crop and logged in the manifest. Contact sheet checked for the set rule | taste `photos.mjs`, ChatGPT | orchestrator + ChatGPT | IMAGE-MANIFEST.md, img/ |
| 6 | **Hero gate** | Build only the header, hero and first viewport. Deterministic capture at 390 and 1440. Critic scores rubric categories 1–5; each must be ≥ 7. Masters also get the **owner's eye**: one screenshot, a yes or no in chat (about a minute). If it fails, return to stage 3 or 5, not to pixel tweaks | Playwright, CRITIQUE.md | site-builder + design-critic (opus) | HERO-CRITIQUE.md |
| 7 | Full build | The rest of the page in the approved direction. Copy first (`copy-lint`). Real map, preview banner, noindex | taste kit | site-builder (opus) for masters; site-customizer (sonnet) for copies | site/ |
| 8 | Machine gate | `gate.mjs` → `GATE: PASS` with standing waivers (real address and phone, map, banner). **New:** our `capture.mjs` (deterministic screenshots, below) and a visual regression diff against the last approved shots. **Masters:** emil `break-ui` stress pass (40-character name, long headline, 12 menu items, odd image ratios, missing review count) | taste scripts, capture.mjs, emil | builder | GATE output, shots/ |
| 9 | Facts and intent review | Unchanged: every fact traced to the dossier, every MUST intent question answered, compliance | REVIEW.md | site-reviewer (sonnet) | REVIEW.md |
| 10 | **Independent critique** | Blind critic with the weighted rubric. Second eyes: impeccable `critique` (taste notes only) and **ChatGPT given the same screenshots and rubric** (free). Where the three disagree, the critic rules and writes why | CRITIQUE.md, impeccable, ChatGPT | design-critic (opus) | CRITIQUE-n.md |
| 11 | Refinement | Fix by root-cause group at the system level, then rescore. Masters: up to 2 rounds; copies: 1. A third failure means a fresh builder with a clean brief | — | builder → critic | — |
| 12 | Deploy and final approval | Push to GitHub Pages, check the live page with a cache-bust, capture the approved baseline shots for regression. Masters: owner sees old and new side by side | git, Playwright | orchestrator | live URL, baseline/ |
| 13 | Learn | Every repeated finding becomes a rule, a token or a script (LESSONS.md, then the master or the checker). A new industry's page is stripped and **promoted** as a master with its ART-DIRECTION.md and manifest | — | orchestrator | library |
| 14 | Outreach | **On HOLD** until the owner lifts it | — | — | — |

## Path B — redesign a low-quality website (untested)

1. **Audit the existing site.** Capture it at 390, 768 and 1440 with `capture.mjs`. Score it with the
   same weighted rubric plus the machine gate, so we have a baseline number. Extract the real content:
   menu, prices, hours, photos the owner may let us use.
2. **Decide the level.**
   - L1 polish: the structure is sound and the score is 60–70.
   - L2 re-layout: the content is good but the composition is weak.
   - L3 new art direction: the score is below 60 or the brand has no visual idea.
3. Then follow Path A from stage 3, keeping whatever brand assets the business already has (logo,
   colours) unless the art director documents why they must change.
4. **Extra gate:** the new page must beat the old one on the weighted total and on every machine
   metric (contrast, perf, a11y), shown in one side-by-side table.

## New scripts to build (P0, in the pilot)

| Script | Does | Replaces |
| --- | --- | --- |
| `webdesign/tools/capture.mjs` | **Deterministic capture.** Waits for fonts, every image complete, one full scroll so lazy images load and reveals fire, no running animations, and network idle. Then shoots 390, 768 and 1440 (first viewport + full page), plus hover and focus on the primary button. Shoots twice and flags the page as unstable if the two differ | Ad-hoc Playwright shots that sometimes caught a blank hero mid-animation |
| `webdesign/tools/regress.mjs` | **Visual regression.** Compares new shots with `baseline/` by pixel difference per region and reports layout shifts, size changes and overflow | Eyeballing after each fix |
| `webdesign/tools/contact-sheet.mjs` | Puts every page image in one grid, for the set rule | — |
| stress tokens file | Worst-case `{{TOKEN}}` values for emil `break-ui` on masters | — |

Before building these, check whether taste-skill's `shoot.mjs` or `check.mjs` already do part of the
job, and reuse it if so.

## Agent roles (one new role, no new team)

| Role | Change |
| --- | --- |
| **art-director** (new; replaces style-director) | Opus for masters and new industries, about 60k tokens. Inline for copies, about 10k (the L2 delta only) |
| site-builder / site-customizer | Builds from ART-DIRECTION.md + IMAGE-MANIFEST.md; must pass the hero gate before the full build |
| design-critic | Blind; uses the weighted rubric; groups findings by cause; separates objective errors from taste |
| others | Unchanged |

Every brief still carries the orchestrator-authority sentence and the plain-command rule. At most two
agents run in parallel.

## Roadmap

- **P0, the pilot.**
  - Rebuild the café takeaway master (Molly n Me) on v3: art direction with 2–3 concepts, image
    manifest with ChatGPT images, hero gate, full build, the new rubric.
  - Build `capture.mjs`, `regress.mjs` and `contact-sheet.mjs` during it.
  - Show the owner old and new side by side.
  - Re-score the current three pages with the new rubric, so the before numbers are honest.
- **P1.**
  - Rebuild the other two masters.
  - Give each master 2–3 L2 layout variants.
  - Start a reference library (`webdesign/reference/visual/<industry>/`) and a motion library with
    proven patterns.
- **P2.**
  - A/B a second concept on real prospects.
  - Root-cause analysis of repeated aesthetic findings across pages.
  - A component and pattern library of what has passed the gate.
- **Batch 2 waits for P0**, so new copies are made from v3 masters rather than from masters we
  already know are weak.
