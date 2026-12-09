# Customer intent sheets — what the customer came to find (the owner, 2026-12-09)

The owner's rule: before building for an industry, ask **what does this industry's customer want from the
website**, then dig up as much of that information as possible and put it on the page. People come with
questions; the page that answers them all wins.

## How it works (token-cheap by design)

- Intent is a property of the INDUSTRY, not the business. One sheet per industry, written once, stored at
  `templates/industry/<industry>/INTENT.md`, reused for every business in that industry forever.
- A **customer-persona agent** (or the orchestrator inline, for simple industries) writes the sheet ONLY
  when we meet a new industry. It role-plays the customer: "I just found this business on Google and
  opened its website — what am I looking for, in what order, and what makes me pick up the phone?"
- The **dossier-researcher** receives the sheet and must answer every question for the specific business,
  from every source it can find (Google/Maps listing, reviews, Facebook/Instagram, directories, news,
  menus posted as photos). Unanswerable = listed as a GAP in the dossier, never guessed.
- The **builder/customizer** puts the answers on the page, in the customer's priority order.
- The **site-reviewer** checks coverage: every intent question is either answered on the page or an
  accepted gap. The **design-critic** judges whether the answers are presented beautifully.

## Writing a sheet (the persona method)

1. Name 2–3 concrete personas (for a café: the office worker before work; the weekend visitor; the local
   looking for a regular spot).
2. For each, list the questions they bring, in the order they ask them.
3. Merge into one list, grouped: DECIDE (what makes me choose you), PLAN (how do I act on it),
   TRUST (why do I believe you). Mark each question MUST (page fails without it) or NICE.
4. Keep it under ~20 questions. The sheet ends with "What makes this customer call / walk in today?"

Worked example seed (the owner's): a RESTAURANT customer wants the menu, prices, photos of the food and
drinks, opening hours, location, booking — menu and food photos are MUST; a restaurant page without them
fails whatever else it does.

## Where it plugs into the pipeline

- Stage B (dossier): sheet is input; dossier §2 answers it question by question.
- Stage D (build): MUST answers all appear on the page; NICE answers appear when we have them.
- Stage E (review): coverage check against the sheet.
- Promotion to master: the sheet's MUST list becomes the master template's required sections.
