# Art Direction brief — <Business> (<slug>)

Replaces STYLE-BRIEF.md (v3, 2026-12-10). It is written by the **art director** before any HTML and
before any image is chosen. The builder executes it, and the critic scores the page against it.

Picking a palette, a font and a hero is not a concept. This brief answers one question first and
derives everything else from it:

> **What should a visitor feel in the first three seconds, and why is that right for THIS business?**

## 1. Concept (one paragraph + a name)

Give the concept a name, plus the one feeling and the reason this customer wants it. Draw on the
dossier: the trade, the suburb, the reviews' own words, and the shop's look in its photos and signage.

Example: *"Morning counter"*. A busy commuter café on a corner. The page should feel like the five
seconds at the counter: quick, warm, the smell of the first coffee. Customers praise the speed and the
bagels.

## 2. Direction family and why

Pick one family and say why it fits, and why the nearest other family does not:

- Premium editorial
- Warm artisan
- Contemporary bold
- Minimal
- Playful local
- Rugged trade

## 3. Concepts considered (NEW INDUSTRY or MASTER only: 2–3)

For each concept: the name, the feeling, and a one-sentence description of the hero composition. Pick
one and give the reason. The losing concepts stay here for the next business in the same industry.

The hero gate (stage 5) then tests the chosen concept on screen. When the art director is unsure, two
heroes are built and compared. A single client copy built on an existing master skips this section.

## 4. Visual references (3–5)

Live sites or portfolio shots, ideally a studio's work in this trade. For each, name the **specific**
thing taken from it: "the full-bleed food crop with type overlapping its edge", not "the vibe". Each
reference is viewed before it is cited, and saved as a screenshot in `clients/<slug>/refs/`.

## 5. Typography system

| Role | Face | Size (390 → 1440) | Weight | Line-height | Tracking |
| --- | --- | --- | --- | --- | --- |
| Display | | | | | |
| H1 | | | | | |
| H2 | | | | | |
| H3 | | | | | |
| Body (≥16 px) | | | | | |
| Caption | | | | | |
| Button | | | | | |

- At most 2 families.
- The face is chosen because it fits the concept and can be used with craft. A common face is fine
  when it is the right one; a rare face is not a goal in itself.
- Fluid sizes use `clamp()`, and every step must be visibly distinct.

## 6. Color system

| Token | Hex | Use | Contrast measured on |
| --- | --- | --- | --- |
| primary | | | |
| secondary | | | |
| accent (one job) | | | |
| surface-1 / surface-2 | | | |
| text / text-muted | | | |
| border | | | |
| hover / focus / active | | | |

- Every text pair is measured, never eyeballed: ≥ 4.5:1 for text, ≥ 3:1 for large text and UI.
- Include hover and focus states and any text on an image.
- Say where the palette comes from: the signage, the van, the food, the logo.

## 7. Layout composition

- **Template level:**
  - L1 is token swap only, for the simplest jobs.
  - **L2 is the default:** the master's system, with this page's own section order, grid, hero
    composition, image ratios, CTA position, header and footer.
  - L3 is a fully custom composition.

  Say which level, and what changes from the master.
- **The hero composition** in one sentence per width: 390, 768 and 1440.
- **Section rhythm:** the order, plus which sections are big moments and which are quiet. Padding
  follows weight.
- **The grid:** columns, gutters, max width, where images break the grid on purpose.

## 8. Image direction

- **The set's look:** light (time of day, warm or cool), grade, depth of field, styling, and people or
  no people.
- **The image count follows the concept, not a quota.** Four excellent images in one style beat fifteen
  mixed ones.
- Every image gets a row in `IMAGE-MANIFEST.md` before it is used.
- AI images are briefed shot by shot: subject, angle, lens feel, light, composition, the space left
  for text, and "no text, no logos".

## 9. Motion direction

| Layer | Used? | What | Duration | Easing | Distance |
| --- | --- | --- | --- | --- | --- |
| Entrance (load, once) | | | | | |
| Hero motion | | | | | |
| Scroll interaction | | | | | |
| Hover | | | | | |
| Micro-interaction (press, focus, copy) | | | | | |
| Transition | | | | | |

- The amount of motion follows the concept: a premium page may use one subtle move, a playful one
  more.
- The house minimum (the owner's order) is an entrance or hero move plus designed hover and focus
  states.
- Motion uses transform and opacity only, is interruptible, causes no layout shift and respects
  `prefers-reduced-motion`.

## 10. What makes it not a template

Two or three specific moves, each tied to the concept, for example "the menu set as a chalkboard
list with prices aligned on a tab stop". Difference comes from the concept, the composition and the
imagery. A colour or font is never changed only to differ from the last page.

## 11. House elements and where they sit in this composition

- The map embed: its size and position are chosen to suit the design.
- The preview banner.
- The call bar on phones.
- The footer line.
