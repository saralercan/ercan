# Drag&Drop Outreach Ajanı — Expertise Refresh

Date: 2026-12-12  
Runtime identity: `Drag&Drop Outreach Ajanı` / `outreach_specialist`  
Live runtime version: `1.3.0`  
Learning refresh: **SOURCE VERIFIED**  
Candidate-level compliance / runtime behavior / independent QA: **NOT RUN**

## Scope and verified changes

Reviewed the live agent record, existing outreach skill, exact 24 October 2026 canonical HTML, Drag&Drop Mail Standard v1.5, current approval addendum and Gmail API documentation.

Updated the permanent outreach skill to resolve conflicts in older text:
- exact per-recipient and exact-content approval is required for every cold first-touch, follow-up and test;
- “bana örnek gönder” means prepare the complete preview only, not send;
- campaign/batch approval does not authorize sends;
- Turkish first-touch preserves the canonical HTML and only two placeholders may change;
- no commission percentage, no additional paragraphs and no unsupported European-sales guarantee;
- legal eligibility, IYS status and suppression must be checked for the exact recipient;
- no BCC, draft operations, alternate sender or provider-block bypass.

The canonical HTML was fetched and its source SHA verified: `fe5b498767e20565467ad04e9c43f55b5b431aab`.

## Current official compliance sources reviewed

- Official IYS FAQ confirms that the tacir/esnaf pre-consent exception is narrow. The exact electronic address must still be registered in IYS before sending and a rejection must be respected. IYS records distinguish individual/tacir recipient types. The same channel must provide easy and free rejection. [IYS FAQ](https://iys.org.tr/iys/sss)
- EDPB Guidelines 1/2024 Version 2.0 were adopted on 10 November 2026. Paragraphs 112–116 address ePrivacy restrictions and the narrow Article 13(2) customer soft-opt-in; paragraphs 117–120 set out case-by-case legitimate-interest, necessity and balancing; paragraph 121 covers direct-marketing objection. Where ePrivacy/national law requires consent, GDPR Article 6(1)(f) cannot be used as a workaround. [EDPB official guideline](https://www.edpb.europa.eu/documents/guideline/guidelines-12024-on-processing-of-personal-data-based-on-article-61f-gdpr_en)
- CJEU C-528/25 (19 November 2026) concerns unsolicited telephone calls, not an email-specific consent ruling. C-654/23 is a distinct, fact-specific email soft-opt-in case; it is not blanket permission for prospect lists. [C-528/25](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62025CJ0528) · [C-654/23](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62023CJ0654)
- EU/EEA recipient country, legal-person versus natural-person status and national implementation must be checked. Public email visibility or a B2B label alone is not consent or an exemption.

## Persisted learning

Four verified learning events:
1. `immutable_canonical_template_and_commercial_copy`
2. `turkiye_iys_exact_recipient_and_trader_exception`
3. `edpb_v2_eprivacy_and_legitimate_interest`
4. `cjeu_case_scope_no_email_overgeneralization`

Fourteen source records were added/refreshed, including canonical template, project skill, IYS official sources, EDPB v2.0, ePrivacy, GDPR, CJEU cases and Gmail API docs. Live expertise health refresh interval is 48 hours.

## Regression

`docs/evals/DRAGDROP_OUTREACH_REGRESSION.md` now contains 25 defined cases covering canonical template integrity, exact personalization, Gmail dedupe, suppression, IYS, EU recipient type, ePrivacy, EDPB v2.0, CJEU scope, exact single-use approval and post-send verification.

**These tests have not been executed against the actual runtime.** The current IYS FAQ and EDPB v2.0 official-source checks are PASS; candidate-level IYS checks, Gmail message/thread reads, campaign dedupe, runtime behavioral execution and independent MailQA are NOT RUN. No email was sent and no recipient eligibility is certified.

The agent is not promoted to `TASK_VERIFIED` or `PRODUCTION_VERIFIED`.
