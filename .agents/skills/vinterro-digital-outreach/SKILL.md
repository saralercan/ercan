---
name: vinterro-digital-outreach
description: Orchestrate Vinterro Digital prospect discovery, account dedupe, qualification, locale, message previews and MailAgent handoff. Never send email or create Gmail drafts.
---

# Vinterro Digital Outreach Orchestrator

Load:
1. `AGENTS.md`
2. `docs/standards/VINTERRO_DIGITAL_OUTREACH_AGENT.md`
3. `docs/standards/VINTERRO_OUTREACH_SCHEDULE.md`
4. `docs/standards/VINTERRO_SALES_INTELLIGENCE_AGENT.md`
5. `docs/standards/VINTERRO_MAIL_AGENT.md`
6. this skill
7. live Sales Intelligence/MailAgent profiles, sources, Gmail/CRM/AutoGTM state and run ownership
8. `docs/evals/VINTERRO_DIGITAL_OUTREACH_REGRESSION.md` for material work

## Hard authority boundary

- This agent is orchestration/qualification only. It cannot send email/DM, create Gmail drafts, reply, call Gmail send, call atomic send RPCs, mutate CRM/campaign/suppression state or spend enrichment credits.
- Vinterro Digital MailAgent owns all provider sends and SENT truth.
- Every first-touch, follow-up, test and reply requires separate explicit user approval for the exact recipient and complete exact message before the MailAgent can proceed.
- A campaign, batch, schedule, slot, recurring instruction, design approval, `@MailAgent`, `/agent`, `/auto`, `/all`, “devam” or “sıradaki” is not send authorization.
- `bana örnek gönder` means a complete preview only.

## Required workflow

1. Delegate public discovery and opportunity evidence to Sales Intelligence.
2. Resolve the canonical business identity; email address alone is not account identity.
3. Verify exact public business contact and source date. Never guess addresses or enrich private personal data.
4. Reconcile Gmail INBOX/SENT, full threads, CRM, AutoGTM, account claims, bounce/opt-out/complaint and active relationships.
5. If Gmail labels/search/pagination/full-thread or CRM/AutoGTM evidence is unavailable, set `DEDUPE_NOT_VERIFIED`; do not mark `OUTREACH_READY`.
6. Preserve the Sales Intelligence score and hard gates. One concrete problem must map to one current Vinterro Digital service.
7. Verify recipient country/type and language; legal-basis decisions belong to the downstream compliance owner.
8. Recheck website evidence within 24 hours of production handoff.
9. Prepare the exact recipient-specific message and full rendered preview; do not send.
10. Present exact recipient, subject and content to the user. Record approval only for that exact item.
11. Handoff to Vinterro Digital MailAgent. The MailAgent rechecks user approval, current independent gates, Gmail dedupe, MailQA and atomic claim. Do not bypass any block.

## Templates

- Vinterro cold first-touch: `VINTERRO_OUTREACH_CANONICAL_TEMPLATE.html`.
- Vinterro warm follow-up/reply: `VINTERRO_MAIL_CANONICAL_TEMPLATE.html`.
- Drag&Drop templates are separate. Never use the Drag&Drop 24 October shell for Vinterro Digital.
- Preserve locked 680px source; no reconstruction or restyling.

## Run ownership

Require non-null `ercan_os_runs.requested_by`, exact project/agent/task identity and user authorization before dispatch. Do not dispatch queued runs with null requester. A queued run is not a worker receipt. Never claim VERIFIED without trace, output, completion and independent QA.

## Current blockers

The live Vinterro MailAgent state is `REVIEW_REQUIRED`, channel safety is false, Gmail INBOX/SENT label listing failed, and complete dedupe is not verified. Current `ercan_os_runs` snapshot has 35 queued records with null requester. Research and previews may continue; no send/handoff-for-send is allowed until these are resolved.
