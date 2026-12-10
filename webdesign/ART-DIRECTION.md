# Art direction standard (S4 Visual Excellence V3)

This is how a page gets its idea. The brief form is `templates/ART-DIRECTION.md`; the person who writes
it is the **art director** (`.claude/agents/s4-art-director.md`). This stage replaced the old style
director on 2026-12-10, because picking colours, a font and a hero is not a concept.

## What the art director owns

| Defines | Where in the brief |
| --- | --- |
| The creative concept: a name, a feeling and the reason this customer wants it | §1 |
| The brand personality and the direction family | §2 |
| 2–3 concepts (new direction) or an inherited concept with a fit check (copy) | §3 |
| Visual references and moodboard | §4 + `refs/` |
| The typography direction and the full type scale | §5 (rules: DESIGN-SYSTEM.md) |
| The colour system, with contrast measured | §6 |
| The layout direction and composition, template level L1/L2/L3 | §7 |
| The image direction and shot list | §8 (rules: IMAGE-SYSTEM.md) |
| The motion direction | §9 (rules: MOTION-SYSTEM.md) |
| What makes the page not a template | §10 |
| Where the house elements sit | §11 |

The chosen concept governs every later decision. When the builder or the critic meets a choice the brief
does not cover, the answer is "what serves the concept", not "what the last page did".

## Process

1. **Read** the dossier, the industry INTENT sheet, and the business's own look: signage, vehicles,
   packaging and Maps photos (described, never copied onto the page).
2. **Research.** Find 3–5 references of studio-grade sites in this trade or in the chosen direction family.
   View each one live and save a screenshot to `refs/`. For each, write the specific thing to borrow.
   Useful sources:
   - the industry pages of design award sites;
   - studio portfolios;
   - `webdesign/reference/` (react-bits, motion-primitives for motion ideas only).
3. **Write 2–3 concepts** for every new design direction: a new industry, a new master, a Path B redesign
   at L3, or a copy whose fit check fails. They must differ in idea, not only in palette. For example:
   - "Morning counter": speed and warmth, the counter as the hero;
   - "Paper bag": the takeaway object as the graphic system;
   - "Street corner": the shop's corner and its signage light.
4. **Choose** using the criteria below. Write the `Chosen concept:` line with its reason.

   When the choice is close, the hero gate settles it. Build both heroes (stage 6), score both, keep the
   winner and record the loser in §3 for the next business in this industry.
5. **Derive the systems.** Type, colour, layout, images and motion come from the concept, following
   DESIGN-SYSTEM.md, IMAGE-SYSTEM.md and MOTION-SYSTEM.md.

### Selection criteria (score each concept 1–5, highest total wins; ties go to the hero gate)

- **Truth.** It comes from real facts in the dossier: the reviews' words, the place, the product.
- **First-3-seconds feeling.** It is clear and specific to this business.
- **Image feasibility.** The image set can actually be produced to a high standard (stock + AI + the
  client's own later).
- **Distinctiveness.** It is recognisable among ten competitors.
- **Longevity.** It works as a master for other businesses of this variant, without becoming a token swap.

## Copies from a master

A copy inherits the master's concept, but the art director still evaluates it. The `Fit check:` line
must say whether the concept suits THIS business and why.

If the fit is weak, there are two choices:
- write new concepts (stage 2, as above);
- pick another master variant.

Either way, the copy decides its **L2 deltas**: section order, hero composition, image ratios and scale,
grid, CTA position, header and footer. Changing only tokens (L1) is allowed only when the art director
writes why the master's composition is already right for this business.

## Direction families (a starting vocabulary, not a menu)

| Family | Reads as | Typical moves |
| --- | --- | --- |
| Premium editorial | calm, expensive | big images, generous white space, refined serif display, few words |
| Warm artisan | handmade, close | natural light, texture, warm neutrals, humanist type |
| Contemporary bold | confident, current | strong type scale, flat colour fields, tight grid, clear contrast |
| Minimal | quiet, precise | few elements, delicate imagery, restrained motion |
| Playful local | friendly, neighbourhood | big type, illustration or stickers, bright accent, playful motion |
| Rugged trade | honest, capable | workshop photography, industrial type, high-contrast utility colour |

## Rules learnt (append; never delete)

- 2026-12-10: picking a palette, font and hero from a trade table is not art direction. Without a named
  concept, the outside reviewer and the machine checker both found the pages correct but forgettable.
- 2026-12-10: tool taste (for example "Inter is overused" or "cream is a default") is a note for the art
  director, not an error. Keep or change the choice, and write why.
