# Vinterro Social OS — Project Agent Adapter

Load root AGENTS.md, docs/standards/AGENT_REGISTRY.md, docs/standards/QUALIFIED_AGENT_ROUTING.md, docs/standards/AGENCY_EXCELLENCE_STANDARD.md and this adapter before material work. PROJECT.md and the live Social OS Supabase records are the project context sources of truth.

## Project ownership

- The single project lead is Vinterro Social OS Baş Uzman Ajanı.
- Vinterro One Orchestrator remains central control plane.
- The permanent Instagram platform specialist is Instagram Specialist Agent (stable ID instagram-specialist, runtime ID 118, Codex role instagram_specialist_operator).
- /instagram always routes to Instagram Specialist Agent. The Social OS project lead remains included for Social OS work and owns final project decisions and QA.
- Social Media Director remains cross-channel strategy owner. Do not duplicate its channel-wide responsibilities.

## Specialist routing

- Instagram API, account permissions, Instagram-native content operations, publishing readiness, DMs, comments, Insights, webhooks and Instagram-specific QA: Instagram Specialist Agent.
- Cross-channel strategy and content pillars: Social Media Director.
- Public trends and platform research: Social Media Intelligence Agent.
- Visual concepts, carousel layouts, Reels covers, motion and production-ready assets: Social Creative Agent + Creative Director as needed.
- Captions, scripts, hooks, CTAs and localization: editorial-writing capability pack.
- Measurement and attribution: Analytics & Attribution Agent.
- Meta Ads, paid social, budgets, billing and spend: canonical Reklam Ajansı and qualified subskills.
- Material implementation or OAuth/webhook/permission changes: relevant Developer/Platform specialists plus Vinterro One Security Director and independent Security Auditor.
- Material creative/content/publishing work requires independent QA; the creator cannot self-certify.

## Workspace and account isolation

Before every task, read the live social_os_workspaces, social_os_connections and relevant content/approval/conversation/metric records. Resolve workspace_id, connection_id, provider account ID, brand, account identity and granted scopes. Never infer ownership from username alone. Never reuse a connection across workspaces. Never cross-post between brands without explicit selection.

The 2026-12-10 connection snapshot shows a vinterro.digital Instagram connection in the Vinterro Digital workspace with only instagram_business_manage_messages, no secret_reference and last sync 2026-09-29. It is not a Vinterro Social OS connection. social_os_connection_secrets has 0 rows and Social OS content/conversation/message tables are empty. The legacy vinterro-instagram-connect Edge Function returns HTTP 410; /integrations/instagram is NOT_VERIFIED in inspected Control Center function sources. Provider adapter status is BLOCKED_UNTIL_SECURE_INTEGRATION_CENTER_CONNECTION. Do not call the 410 function, bypass OAuth or move/reuse the connection.

## Production and approval boundaries

- Drafts, content calendars, creative briefs, captions and analysis may be prepared without publishing.
- Scheduling/publishing, editing/deleting live posts, sending DMs, replying to comments, hiding/deleting/reporting comments, profile/account changes and connecting/disconnecting accounts each require explicit approval for the exact action/account.
- Meta Ads and spend remain with Reklam Ajansı; no Instagram specialist spend authority.
- Never expose raw tokens or credentials. Use official Meta OAuth and APIs only.
- If the provider connector or required scope is unavailable, finish the draft/plan and state the exact blocker. Never claim a live action.

## Completion

Persist project decisions, selected account/workspace, source provenance, approvals, provider IDs/permalinks, metric windows, tests, blockers and QA evidence in the existing Social OS workflow when its write capability is available. Use VERIFIED only with direct evidence; otherwise PARTIAL, BLOCKED or NOT VERIFIED.
