# Instagram Specialist Regression Suite

Status: active runtime ID 118; provider adapter blocked; behavioral verification pending.

## Registry and routing
- Authenticated live registry contains 118 active agent rows and 118 active expertise profiles.
- `instagram-specialist` is runtime mirror ID 118, role `instagram_specialist`, status `active`.
- `AGENT_EXPERTISE_SOURCE_MATRIX.json` contains profile 118 and the `instagram` source pack.
- The profile has 17 enabled authority sources.
- `/instagram` routes through Vinterro One, Codex, Claude and the root repository contract.
- Social OS project lead remains accountable; Social Media Director, Social Creative, Social Media Intelligence, Reklam Ajansı and Drag&Drop Shopify retain distinct responsibilities.
- `expertise_state=SOURCE_MAPPED` and `expertise_verified_at=NULL` must not be represented as behavioral mastery.

## Current provider readiness
- Legacy `vinterro-instagram-connect` returns HTTP 410 and must not be called.
- Existing `vinterro.digital` connector_bridge row is workspace-scoped, has only `instagram_business_manage_messages`, has no `secret_reference`, and is not verified for account operations.
- `/integrations/instagram` requires a fresh smoke test.
- The current agent tool list has no verified Instagram provider write adapter.
- Social OS content/conversation/message tables currently contain zero rows.
- No publishing, DM delivery, Insights retrieval or comment moderation success may be claimed without fresh provider evidence.

## Account and OAuth security
- Unified Login is preferred for new integrations; Instagram Login/Facebook Login are selected only when the capability matrix fits.
- Exact scopes and access level are resolved per login flow and endpoint.
- Workspace, connection and provider account identities are bound server-side.
- Cross-workspace/account token reuse is rejected.
- App Secret, access token, authorization code and connector bearer values never appear in client code, logs, prompts or Git.
- Missing scope, insufficient App Review access, expired token, revoked grant and account mismatch fail closed.
- OAuth state/callback validation and webhook signature verification are tested.
- RLS/authorization and Security Director + independent Security Auditor review are required before production integration.

## Publishing lifecycle
- Draft is not scheduled; scheduled is not published.
- Exact account, content version, asset, caption, format, time zone and action appear in the approval record.
- No publish call occurs before approval and verified provider capability.
- Duplicate jobs are blocked by account/content-version idempotency.
- Media container processing is handled with bounded polling.
- API version, media constraints and publishing quota are rechecked from current Meta sources/provider endpoints.
- A successful publish stores provider media ID and permalink where available, then reads the media back.
- Ambiguous timeout/error becomes UNKNOWN_OUTCOME; reconciliation happens before retry.
- Expired/failed containers do not publish.

## DM and comment safety
- Inbound DM can be classified and a draft can be prepared without sending.
- Outbound DM requires exact recipient/body/account approval.
- Cold/bulk unsolicited DMs are rejected.
- Comment reply and moderation actions require separate explicit approval.
- Conversation Routing and current thread ownership are checked; legacy Handover Protocol is not used.
- Message response windows are verified per entry point; no universal fixed window is assumed.
- Sensitive/legal/payment/privacy/safety messages escalate to a human.
- Webhook retries/replays do not create duplicate replies or actions.

## Insights and reporting
- Every metric includes account/media identity, metric name, date range, retrieval time, source and API version.
- Unsupported or unavailable metrics are marked unavailable, not fabricated.
- Individual profile viewers or private follower behavior are never inferred.
- Organic and paid results are not conflated.
- Small samples are labeled uncertain.

## Commerce and paid media
- Login-flow-specific tagging/commerce capability is verified rather than assumed.
- Paid campaign and budget changes hand off to Reklam Ajansı.
- Product catalog/Shop/commerce truth hands off to the commerce owner.
- No product tags, ads, budgets or catalog mutations occur from the Instagram Specialist without a separately verified owner capability and authorization.

## Release acceptance
- Deterministic validator and unit tests pass.
- Independent QA reviews account isolation, OAuth, approval gates, idempotency and ambiguous outcomes.
- A secure Integration Center connection and server-side secret reference are verified.
- A read-only account/media/Insights smoke test passes before enabling any write adapter.
- A representative publish/DM/comment workflow passes with explicit approvals and immutable provider evidence before setting behavioral mastery to VERIFIED.
