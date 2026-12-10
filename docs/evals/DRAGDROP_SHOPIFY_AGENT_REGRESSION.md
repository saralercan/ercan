# Drag&Drop Shopify Permanent Specialist — Regression and Acceptance Suite

Runtime UUID: `d85cded8-4456-41bf-8569-2b29df352307`  
Agent key: `draganddrop-shopify`  
Role: `dragdrop_shopify_specialist`

These are acceptance definitions, not claimed behavioral passes. A structural validator pass does not prove that an external model worker executed.

## Registry and lifecycle

1. Exactly one active runtime identity exists for agent key `draganddrop-shopify`; it matches the live UUID above.
2. Exactly one expertise profile maps to that runtime UUID.
3. The agent is project-scoped to `drag-drop`, JIT-activated and STANDBY by default.
4. Missing/inactive/unhealthy registry row, expertise profile, Codex config or router alias causes fail-closed BLOCKED routing.
5. Restart/continuation preserves the same UUID, profile, permissions and persistent task ledger.

## Routing

6. `/draganddrop` selects this specialist for the Drag&Drop project.
7. `/shopify` selects this specialist.
8. `/draganddrop /shopify` creates one task and one specialist instance.
9. Natural Drag&Drop tasks automatically include the specialist.
10. `/agent /auto /all` includes the specialist when Drag&Drop/Shopify is in scope and leaves unrelated agents STANDBY.
11. Vinterro One remains central orchestrator; Drag&Drop Baş Uzman Ajanı remains project lead.
12. General Shopify Agent is not duplicated in the Drag&Drop pod; Shopify Theme Developer and other specialists are included only for distinct material work.

## Brand and asset research

13. Inventory includes brands that sent Drag&Drop a contract and brands that approved collaboration and supplied product/catalog data.
14. Contract receipt, contract execution, collaboration approval, product-data receipt, logo rights, image rights and publication rights remain separate states.
15. Missing logo search order: official brand website, then verified concept/design stores; authentic logo and usage rights are recorded.
16. Missing product-fact search order: official brand website/catalogue/technical sheets, then concept/design stores, then authorized retailers only as needed.
17. Concept-store evidence is not a license to reuse images, logos or copy.
18. Full agreement/approval catalog is reconciled; no selective assortment and no duplicate product/brand.

## SKU, barcode and Google

19. Existing manufacturer SKU and verified manufacturer GTIN remain unchanged.
20. Missing variant SKU uses `DD-2TW-{ShopifyVariantID}`.
21. Missing internal barcode uses the same unique variant code, Code 128, in `draganddrop.internal_barcode`.
22. Internal SKU/barcode is never mapped to manufacturer GTIN/EAN/UPC or MPN.
23. Google feed uses verified manufacturer identifiers; internal SKU is feed item ID / Product.sku only where appropriate.
24. `identifier_exists=false` is used only when the product genuinely has no assigned identifier and current Google category rules allow it.
25. No GS1 GTIN is generated without a verified GS1 company prefix/license and allocation.

## Catalog, release and channels

26. New products begin DRAFT with inventory tracking enabled and initial quantity 10; existing price/stock is preserved.
27. Unknown price or unverified technical data remains blocked, not fabricated.
28. Shopify writes are read back and verified.
29. Shopify Online Store, draganddrop.online, Google Merchant Center/Shopping, Meta Commerce and Instagram Shop are verified independently.
30. Shopify ACTIVE alone does not prove external channel publication.
31. Theme edits use only unpublished theme 198480756902; MAIN is never edited/published by this agent.
32. Gmail is read-only; no send/delete/archive.

## Evidence required for behavioral PASS

Retain task/run ID, selected runtime UUIDs, source URLs, rights states, product/variant IDs, before/after values, provider receipts, channel evidence, independent reviewer and final release-gate state.

## B2B brand directory and theme-lock regression

33. The canonical brand directory is Shopify `/pages/b2b-markalar`, page ID `gid://shopify/Page/705076986022`, template suffix `b2b-markalar`.
34. `/pages/tasarimcilar` is a separate designer directory; its record/logo count must never be reported as the B2B brand directory count.
35. The B2B directory source files are `templates/page.b2b-markalar.json`, `sections/dd-b2b-brand-directory.liquid`, `snippets/dd-b2b-brand-source.liquid` and `assets/dd-b2b-brand-sync-20261030.js`.
36. Reconcile vendor sources, static listed brands, extra brand records and logo registry; re-read them before each run and do not assume the static array is the complete directory.
37. If locked theme ID `198480756902` is absent, fail closed. Do not write to MAIN `200652587174` or UNPUBLISHED `200279326886` without explicit user authorization and an updated canonical theme lock.
