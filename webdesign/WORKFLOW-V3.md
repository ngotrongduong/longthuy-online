# S4 Visual Excellence V3: the production workflow (canonical)

**Status:** the permanent standard for every website we build or redesign. The owner approved it on
2026-12-10, after an outside review. V1 (PLAYBOOK, batch 1) and V2 (`WORKFLOW-V2.md`) are kept as history.
Where they differ from this file, this file wins.

**Goal:** the highest visual design quality we can reach. That means:
- exceptional art direction and an original, coherent concept;
- professionally art-directed images;
- excellent typography and composition;
- distinctive layouts on a consistent design system;
- beautiful responsive presentation;
- carefully designed motion;
- rigorous visual inspection.

Sales, pricing and outreach are outside this workflow. They live in PLAYBOOK stages A, F and G, and the
outreach HOLD still stands.

## The standard's documents

| File | Holds |
| --- | --- |
| `WORKFLOW-V3.md` (this file) | the sequence, modes, roles, commands |
| `ART-DIRECTION.md` | concept development and what the art director owns |
| `DESIGN-SYSTEM.md` | typography, colour, spacing, grid, components, template levels L1/L2/L3 |
| `IMAGE-SYSTEM.md` | sourcing, AI shot briefs, the one-shoot set rule, the manifest |
| `MOTION-SYSTEM.md` | the six motion layers and their rules |
| `VISUAL-QA.md` | the gates, the automated QA, exceptions |
| `templates/CRITIQUE.md` | the weighted 100-point rubric |
| `templates/ART-DIRECTION.md`, `templates/IMAGE-MANIFEST.md` | the per-site forms |
| `LESSONS.md` | lessons learnt, right and wrong |

## Modes (set at `s4.mjs init`)

| Mode | When | Differences |
| --- | --- | --- |
| `new` | a business in an industry without a V3 master, or a new master | full sequence; 2–3 concepts; level L3 |
| `copy` | a business in an industry that has a validated V3 master | reuses the master's research, concept and system, but still **evaluates** fit (stage 2), decides L2 deltas, produces its own image set, and passes the same hero, QA and critique gates. Never a blind token swap |
| `redesign` | an existing low-quality site (Path B) | stage 1 adds an audit: qa.mjs on the old site plus a rubric score (AUDIT-CRITIQUE.md). The level comes from the score (≥ 70 L1, 60–70 L2, < 60 L3). The new page must beat the old one on the weighted total and on every QA metric |

## The mandatory sequence (12 stages, enforced by `webdesign/tools/s4.mjs`)

Start every site with `node webdesign/tools/s4.mjs init <slug> --mode new|copy|redesign [--master <dir>]`.
Run `node webdesign/tools/s4.mjs status <slug>` at the start of every session: it says where the work
stands and gives the next command. A stage is complete only through `s4.mjs advance <slug>`.

| # | Stage | Who (model) | Produces | Gate (details in VISUAL-QA.md) |
| --- | --- | --- | --- | --- |
| 1 | Research and visual analysis | dossier-researcher (sonnet), plus the art director for references | DOSSIER.md (every INTENT MUST question answered or a GAP), `refs/` with 3–5 viewed studio-grade references | dossier and refs present |
| 2 | Art direction: 2–3 creative concepts | **s4-art-director** (opus for new/master; sonnet for a copy's fit check) | ART-DIRECTION.md §1–§4 | 2–3 concepts, or inherited concept + fit check |
| 3 | Selection of the strongest concept | s4-art-director | `Chosen concept: … — because …` | line present with reason |
| 4 | Complete design system | s4-art-director | ART-DIRECTION.md §5–§11 | type table, token contrast computed ≥ 4.5:1, level, motion table |
| 5 | Image art direction and production | orchestrator + ChatGPT (images), art director (approval) | IMAGE-MANIFEST.md, `img/`, AI shot briefs, contact sheet, set check | manifest.mjs PASS |
| 6 | Hero and above-the-fold prototype | **s4-site-builder** | header + hero in site/index.html; `qa.mjs --hero-only` | hero QA PASS |
| 7 | Hero visual review and approval gate | **s4-design-critic** (opus, blind) | HERO-CRITIQUE.md (categories 1–5 at 390 + 1440); masters: owner sees one screenshot | each ≥ 7, no objective errors. Fail → back to stage 2, 4 or 5, never pixel tweaks |
| 8 | Full website construction | s4-site-builder (opus for new/master; sonnet for copies) | complete site/index.html | tokens filled, house standards present |
| 9 | Automated visual and technical QA | builder runs `qa.mjs`; orchestrator reads the report | qa/full/qa-report.json + shots | QA PASS, every image in the manifest |
| 10 | Independent design critique | s4-design-critic (blind) + **s4-site-reviewer** (facts/intent); second eyes: impeccable critique, ChatGPT | CRITIQUE-n.md, REVIEW.md | weighted ≥ 80, floors, no objective errors (recomputed by s4.mjs); REVIEW PASS |
| 11 | Refinement and re-evaluation | builder fixes **by root-cause group**; critic rescores | updated page, new CRITIQUE-n.md, fresh QA | QA and critique fresh for the final page |
| 12 | Final visual approval and documentation | orchestrator | `qa/baseline/` (approved shots), FINAL.md, LESSONS.md, master promotion when new | all gates fresh, baseline + FINAL.md |

**Hard rules**

- Never proceed through a failed gate. `advance` refuses, and the state stays put.
- Never write STATUS.json by hand.
- A serious design failure goes back: `s4.mjs back <slug> <stage> "reason"`. Examples:
  - a weak concept goes back to stage 2;
  - a mixed image set goes back to stage 5;
  - a composition that does not work goes back to stage 4 or 6.
- Any edit to the page after QA or critique makes them stale. `status` shows it and `can-deploy` blocks.
- Refinement is capped at 2 rounds for masters and 1 for copies. A third failure means a fresh builder with a
  clean brief.
- Deploy only after `s4.mjs can-deploy <slug>` exits 0 **and** the owner has given permission.
- If a required tool is unavailable (Chrome, playwright-core, ChatGPT access), report the limitation. The
  gate stays NOT_RUN or INCOMPLETE and never passes.

## Orchestrator duties

- Read `status`, then brief the right agent for the current stage only. A brief carries:
  - the authority sentence;
  - the plain-command rule;
  - the input files;
  - the one output file;
  - what done looks like.
- **Verify, never trust a report.** Open the produced file, run the gate, look at the screenshots yourself.
- **At most 2 agents in parallel, and never two on the same file.**
  - The builder owns `site/`.
  - The critic writes only `CRITIQUE-n.md` and `HERO-CRITIQUE.md`.
  - The reviewer writes only `REVIEW.md`.
  - The art director writes only `ART-DIRECTION.md`, `IMAGE-MANIFEST.md` and `refs/`.
- Record lessons: every repeated finding becomes a rule in the relevant system doc, a check in qa.mjs or
  s4.mjs, or a master fix. Write one line in LESSONS.md.

## Agents (definitions in `.claude/agents/`)

| Agent | Stages | Writes | Never |
| --- | --- | --- | --- |
| `s4-art-director` (replaces style-director) | 1 (references), 2–5 | ART-DIRECTION.md, IMAGE-MANIFEST.md, refs/, img/prompts/ | writes HTML |
| `s4-site-builder` (builder + customizer) | 6, 8, 11 | site/, qa/ (by running qa.mjs) | scores its own work, edits the brief |
| `s4-design-critic` | 7, 10, 11 | HERO-CRITIQUE.md, CRITIQUE-n.md | edits the page, reads the builder's notes |
| `s4-site-reviewer` | 10 | REVIEW.md | edits the page |
| dossier-researcher, customer-persona (PLAYBOOK) | 1 | DOSSIER.md, INTENT.md | design decisions |

## Masters (the template library)

A V3 master is promoted at stage 12 of a `new` build. It carries:
- index.html with tokens;
- MASTER.md, including **L2 layout variants**;
- ART-DIRECTION.md;
- IMAGE-MANIFEST.md, with the image direction kept and client photos stripped.

`s4.mjs template-check <dir>` validates a master. The three batch-1 masters are V2 masters: they fail this
check until they are rebuilt, and `copy` mode treats them as research input only.

## What changed from V2, and why

The outside review scored V2 at 7.5/10, "correct, not excellent".

| V2 | V3 |
| --- | --- |
| Style picked or dealt from a trade table | a named concept, 2–3 concepts considered, systems derived from it |
| 8–12 images | the count follows the concept; a manifest; the one-shoot set rule; art-directed AI briefs |
| Copy = token swap, fixed layout | L2 adaptive layout is the default |
| Tool taste treated as errors | objective errors (block) are separated from aesthetic notes (advice) |
| Fixed motion recipe, scroll reveals everywhere | a six-layer motion system; the amount follows the concept; the house minimum stays |
| 12 equal categories, average ≥ 8 | weighted 100 points: ≥ 80, the critical trio ≥ 7, others ≥ 6, ≤ 4 fails, recomputed by script |
| Full build, then critique | the hero gate first |
| Fix each finding | fix by root cause, or go back a stage |
| Ad-hoc screenshots | deterministic capture, five viewports, visual regression |
| Map embed, fixed size | still required on every page (the owner confirmed this on 2026-12-10); the art direction sets its size and place |
| Gates kept in the orchestrator's head | STATUS.json + s4.mjs, so a failed gate blocks and a new session can resume |
