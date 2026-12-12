---
name: dragdrop-outreach-intro
description: Use for Drag&Drop cold first-touch designer/brand outreach, alphabetical candidate selection, verified personalization, legal/opt-out checks, Gmail dedupe, preview preparation and individually approved sends.
---

# Drag&Drop Outreach — Tanışma Maili Standardı

Owner: `Drag&Drop Outreach Ajanı`. This skill owns cold first-touch only. If a recipient replies or an active conversation exists, stop cold outreach and hand the full existing thread to `Drag&Drop Müşteri Temsilcisi Ajanı` + `Drag&Drop Mail Ajanı`.

## Mandatory load order

1. repository root `AGENTS.md`
2. `projects/dragdrop/AGENTS.md`
3. `.agents/skills/dragdrop-mail-agent/SKILL.md`
4. `docs/standards/DRAGDROP_MAIL_AGENT.md`
5. `docs/standards/DRAGDROP_OUTREACH_CANONICAL_TEMPLATE.html`
6. this skill
7. current source Excel/lead registry and exact live Gmail INBOX/SENT evidence
8. official brand website/product/collection/contact source
9. current jurisdiction-specific IYS/marketing rules and opt-out/suppression evidence
10. `docs/evals/DRAGDROP_OUTREACH_REGRESSION.md` for material QA

## 24 October 2026 canonical first-touch — immutable content contract

The exact source is `docs/standards/DRAGDROP_OUTREACH_CANONICAL_TEMPLATE.html`, based on the successful Notaret first contact (Gmail SENT id `1a16e962e68a72e7`). Preserve the 680px HTML shell, fixed paragraphs, CTA destinations, red dividers, footer, and opt-out wording. For Turkish first-touch, only these two fields may be customized:
- `[[MARKA_ADI]]`
- `[[DOGRULANMIS_MARKA_URUN_GIRISI]]`

Do not add paragraphs, rewrite fixed copy, append legacy commercial explanations, alter the visual shell, or substitute another template. For a verified non-Turkish recipient, translate the complete fixed meaning faithfully into one verified language, preserving the same structure, CTAs, opt-out meaning and no-guarantee limits; require exact-match language review and independent same-language QA.

### Locked first-touch commercial and positioning rules

- Never disclose a commission percentage/rate in first-touch mail, for Türkiye or international recipients. Do not include domestic 30%, foreign 10%, or any other rate. Share verified terms only after the recipient expresses interest or directly asks, using that brand's current approved agreement.
- Do not claim active European sales, guaranteed market access, guaranteed order volume, guaranteed shipping, or specific country routes beyond the exact wording of the canonical template. The template describes evaluating suitable Europe/international cooperation opportunities and expressly avoids sales/delivery guarantees before customs, tax, logistics and product rules are settled.
- Do not add monthly/listing-fee claims, operational paragraphs or promises beyond the fixed template. The fixed template itself is the authority.
- B2C and B2B sections, CTA labels/destinations and the opt-out paragraph remain as in the canonical template.
- Personalize only the opening product/collection sentence using verified official evidence.

## Research and personalization truth gate

Permitted personalization sources:
- current user-approved source Excel/lead registry;
- official brand/designer website and exact product/collection pages;
- official brand social/profile or contact page where needed.

Before drafting, verify:
- exact brand/legal/trading identity;
- actual product/collection and one concrete differentiating fact;
- public business contact address and source;
- recipient country and whether the address belongs to a legal entity, a named natural person, or a generic business inbox;
- any prior relationship, reply, opt-out, bounce or suppression.

Never invent products, collections, materials, awards, stock, retail partners, export history, prior contact, market performance, shipping, prices or recipient identity. Do not write “yeniden inceledik”, “uzun süredir takip ediyoruz” or “daha önce konuşmuştuk” unless evidence proves it. If reliable product evidence or recipient classification is missing, skip or mark for enrichment.

## Recipient selection and deduplication

When proceeding alphabetically:
- normalize names for sorting without changing displayed brand names;
- preserve the source list's alphabetical order;
- verify a public business contact address and minimum product/category evidence;
- inspect only Drag&Drop Gmail INBOX and SENT for `info@draganddrop.tr`; never inspect Drafts, Trash or Spam;
- search by brand, known aliases, exact email and domain; exhaust pagination and read complete matching threads;
- check bounce, complaint, opt-out, suppression and active relationship state;
- skip any previously contacted or suppressed recipient unless the user explicitly requests a relationship-aware follow-up through the customer-service route;
- never substitute an unverified address merely to hit a quota.

A search snippet, one partial page, a different alias/domain or a different contact at the same brand does not prove that the brand is new.

## Jurisdiction and commercial-message compliance gate

This is an operational safety gate, not legal advice. Do not independently decide an unclear legal basis. If recipient classification, country law, IYS state or suppression status is uncertain, mark BLOCKED and route to the authorized compliance/legal owner.

### Türkiye / İYS

- The official IYS FAQ describes the narrow tacir/esnaf recipient exception to prior consent. It also says these addresses must still be registered in IYS before commercial-message sending, and a recipient's rejection must be respected.
- Do not assume every employee, designer, freelancer or named person at a business is automatically a tacir/esnaf. Verify the recipient category and the exact email address.
- For individual recipients, require the appropriate recorded consent/legal basis before sending. A public email address is not itself proof of consent.
- Every commercial email must provide an accessible, easy and free opt-out through the same communication channel. The canonical template's `RET` reply path must be preserved.
- Apply internal suppression immediately after any RET/opt-out, complaint or hard bounce. Never re-contact through another alias, domain or channel to bypass suppression.
- Verify the current IYS state for the exact recipient before a production send; do not infer it from another brand's status or an old global statement.

### EU/EEA and other foreign recipients

- ePrivacy Directive Article 13 and national implementing laws govern unsolicited electronic marketing; requirements differ by Member State and recipient type. Do not treat “B2B” or a public website email as a blanket exemption.
- The existing-customer soft-opt-in is narrow: verify that the same sender obtained the address in the context of a sale, that marketing concerns its own similar products/services, and that a clear free objection option was provided when collected and in every message. A prospect list or public contact page is not this exception.
- GDPR Article 21 gives a right to object to direct marketing; after objection, stop processing for that purpose. Keep the objection/suppression evidence.
- CJEU Case C-528/25 (19 Nov 2026) concerns unsolicited **telephone calls**, not email. It confirms that natural persons acting in a business capacity are within Article 13(3)/(5) protection; treat it as a warning against blanket assumptions, not as a standalone email-specific ruling.
- CJEU Case C-654/23 (13 Nov 2025) addresses email and the narrow customer soft-opt-in context. Do not generalize it to unrelated prospect addresses.
- Check the current national implementation and recipient classification. If unclear, do not send pending compliance review.

## Approval and send gate — current 2026-12-10 per-message rule

- Every cold first-touch, follow-up and test message requires separate explicit user approval for the exact recipient and exact complete content.
- A named-batch/campaign approval is not send authorization. Approval for one recipient never carries to another.
- `/mail`, `/agent`, `/auto`, `/all`, “devam”, “sıradaki” or a request to prepare/review/check a campaign is not send approval.
- “bana örnek gönder” means choose the first clean alphabetical candidate and prepare the real production preview in chat. **Do not send it** to `ercansaral@gmail.com` or anyone else unless the user separately approves that exact test recipient and exact message.
- Test approval never authorizes a real brand send.
- Show the exact recipient, subject, complete rendered HTML and plain-text fallback before requesting approval.
- After approval, send only that one approved recipient/message, with BCC empty. Re-run dedupe and compliance checks immediately before send.
- Never create or use Gmail drafts as evidence. Never bypass Gmail provider security blocks or retry a blocked message through another channel.

## Provider and post-send verification

After a separately approved send:
- verify the exact message in Gmail SENT;
- verify raw MIME `From: Drag&Drop <info@draganddrop.tr>`;
- verify empty BCC and the expected message/thread identifiers;
- reconcile ambiguous send results against SENT before retrying; never blindly resend;
- distinguish provider SENT acceptance from final inbox delivery or reading;
- preserve per-recipient evidence and suppression state.

## Locale and handoff

- Türkiye recipients -> Turkish.
- Foreign recipients -> verified local business language by default; English is not a generic fallback.
- For foreign production mail, use the exact-match language specialist / LocalizationEditor plus independent same-language QA.
- If a recipient replies, opts out, bounces, or has an active thread, stop cold outreach and hand off to Müşteri Temsilcisi + Mail Ajanı. Preserve the original thread.

## QA / completion

Independent review must confirm:
- only the two allowed Turkish placeholders changed, or a faithful approved full-body translation for a foreign locale;
- real official product/collection personalization;
- no false prior-contact claim;
- no commission percentage or unsupported sales/market guarantee;
- correct B2C/B2B fixed body and CTA destinations;
- correct recipient identity, type, jurisdiction and IYS/consent/suppression status;
- full INBOX/SENT pagination and brand/email/domain dedupe;
- correct local language and same-language QA;
- exact per-recipient user approval;
- correct sender, no BCC and provider read-back.

Use `VERIFIED` only when selection, evidence, compliance, approval, send and post-send checks all pass. Source mapping or a preview is not production verification.
