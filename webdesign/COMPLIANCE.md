# Compliance rules for S4 (read before every outreach and every deploy)

PLAN.md once rejected "cold email" because of the Spam Act 2003. S4 is allowed because it stays inside the
Act's inferred-consent rules below — step outside them and this stream stops.

## Spam Act 2003 (checked 2026-12-09: legislation.gov.au Schedule 2; ACMA guidance; the Oneflare penalty)

Consent may be inferred from **conspicuous publication** of a business electronic address when ALL hold:
1. The address is published openly by the business itself (its Google listing, Facebook page, a directory
   entry it controls) — not harvested, not behind a login, not guessed.
2. No statement near it says the holder does not want unsolicited commercial messages.
3. The message is **directly relevant to that business's own work** — Oneflare was fined AUD 75,600 because
   its messages were not. "Your business has no website; here is one we prepared for you" is about running
   their business, which is what keeps us inside this rule. Never send anything broader (newsletters, other
   products) on this basis.

Every message also needs, by law:
- The sender identified: Long Thuy Pty Ltd, ABN 15 161 126 647, Victoria, and a working reply address.
- A functional way to opt out, honoured within 5 business days (we honour it immediately and log it).

## Our own stricter rules

- One personal message per business, one follow-up after 14 days, then never again.
- At most 10 outreach messages a week, each written for that business alone. No lists, no mail-merge, no
  automation of sending.
- The dossier records: where the address was published (URL + date), the channel used, the dates sent, and
  any opt-out. ACMA puts the burden of proving consent on the sender; the dossier is that proof.
- Facebook/Instagram messages count as electronic messages under the Act: same rules.
- An opt-out, a complaint, or any "do not contact" ends all contact with that business forever
  (log in `prospects/DO-NOT-CONTACT.md`).

## Copyright and fairness

- **Their photos, menus and text**: never copied into the preview or the final site without permission.
  Previews use stock (Unsplash/Pexels licence) or our own generated art.
- **Their logo and name**: shown in the preview only because the page is a proposal *to them* about *their*
  business. The preview must never read as their official site:
  - a visible banner on every preview: "Preview — prepared for <Business> by Long Thuy Web. Not the
    official website."
  - `<meta name="robots" content="noindex, nofollow">` on every preview page;
  - never submitted to any search index; taken down 30 days after first contact, or at once on request.
- **Review quotes**: short, attributed ("— Google review"), never edited to change meaning. The client
  confirms them before the final site goes live.
- Facts on the page come from the dossier with sources; nothing invented, no "best in Geelong" claims we
  cannot show.

## Who does what

- Claude writes and (after the first approved pattern) sends outreach, deploys, takes previews down.
- The owner: anything money (domains, invoices, payouts), and his one-line yes on the first outreach message
  of the stream.
