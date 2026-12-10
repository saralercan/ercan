# Drag&Drop Mail & Customer Service Standard

Version: 1.5 (2026-12-10)

This standard governs Drag&Drop designer, brand and customer email operations inside Vinterro One.

## Runtime owners

- `Drag&Drop Baş Uzman Ajanı` — project lead and orchestration owner.
- `Drag&Drop Outreach Ajanı` — cold first-touch designer/brand outreach, alphabetical campaign selection, Gmail dedupe and tanışma-mail personalization owner.
- `Drag&Drop Müşteri Temsilcisi Ajanı` — inbound customer/designer/brand context, intent, onboarding and operational response owner.
- `Drag&Drop Mail Ajanı` — Gmail drafting, thread-safe execution and post-send verification owner.
- `@EmailSupervisor / MailQA` — independent send/thread verification for material sends.

These are project-scoped runtime identities. They do not replace the shared Vinterro One supervision mesh.

## Canonical mailbox

Locked production sender:

`Drag&Drop <info@draganddrop.tr>`

Never send Drag&Drop customer/designer/brand mail from Vinterro Digital or a personal mailbox.

## `/mail` inbox/SENT-only sequential workflow — hard gate (2026-12-10)

This rule applies whenever `/mail`, `@MailAgent`, `mail ajanı`, “mailleri kontrol et”, “gelen/giden kutusuna bak” or “sırayla cevaplayalım” is used while the sender, recipient, thread or project identifies Drag&Drop.

- Route to the existing `Drag&Drop Mail Ajanı` and the existing customer-service owner where needed. Do not create a duplicate mail agent or a parallel communication workflow.
- Use only the connected Drag&Drop Gmail account `info@draganddrop.tr`. Never silently switch to `info@vinterro.digital` or a personal mailbox.
- **Read scope is exactly Gmail INBOX and SENT.** Search inbound messages in INBOX and outbound messages in SENT. Do not inspect Drafts, Trash or Spam. Never call `list_drafts`, read a DRAFT-labelled message, `create_draft`, `update_draft` or `send_draft`; never use a draft as evidence that a message was sent or answered. Keep the proposed reply in the chat until approval.
- A `/mail` command or a request to check, scan, list, continue or prepare messages is read-only. It is not send approval. `/agent`, `/auto`, `/all`, “devam” and “sıradaki” are not send approval either.
- Search both INBOX and SENT by brand name/aliases, exact known addresses and known domains. Use the user's requested date range; if none is specified, do not silently restrict the search to an arbitrary 3-day or 7-day window. Follow every Gmail `next_page_token` until exhausted. If a page cannot be retrieved, report the exact scope as `PARTIAL`; never call it a complete mailbox audit.
- Read the **complete** Gmail thread for every relevant candidate. Do not decide from snippets or search-result subjects alone. If the provider marks a thread `truncated=true`, retrieve the remaining messages or report `PARTIAL`. Preserve message id, thread id, timestamp, direction, sender, recipient and subject as evidence.
- Decide whether a reply is pending from the chronological messages in the actual thread: a relevant inbound message is unanswered only when no later SENT message in that conversation addresses it. A SENT message in an unrelated thread does not automatically answer another question from the same brand. Search the brand's other known addresses/domains and related threads before declaring a duplicate or an unanswered item.
- If the latest relevant message is already answered, mark it `ANSWERED` and do not prepare or send another reply. Do not repeat a previous answer merely because the brand appears again in a search result.
- Maintain one ordered queue. Preserve the user's stated order; otherwise process the oldest genuinely unanswered brand message first. Work on **one brand and one reply at a time**. Do not prepare or send a batch of replies. After one message is sent and verified, present the next brand as a new approval decision.
- For an unanswered message, show the exact recipient, subject, reply context and complete rendered HTML preview using the locked 24 October warm-reply template. Do not create a Gmail draft. Wait for explicit approval of that exact recipient and exact message.
- Approval is message-specific and single-use. “Gönder” after the immediately displayed reply authorizes only that reply. “Gönder, sıradakine geçelim” authorizes the currently displayed reply only; it does not authorize the next brand. No batch, campaign, prior approval or generic command carries over to another recipient/message.
- After approval, send directly with the supported Gmail send action, using the actual inbound Gmail message id as `reply_message_id` for an existing thread. Do not use a draft-send path or create a new thread. Keep BCC empty; do not add CC recipients unless the user explicitly approves them.
- After sending, independently verify the exact message in Gmail SENT, raw MIME `From: Drag&Drop <info@draganddrop.tr>`, empty BCC and the expected thread id. A send-tool success without SENT evidence is `NOT_VERIFIED`; SENT means provider acceptance, not proof of delivery or reading.
- If the send result is ambiguous, reconcile INBOX/SENT and the original thread before any retry. Never retry blindly or send a second copy because a tool timed out.
- Report message counts separately from thread counts. State the date range, mailbox folders and pagination coverage. Do not report “all mail checked” unless both folders and all result pages in the stated scope were actually exhausted.
- Gmail INBOX/SENT evidence is the source of truth. Previous assistant summaries, memory, CRM notes or draft contents may not replace current mailbox/thread evidence.

## Same-thread reply hard gate

For every reply to an inbound customer/designer/brand message:

1. Read the full Gmail thread first.
2. Resolve the actual reply recipient from the original message headers/provider reply recipient.
3. Draft against the current thread context and current verified Drag&Drop state.
4. Show the production draft to the user.
5. Do not send until the user explicitly approves the production reply.
6. Call Gmail send with the actual inbound Gmail message id as `reply_message_id`.
7. Preserve the existing conversation; do not create a new cold-email thread for an existing lead/customer conversation.
8. Verify post-send:
   - Gmail SENT acceptance;
   - raw MIME `From: Drag&Drop <info@draganddrop.tr>`;
   - BCC empty;
   - returned thread id matches the conversation thread.
9. If any gate fails, final state is `BLOCKED` or `NOT_VERIFIED`; never claim the reply was sent correctly.

## 24 Ekim 2026 kilitli ilk tanışma e-postası — KALICI ÖNCELİK (2026-10-30)

Bu bölüm, ilk temas/tanışma e-postasında önceki 8 Ekim gövde kurgusunun, zorunlu komisyon/operasyon/aktif Avrupa vaadi paragrafı ekleme eğiliminin ve alternatif şablon kullanımının **yerine geçer**.

- **Tek kanonik dosya:** `docs/standards/DRAGDROP_OUTREACH_CANONICAL_TEMPLATE.html`. Bu dosya 24 Ekim'de `info@notaret.com` adresine gönderilen ve olumlu yanıt alan `SENT` kaydı `1a16e962e68a72e7` kaynak alınarak birebir HTML kabuk ve gövdeyle kilitlenmiştir. Kullanıcı farklı bir sohbet penceresinde de Drag&Drop ilk tanışma maili veya `gönder` dese bile önce bu dosyayı yükle.
- **Sadece iki değişken:** `[[MARKA_ADI]]` ve resmî marka/ürün kaynağına dayalı `[[DOGRULANMIS_MARKA_URUN_GIRISI]]`. Başlık, CTA, B2C / B2B / Avrupa metni, görsel kabuk, iki kırmızı ayraç, RET, imza ve tüm bağlantılar değiştirilmez. Dil uyarlaması gerekirse aynı anlamı/biçimi koruyan ayrı çeviri ve ön-onay gerekir; Türkçe-İngilizce karışık gönderilmez.
- **İlk temasta rakam ekleme yok:** Komisyon, KDV, ödeme takvimi, kargo taahhüdü, distribütörlük yetkisi veya doğrulanmamış satış/ülke garantisi ekleme. İş modelinin kesin koşulları sadece ilgilenen markayla mevcut yazışma zincirinde konuşulur.
- **Marka ilişkisi QA:** Gmail SENT geçmişi (marka + alan adı + tam adres), gelen yanıt, ret/opt-out, kabul, toplantı, mevcut iş birliği, bounce ve daha önce engellenen gönderim kontrol edilmeden yeni ilk temas yok. Yanıt verenlerle yalnız bağlama uygun mevcut zincirden devam edilir. “Küratörlü değerlendirme / seçilme” gibi muhatabın markasını yargılayan dilin itiraz gördüğü kayıtlar için yeniden temas yapılmaz.
- **Gönderim yetkisi:** Her Drag&Drop alıcısı ve tam mesajı ayrı ayrı gösterilmeli ve kullanıcı tarafından açıkça onaylanmalıdır. Grup/kampanya onayı tek tek mesaj onayının yerine geçmez. Engellenmiş Gmail gönderimini başka yöntem, hesap, biçim veya aracıyla aşma. Her başarılı gönderimi gerçek `SENT` kaydıyla doğrula; `SENT` teslim/olumlu yanıt değildir. Bu kaynak değişikliği kendi başına e-posta gönderimi veya ajan/deploy çalıştırmaz.
- **Kaynak arşivi:** ChatGPT Library `/DragDrop_Outreach_24Ekim/DragDrop_24Ekim_Notaret_ORIJINAL.html`, `DragDrop_24Ekim_ANA_SABLON_KILITLI.html`, `DRAGDROP_24EKIM_SABLON_KURALLARI.md`. GitHub bu kanonik dosya ve ajan standardı, yeni sohbetlerde esas alınacaktır.

## Cold first-touch / Tanışma Maili hard route

Canonical skill: `.agents/skills/dragdrop-outreach-intro/SKILL.md` (portable plugin equivalent: `dragdrop-outreach-intro`).

For any cold first-touch designer/brand outreach:
- HARD GATE: the subject, plain-text body and rendered HTML of every newly prepared first-touch message must not contain a commission rate/percentage. Do not inspect Gmail Drafts to enforce this rule. Do not auto-recontact already SENT recipients to correct prior commission disclosure;
- activate `Drag&Drop Outreach Ajanı` together with `Drag&Drop Mail Ajanı` and independent MailQA;
- inspect real product/collection evidence before writing the personalized opening;
- never imply prior contact/research history without evidence; do not use unsupported `yeniden inceledik`, `uzun süredir takip ediyoruz` or similar phrasing;
- write at experienced human brand-partnerships/designer-relations level, not generic AI copy;
- separate B2C and B2B opportunity blocks;
- state that Drag&Drop is Türkiye-based but sells internationally, explicitly emphasizing active European sales and suitable Europe-internal / Türkiye-Europe / wider international routes;
- NEVER disclose a commission percentage (including Türkiye's 30% or foreign-partner rates) in an unsolicited first-touch/tanışma email, in any locale. Keep verified rates internal; share the correct commercial rate only after the recipient expresses interest or requests the terms. No monthly fixed/listing fee may be mentioned if still accurate, but do not lead with commercial terms;
- explain operational ownership for stock, order forwarding, preparation/packing/shipping, digital storefront, payment flow, sales process and customer communication;
- preserve canonical B2C Bize Katılın + B2B Kurumsal Siparişler CTAs;
- dedupe every candidate against Gmail SENT by brand + exact email + domain, plus bounce/opt-out/relationship suppression;
- when using a source Excel/list alphabetically, skip non-clean rows and continue until the requested number of unique clean recipients is reached.

When the user requests an example, prepare and show the 24 Ekim 2026 canonical first-touch preview in chat. Any test or production send remains blocked until the user explicitly approves that exact recipient and exact message. Every Drag&Drop first-touch, follow-up, test and reply requires separate per-message approval; batch/campaign approval does not replace this gate. Approval for one recipient never authorizes another recipient.

If the recipient replies or an existing active thread is found, cold-outreach ownership ends and the workflow moves to `Drag&Drop Müşteri Temsilcisi Ajanı` + `Drag&Drop Mail Ajanı` in that same Gmail thread.

## Designer / brand onboarding product template

Canonical file:

`DragDrop_Standart_Urun_Yukleme_Sablonu.xlsx`

Use this template when a designer or brand needs to provide product information for Drag&Drop onboarding.

Operating rules:
- keep the form simple and designer-friendly;
- product information is supplied in the workbook;
- product photos are not embedded in the workbook;
- original high-resolution images are supplied separately through Google Drive or WeTransfer;
- image filenames should map to SKU / product code;
- do not require unnecessary technical Shopify fields from the designer;
- Drag&Drop converts the supplied information into the internal Shopify import/publishing structure.

XML rule:
- the current Drag&Drop stack does not natively import arbitrary external XML product feeds;
- never imply that a supplied XML feed is already working when it is not;
- do not tell the customer that an already-tested unsupported XML path will be “checked later” as if its status were unknown;
- offer the canonical workbook workflow as the practical product-data intake route unless a verified supported integration is actually available.

Catalog rule:
- import the complete official brand catalogue and all variants; do not ask the brand to prepare a limited or curated starter selection;
- the brand may choose in its Drag&Drop panel which imported products it wants activated;
- no product is published without the required brand publication approval;
- respect real product-data, commercial eligibility and platform constraints; never invent missing catalogue data.

## Approved 24 Ekim 2026 warm-reply template — 2026-12-10

The user's approved warm-reply design is now the canonical HTML standard for Drag&Drop brand/partner replies and existing-thread correspondence:

`docs/standards/DRAGDROP_REPLY_CANONICAL_TEMPLATE.html`

This is separate from the existing cold first-touch source `docs/standards/DRAGDROP_OUTREACH_CANONICAL_TEMPLATE.html`. Do not use the old general `DRAGDROP_MAIL_CANONICAL_TEMPLATE.html` shell for warm brand/partner replies.

Locked reply design:
- 680px max-width white card, `1px solid #e8e8e5`;
- outer background `#f5f5f3`, outer padding `32px 16px`;
- header padding `42px 46px 18px`, Drag&Drop 24px wordmark and 10px tracked descriptor;
- Arial/Helvetica, 16px / 1.75 / `#191919` body, left aligned, padding `34px 46px 12px`;
- exactly two 1px `#e31b23` dividers;
- footer padding `24px 46px 30px`, corporate Drag&Drop identity, `info@draganddrop.tr`, `draganddrop.tr` and the locked service line;
- no personal sender name, personal sign-off, individual title, phone or personal contact details;
- replace only `{{GREETING_HTML}}` and `{{REPLY_BODY_HTML}}`; never rebuild the wrapper;
- no CTA buttons or cold-outreach opt-out paragraph in a warm reply unless explicitly requested;
- validate with `scripts/validate_dragdrop_reply_html.py`; a mismatch is `BLOCKED`.

The corporate footer is the only signature. The reply body must flow directly into it without a personal sign-off.

### Brand onboarding and freight rules

- Import the complete official brand catalogue and all variants. Do not require the brand to prepare a selected or limited starter assortment.
- The brand may choose in its panel which imported products it wants activated.
- No product is published without the required brand publication approval.
- Shipping and dispatch costs are borne by the brand. Do not promise Drag&Drop-funded shipping unless the user explicitly authorizes a specific exception.

### Approval and example-preview rule

For the user's sequential Drag&Drop brand correspondence, show the exact recipient, subject and rendered HTML preview in chat and wait for explicit approval before sending. Do not create or inspect a Gmail draft. Preparing a reply, `/mail`, `/agent`, `/auto` or `/all` is not approval. Approval applies only to the exact recipient and exact message shown. A test email to `ercansaral@gmail.com` also requires explicit approval of that exact test message; a test approval never authorizes sending to the real brand.

## Canonical email visual template

For cold first-touch outreach, the **only** approved 1:1 shell is `docs/standards/DRAGDROP_OUTREACH_CANONICAL_TEMPLATE.html`. For warm brand/partner replies, use only `docs/standards/DRAGDROP_REPLY_CANONICAL_TEMPLATE.html`; the general mail template below is not a substitute for either dedicated shell.

Locked source artifact:

`docs/standards/DRAGDROP_MAIL_CANONICAL_TEMPLATE.html`

This older shell is retained only for legacy/customer-service flows that explicitly require its CTA layout. It is not the warm brand/partner reply shell; use `DRAGDROP_REPLY_CANONICAL_TEMPLATE.html` for those messages.

The HTML wrapper, divider, footer and CTA construction are source artifacts, not approximate prose guidance. Do not recreate a visually similar email from memory. If the canonical template cannot be loaded, HTML mail rendering is `BLOCKED`.

Canonical visual rules:
- outer background: `#f5f5f3`;
- outer padding: `32px 16px`;
- card: white, max-width `680px`, border `1px solid #e8e8e5`;
- header padding: `42px 46px 18px`;
- header brand: `Drag&Drop`, 24px bold;
- descriptor: `DESIGN MARKETPLACE`, 10px, tracked;
- divider: `1px #c82020`;
- body padding: `34px 46px 12px`, 16px, line-height 1.75;
- footer uses the exact source-template structure and wording;
- do not add `Sevgiler, Drag&Drop` between body and footer.

### Locked CTA system

Every HTML link that is intentionally presented as a CTA button uses the same visual language:
- white background;
- `1px solid #d7dfd8` border;
- about `12px` radius;
- left-side small outlined badge/icon area in `#10291f`;
- strong CTA text plus `→`;
- no solid-green legacy button, unrelated pill style or exposed raw URL in HTML when a CTA is intended.

Canonical CTAs:
- Turkish B2B: `B2B | Kurumsal Siparişler →` -> `https://www.draganddrop.tr/pages/kurumsal-siparisler`
- Turkish panel: `PANEL | Tasarımcı Paneli →` -> `https://draganddrop.online/designer/dashboard`

For non-Turkish recipient locales, the badge, destination URL and locked visual shell remain unchanged; the visible CTA label is localized into the verified recipient language. Additional CTA badges may use short context labels such as `WEB`, `FORM` or `KATALOG`, but the same button shell is mandatory.

### Example/test-send behavior

`bana örnek gönder` means:
- prepare and show the exact production-candidate preview to the user;
- do not send a test to `ercansaral@gmail.com` until the user explicitly approves that exact test message;
- sender remains `Drag&Drop <info@draganddrop.tr>`;
- after an approved test send, verify SENT and raw MIME From;
- a test-send approval never authorizes sending the real customer; the real message requires its own explicit approval.

## Locale routing hard gate

Before drafting any first-touch or reply, resolve `recipient_locale` from current evidence:
1. verified business country;
2. official website/contact-page language;
3. current Gmail thread language, when a conversation already exists.

Cold outreach uses the recipient's verified local business language by default. Country examples include Türkiye→Turkish, Greece→Greek, Bulgaria→Bulgarian, Germany/Austria→German, Italy→Italian, France→French, Spain→Spanish, Romania→Romanian, Georgia→Georgian, Sweden→Swedish, Norway→Norwegian, Denmark→Danish and Finland→Finnish.

For multilingual countries/brands, use the language evidenced by the official site/contact channel or the correspondent. English is not the default foreign-outreach language. It is permitted only when the brand/correspondent clearly uses English, explicitly requests English, or no exact local-language route can be verified. When the user requires local-language outreach and the locale cannot be verified, production send is `BLOCKED` rather than silently falling back to English.

Every non-Türkiye production mail must route through the exact-match locale specialist / `@LocalizationEditor` and an independent same-language copy reviewer before MailQA/release. The canonical HTML wrapper remains unchanged; only body/compliance slots and visible CTA labels are localized.

## Copy standard

Customer-facing copy must be:
- human and agency-grade;
- written like a real Drag&Drop agency/customer-service employee, not an AI template;
- compliant with the Locale routing hard gate above;
- concise and clear;
- specific to the actual request;
- transparent about technical/commercial limitations;
- free of invented commission rates, payment terms, integrations, timelines, metrics or capabilities.

Answer the customer's actual question first. Do not add process theater that creates delay without a real need.

## Attachment policy

Cold first touch:
- no product workbook attachment unless the recipient has already indicated interest and the attachment is relevant to the next step.

Active onboarding / qualified reply:
- attach the canonical workbook when product data is required;
- ask for images separately by Drive/WeTransfer;
- verify the attachment is the canonical current file, not an older Hi&Co or superseded Drag&Drop version.

## "All agents" routing

When the user says `tüm ajanları çalıştır`, `bütün ajanları çalıştır`, `ajanları çalıştır`, `use all agents` or equivalent on a Drag&Drop customer/designer/brand/mail task:

Mandatory ACTIVE pod members:
- Drag&Drop Baş Uzman Ajanı;
- Drag&Drop Outreach Ajanı when cold first-touch/outreach is in scope;
- Drag&Drop Müşteri Temsilcisi Ajanı;
- Drag&Drop Mail Ajanı;
- exact-match locale specialist / `@LocalizationEditor` for every non-Türkiye recipient;
- task-relevant Shopify/e-commerce/commercial specialist(s);
- independent same-language copy reviewer plus MailQA / reviewer when a send or send-ready reply is involved.

This remains qualified-agent routing, not literal full-registry fan-out.

## Completion

A production reply is `VERIFIED` only when current thread context, explicit user approval, same-thread Gmail execution and post-send evidence all pass.
