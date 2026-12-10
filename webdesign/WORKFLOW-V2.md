# Build workflow v2 — proposal (2026-12-10)

> **Superseded by `WORKFLOW-V3.md`** (same day, after the owner's outside review). Its tool roles
> still hold; v3 wins where the two differ.

The owner installed new design tooling on 2026-12-10 and asked for the most complete, professional
workflow that combines it. This file is the proposal. PLAYBOOK.md changes once the pilot (end of this
file) has proved it on one real page.

## What arrived, and what each is for

| Tool | What it really is | Role in our line |
|---|---|---|
| **taste-skill 2.5.1** (`design-taste-frontend`) | A full build kit for static company sites, with scripts: `start.mjs`/`deal.mjs` (palette, type and hero picked by trade, with a history so pages differ), `photos.mjs` (licensed photo search + credits), `copy-lint.mjs`, `consistency.mjs` + `check.mjs` (layout, edges, contrast, tap size, a11y at 5 widths), `perf.mjs`, `gate.mjs` (PASS/FAIL). Knows the "place" kind (café, bakery, shop, gym) and the "service" kind (trades, mechanics). | **The build engine and the machine gate.** Its scripts judge objectively and cost almost no tokens, which matters for a daily line. |
| **impeccable 4.13.1** | A design-director skill: `critique`, `audit` (a11y, perf, responsive), `polish`, `animate`, `typeset`, `layout`, plus agents `finish-reviewer`, `motion-reviewer`, `asset-producer`, `documenter` (writes DESIGN.md). | **The independent second eye.** It has a different taste from taste-skill, so it catches what the builder's own kit cannot. Used to review, not to build. Its launcher downloads its engine binary once, with checksums, on the first run. |
| **emil (Emil Kowalski)** | Motion and interaction craft: `choreograph` (hero entrance), `review-animations`, `fix-layout-shift`, `mobile-native` (making a page feel native on a phone), `break-ui` (worst-case data), `animation-performance`. | **Motion polish and stress tests on master templates.** `break-ui` fills the `{{TOKENS}}` with worst-case values: a 40-character business name, a missing review count. |
| **figma** | Design-file tools. The server needs a sign-in. | **Not used.** Our pages are static HTML built straight in code; a Figma step adds cost and no quality. Revisit only if a client sends Figma files. |
| **ChatGPT** (owner's account) | Image generation, cross-critique, drafts. | **Imagery supplier and free third opinion** (PLAYBOOK, ChatGPT section). |

## The evidence (measured 2026-12-10)

Our Molly n Me page passed our own critique at 8.3. The same page under taste-skill's checker
(`consistency.mjs --quick`, 1440 and 390): **51 FAIL at 1440**. `copy-lint`: 0 FAIL, 2 WARN, both
from a real review quote.

Real gaps that the checker found and our critic did not:

- No nav bar.
- The 4 menu cards hold only text, with no picture.
- The reviews section is only text.
- The hero has no action button.
- An h2 is no larger than its body text.
- The hero photo sits off the page grid and is tilted.
- Body text is 15.2px, where the floor is 16px.

A professional café page carries 8 to 20 photographs; ours carries 2.

impeccable's design-detector hook, run on the three current masters, agrees from a different angle:
- overused fonts: Inter on all three masters, Fraunces on artisan;
- the reflexive cream/beige background ("default tasteful AI surface") on takeaway.
These findings are left standing, not suppressed, because the v2 rebuild deals palette and type by
trade.

Conflicts are deliberate choices of ours that the kit flags. They get a standing waiver with a reason,
except the first, which changes how we work:

1. **Scroll fade-ins.** The kit bans them as an AI-template tell. The owner's actual order was
   "smooth motion for a wow feeling", and the kit meets that better: the hero enters once on load,
   each page gets one or two dealt "moments" (photo-chapters, word-highlight) in their own sections,
   and every card, photo and button has a hover response. **Decision: replace our generic reveals
   with the kit's motion layer.** The owner's wow goal stays and the template tell goes.
2. **Real address and phone.** The kit's rule 9 assumes demo sites, but our pages are for real
   businesses. → waiver: "real client; the preview is shown only to that business".
3. **Google Maps embed** (owner's order) in place of the kit's still `fx-map`. → waiver.
4. **Preview banner and noindex** (our compliance). → waiver.
5. **"Placeholder photo" captions.** The kit bans captions under pictures. → move the honesty note to
   the single footer line we already have. This is a fix, not a waiver.

## The v2 line (per business)

| Stage | What happens | Tools | Who (model) |
|---|---|---|---|
| A Prospect | unchanged | browser | sonnet |
| B0 Intent | per industry, once | `CUSTOMER-INTENT.md` | inline |
| B Dossier | answers every MUST intent question; lists the real material (menu, prices, hours, reviews) | browser | sonnet |
| **B1 Imagery** | **8–12 frames on a compact page.** In order: licensed stand-ins (`photos.mjs search`, by trade) → **ChatGPT generated** for the specific items the dossier names (for example "Italian bagel wrapped to go, on a café counter, morning light, no text or logos") → every frame VIEWED at its shipping crop and logged in the dossier. Never the client's own photos without their permission. | taste `photos.mjs`, ChatGPT | orchestrator + ChatGPT |
| **C Deal** | Palette, type, hero, footer, buttons and moments are **dealt** by trade (`start.mjs deal`, `deal.mjs`, `moments.mjs`), with history so no two pages in the same industry look alike. Client colours go through `start.mjs brand` when they have a logo or painted shopfront. Replaces our hand-written STYLE-BRIEF. | taste scripts | inline (seconds, a few hundred tokens) |
| D Build | Copy first (`copy-lint`), then the master template rebuilt on the taste kit → fill the tokens. Real map embed and preview banner kept. | taste kit + master | sonnet (customizer) |
| **E Machine gate** | `gate.mjs` → `GATE: PASS`, at most 3 fix rounds. Runs `copy-lint`, `consistency` at 5 widths, `check.mjs`, `perf`. Standing waivers in `.taste-skill/waivers.json` (conflicts 2–4 above). | taste `gate.mjs` | the builder itself |
| E1 Intent coverage | every MUST question answered on the page | our REVIEW.md | sonnet |
| **E2 Second eye** | impeccable `critique` + our `CRITIQUE.md` industry-fit rubric (neither kit knows the industry or the intent sheet) + **ChatGPT cross-critique** of the screenshots, at no token cost. Master templates: 2 rounds; copies: 1. | impeccable, CRITIQUE.md, ChatGPT | opus (critic) |
| F Outreach | unchanged; on HOLD | — | inline |

**Masters only** (built once per industry variant, then reused):

- emil `choreograph` for the hero entrance.
- impeccable `motion-reviewer` for the motion.
- emil `break-ui` with worst-case tokens.
- emil `mobile-native` for the phone feel: call bar, tap highlight, 100vh.
- impeccable `documenter` writes the master's `DESIGN.md`.

## Token economy

- The objective checks (the gate) are scripts. They cost a command, not a reviewer agent's reading.
  The opus critic now only judges taste, industry fit and intent, so its brief gets shorter.
- Dealing replaces the style-director step, which drops from about 40k tokens to under 2k.
- ChatGPT carries imagery and the third opinion.
- The expensive work (rebuilding masters on the kit, stress tests, motion review) is paid once per
  industry variant; copies inherit it.

## Pilot (before PLAYBOOK changes)

Rebuild ONE master on v2: **café takeaway (Molly n Me)**. The steps are taste-kit build, ChatGPT
imagery, `GATE: PASS`, impeccable critique and our rubric. Then put the old and new pages side by
side for the owner. The owner's eye decides whether v2 becomes the standard. After that the other two
masters get rebuilt, then batch 2 starts on the v2 masters.
