# Motion system (S4 Visual Excellence V3)

Motion gives a page its feeling of craft. What counts is how well the moves are coordinated, not how
many there are. A premium page may need one subtle move; a playful page can carry more. The amount follows
the concept, and every page fills in its motion table in ART-DIRECTION §9.

**House minimum (the owner's order, 2026-12-09: smooth motion for a quiet "wow"):** every page has an
entrance or hero move, plus designed hover and focus states. Generic scroll fade-ins on every section are no
longer the default. They read as a template, so use them only when the concept calls for them.

## The six layers

| Layer | Purpose | Typical values |
| --- | --- | --- |
| Entrance | first impression on load, runs once | 500–900 ms total, stagger 60–90 ms, translate 12–24 px, ease-out `cubic-bezier(.2,.7,.2,1)` |
| Hero motion | the page's one signature move | concept-specific: a slow image drift, a type reveal, a counter; never loops forever on mobile |
| Scroll interaction | helps discovery: chapter changes, a highlight, a sticky image swap | triggered once per element; distance ≤ 24 px; no scroll-jacking |
| Hover | invites the click | 150–220 ms; lift 2–4 px or a colour or underline change; the same on every card |
| Micro-interaction | answers an action: press, copy, focus | 80–150 ms; `:active` scale .98; a focus ring that animates in |
| Transition | links states: a menu opening, tabs | 200–300 ms ease-in-out; fully interruptible |

## Rules

- **Animate only transform and opacity**, which stays cheap on low-cost phones. Never animate width,
  height, top or left, or anything that causes layout.
- **Content is never hidden only by JavaScript.** If the script fails, or reduced motion is on, everything
  is visible. QA check `reduced-motion` fails content left at opacity 0.
- **`prefers-reduced-motion: reduce`** removes movement: no translate or scale, opacity changes only, or
  nothing. QA check `reduced-motion` runs the page under reduce.
- **No layout shift from motion.** QA check `performance` measures CLS, which must stay ≤ 0.1.
- **Choreography follows order.** Headline first, then the supporting line, then the action, then the
  image. One easing family per page.
- **Interruptible:** a hover that ends mid-animation reverses smoothly.
- **Tools:**
  - emil `choreograph` plans a master's entrance;
  - emil `review-animations` and impeccable `motion-reviewer` review it;
  - emil `fix-layout-shift` handles any CLS.
- **Inventory as evidence:** QA records the animation count and the longest duration. The critic scores
  Motion & Interaction from the live page against §9 of the brief.
