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

**C. Art direction** → `clients/<slug>/ART-DIRECTION.md` (template: `templates/ART-DIRECTION.md`) +
`IMAGE-MANIFEST.md` (template: `templates/IMAGE-MANIFEST.md`). v3, 2026-12-10, full line in `WORKFLOW-V3.md`.
A named concept first, then type, colour, layout, image and motion systems derived from it; 2–3 concepts for
a new industry or master. With a master, a copy inherits the concept and writes only its L2 deltas (section
order, grid, hero composition, image ratios, CTA position). Every image has a manifest row and the whole set
reads as one shoot. Then the HERO GATE: header + hero built and scored (CRITIQUE.md categories 1–5, each ≥7)
before the rest is built. (STYLE-BRIEF.md retired.)

**C2. Template library — build once per industry, copy ever after (the owner, 2026-12-09)**
`templates/industry/<industry>/<variant>/` holds one POLISHED master page per industry variant (a full
index.html with `{{TOKEN}}` placeholders + `MASTER.md`: placeholder list, customization checklist, what
may and may not change). The daily flow is: classify the business in the dossier (§1b) → pick the master →
CUSTOMIZE (swap tokens, palette, imagery, copy; keep the proven layout, motion and map) → review + one
critique round. Only a NEW industry gets a from-scratch build — full pipeline, two critique rounds — and
its page is then stripped of client facts and PROMOTED into the library as the new master. Every library
master has already passed the two-round critique gate, so copies inherit the quality.

**D. Build** → `clients/<slug>/site/` (static HTML/CSS/JS, no framework, no build step)
Mobile-first, one page. Stock or generated photos only (never their photos without permission). `noindex`
and the preview banner on every preview. Quality bar in `templates/REVIEW.md`.
House standards (the owner, 2026-12-09): every page embeds a small map of the exact location in the
visit/contact section (keyless Google Maps embed iframe, lazy-loaded, with a text address + "Open in
Google Maps" link beside it; size and place set by the art direction), and every page has smooth
motion designed in ART-DIRECTION.md §9 — at least an entrance/hero move and designed hover/focus states,
the rest as the concept needs (v3: no fixed recipe, generic scroll fade-ins are not the default) — always
guarded by `prefers-reduced-motion` and cheap on low-end phones (transform/opacity only, no layout thrash).
Effect patterns are ported to vanilla CSS/JS from `webdesign/reference/` (react-bits, motion-primitives).

**E. Review** → `clients/<slug>/REVIEW.md`
An independent reviewer agent checks the page against the dossier and the checklist (facts, compliance,
code), AND against the industry INTENT.md: every MUST question answered on the page or an accepted gap,
NICE questions answered where the dossier has the material. Build and review loop until it passes.

**E2. Design critique (two rounds, mandatory)** → `clients/<slug>/CRITIQUE-1.md`, `CRITIQUE-2.md`
The owner's order (2026-12-09): no page reaches a prospect until a specialist design-critic agent has
judged it twice, professionally — is it genuinely beautiful, is anything wrong, does it fit the client's
industry and audience, what features/imagery/copy would lift it. Rubric and gate: `templates/CRITIQUE.md`.
Round 1 = full critique on the rendered page (Playwright screenshots at 375/768/1440) → fixes land →
round 2 = fresh-eyes re-score verifying every fix. Gate (v3 weighted rubric): total ≥ 80/100, art
direction + composition + image quality each ≥ 7, every other category ≥ 6, zero objective errors. The
critic is blind (never sees the builder's notes) and groups findings by root cause.
Only then deploy/redeploy the preview (GitHub Pages `ngotrongduong.github.io/longthuy-previews/<slug>/`;
Cloudflare Pages once the owner signs in there).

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
| art-director | Stage C concept + design systems + image direction; 2–3 concepts for a new industry/master; inline L2 delta for a copy | DOSSIER.md + refs → ART-DIRECTION.md + IMAGE-MANIFEST.md | opus (masters) / inline (copies) | ≤60k / ≤10k |
| site-customizer | Stage D from a master: tokens, palette, imagery, copy | master + dossier + brief → site/ | sonnet | ≤100k |
| site-builder | Stage D from scratch (new industry only) | dossier + brief → site/ | opus | ≤150k |
| site-reviewer | Stage E, read-only, independent; includes INTENT coverage check | site/ + dossier + INTENT.md → REVIEW.md (pass/fail + fixes) | sonnet | ≤90k |
| design-critic | Stage E2, read-only, sees the rendered page; 2 rounds for scratch builds and library promotions, 1 round for customized copies | live URL + dossier + brief → CRITIQUE-n.md (scores + fixes) | opus | ≤160k |
| outreach-writer | Stage F draft; orchestrator does it inline | dossier + preview URL → OUTREACH.md | inline | ≤20k |

Token economy rules (this is a forever-daily task — the owner, 2026-12-09):
- Copy, don't create: a master template exists → customize it; never rebuild a layout that already
  passed the gate. New layouts only for new industries.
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
