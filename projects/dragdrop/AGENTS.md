# @DragDrop — Project Adapter

Inherit repository root `AGENTS.md`, `docs/standards/AGENT_ENGINEERING.md`, `PLATFORM_ENGINEERING.md`, `MAIL_ENGINEERING.md` when mail is relevant, `BRAND_SOCIAL.md` when relevant, `UPSTREAM_TOOLCHAIN.md`, and `GITHUB_SPECIALIST_EXPANSION_V3.md` + `github-specialist-router` for material web/social/SEO/Meta/branding work.

## Canonical project
- Storefront: https://www.draganddrop.tr/
- Customer/designer application surfaces may use `draganddrop.online` where the live site links there.
- Platform: Shopify storefront/e-commerce. Do **not** route this project through WordPress/Hostinger rules unless a separate explicitly named sub-system actually uses them.

## Mandatory single-draft Shopify theme policy (operator-locked 2026-10-13)

Load `docs/standards/DRAGDROP_SINGLE_DRAFT_THEME.md` before **every Shopify theme edit**. Target solely **DD Kurumsal Siparisler Fotograflar 2026-10-12**, theme `198480756902`, role `UNPUBLISHED`. No theme clone, duplicate, QA copy, development theme creation, publication, live-theme modification or arbitrary target switching without an explicit, separate operator instruction. Verify store + theme ID + role before each change; patch the existing draft minimally; read back and independently check. For ordinary storefront UI fixes, do not create another Shopify theme under any circumstances. The user's directive supersedes older generic QA language suggesting development-theme creation.

## Primary role
`@DragDrop` project owner + `@ShopifyExpert` platform owner with qualified v3 specialist pods and independent QA.

## Permanent Drag&Drop / Shopify core specialist route

Stable runtime ID: `draganddrop-shopify`; display name `Drag&Drop Shopify Permanent Specialist`; Codex native name `draganddrop_shopify_operator`.

- `/draganddrop` and `/shopify` always route to this distinct permanent runtime specialist; combined command is one task and one invocation.
- Automatically include it for materially relevant Drag&Drop/Shopify work and `/agent /auto /all`; unrelated tasks remain STANDBY.
- Existing `Drag&Drop Baş Uzman Ajanı` remains project lead; Vinterro One remains central orchestrator.
- Verify live registry status, expertise profile, sources, Codex role and aliases; missing/disabled/broken agent is a lifecycle blocker.
- Load `.agents/skills/draganddrop-shopify/SKILL.md` and `docs/standards/DRAGDROP_SHOPIFY_AGENT.md`.
- Coordinate Shopify Agent, Shopify Theme Developer, E-commerce Expert, mail/brand, SEO, Next.js, Neon and independent QA/Security specialists only when materially relevant.
- Follow brand-stage/rights, full-catalog, official-brand-site-then-concept-store research, internal SKU/Code128 versus GTIN, channel verification and persistent task-run rules.
- Keep all three project surfaces separate. Shopify-only specialists have no Gmail write authority; customer/brand email uses the dedicated Mail Agent with INBOX/SENT-only review and per-message approval before sending. Preserve publication gates and the single authorized Shopify draft theme.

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
- Drag&Drop customer/designer/brand email routes through `@DragDropCustomerService` + `@DragDropMailAgent`; `/mail` in Drag&Drop context resolves to this existing route. Load `.agents/skills/dragdrop-mail-agent/SKILL.md`, `docs/standards/DRAGDROP_MAIL_AGENT.md` and the message-type-specific canonical HTML: `DRAGDROP_REPLY_CANONICAL_TEMPLATE.html` for warm/existing-thread replies, `DRAGDROP_OUTREACH_CANONICAL_TEMPLATE.html` for cold first-touch only.
- Drag&Drop mail is country/recipient-locale routed: Türkiye→Turkish; verified foreign recipients use their verified local business language by default. English is not the generic foreign fallback when an exact local-language route is available. Multilingual-country/brand cases follow official-site/contact or thread evidence.
- Every non-Türkiye mail activates the exact-match locale specialist / `@LocalizationEditor` plus independent same-language copy QA; canonical B2B/PANEL CTA styling and exact same-thread/approval/post-send QA rules remain mandatory.
- Notification-template changes preserve current Shopify variables/localization and are preview/tested before live use.

## Project memory priority
`projects/dragdrop/PROJECT.md` → current task evidence → project decision/correction logs → general standards.

Completion: `VERIFIED` only after required implementation + independent browser/visual/search/measurement/mail QA pass for the surfaces actually touched.

## Web Builder Capability Pack
For material storefront generation/modernization, visual editing, localization, media optimization, PWA/offline, frontend-health, browser-operator or web-security work, load `.agents/skills/web-builder-capability-pack/SKILL.md`. Keep `@ShopifyExpert` as the platform owner. Use ShopifyStorefront/HeadlessCommerce lanes only when the inspected task requires them; Hydrogen is not a default. WordPress lanes do not apply to DragDrop unless a separate verified WordPress surface is explicitly introduced.


## Customer service & mail runtime

For any customer/designer/brand/partner communication task, load `docs/standards/DRAGDROP_MAIL_AGENT.md`, `docs/standards/DRAGDROP_CUSTOMER_SERVICE_AGENT.md`, `.agents/skills/dragdrop-mail-agent/SKILL.md` and `.agents/skills/dragdrop-customer-service/SKILL.md`.

Runtime owners:
- `Drag&Drop Outreach Ajanı` — cold first-touch designer/brand selection, alphabetical list progression, Gmail dedupe, verified product personalization and tanışma mail standard owner.
- `Drag&Drop Müşteri Temsilcisi Ajanı` — inbound context, intent, onboarding, product-intake and truthful operational response.
- `Drag&Drop Mail Ajanı` — chat-side reply preparation, direct same-thread Gmail send only after exact per-message approval, and post-send evidence.

Cold first-touch / tanışma outreach MUST load `.agents/skills/dragdrop-outreach-intro/SKILL.md`. Once a recipient replies or an active conversation is detected, ownership moves to Müşteri Temsilcisi + Mail Ajanı and the existing Gmail thread is preserved.

Canonical product onboarding workbook:
`DragDrop_Standart_Urun_Yukleme_Sablonu.xlsx`

Product photos are supplied separately through Google Drive or WeTransfer, with filenames mapped to SKU/product code.

Same-thread rule:
- inspect only Gmail INBOX and SENT for `info@draganddrop.tr`; never inspect or use Drafts as evidence;
- search both folders by brand, known addresses and domains, exhaust pagination, and read the complete thread;
- compare the chronological inbound and sent messages before deciding whether a reply is actually required; do not repeat an answer already sent;
- process one brand and one reply at a time; `/mail` and check/continue commands are read-only;
- show the exact recipient, subject and rendered HTML in chat; do not create a Gmail draft;
- require separate explicit approval for each exact recipient/message; approval never carries to the next brand;
- after approval, use the actual inbound Gmail message id as `reply_message_id` in the direct send action;
- verify SENT, raw From = `Drag&Drop <info@draganddrop.tr>`, BCC empty and thread id integrity; reconcile before any retry if the result is ambiguous.

When `tüm ajanları çalıştır` or equivalent is used on a relevant Drag&Drop mail/customer task, both runtime agents are mandatory members of the qualified ACTIVE pod with `@DragDrop` and independent mail QA. For any non-Türkiye recipient, add the exact-match locale specialist / `@LocalizationEditor` and independent same-language copy reviewer as mandatory ACTIVE members.


## Secondary Next.js app SEO routing

The Shopify storefront remains owned by `@ShopifyExpert` + `@ShopifySEO`. The secondary `draganddrop.online` designer/account application is a separate surface: inspect its current repository and deployed stack before routing. If it is verified as Next.js App Router, use the dedicated Codex agent `vinterro_nextjs_i18n_seo` for locale-aware metadata, canonical/hreflang, localized structured data and sitemap work. Add `vinterro_seo_performance_auditor` for independent technical SEO/performance verification when material. Keep Shopify theme edits under the existing single-draft lock; the Next.js agent must never mutate Shopify themes or storefront catalog data.
