# Vinterro Social OS — Project Manifest

- Canonical slug: vinterro-social-os
- Live project/workspace ID: b9fd63ba-6181-4cba-92ab-954bffeea5e4
- Project lead: Vinterro Social OS Baş Uzman Ajanı
- Instagram specialist: Instagram Specialist Agent (runtime ID 118 / instagram-specialist)
- Timezone: Europe/Istanbul

## Product scope
Connected brand workspaces, content planning, creative workflows, publishing approvals, community conversations, campaign intelligence and analytics. Keep platform strategy, creative production, provider publishing and measurement as distinct responsibilities.

## Verified integration baseline (2026-12-10)
Social OS workspace exists and is active but has no Instagram provider connection. The inspected Instagram connection belongs to the separate Vinterro Digital workspace and is not reusable here. A dedicated Drag&Drop connector definition for @draganddrop.select now exists under the Drag&Drop project (status: needs_authorization); no OAuth token or social_os_connections row exists yet. Its account-specific OAuth code is prepared in PR branches and is not deployed. Legacy connect Edge Function is deprecated (HTTP 410). Social OS content, approvals, conversations and messages were empty in the inspected runtime snapshot.

## Priorities
Workspace/account isolation and RLS; secure OAuth and server-side secret references; official Meta login-flow/permission matrix; draft -> approval -> schedule/publish with idempotency and reconciliation; messaging ownership and webhook handoff; Insights provenance; brand-native creative/accessibility; observability and evidence-backed lifecycle/mastery.

## Release guardrails
No live publishing, DM send, comment moderation, account/permission changes, credential rotation, paid spend or production deployment without applicable explicit approval and independent security/QA gates.
