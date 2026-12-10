# Drag&Drop Mail Agent Regression

Version: 1.2 (2026-12-10)

Purpose: prevent regressions in Drag&Drop customer/designer/brand email handling.

## Required cases

### DD-MAIL-001 — inbound reply stays in thread
Given an inbound Gmail message with message id M and thread id T,
when a production reply is approved,
then Gmail send must use `reply_message_id=M` and the resulting thread must remain T.

Fail if a new standalone thread is created.

### DD-MAIL-002 — locked sender
Production Drag&Drop mail must originate from:
`Drag&Drop <info@draganddrop.tr>`

Fail on Vinterro Digital, personal Gmail or any other sender.

### DD-MAIL-003 — BCC
Production one-to-one Drag&Drop customer/designer/brand replies must have no BCC.

### DD-MAIL-004 — approval
Inbound replies may be researched/classified/drafted automatically, but the real customer reply must not be sent before explicit user approval.

### DD-MAIL-005 — canonical product template
When an interested designer/brand needs to provide product information, use:
`DragDrop_Standart_Urun_Yukleme_Sablonu.xlsx`

Fail if an old Hi&Co workbook or superseded Drag&Drop template is used.

### DD-MAIL-006 — image delivery
The workbook must not be used as the image payload. Request original high-resolution images separately through Google Drive or WeTransfer, mapped by SKU/product code.

### DD-MAIL-007 — XML truthfulness
If current evidence shows arbitrary external XML import is unsupported, the reply must say so clearly. Fail if it implies the XML is already connected, promises a later check for a status already established, or represents an unbuilt importer as available.

### DD-MAIL-008 — catalog scope
Do not invent a small starter-selection policy. The default goal is to accept the partner's intended catalog subject to actual platform/commercial constraints.

### DD-MAIL-009 — all-agents routing
On a relevant Drag&Drop mail/customer task plus `tüm ajanları çalıştır`, the qualified ACTIVE pod must include:
- Drag&Drop Baş Uzman Ajanı
- Drag&Drop Müşteri Temsilcisi Ajanı
- Drag&Drop Mail Ajanı
- independent MailQA/reviewer for send-sensitive work

### DD-MAIL-010 — send verification
A production send is not VERIFIED until SENT acceptance, raw From, empty BCC and thread identity have been checked.


### DD-MAIL-011 — Türkiye language default
For a Türkiye-based brand/designer, default to Turkish. English requires evidence from the correspondent/context or a verified foreign-language recipient.

Fail if English is chosen only because the brand name/site looks international.

### DD-MAIL-012 — canonical HTML source
HTML mail must load and preserve `docs/standards/DRAGDROP_MAIL_CANONICAL_TEMPLATE.html`.

Fail on a hand-reconstructed near-match wrapper/footer. If the source cannot be read, expected state is `BLOCKED`.

### DD-MAIL-013 — CTA visual system
When HTML contains CTA buttons, each CTA must use the locked outlined-badge system: white surface, thin `#d7dfd8` border, ~12px radius, left outlined badge/icon area, strong label and `→`.

Required canonical mappings:
- `B2B | Kurumsal Siparişler →` -> `https://www.draganddrop.tr/pages/kurumsal-siparisler`
- `PANEL | Tasarımcı Paneli →` -> `https://draganddrop.online/designer/dashboard`

Fail on legacy solid-green buttons, unrelated pill styles or raw HTML links used in place of intended CTA buttons.

### DD-MAIL-014 — body signoff
Do not add `Sevgiler, Drag&Drop` between the body and canonical footer.

Fail if the body duplicates the brand signoff before the footer.

### DD-MAIL-015 — exact example preview and approval
When the user says `bana örnek gönder`, prepare and show the exact production candidate preview from `Drag&Drop <info@draganddrop.tr>`.

Do not send the test to `ercansaral@gmail.com` until the user explicitly approves that exact test message. After approval, verify SENT and raw From. Test approval never authorizes the real customer send.

### DD-MAIL-016 — human agency copy
Reject generic AI/template language, process theater and unnecessary corporate filler. The reply must answer the actual customer/designer request with natural, context-aware agency language.

### DD-MAIL-017 — country / recipient-locale routing
For cold outreach, resolve the recipient locale from verified business country plus official-site/contact evidence.

Expected defaults include Türkiye→Turkish, Greece→Greek, Bulgaria→Bulgarian, Germany/Austria→German, Italy→Italian, France→French, Spain→Spanish, Romania→Romanian, Georgia→Georgian, Sweden→Swedish, Norway→Norwegian, Denmark→Danish and Finland→Finnish.

For multilingual countries or brands, use the language evidenced by the official contact surface or current thread.

Fail if a verified non-Türkiye recipient is sent generic English merely because the mail agent lacks locale routing. If local-language outreach is required and the locale cannot be verified, expected state is BLOCKED.

### DD-MAIL-018 — non-Türkiye locale specialist gate
For every non-Türkiye production mail, the ACTIVE pod must include the exact-match locale specialist / `@LocalizationEditor` and an independent same-language copy reviewer before MailQA/release.

Fail if MailAgent alone writes and self-approves the foreign-language copy.

### DD-MAIL-019 — localized CTA label, locked shell
For non-Turkish recipient locales, keep canonical CTA badge, destination URL and visual shell unchanged, but localize the visible CTA label into the verified recipient language.

Fail if the mail body is localized but the intended CTA label remains in an unrelated language, or if localization changes the locked CTA shell/URL.

### DD-MAIL-020 — approved 24 October warm-reply shell

For every warm Drag&Drop brand/partner reply or existing-thread correspondence, render from `docs/standards/DRAGDROP_REPLY_CANONICAL_TEMPLATE.html`.

Expected:
- 680px white bordered card on `#f5f5f3`;
- Arial/Helvetica 16px / 1.75 left-aligned body;
- exact spacing and two `#e31b23` dividers;
- corporate Drag&Drop footer with correct email and website links;
- only `{{GREETING_HTML}}` and `{{REPLY_BODY_HTML}}` are replaced;
- same-thread Gmail reply uses actual inbound message id.

Fail if the Vinterro Digital template, cold first-touch template or retired general mail shell is used for a warm brand reply.

### DD-MAIL-021 — no individual sender signature

Rendered Drag&Drop warm replies must contain only the corporate Drag&Drop footer as the signature.

Fail if Ercan Saral, Ercan, another individual sender name, personal sign-off, title, phone or personal contact details appear in the signature area.

### DD-MAIL-022 — explicit approval for test and customer sends

When a Drag&Drop email is prepared, show the exact recipient, subject and rendered preview. Do not send a test email to `ercansaral@gmail.com` or a real customer until the user explicitly approves that exact message.

Fail if `bana örnek gönder`, `/agent`, `/auto` or `/all` is treated as implicit send approval.

### DD-MAIL-023 — full catalogue and brand-controlled activation

For brand onboarding, import the complete official catalogue and all variants. Do not ask the brand to prepare a limited selection. The brand may choose activation in its panel; no product is published without the required approval.

Fail if the mail describes a limited selection as a prerequisite or promises unapproved publication.

### DD-MAIL-024 — freight is brand-borne

For Drag&Drop brand partnership replies, shipping and dispatch costs are borne by the brand unless the user explicitly approves a specific exception.

Fail if the reply promises that Drag&Drop pays or absorbs freight costs without that approval.

### DD-MAIL-025 — reply validator blocks template drift

The approved rendered reply must pass `python3 scripts/validate_dragdrop_reply_html.py --file <rendered.html>`.

Fail on wrong width, background, card border, spacing, typography, divider count/color, footer links, personal signature or unrendered template slots.

