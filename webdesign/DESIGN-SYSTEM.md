# Design system standard (S4 Visual Excellence V3)

A page's tokens are written in its `ART-DIRECTION.md` §5–§7 and implemented as CSS custom properties in
`:root`. The system keeps a page consistent. Pages differ through concept and composition, not through
random tokens.

## Typography

- At most **2 families**. Load them self-hosted or from Google Fonts with `font-display: swap` and only
  the weights the page uses. QA check `fonts` fails a family that never loads.
- The scale covers every role: display, H1, H2, H3, body, caption and button. Each step is visibly
  distinct, and every heading is larger than its body. QA check `type-scale` fails an h2 at or below body
  size, or an h1 at or below an h2.
- **Body text is at least 16 px.** QA check `type-scale` fails smaller body text. Line length is about
  45–75 characters.
- Fluid sizes use `clamp(min, preferred vw, max)`, tested at 390 and 1440.
- Line-height comes down as size goes up (body about 1.5–1.65, display about 0.95–1.1). Tracking opens up
  for all-caps labels and tightens for big display type.
- Use `text-wrap: balance` on headlines and `pretty` on paragraphs. Never leave an orphan in a headline at
  any width; the critic checks this.
- A face is chosen because it fits the concept. A popular face used with real craft beats a rare face used
  badly.

## Colour

- Tokens: primary, secondary, accent (one job), surface-1/2, text, text-muted, border, focus, and the
  hover, active and disabled states.
- **Contrast is measured, never judged by eye:**
  - text at least 4.5:1;
  - large text (24 px, or 18.66 px bold) and UI parts at least 3:1.

  Measure it three times:
  1. in the brief, where `s4.mjs` stage 4 computes every text-on-surface token pair;
  2. on the page, where QA check `contrast` measures every visible text and its hover and focus states;
  3. on images, where text over a photo is flagged "unverified" until a scrim or a solid ground makes it
     measurable.
- One text-safe accent: if the accent fails 4.5:1 on a surface, it never carries text on that surface.
  Rule learnt: #8A6A23 on cream measured 4.33:1 and shipped once.
- An inverted or accent block restyles all of its child text AFTER the generic text rules in the cascade.
  Rule learnt: green card text measured 1.07:1 because `.card p` came later in the stylesheet.

## Spacing and grid

- **One spacing scale** (for example 4, 8, 12, 16, 24, 32, 48, 64, 96, 128) set as `--space-*`. No
  one-off margins.
- Section padding follows the section's weight: big moments get more, quiet bands less. Identical padding
  everywhere reads as a template.
- **Grid:** the columns, gutter and max width are stated in the brief. Images may break the grid on purpose,
  and that is written in the brief, never left to accident.

## Components

- **One family each:** buttons (primary, secondary, ghost), cards, links, nav, the map card, the phone call
  bar, quotes, hours.
- **Every interactive element has designed states:** hover, `:focus-visible` (a visible ring that passes 3:1),
  active and disabled.
- **Tap targets are at least 44×44 px** on phones. QA check `tap-targets` measures them.

## Template levels (stated in ART-DIRECTION §7)

| Level | What may change | When |
| --- | --- | --- |
| **L1 Basic** | content, colour tokens, font pair, images | only when the art director writes why the master's composition already fits this business |
| **L2 Adaptive (default for copies)** | everything in L1, plus section order, hero composition, grid, image ratio and scale, spacing rhythm, navigation, CTA position, component arrangement, header and footer | a copy from a master |
| **L3 Custom** | everything; a new concept and composition | a new industry, a master, a redesign of a weak site, or a failed fit check |

A master documents its **L2 variants** in `MASTER.md`: at least two hero compositions and one alternative
section order, each already checked. `s4.mjs template-check` fails a master without them. Changing colours,
fonts and text is never enough to make two pages different.

## Rules learnt (append; never delete)

- 2026-12-09: contrast is measured; an accent card restyles its children after the generic rules; one
  text-safe accent token.
- 2026-12-10: Molly n Me (8.3 in the old critique) still had body text at 15.2 px and an h2 no larger than
  its body text. These are now machine checks, not critic opinions.
