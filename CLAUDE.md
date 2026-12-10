# Long Thuy online income — guide for Claude

On the owner's computer this repository is the folder `C:\Ai kiem tien`, where everything of the business is kept.
`NEXT_STEPS.md` is the work queue. `PLAN.md` is the plan: read it first, and keep it current (the phase, the KPI
row of the week, `LEDGER.md` each month). Claude decides and does the work. The owner only does what needs his identity.

- **Language.** Replies to the owner are in Vietnamese. Files, listings and messages to clients are in English
  (unless the client writes in another language).
- **Claude decides the business end to end (the owner's order, 2026-10-26)**: jobs, prices, proposals, replies,
  listings, delivery, as long as it makes a profit over what the business spends. Weekly self-review in
  `LESSONS.md`. Spending money stays the owner's call: Claude puts the numbers to him in one line.
- **Claude presses the buttons (the owner's order, 2026-10-26).** On the platforms Claude clicks Publish, Save and
  Continue and makes the choices itself, then reports. It does not send the owner to press them.
- **What only the owner does.** Anything about money (payment methods, payouts, bank or PayPal, purchases), and
  what Claude's rules forbid it: signing in or entering passwords, bot checks ("Press & Hold"), identity documents,
  government or tax ID numbers. For a legal declaration or terms box, Claude asks a one-line yes in chat, then ticks
  it itself.
- **Client work.**
  - Each order goes in `orders/<platform>-<id>/`, which git ignores: the brief, the client's files, the work and the
    delivery.
  - Roblox work is tested in Roblox Studio on the owner's machine before delivery.
  - Every delivery has a README (how to install it, what it does, what it does not do).
- **Quotes.** Fixed scope, fixed price, a delivery date we can keep. When the scope is unclear, quote the smallest
  package and say what is left out.
- **The weekly round** is in `PLAN.md`. Each week changes ONE thing in the listings and writes why in the KPI row.

## Websites: S4 Visual Excellence V3 (mandatory, the owner 2026-12-10)

Any request to build, copy or redesign a website or landing page runs **S4 Visual Excellence V3**. The owner
does not need to name it or paste it again.

1. Read `webdesign/WORKFLOW-V3.md` first. Then read the standard it lists: `ART-DIRECTION.md`, `DESIGN-SYSTEM.md`,
   `IMAGE-SYSTEM.md`, `MOTION-SYSTEM.md`, `VISUAL-QA.md` and `templates/CRITIQUE.md`.
2. Start or resume the site with `webdesign/tools/s4.mjs`:
   - `node webdesign/tools/s4.mjs init <slug> --mode new|copy|redesign` for a new site;
   - `node webdesign/tools/s4.mjs status <slug>` at the start of every session.

   STATUS.json is the memory between sessions. Only s4.mjs writes it.
3. Follow the 12 stages in order. A stage is done only when `node webdesign/tools/s4.mjs advance <slug>` passes
   its gate.
   - Never go through a failed gate.
   - Never mark anything PASS without evidence.
   - Never skip a stage to save tokens or time.
   - A serious design failure goes back to its stage (`s4.mjs back`); it is not patched with CSS.
4. Use the agents in `.claude/agents/`:
   - `s4-art-director` replaces the old style director;
   - `s4-site-builder`;
   - `s4-design-critic`, which is blind and judges the rendered page;
   - `s4-site-reviewer`.

   At most two run at once, and never two on one file. Verify their output: open the files, run the gate, look
   at the shots.
5. Automated QA is `node webdesign/tools/qa/qa.mjs` (deterministic Playwright capture at five viewports). A check
   that could not run is NOT_RUN, never PASS. Say so in the reply.
6. Deploy only after `s4.mjs can-deploy <slug>` exits 0 and the owner has given permission.
7. When a site is finished, record lessons in `webdesign/LESSONS.md`. A repeated finding becomes a check or a rule.

The goal of this workflow is visual design quality. Sales, pricing and outreach are outside it, and the outreach
HOLD still stands.
