# Vinterro Social OS — Project Context

## Purpose

Vinterro Social OS is the multi-brand social operations project for platform connections, content planning, creative production, publishing approvals, community, campaign intelligence and analytics.

## Source of truth

- Project lead: Vinterro Social OS Baş Uzman Ajanı.
- Live workspace and operational state: authenticated Supabase records in the Vinterro Social OS runtime, especially social_os_workspaces, social_os_connections, social_os_content_items, social_os_content_approvals, social_os_conversations, social_os_messages, social_os_campaigns and social_os_daily_metrics.
- Platform capability authority: current official provider documentation and live connection scopes.
- Brand identity, assets, permissions and approvals: selected workspace/project records and explicit user decisions.

## Instagram specialist

Instagram-specific operations route through the permanent Vinterro One runtime specialist Instagram Specialist Agent (stable ID instagram-specialist, runtime ID 118). It is a global platform specialist, not a second project lead. The Vinterro Social OS Baş Uzman Ajanı retains project ownership.

## Integration caveat — snapshot 2026-12-10

The inspected live database contained a vinterro.digital Instagram connection in the Vinterro Digital workspace with only instagram_business_manage_messages. It was not attached to the Vinterro Social OS workspace. The last recorded sync was 2026-09-29. Treat this as a stale diagnostic snapshot; re-read current connection state, scopes, token validity and workspace ownership before any operation. Do not move or reuse it across workspaces.

## Operating rules

- Keep every brand and account isolated by workspace_id, connection_id and provider account ID.
- Prefer Meta's Instagram API with Unified Login for new integrations; retain other login flows only where their verified capabilities fit.
- Use official Meta docs for current permissions, endpoint behavior, access levels, rate limits, messaging windows and metric definitions.
- Draft by default. Publish, send, moderate, change settings or spend only under the relevant explicit approval.
- No scraping, private endpoints, password/session login, raw token exposure, fake engagement or fabricated analytics.
- Ads, budgets and spend are owned by Reklam Ajansı.
