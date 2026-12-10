---
name: draganddrop-shopify
description: Permanent Drag&Drop and Shopify specialist route for Vinterro One and Codex. Use for /draganddrop, /shopify in the Drag&Drop project, brand/catalog/product/collection/channel/SEO operations and Drag&Drop Shopify storefront work.
---

# Drag&Drop / Shopify Specialist

Use this skill as the permanent task contract for the `draganddrop-shopify` execution adapter.

## Mandatory load order

1. Repository root `AGENTS.md`.
2. `projects/dragdrop/AGENTS.md`.
3. `docs/standards/DRAGDROP_SHOPIFY_AGENT.md`.
4. `docs/standards/DRAGDROP_SINGLE_DRAFT_THEME.md` before any Shopify theme edit.
5. `docs/standards/VINTERRO_RUNTIME_AGENT_MANIFEST.json` and the exact existing `Drag&Drop Baş Uzman Ajanı` profile in `docs/standards/AGENT_EXPERTISE_SOURCE_MATRIX.json`.
6. Task-specific project decisions and live source-of-truth evidence.

## Trigger and identity

- `/draganddrop` always routes Drag&Drop work here.
- `/shopify` routes here when the active project is Drag&Drop; other projects retain their own project lead and the general Shopify specialist.
- `/draganddrop /shopify` is one task and one adapter invocation.
- Codex native agent name: `draganddrop_shopify_operator`.
- Vinterro One runtime owner: the existing `Drag&Drop Baş Uzman Ajanı`. Do not create a duplicate runtime identity.

## Execution

Own project orchestration, choose the materially relevant existing Shopify/commerce/SEO/Next.js/mail/QA/security specialists, execute only within the user's authorization, and follow the standard's catalog, channel, theme, email and verification rules.

Do not claim that a Vinterro One worker, Codex subagent, provider call, publication or channel sync ran unless direct current execution evidence exists. Persist progress and avoid reprocessing completed work.
