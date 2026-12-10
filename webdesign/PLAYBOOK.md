# S4 — Landing pages for AU businesses that have none (the playbook)

The owner's order (2026-12-09): find good Australian businesses that have no website, build each a standard
dossier, build a preview landing page that lifts their image, show it to them, sell it. Australia first,
Geelong/Victoria before the rest. Claude designs and runs the whole pipeline.

## The offer (fixed scope, fixed price)

- **Landing page, AUD 349 one-off**: 1 page (hero, about, services, reviews, contact + map), mobile-first,
  loads in under 2 s, hosted 12 months on our Cloudflare Pages (free to us). Two revision rounds included.
- **Domain (optional)**: at cost (~AUD 20/yr, .com.au needs their ABN). The client buys it, or the owner buys
  and bills it on (the owner's money call).
- **Care plan (optional), AUD 49/month**: hosting forever, text/photo/hours changes within 2 business days,
  monthly backup. This is the recurring income S4 always wanted.
- Launch price while we have no web reviews; raise after 3 paying clients.

Costs per client: ~AUD 0 hosting (Cloudflare Pages), tokens, and the time of one preview. The preview is
spec work: we build first, sell after. 3 previews per batch; a batch's conversion of 0/3 is a lesson, not a loss.

## The pipeline (stages; each stage's output is a file)

**A. Prospect** → `prospects/PIPELINE.md` (+ one line per candidate)
Find businesses with strong reviews and no website. Sources: Google Maps (listing has no Website button),
Yellow Pages/TrueLocal entries without a site, Facebook-only businesses. Start: Geelong + Bellarine, then
Melbourne suburbs. Score each candidate 0–10: review strength (rating × count), visual potential (food,
trades, beauty score high), contactability (published email or FB page), category margin. Top 3 become a batch.

**B0. Customer intent (per INDUSTRY, written once, reused forever)** → `templates/industry/<industry>/INTENT.md`
The owner's order (2026-12-09): before building for an industry, role-play its customer — what do they
come to the website to find, in what order, and what makes them act? Method and template:
`templates/CUSTOMER-INTENT.md`. A restaurant customer wants the menu, prices, food and drink photos;
a mechanic's customer wants the jobs list, honesty signals and a phone number in reach. The sheet is
written ONLY when we meet a new industry (customer-persona agent or orchestrator inline); every later
business in that industry reuses it for free.

**B. Dossier** → `clients/<slug>/DOSSIER.md` (template: `templates/DOSSIER.md`)
Everything public about the business: identity (ABN lookup), offerings and prices, hours, review quotes,
brand colours, competitor notes, draft copy, the contact channel and its Spam Act basis. Facts only, each
with its source. Gaps are listed as gaps, never guessed. The researcher receives the industry's INTENT.md
and digs every reachable source (Maps listing, reviews, Facebook/Instagram, directories, posted menu
photos) to answer every MUST question for this business; unanswerable = a listed GAP.
Photo rule (critique round 2, 2026-12-09): no stock/generated photo enters the pool or a page until
someone has LOOKED at it at the crop that will ship and noted any visible logos, text or brand items —
a "bakery" search returned branded cups from another café and nobody saw it until round 2.

**C–E2. Design, build and quality: S4 Visual Excellence V3 (the owner approved it as the permanent
standard on 2026-12-10).** Every website runs the 12-stage sequence in `WORKFLOW-V3.md`, enforced by
`webdesign/tools/s4.mjs`. Run `init` first and `status` at the start of every session. A stage is complete only
through `advance`, which refuses on a failed gate. The 12 stages are:

1. Research and visual analysis
2. 2–3 concepts
3. Selection
4. Design system
5. Images
6. Hero prototype
7. Hero gate
8. Full build
9. Automated QA
10. Independent critique and facts review
11. Refinement
12. Final approval

Standards:
- `ART-DIRECTION.md`
- `DESIGN-SYSTEM.md`
- `IMAGE-SYSTEM.md`
- `MOTION-SYSTEM.md`
- `VISUAL-QA.md`
- `templates/CRITIQUE.md`, the weighted 100-point rubric: total ≥ 80; art direction, composition and image
  quality each ≥ 7; the rest ≥ 6; no objective errors. s4.mjs recomputes it.

House standards (the owner, 2026-12-09; the map was confirmed as required on 2026-12-10):
- an embedded map of the exact location;
- smooth motion with at least an entrance or hero move, plus designed hover and focus;
- reduced-motion safe;
- noindex;
- the preview banner;
- the footer line.

Template library: `templates/industry/<ind>/<variant>/`. A V3 master carries ART-DIRECTION.md, IMAGE-MANIFEST.md
and L2 layout variants (`s4.mjs template-check`). A copy still evaluates fit, decides L2 deltas, builds its own
image set and passes every gate. It is never a blind token swap. The batch-1 masters are V2 and serve as
research input until they are rebuilt.

Deploy a preview (GitHub Pages `ngotrongduong.github.io/longthuy-previews/<slug>/`) only after
`s4.mjs can-deploy <slug>` exits 0, and only with the owner's permission.

V1 text of these stages (style brief, token-swap copies, two equal-weight critique rounds) is in git history
before 2026-12-10.

**Hold (the owner, 2026-12-09): no outreach, no selling, until the workflow itself is polished** — the
critique gate passes on real pages and the owner lifts the hold.

**F. Outreach** → `clients/<slug>/OUTREACH.md` (template: `templates/OUTREACH.md`)
One personal message per business through its best channel, with the preview link and the price. Every rule
in `COMPLIANCE.md` applies. **The first outreach of this stream gets the owner's one-line yes in chat**; after
that, messages that follow the approved pattern go out without asking. One follow-up after 14 days, then stop.

**G. Close and deliver**
On a yes: collect their photos and corrections, 2 revision rounds, swap stock for real content, remove the
banner and noindex, point the domain, invoice (PayPal / bank — the owner's). On a no or silence after the
follow-up: preview comes down 30 days after first contact; dossier and lessons stay.

## The agent team (run with the Agent tool / sessions; at most 2 in parallel)

Daily operation runs the orchestrator on Opus (the owner, 2026-12-09; Fable only for planning days).
Each agent gets the CHEAPEST model that does its job (`model` on the Agent tool) and a token budget;
going over budget twice = the brief or the stage is wrong, fix the process, not the agent.

| Role | Does | Input → output | Model | Budget/run |
|---|---|---|---|---|
| prospect-scout | Stage A in the browser; scores candidates | search area → PIPELINE.md rows | sonnet | ≤120k |
| customer-persona | Stage B0, NEW industry only: role-plays the customer, lists what they want to find (method: templates/CUSTOMER-INTENT.md) | industry → industry/<ind>/INTENT.md | inline/sonnet | ≤30k |
| dossier-researcher | Stage B for one business (one per business, as the owner asked); answers every INTENT question from every reachable source | business name + INTENT.md → DOSSIER.md | sonnet | ≤150k |
| s4-art-director (`.claude/agents/`; replaces style-director) | V3 stages 1 (refs), 2–5: concepts, systems, image direction | DOSSIER.md + refs → ART-DIRECTION.md, IMAGE-MANIFEST.md, img/prompts | opus (new/master) / sonnet (copy fit check) | ≤60k / ≤20k |
| s4-site-builder (builder + customizer) | V3 stages 6, 8, 9, 11: hero first, full page, runs qa.mjs, root-cause fixes | brief + manifest (+ master) → site/, qa/ | opus (new/master) / sonnet (copy) | ≤150k / ≤100k |
| s4-site-reviewer | V3 stage 10: facts, INTENT coverage, house standards, brief match, manifest vs page | site/ + dossier + INTENT.md → REVIEW.md | sonnet | ≤90k |
| s4-design-critic | V3 stages 7, 10, 11: blind, rendered page, weighted rubric, root-cause groups | shots + brief + manifest → HERO-CRITIQUE.md / CRITIQUE-n.md | opus | ≤160k |
| outreach-writer | Stage F draft; orchestrator does it inline | dossier + preview URL → OUTREACH.md | inline | ≤20k |

Token economy rules (this is a forever-daily task — the owner, 2026-12-09):
- Reuse, don't repeat: a V3 master exists → copy mode reuses its research, concept and system; the copy
  still runs every gate (V3). Never skip a stage to save tokens.
- Reuse today's evidence: screenshots, review quotes, Unsplash pools and critique findings are written
  into the dossier/library once and read back, never re-gathered.
- The orchestrator writes small things itself (style deltas, outreach, pipeline rows) instead of
  spawning an agent; agents are for browser research, builds and independent judgment only.
- Record per-batch token actuals in the weekly KPI row; tighten budgets as the library grows.

## ChatGPT as co-worker (the owner, 2026-12-09: "use it as much as possible")

The owner's ChatGPT is reachable directly in the browser pane (chatgpt.com, owner's account, signed in;
working pattern: one chat per job, as in the global skills `chatgpt-studio` / `chatgpt-art`). It costs us
zero tokens beyond the orchestration, so hand it everything it does well:
- **Website imagery** when no real or stock photo fits: one COMPLETE prompt per image (subject, setting,
  style, light, mood, aspect ratio, "no text or logos anywhere"). Its food/interior/trade photography is
  good. Generated images are placeholders like stock: the footer placeholder line stays true, and the
  dossier marks them AI-generated. The photo rule applies — look at the result at the shipping crop.
- **Cross-critique**: paste the preview URL or screenshots, ask for a professional's criticism of design,
  copy and trust. A free second opinion beside our design-critic; our critic's gate still decides.
- **Copy drafts, research questions, idea lists** — anything whose output we verify ourselves.
ChatGPT output is a draft or an opinion, never an authority: facts it asserts get checked before a page
carries them.

## Design rules fed back by the critique rounds (2026-12-09)

- Gold/accent text on light backgrounds: one reserved TOKEN for text-safe accent (measured ≥4.5:1), the
  decorative accent never colours body/figure text. When in doubt: ink text, accent only on a glyph (★).
- Accent/inverted cards: the card class must restyle ALL child text in the same rule block, placed after
  the generic card text rules in the cascade — a later generic rule silently won once already.
- Every text/background pair gets MEASURED (computed-style contrast), not eyeballed; the critic measures,
  but the builder measures first — a blocker found in critique costs a whole round.
- No photo ships unseen (see stage B).

Claude (the orchestrator) runs the stages, sends the outreach, and deploys. Every agent brief carries the
standing header: full decision authority is Claude's, never ask the user, work until done, plain single
commands only (no `|`, `;`, `&&`...; multi-step shell work goes in a `.ps1` run as `& "<path>.ps1"`).
No external "agent swarm" repo: the native subagent framework already does this; one less dependency.

## The daily improvement loop (the owner's ask, extended 2026-12-09)

After every dossier, build or outreach, anything learnt about what the NEXT one needs goes into the
templates themselves (a new field, a sharper rule) and one line into `LESSONS.md` here — wrong lessons
and right ones both. The templates are the memory; the next batch starts smarter. On top of that:
- Work repeated more than twice becomes a script (`webdesign/tools/`) or a skill, and the agent briefs
  are updated to call it.
- An agent that misses the same thing twice gets its brief fixed (the process, not the agent).
- After each batch: 10 minutes on GitHub/the web for one workflow upgrade worth stealing.

## Hosting and tech

- Cloudflare Pages, free tier, same account as meshtogame. Previews: `<slug>-preview.pages.dev`.
- Static files only; contact = `tel:` + `mailto:` + Google Maps link (small businesses live on calls).
  A form (Formspree free or Pages Functions) only if a client asks.
- Lighthouse mobile ≥ 90 on all four scores before any preview ships.

## What is public and what is not

`clients/` is git-ignored (real businesses' compiled data does not belong in a public repo). The playbook,
templates and LESSONS.md are committed. KPI: batches sent / replies / sales go in the weekly KPI row.
