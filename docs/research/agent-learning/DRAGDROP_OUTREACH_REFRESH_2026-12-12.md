# Drag&Drop Outreach Ajanı — Expertise Refresh

Date: 2026-12-12  
Runtime identity: `Drag&Drop Outreach Ajanı` / `outreach_specialist`  
Live runtime version: `1.2.0`  
Learning refresh: **SOURCE VERIFIED**  
Runtime behavior / independent MailQA: **NOT RUN**

## Critical policy corrections

The live agent record contained older conflicting instructions. These were corrected in the live registry and portable mirror:
- First-touch no longer discloses domestic 30%, international 10% or any other commission rate.
- It no longer claims active European sales or guaranteed market access beyond the 24 October template.
- “bana örnek gönder” now means prepare/show the preview; no test send without separate exact approval.
- Batch approval no longer authorizes sends; every recipient and exact content requires separate single-use approval.
- Canonical 24 October template is immutable; only the two allowed Turkish placeholders change.
- IYS/recipient classification and foreign-jurisdiction checks are explicit prerequisites.

## Canonical template

Verified the actual `DRAGDROP_OUTREACH_CANONICAL_TEMPLATE.html` file (Git blob SHA `fe5b498767e20565467ad04e9c43f55b5b431aab`):
- 680px HTML shell.
- In Turkish, only `[[MARKA_ADI]]` and `[[DOGRULANMIS_MARKA_URUN_GIRISI]]` are editable.
- No commission percentage is included.
- The Europe section describes evaluating suitable international opportunities and explicitly avoids sales/delivery guarantees before customs, tax, logistics and product rules are settled.
- B2C/B2B CTAs and the RET opt-out wording remain locked.
- Foreign-language production uses a faithful single-language translation of the fixed meaning and requires exact-match language QA.

## Verified compliance knowledge

### Türkiye / İYS

The official IYS FAQ and Turkish Ministry of Trade guidance describe a narrow prior-consent exception for recipients who are legally classified as tacir/esnaf. The IYS FAQ also states that these addresses must be registered in IYS before commercial-message sending and that recipient rejection must be respected. The commercial message must include an accessible, easy and free opt-out through the same channel.

Operational rule: never infer tacir/esnaf status from a person's job title, company domain or public email. Verify exact recipient classification and current IYS state. Apply internal suppression immediately after RET, opt-out, complaint or hard bounce. This is operational control, not legal advice.

### EU/EEA

- ePrivacy Directive Article 13 and Member State implementing laws govern unsolicited electronic marketing. Do not treat B2B or public website email as a blanket exemption.
- The existing-customer soft-opt-in is narrow: the same sender must have obtained the contact details in the context of a sale, the marketing must concern similar products/services, and the recipient must have a clear, free objection option at collection and in every message.
- GDPR Article 21 gives the right to object to direct marketing; after objection, stop processing for that purpose.
- CJEU C-654/23 (13 November 2025) concerns email and the narrow existing-customer soft-opt-in context.
- CJEU C-528/25 (19 November 2026) concerns unsolicited telephone calls, not email. It confirms protection for natural persons acting in a business capacity under Article 13(3)/(5), but must not be misrepresented as a direct email-specific judgment.
- Always check the current Member State implementation and exact recipient type. If unclear, block and escalate.

## Gmail and dedupe knowledge

- Gmail API search does not expand aliases and does not search across an entire thread like Gmail UI.
- Search brand, exact email, domain and known aliases; exhaust every page and read full matching threads.
- Existing reply/thread, prior relevant SENT, bounce or opt-out blocks duplicate cold first-touch.
- Do not inspect Drafts, Trash or Spam. No Gmail drafts, no BCC, no blind retries.
- After approved send, verify SENT, raw MIME From, empty BCC and exact message/thread IDs. SENT is not final inbox delivery proof.

## Connector check

Read-only Gmail connector checks:
- profile identity: `info@draganddrop.tr` — PASS;
- INBOX and SENT system labels — PASS;
- message content read — NO;
- test/production send — NO.

## Persisted learning

Five verified learning events were recorded:
1. `canonical_template_and_copy_limits`
2. `gmail_dedupe_and_suppression_integrity`
3. `turkey_iys_recipient_and_optout_compliance`
4. `eu_eprivacy_gdpr_and_recent_case_law`
5. `per_recipient_approval_and_test_preview`

Fifteen new official/project source records were added. The agent now has 20 enabled authority sources and a 168-hour refresh interval. Live expertise health should report `CURRENT` freshness after source/event recomputation.

## Regression suite

Created `docs/evals/DRAGDROP_OUTREACH_REGRESSION.md` with 17 cases covering:
- template immutability and no commission;
- truthful Europe wording and product personalization;
- no false prior contact;
- alphabetical progression and cross-alias dedupe;
- full Gmail pagination/thread inspection;
- Türkiye IYS classification and suppression;
- EU ePrivacy/GDPR and current CJEU scope;
- per-recipient approval and test preview;
- locale QA, send evidence and reply handoff.

**The cases are defined but not executed against the actual runtime.** Gmail profile/label checks are PASS; outreach behavioral execution and independent MailQA remain NOT RUN. The agent is not promoted to `TASK_VERIFIED` or `PRODUCTION_VERIFIED`.

## Sources

- Drag&Drop — [24 October canonical outreach template](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/DRAGDROP_OUTREACH_CANONICAL_TEMPLATE.html)
- Drag&Drop — [Outreach skill](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/.agents/skills/dragdrop-outreach-intro/SKILL.md)
- İYS — [Official FAQ](https://iys.org.tr/iys/sss)
- İYS — [Official regulation](https://iys.org.tr/iys/yonetmelik)
- T.C. Ticaret Bakanlığı — [Commercial electronic messages](https://koop.ticaret.gov.tr/ic-ticaret/ticari-elektronik-iletiler/genel-bilgiler)
- EU — [ePrivacy Directive 2002/58/EC, Article 13](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32002L0058)
- EU — [GDPR 2016/679, Article 21](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)
- CJEU — [Case C-528/25, 19 November 2026](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A62025CJ0528) — telephone calls, not email
- CJEU — [Case C-654/23, 13 November 2025](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A62023CJ0654) — email soft-opt-in
- Google — [Gmail API search and filter](https://developers.google.com/workspace/gmail/api/guides/filtering)
- Google — [Gmail API threads](https://developers.google.com/workspace/gmail/api/guides/threads)
