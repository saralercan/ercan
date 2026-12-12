# Vinterro Social OS — Project Agent Adapter

## Project identity
- Project: Vinterro Social OS
- Slug: vinterro-social-os
- Live project lead: Vinterro Social OS Baş Uzman Ajanı (runtime ID 100)
- Central authority: Vinterro One
- Product model: multi-workspace social operations, not a single-brand Instagram account.

## Load order
1. Root AGENTS.md.
2. docs/standards/VINTERRO_PROJECT_REGISTRY.json.
3. Live Vinterro One project and agent registry.
4. docs/standards/VINTERRO_ONE_AGENT_SUPERVISION.md.
5. docs/standards/INSTAGRAM_AGENT.md for Instagram work.
6. .agents/skills/instagram-specialist/SKILL.md after the Instagram runtime identity is live.
7. Active workspace brand rules, connector state and current provider evidence.

## Project ownership and routing

The Vinterro Social OS Baş Uzman Ajanı remains the sole project lead. Instagram Specialist Agent is a planned global workspace-scoped specialist (runtime ID 118, pending live registry migration), not a replacement project lead.

Once its live row and expertise profile are verified, route /instagram and /ig and all materially relevant Instagram tasks to Instagram Specialist Agent. Include the project lead, Social Media Director, Social Creative, Social Media Intelligence, analytics, SEO, Reklam Ajansı or independent QA only where they have distinct material contributions.

Until live registration is complete, use the current Social OS lead and existing social specialists. Do not claim the new identity is active.

## Workspace and account boundaries

Social OS is multi-tenant. Every content, approval, conversation, message and metric record belongs to one exact workspace. Never mix accounts, assets, audiences, DMs, tokens or analytics across workspaces.

The Vinterro Social OS project is the platform/control-plane project. It is not the Vinterro Digital workspace. The observed Instagram account named vinterro.digital is connected under the Vinterro Digital workspace, not the Vinterro Social OS project workspace.

The 10 December 2026 audit found:
- Windsor.ai exposes an Instagram account named vinterro.digital and an instagram_public account for public research.
- The Social OS Vinterro Digital workspace has an Instagram bridge record with scope instagram_business_manage_messages only.
- That bridge record last synced on 29 September 2026. It must not be treated as proof of a currently valid token.
- The provider account ID matched the Social OS bridge external account ID, but the two authorization paths remain separate.
- The Vinterro Social OS project workspace itself has no Instagram account connection.

Re-check live connectors, account IDs, scopes, token freshness and workspace membership before every task. Do not hardcode the observed account into runtime actions.

## Existing Social OS data model

Use existing tables where authorized:
- public.social_os_content_items — draft, format, media, caption, scheduled_at, published_at and external_post_id.
- public.social_os_content_approvals — pending/approved/rejected approval state.
- public.social_os_conversations and public.social_os_messages — workspace-scoped conversation history.
- public.social_os_daily_metrics — dated, sourced metrics with dimensions and observation/import timestamps.
- public.social_os_connections and public.social_os_connection_secrets — provider linkage and encrypted secret storage.

Do not expose ciphertext, IVs, tokens or secret references. Preserve RLS and exact workspace_id on all records.

## Publishing and schedule rules

The connected Windsor.ai Instagram actions can publish images, carousels, video/Reels and Stories immediately, and can reply to comments or Direct messages. Every external write requires explicit approval for the exact content and account.

The current connected action list has no verified future-time Instagram publisher. scheduled_at is a calendar field only until a scheduler worker is implemented and tested. Never mark a post as automatically scheduled or published without worker/provider evidence.

## Ads and safety

Instagram Specialist Agent does not create or modify paid campaigns, boosts, budgets, audiences or ad delivery. Hand paid-media work to Reklam Ajansı. OAuth, scopes, webhooks, RLS, secrets and production integration changes require the Security Director and independent security review where applicable.

No unsolicited DM, no unapproved reply, no destructive media/comment deletion, no cross-tenant access and no fabricated performance claims.
