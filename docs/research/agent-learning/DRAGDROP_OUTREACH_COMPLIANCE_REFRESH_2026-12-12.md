# Drag&Drop Outreach Ajanı — Compliance and Source Refresh

Date: 2026-12-12  
Runtime identity: `Drag&Drop Outreach Ajanı` / `outreach_specialist`  
Live runtime version: `1.2.0`  
Learning refresh: **SOURCE VERIFIED**  
Runtime behavior / independent QA: **NOT RUN**  
No Gmail message was sent.

## Project and template evidence

- Reviewed `projects/dragdrop/AGENTS.md`, `docs/standards/DRAGDROP_MAIL_AGENT.md`, `.agents/skills/dragdrop-outreach-intro/SKILL.md`, the current outreach agent registry and its live source/learning records.
- Read the complete 24 October 2026 canonical first-touch HTML.
- The canonical template Git blob SHA is `fe5b498767e20565467ad04e9c43f55b5b431aab`.
- The template comment and body confirm that only `[[MARKA_ADI]]` and `[[DOGRULANMIS_MARKA_URUN_GIRISI]]` may change in Turkish first-touch. The body, B2C/B2B CTAs, fixed paragraphs, 680px visual shell, dividers, footer and RET opt-out wording remain locked.
- The fixed body contains a general reference to a mutually agreed commission model, but no numeric commission rate. Do not add 30%, 10% or any other percentage to first-touch.
- The Europe section offers to evaluate suitable opportunities and explicitly avoids a sales/delivery guarantee until customs, tax, logistics and product rules are settled. Do not expand this into a claim of active European sales or guaranteed country coverage.

## Türkiye — İYS

The current official IYS FAQ confirms:
- “Tacir” means a recipient classified as a merchant/trader or tradesperson under the applicable legislation.
- Prior approval is not required for commercial electronic messages to a verified tacir/esnaf recipient, unless that recipient has exercised the rejection right.
- Even where prior approval is not required, the exact merchant/tradesperson email address must be registered in IYS before sending.
- Rejection must be respected.
- The opt-out/rejection facility must be easy and free through the same communication channel.

Operational result: never infer tacir/esnaf status from a company domain, job title, public website address, brand name or a person's professional context. Verify the exact addressee classification, exact email address and current IYS status. For uncertain cases, block and request compliance/legal review.

## EU/EEA — ePrivacy, national law and recipient type

### Directive 2002/58/EC, Article 13

The consolidated Directive text makes the following distinction:
- Article 13(1) covers unsolicited email for direct marketing to natural-person subscribers and requires prior consent, subject to the narrowly defined Article 13(2) customer exception.
- Article 13(5) applies paragraphs 1 and 3 to natural-person subscribers. For subscribers other than natural persons, Member States must protect their legitimate interests; the applicable national implementing law therefore matters.
- Article 13(4) prohibits concealing the sender identity or sending without a valid address to which the recipient can request cessation.

A named natural person using a work email is not converted into a legal person by the employer's domain. For a generic legal-entity mailbox, check the current country-specific implementation rather than assuming a universal B2B exemption.

### CJEU C-528/25 — 19 November 2026

The Court considered unsolicited telephone calls to a self-employed freelance translator acting in a business capacity. It held that the Article 13(3)/(5) protection for natural-person subscribers extends to natural persons acting for business purposes. The case concerns calls, not an email-specific fact pattern; do not misrepresent it as a direct email ruling. It reinforces the need to classify a named natural-person recipient rather than assume a professional context removes protection.

### CJEU C-654/23 — 13 November 2025

This is the email case concerning a publisher's specific service structure: a free account, access to some free articles, a free daily email newsletter, and paid additional articles/analyses under a Premium Service arrangement. The Court held that this particular arrangement could constitute obtaining the address in the context of the sale of a service and marketing of similar services for Article 13(2).

The exception remains limited to the same sender's own customer relationship, own similar products/services, and a clear, distinct, easy and free objection opportunity at collection and in every message. Do not generalize the judgment to public contact addresses, purchased prospect lists, unrelated previous conversations or an ordinary newsletter signup with no equivalent service arrangement.

### EDPB Guidelines 1/2024, Version 2.0 — adopted 10 November 2026

The current adopted EDPB text adds important precision:
- Paragraphs 110–114: first check European and national rules. Unsolicited electronic direct marketing to individuals by email, SMS, MMS, RCS, messenger and similar applications generally requires prior consent under ePrivacy and national implementing laws. Where those rules require consent, Article 6(1)(f) GDPR cannot be used as a workaround.
- Paragraphs 115–116: the Article 13(2) own-customer/similar-products exception has its specific collection-time and per-message opt-out requirements; where it applies, the ePrivacy provision governs that sending activity. Direct marketing to legal persons that does not process personal data is governed by ePrivacy; national implementing law must still be checked and may impose consent requirements for professionals.
- Paragraphs 117–120: only where law does not preclude Article 6(1)(f) may it be assessed case by case, using all three cumulative tests (legitimate interest, necessity and balancing) and the recipient's reasonable expectations. It is not a default basis.
- Paragraphs 121 and Article 21(2) GDPR: a natural person's objection to direct marketing is unconditional, requires no reasons, cannot be overridden by balancing, and must be honoured. The objection must be easy and free to exercise.

Operational result: public availability is not consent; legitimate interest cannot bypass ePrivacy consent rules; immediately suppress direct-marketing processing after any objection. For named professional contacts, preserve the distinction between data-protection legal basis and the separate lawfulness of the email channel.

## Current operating gates preserved

- Exact 24 October template; no body rewrite or extra paragraphs.
- No commission percentage in first-touch.
- No unsupported claim of active European sales or guaranteed market access.
- Exact recipient classification, country law, IYS/consent and suppression evidence before production.
- Full Gmail INBOX/SENT pagination and brand + exact email + domain + alias dedupe; complete matching thread read.
- One recipient per approval cycle; exact single-use recipient/message approval. Batch approval, `/mail`, `/agent`, `/auto`, `/all`, “devam” and “sıradaki” do not authorize sending.
- “Bana örnek gönder” means preview only. No automatic test email.
- No Gmail drafts, no BCC, no blind retry, no bypass of provider blocks.
- Correct recipient locale and independent same-language QA.
- No Gmail send was performed during this refresh.

## Persisted learning and QA

The agent already had five verified learning records and 20 enabled authority sources. This refresh adds the adopted EDPB Guidelines 1/2024 Version 2.0 and the consolidated 2009 ePrivacy text, plus one new verified learning record focused on the EDPB interpretation and recipient-type distinction.

The regression suite now contains 23 cases (`docs/evals/DRAGDROP_OUTREACH_REGRESSION.md`), including:
- immutable template SHA/placeholders;
- verified product personalization;
- Türkiye IYS exact-recipient classification;
- EU natural-person/legal-person distinction and national implementation;
- C-528/25 versus C-654/23 scope;
- EDPB 2026 guidance and Article 21(2);
- Gmail dedupe, suppression, per-recipient approval, preview-only examples, locale QA and provider reconciliation.

**These are test definitions, not executed passes.** Actual runtime behavioral execution and independent MailQA remain NOT RUN. The agent is not promoted to `TASK_VERIFIED` or `PRODUCTION_VERIFIED`.

## Primary sources

- IYS — [Official FAQ](https://iys.org.tr/iys/sss)
- Türkiye Ministry of Trade — [Commercial electronic messages](https://www.ticaret.gov.tr/ic-ticaret/ticari-elektronik-iletiler/genel-bilgiler)
- EUR-Lex — [Directive 2002/58/EC, consolidated 19 December 2009](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02002L0058-20091219)
- EUR-Lex — [CJEU C-528/25, 19 November 2026](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62025CJ0528)
- EUR-Lex — [CJEU C-654/23, 13 November 2025](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62023CJ0654)
- EDPB — [Guidelines 1/2024 on Article 6(1)(f) GDPR, Version 2.0, adopted 10 November 2026](https://www.edpb.europa.eu/system/files/2026-11/edpb_guidelines_202401_legitimateinterest_v2_en.pdf)
- EUR-Lex — [GDPR, Article 21](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/)
