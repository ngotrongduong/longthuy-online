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

**B. Dossier** → `clients/<slug>/DOSSIER.md` (template: `templates/DOSSIER.md`)
Everything public about the business: identity (ABN lookup), offerings and prices, hours, review quotes,
brand colours, competitor notes, draft copy, the contact channel and its Spam Act basis. Facts only, each
with its source. Gaps are listed as gaps, never guessed.

**C. Style** → `clients/<slug>/STYLE-BRIEF.md` (template: `templates/STYLE-BRIEF.md`)
One brief per business: mood, palette, type, section order, references. A café and an electrician never get
the same page. Uses the frontend-design / ui-ux skills.

**D. Build** → `clients/<slug>/site/` (static HTML/CSS/JS, no framework, no build step)
Mobile-first, one page. Stock or generated photos only (never their photos without permission). `noindex`
and the preview banner on every preview. Quality bar in `templates/REVIEW.md`.

**E. Review** → `clients/<slug>/REVIEW.md`
An independent reviewer agent checks the page against the dossier and the checklist. Build and review loop
until it passes. Then deploy the preview to Cloudflare Pages (one project per client, `<slug>-preview`).

**F. Outreach** → `clients/<slug>/OUTREACH.md` (template: `templates/OUTREACH.md`)
One personal message per business through its best channel, with the preview link and the price. Every rule
in `COMPLIANCE.md` applies. **The first outreach of this stream gets the owner's one-line yes in chat**; after
that, messages that follow the approved pattern go out without asking. One follow-up after 14 days, then stop.

**G. Close and deliver**
On a yes: collect their photos and corrections, 2 revision rounds, swap stock for real content, remove the
banner and noindex, point the domain, invoice (PayPal / bank — the owner's). On a no or silence after the
follow-up: preview comes down 30 days after first contact; dossier and lessons stay.

## The agent team (run with the Agent tool / sessions; at most 2 in parallel)

| Role | Does | Input → output |
|---|---|---|
| prospect-scout | Stage A in the browser; scores candidates | search area → PIPELINE.md rows |
| dossier-researcher | Stage B for one business (one per business, as the owner asked) | business name → DOSSIER.md |
| style-director | Stage C | DOSSIER.md → STYLE-BRIEF.md |
| site-builder | Stage D | dossier + brief → site/ |
| site-reviewer | Stage E, read-only, independent | site/ + dossier → REVIEW.md (pass/fail + fixes) |
| outreach-writer | Stage F draft | dossier + preview URL → OUTREACH.md |

Claude (the orchestrator) runs the stages, sends the outreach, and deploys. Every agent brief carries the
standing header: full decision authority is Claude's, never ask the user, work until done, plain single
commands only (no `|`, `;`, `&&`...; multi-step shell work goes in a `.ps1` run as `& "<path>.ps1"`).
No external "agent swarm" repo: the native subagent framework already does this; one less dependency.

## The daily improvement loop (the owner's ask)

After every dossier, build or outreach, anything learnt about what the NEXT one needs goes into the
templates themselves (a new field, a sharper rule) and one line into `LESSONS.md` here. The templates are
the memory; the next batch starts smarter.

## Hosting and tech

- Cloudflare Pages, free tier, same account as meshtogame. Previews: `<slug>-preview.pages.dev`.
- Static files only; contact = `tel:` + `mailto:` + Google Maps link (small businesses live on calls).
  A form (Formspree free or Pages Functions) only if a client asks.
- Lighthouse mobile ≥ 90 on all four scores before any preview ships.

## What is public and what is not

`clients/` is git-ignored (real businesses' compiled data does not belong in a public repo). The playbook,
templates and LESSONS.md are committed. KPI: batches sent / replies / sales go in the weekly KPI row.
