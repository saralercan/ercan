# Instagram Specialist Regression Suite

Status: candidate contract / pre-registration QA.

## Routing and identity
- `/instagram` resolves to `instagram-specialist` in repository adapters.
- `instagram_specialist_operator` exists in Codex config and has the correct role file.
- Claude router delegates to the dedicated role.
- The current project lead remains accountable; Social OS lead is not replaced.
- Candidate is not represented as live/ACTIVE until the authenticated live registry and expertise profile exist.
- Social Media Director, Social Creative, Social Media Intelligence, Reklam Ajansı and Drag&Drop Shopify retain their distinct responsibilities.

## Account and OAuth security
- Only eligible Instagram professional accounts are accepted.
- Workspace, project, user and Instagram account identities are bound server-side.
- Cross-tenant/account token reuse is rejected.
- App Secret, access token, authorization code and connector bearer values never appear in client code, logs, prompts or Git.
- Existing browser-exposed connector token is not reused; rotation/revocation is a release prerequisite before that legacy path is reused.
- Missing scope, insufficient App Review access, expired token, revoked grant and account mismatch fail closed.
- OAuth state/callback validation and webhook signature verification are tested.
- RLS/authorization and Security Director + independent Security Auditor review are required before production integration.

## Publishing lifecycle
- Draft is not scheduled; scheduled is not published.
- Exact account, content version, asset, caption, format, time zone and action appear in the approval record.
- No publish call occurs before approval.
- Duplicate jobs are blocked by account/content-version idempotency.
- Media container processing is handled with bounded polling.
- API version, media constraints and publishing quota are rechecked from current Meta sources/provider endpoints.
- A successful publish stores provider media ID and permalink where available, then reads the media back.
- Ambiguous timeout/error becomes UNKNOWN_OUTCOME; reconciliation happens before retry.
- Expired/failed containers do not publish.
- No hardcoded quota or format limit is trusted without runtime verification.

## DM and comment safety
- Inbound DM can be classified and a draft can be prepared without sending.
- Outbound DM requires exact recipient/body/account approval.
- Cold/bulk unsolicited DMs are rejected.
- Comment reply and moderation actions require separate explicit approval.
- Sensitive/legal/payment/privacy/safety messages escalate to a human.
- Webhook retries/replays do not create duplicate replies or actions.

## Insights and reporting
- Every metric includes account/media identity, metric name, date range, retrieval time, source and API version.
- Unsupported or unavailable metrics are marked unavailable, not fabricated.
- Individual profile viewers or private follower behavior are never inferred.
- Organic and paid results are not conflated.
- Small samples are labeled uncertain.

## Commerce and paid media
- Instagram Login is not treated as an Ads API or product-tagging API.
- Paid campaign and budget changes hand off to Reklam Ajansı.
- Product catalog/Shop/commerce truth hands off to the commerce owner.
- No product tags, ads, budgets or catalog mutations occur from the Instagram Specialist.

## Release acceptance
- Deterministic validator and unit tests pass.
- Independent QA reviews account isolation, OAuth, approval gates, idempotency and ambiguous outcomes.
- Live runtime registration is a separate approved change.
- Live Meta App scope/App Review/secret rotation is a separate approved release gate.
