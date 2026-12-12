# Drag&Drop Müşteri Temsilcisi Ajanı — Expertise Refresh

Date: 2026-12-12  
Runtime identity: `Drag&Drop Müşteri Temsilcisi Ajanı` / `customer_service_specialist`  
Live runtime version: `1.2.0`  
Learning refresh: **SOURCE VERIFIED**  
Runtime behavior / independent QA: **NOT RUN**

## Scope and source inspection

Reviewed:
- `projects/dragdrop/AGENTS.md`
- `docs/standards/DRAGDROP_MAIL_AGENT.md` v1.5 (2026-12-10)
- the exact Library workbook `DragDrop_Standart_Urun_Yukleme_Sablonu.xlsx` (Library ID `libfile_e5f45c8ae28c8191a631b3957a840b05`)
- official Shopify Help Center and Admin GraphQL documentation
- official Gmail API documentation and RFC 5322

A read-only Shopify `store_info` check confirmed the connected store is Drag&Drop at `www.draganddrop.tr`, Basic plan, TRY currency, Türkiye, Europe/Istanbul UTC+03:00, contact `info@draganddrop.tr`. The linked Shopify connections resolved to the same store. No products, orders or customer records were read or changed.

## Exact workbook findings

The workbook has four tabs:
1. **Başla** — brand name, authorized contact, email, phone, website/Instagram.
2. **Ürünler** — one row per product/variant; SKU/product code, product name, short description, category, VAT-inclusive price, stock, color, size/measurement, material, weight (g), delivery time (business days), barcode.
3. **Görseller** — one Drive/WeTransfer link; do not embed images in Excel. Filenames begin with SKU/product code (e.g. `AE-001_01.jpg`). The workbook recommends at least three original high-resolution JPG/PNG photos per product; a white/simple background is suggested for the main image.
4. **Shopify CSV** — internal Drag&Drop conversion tab only. It is not a customer-facing form and must not be sent to brands as an intake instruction.

## Verified operational knowledge

### Onboarding and publication

- Current customer intake is the exact workbook plus separately shared original images.
- Arbitrary external XML product feeds are not natively imported by the current Drag&Drop stack.
- Request the complete official catalogue and all variants; do not ask for an arbitrary starter selection.
- Drag&Drop imports the permitted catalogue. The brand can choose in its panel which imported products to activate.
- No product is published without the required brand publication approval and verified product/image/logo rights.
- Shipping and dispatch costs are borne by the brand; no Drag&Drop-funded shipping promise without an explicitly authorized exception.

### Shopify product and variant truth

- Shopify product status and sales-channel publication are separate. Shopify Help Center says customers can buy only when status is Active or Unlisted **and** the product is published to the relevant channel.
- ProductVariant exposes variant-specific price, SKU, barcodes, inventory, media and availability. Verify the exact variant; do not generalize from the parent product.
- The ProductVariant docs currently show Admin GraphQL 2026-10 as latest.
- Shopify CSV import is an internal platform workflow, not the brand's intake form. Shopify warns imports cannot be cancelled after start; overwrite/blank-column behavior can change existing data, and changing option values can replace variant IDs.
- Shopify Fulfillment represents shipment activity and includes status, tracking info and events. An order or fulfillment-order record alone is not proof that the parcel shipped or was delivered.

### Inbound mail and response handoff

- Gmail API search does not expand aliases or search the whole thread. Search known addresses/aliases/domains, exhaust pagination and read the complete thread.
- Customer Service prepares reply text in chat only. Drag&Drop Mail Ajanı owns HTML rendering, direct Gmail send and post-send verification.
- Exact recipient/message approval is single-use. No Gmail drafts, no sending from this agent, no unverified commercial terms or operational promises.

## Persisted learning

Four verified learning events were recorded:
1. `designer_onboarding_workbook_and_permissions`
2. `product_status_channel_and_variant_truth`
3. `csv_import_and_fulfillment_evidence`
4. `inbound_thread_search_and_mail_handoff`

Eleven new project/official source records were added; the existing Gmail sending and error-handling sources were re-verified. Live expertise health reports 16 enabled authority sources, 4 verified learning events and `CURRENT` freshness with a 72-hour refresh interval.

## Regression suite

Created `docs/evals/DRAGDROP_CUSTOMER_SERVICE_REGRESSION.md` with 14 cases covering:
- full-thread intent;
- exact workbook tabs/fields;
- one row per variant;
- separate SKU-mapped photos;
- unsupported XML;
- full catalogue and brand activation;
- publication/channel availability;
- variant-specific facts;
- fulfillment/tracking truth;
- brand-borne shipping;
- contract/commercial terms;
- MailAgent handoff and exact approval;
- locale routing;
- untrusted email/file instructions.

**The cases are defined but not executed against the actual runtime.** Shopify store-info check is PASS; customer-service behavioral tests and independent QA remain NOT RUN. The agent is not promoted to `TASK_VERIFIED` or `PRODUCTION_VERIFIED`.
 
## Sources

- Drag&Drop — [Customer Service Specialist Standard](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/DRAGDROP_CUSTOMER_SERVICE_AGENT.md)
- Drag&Drop — [Mail & Customer Service Standard v1.5](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/DRAGDROP_MAIL_AGENT.md)
- Shopify — [Product status and availability](https://help.shopify.com/en/manual/products/product-status)
- Shopify — [Importing products with a CSV file](https://help.shopify.com/en/manual/products/import-export/import-products)
- Shopify — [ProductVariant, Admin GraphQL 2026-10](https://shopify.dev/docs/api/admin-graphql/latest/objects/ProductVariant)
- Shopify — [Fulfillment, Admin GraphQL](https://shopify.dev/docs/api/admin-graphql/latest/objects/fulfillment)
- Google — [Search and filter messages](https://developers.google.com/workspace/gmail/api/guides/filtering)
- Google — [Manage threads](https://developers.google.com/workspace/gmail/api/guides/threads)
- IETF — [RFC 5322](https://www.rfc-editor.org/rfc/rfc5322)
