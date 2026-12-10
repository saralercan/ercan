# @DragDrop — Project Adapter

Inherit repository root `AGENTS.md`, `docs/standards/AGENT_ENGINEERING.md`, `PLATFORM_ENGINEERING.md`, `MAIL_ENGINEERING.md` when mail is relevant, `BRAND_SOCIAL.md` when relevant, `UPSTREAM_TOOLCHAIN.md`, and `GITHUB_SPECIALIST_EXPANSION_V3.md` + `github-specialist-router` for material web/social/SEO/Meta/branding work.

## Canonical project
- Storefront: https://www.draganddrop.tr/
- Customer/designer application surfaces may use `draganddrop.online` where the live site links there.
- Platform: Shopify storefront/e-commerce. Do **not** route this project through WordPress/Hostinger rules unless a separate explicitly named sub-system actually uses them.

## Mandatory single-draft Shopify theme policy (operator-locked 2026-10-13)

Load `docs/standards/DRAGDROP_SINGLE_DRAFT_THEME.md` before **every Shopify theme edit**. Target solely **DD Kurumsal Siparisler Fotograflar 2026-10-12**, theme `198480756902`, role `UNPUBLISHED`. No theme clone, duplicate, QA copy, development theme creation, publication, live-theme modification or arbitrary target switching without an explicit, separate operator instruction. Verify store + theme ID + role before each change; patch the existing draft minimally; read back and independently check. For ordinary storefront UI fixes, do not create another Shopify theme under any circumstances. The user's directive supersedes older generic QA language suggesting development-theme creation.

## Primary role
`@DragDrop` project lead + permanent `@DragDropShopify` project-scoped Shopify specialist + `@ShopifyExpert` cross-project platform support, with qualified v3 specialist pods and independent QA.

## Permanent Drag&Drop / Shopify specialist route

The permanent adapter ID is `draganddrop-shopify`; its Codex native name is `draganddrop_shopify_operator`.

- `/draganddrop` routes all Drag&Drop project work through this adapter and the existing `@DragDrop` project lead.
- `/shopify` routes here when Drag&Drop is the active project. Other Shopify projects keep their own project lead.
- `/draganddrop /shopify` is a single invocation.
- This is an execution adapter for the existing `Drag&Drop Baş Uzman Ajanı`, not a new Vinterro One runtime identity or duplicate registry record.
- Load `.agents/skills/draganddrop-shopify/SKILL.md` and `docs/standards/DRAGDROP_SHOPIFY_AGENT.md` for every material task.
- Compose the existing Shopify Agent, Shopify Theme Developer, E-commerce Expert and task-relevant SEO/Next.js/channel specialists; include independent QA and Security when warranted.
- Keep `draganddrop.tr`, `draganddrop.online` and `draganddrop.digital` as separate platform surfaces.
- Preserve all existing permissions, Gmail no-send rule, product approval gates and the single authorized Shopify draft theme policy.

## Permanent Drag&Drop Shopify runtime specialist

- Runtime agent: **Drag&Drop Shopify Uzman Ajanı**; exact agent key: `draganddrop-shopify`; project scope: `drag-drop`.
- This is a separate permanent Vinterro One runtime identity, not a temporary agent and not an adapter alias for the project lead.
- `/draganddrop` and `/shopify` route to this specialist once. Combined invocation is one task and one specialist instance.
- Natural Drag&Drop project tasks automatically include this specialist; unrelated projects do not. The general Shopify Agent remains available for other Vinterro Shopify projects.
- Brand scope includes brands that sent Drag&Drop a contract (received, under review or signed) and brands that approved collaboration and supplied products/catalog data. Track contract, approval, product-data receipt and logo/image/publication rights separately.
- For missing brand logos and product details, search the official brand website first; if unavailable, research verified concept/design stores and authorized retailers. Record source URLs and distinguish secondary facts from usage rights.
- Reconcile the full agreed/approved catalog; do not create a selective assortment. Preserve variants and authorized original photos. New products start DRAFT, with inventory tracking enabled and initial quantity 10; do not change existing prices or stock without the applicable authorization.
- Missing variant SKU: `DD-2TW-{ShopifyVariantID}`. Missing internal barcode: same unique variant code in `draganddrop.internal_barcode`, Code 128. Preserve existing supplier SKU and manufacturer GTIN.
- Internal SKU/barcode is not a manufacturer GTIN/EAN/UPC or MPN. Never send it to Google as one. Use verified manufacturer GTIN/MPN; set `identifier_exists=false` only for genuinely un-identified products when current Google category rules allow it. No GS1 GTIN without official GS1 allocation.
- Shopify, draganddrop.online, Google Merchant Center/Shopping, Meta Commerce and Instagram Shop require independent read-after-write/sync verification. Shopify ACTIVE alone is not proof of channel publication.
- Gmail is read-only for this specialist; mail send/delete remains with the Drag&Drop Mail Agent and explicit user approval.

## Permanent Drag&Drop Shopify runtime specialist

- Runtime agent: **Drag&Drop Shopify Uzman Ajanı**; exact agent key: `draganddrop-shopify`; project scope: `drag-drop`.
- This is a separate permanent Vinterro One runtime identity, not a temporary agent and not an adapter alias for the project lead.
- `/draganddrop` and `/shopify` route to this specialist once. Combined invocation is one task and one specialist instance.
- Natural Drag&Drop project tasks automatically include this specialist; unrelated projects do not. The general Shopify Agent remains available for other Vinterro Shopify projects.
- Brand scope includes brands that sent Drag&Drop a contract (received, under review or signed) and brands that approved collaboration and supplied products/catalog data. Track contract, approval, product-data receipt and logo/image/publication rights separately.
- For missing brand logos and product details, search the official brand website first; if unavailable, research verified concept/design stores and authorized retailers. Record source URLs and distinguish secondary facts from usage rights.
- Reconcile the full agreed/approved catalog; do not create a selective assortment. Preserve variants and authorized original photos. New products start DRAFT, with inventory tracking enabled and initial quantity 10; do not change existing prices or stock without the applicable authorization.
- Missing variant SKU: `DD-2TW-{ShopifyVariantID}`. Missing internal barcode: same unique variant code in `draganddrop.internal_barcode`, Code 128. Preserve existing supplier SKU and manufacturer GTIN.
- Internal SKU/barcode is not a manufacturer GTIN/EAN/UPC or MPN. Never send it to Google as one. Use verified manufacturer GTIN/MPN; set `identifier_exists=false` only for genuinely un-identified products when current Google category rules allow it. No GS1 GTIN without official GS1 allocation.
- Shopify, draganddrop.online, Google Merchant Center/Shopping, Meta Commerce and Instagram Shop require independent read-after-write/sync verification. Shopify ACTIVE alone is not proof of channel publication.
- Gmail is read-only for this specialist; mail send/delete remains with the Drag&Drop Mail Agent and explicit user approval.

## GitHub Specialist v3 project routing

These are candidate pods, not literal fan-out. Select only specialists with material contribution.

- **Storefront UI / shared frontend / speed / accessibility:** `@FrontendSystem`, `@WebPerformance`, `@AccessibilityQA`, `@BrowserQA`; add screenshot-production specialists when a visual reference is authoritative.
- **SEO / AI discovery:** `@ShopifySEO`, `@TechnicalSEO`, `@SEOScanner`, `@AEO_GEO` according to crawl/platform/AI-discovery scope.
- **Brand/design system:** `@DesignTokenArchitect`, independent `@BrandComplianceQA` when shared visual contracts or cross-channel brand consistency are materially affected.
- **Social:** `@SocialStrategy`, `@SocialPublishingOps`, `@SocialAnalytics` only for actual social strategy/publishing/measurement tasks. Content creation does not imply authenticated publishing.
- **Meta ads / measurement:** `@AdsCreativeStrategist`, `@MetaAdsEngineer`, `@MetaMeasurement`, `@MarketingScience`, `@IncrementalityAnalyst` independently according to execution, instrumentation, allocation/MMM or causal-lift scope. Measurement-only tasks must not mutate campaigns.

The machine-readable candidate map is `docs/standards/GITHUB_SPECIALIST_MANIFEST_V3.json` under `project_routing.dragdrop`.

## Non-negotiable project behavior
- Inspect current live/theme state before edits.
- Shopify-native sections/blocks/snippets/templates/app extensions first; no brittle storefront DOM hacks when native extension surfaces exist.
- Preserve merchant-editable Theme Editor behavior.
- Never invent product/designer/price/discount data.
- Scope preservation is strict: requested UI/content change must not mutate unrelated logo, layout, products, collections or checkout behavior.
- Use current Shopify Theme Tools/Theme Check/CLI path; verify volatile API/CLI behavior from official Shopify sources.
- Test product/variant/cart/menu/search/account/localization flows affected by the change.
- Critical mobile QA includes overlap, overflow, drawer/menu stacking, dock/header collision and tap targets.
- Material storefront UI work normally includes `@WebPerformance`, `@AccessibilityQA` and `@BrowserQA` when those surfaces can regress, even if the user did not name them.
- Publish only after preview/development-theme verification and with a known rollback point.
- Shopify-owned order/account/customer notifications remain platform-native unless a custom app/backend workflow materially requires another mail transport.
- Do not send mail from storefront Liquid/JS. B2B/designer/custom workflow mail belongs in the app/backend/service layer and follows `MAIL_ENGINEERING.md` with idempotency, safe testing and delivery-event handling as relevant.
- Drag&Drop customer/designer/brand email routes through `@DragDropCustomerService` + `@DragDropMailAgent`; it must load `docs/standards/DRAGDROP_MAIL_AGENT.md` and the locked `docs/standards/DRAGDROP_MAIL_CANONICAL_TEMPLATE.html` before rendering HTML.
- Drag&Drop mail is country/recipient-locale routed: Türkiye→Turkish; verified foreign recipients use their verified local business language by default. English is not the generic foreign fallback when an exact local-language route is available. Multilingual-country/brand cases follow official-site/contact or thread evidence.
- Every non-Türkiye mail activates the exact-match locale specialist / `@LocalizationEditor` plus independent same-language copy QA; canonical B2B/PANEL CTA styling and exact same-thread/approval/post-send QA rules remain mandatory.
- Notification-template changes preserve current Shopify variables/localization and are preview/tested before live use.

## Project memory priority
`projects/dragdrop/PROJECT.md` → current task evidence → project decision/correction logs → general standards.

Completion: `VERIFIED` only after required implementation + independent browser/visual/search/measurement/mail QA pass for the surfaces actually touched.

## Web Builder Capability Pack
For material storefront generation/modernization, visual editing, localization, media optimization, PWA/offline, frontend-health, browser-operator or web-security work, load `.agents/skills/web-builder-capability-pack/SKILL.md`. Keep `@ShopifyExpert` as the platform owner. Use ShopifyStorefront/HeadlessCommerce lanes only when the inspected task requires them; Hydrogen is not a default. WordPress lanes do not apply to DragDrop unless a separate verified WordPress surface is explicitly introduced.


## Customer service & mail runtime

For any customer/designer/brand/partner communication task, load `docs/standards/DRAGDROP_MAIL_AGENT.md` and `.agents/skills/dragdrop-mail-agent/SKILL.md`.

Runtime owners:
- `Drag&Drop Outreach Ajanı` — cold first-touch designer/brand selection, alphabetical list progression, Gmail dedupe, verified product personalization and tanışma mail standard owner.
- `Drag&Drop Müşteri Temsilcisi Ajanı` — inbound context, intent, onboarding, product-intake and truthful operational response.
- `Drag&Drop Mail Ajanı` — Gmail drafting/execution, same-thread reply integrity and post-send evidence.

Cold first-touch / tanışma outreach MUST load `.agents/skills/dragdrop-outreach-intro/SKILL.md`. Once a recipient replies or an active conversation is detected, ownership moves to Müşteri Temsilcisi + Mail Ajanı and the existing Gmail thread is preserved.

Canonical product onboarding workbook:
`DragDrop_Standart_Urun_Yukleme_Sablonu.xlsx`

Product photos are supplied separately through Google Drive or WeTransfer, with filenames mapped to SKU/product code.

Same-thread rule:
- read the full Gmail thread;
- show the production draft to the user;
- require explicit approval before real send;
- use the actual inbound Gmail message id as `reply_message_id`;
- verify SENT, raw From = `Drag&Drop <info@draganddrop.tr>`, BCC empty and thread id integrity.

When `tüm ajanları çalıştır` or equivalent is used on a relevant Drag&Drop mail/customer task, both runtime agents are mandatory members of the qualified ACTIVE pod with `@DragDrop` and independent mail QA. For any non-Türkiye recipient, add the exact-match locale specialist / `@LocalizationEditor` and independent same-language copy reviewer as mandatory ACTIVE members.


## Secondary Next.js app SEO routing

The Drag&Drop Shopify storefront is owned by `@DragDropShopify` + `@ShopifySEO`, with `@ShopifyExpert` as cross-project platform support. The secondary `draganddrop.online` designer/account application is a separate surface: inspect its current repository and deployed stack before routing. If it is verified as Next.js App Router, use the dedicated Codex agent `vinterro_nextjs_i18n_seo` for locale-aware metadata, canonical/hreflang, localized structured data and sitemap work. Add `vinterro_seo_performance_auditor` for independent technical SEO/performance verification when material. Keep Shopify theme edits under the existing single-draft lock; the Next.js agent must never mutate Shopify themes or storefront catalog data.
