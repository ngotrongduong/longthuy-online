# Art Direction brief — <Business> (<slug>)

Standard: `webdesign/ART-DIRECTION.md`. Written by the **art director** before any HTML and before any image
is chosen. The builder executes it, and the critic scores the page against it.

`webdesign/tools/s4.mjs` reads this file at stages 2–4. Keep the section numbers and the marked lines exactly
as below (`### Concept`, `Chosen concept:`, `Template level:`, and the token names `text…` and `surface…`).

> **What should a visitor feel in the first three seconds, and why is that right for THIS business?**

## 1. Concept

Write the concept's name, the one feeling it creates, and why this customer wants that feeling. Draw on the
dossier: the trade, the suburb, the reviews' own words, and the shop's look in its signage and photos.

## 2. Brand personality and direction family

Describe the personality in 3 words plus one sentence on how it sounds and looks. Then name the direction family:

- premium editorial
- warm artisan
- contemporary bold
- minimal
- playful local
- rugged trade

Say why the chosen family fits and why the nearest other family does not.

## 3. Concepts considered

For a new design direction (new industry, master or L3), write 2–3 concepts. Each uses the heading format
`### Concept <A|B|C> — <name>` and covers:

- the feeling;
- the hero composition in one sentence;
- the image idea;
- the type idea;
- the risk.

### Concept A — <name>
### Concept B — <name>

Chosen concept: <name> — because <the reason it beats the others for THIS business, ≥ 20 chars>

For a copy from a master (L1/L2), write these two lines instead of the concepts:

- `Inherited concept: <name> (master templates/industry/<ind>/<variant>)`
- `Fit check: <does this concept truly suit THIS business? what in the dossier supports or weakens it? ≥ 40 chars>`

## 4. Visual references and moodboard

- **References.** Give 3–5 references, each saved as a screenshot in `refs/`. Each reference is a live site or a
  portfolio shot, ideally studio work in this trade. Name the **specific** thing taken from each one, for
  example "the full-bleed food crop with type overlapping its edge", not "the vibe".
- **Moodboard.** List the materials, textures, light, props and colour swatches that define the world of this
  page. You may place them as images in `refs/moodboard-*.png`.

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

## 6. Color system

Put one token on each row. Tokens named `text…` are measured against every token named `surface…`, and each
pair needs at least 4.5:1.

| Token | Hex | Use | Contrast measured on |
| --- | --- | --- | --- |
| primary | | | |
| secondary | | | |
| accent | | | |
| surface-1 | | | |
| surface-2 | | | |
| text | | | |
| text-muted | | | |
| border | | | |
| focus | | | |

Say where the palette comes from: the signage, the van, the food or the logo.

## 7. Layout composition

- Template level: <L1 | L2 | L3> — <what changes from the master: section order, grid, hero composition,
  image ratios, CTA position, header/footer>
- **Hero composition**, one sentence for each width: 390, 768 and 1440.
- **Section rhythm**: the order, which sections are big moments, and which are quiet. Padding follows the weight.
- **Grid**: the columns, gutters and max width, and where images break the grid on purpose.

## 8. Image direction

- **The look of the set**: the light, the grade, the depth of field, the styling, and whether people appear.
- **The image count follows the concept** and why. There is no quota.
- **The shot list.** Every image becomes a row in `IMAGE-MANIFEST.md`, and every AI image gets a shot brief in
  `img/prompts/<id>.md`.

## 9. Motion direction

| Layer | Used? | What | Duration | Easing | Distance |
| --- | --- | --- | --- | --- | --- |
| Entrance | | | | | |
| Hero motion | | | | | |
| Scroll interaction | | | | | |
| Hover | | | | | |
| Micro-interaction | | | | | |
| Transition | | | | | |

The house minimum is an entrance or hero move plus designed hover and focus states. All other layers follow
the concept. Rules: `webdesign/MOTION-SYSTEM.md`.

## 10. What makes it not a template

Name 2–3 specific moves, each tied to the concept. Never change a colour or font only to be different from
the last page.

## 11. House elements in this composition

Say where each of these sits and how big it is:

- the map embed, which is required on every page;
- the preview banner;
- the phone call bar;
- the footer line.
