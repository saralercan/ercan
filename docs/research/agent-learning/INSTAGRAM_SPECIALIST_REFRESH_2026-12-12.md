# Instagram Specialist Agent — Expertise Refresh

Date: 2026-12-12  
Runtime identity: `Instagram Specialist Agent` / stable ID `instagram-specialist`  
Live runtime version: `1.1.0`  
Learning refresh: **SOURCE VERIFIED**  
Provider-dependent runtime behavior: **BLOCKED**  
Behavioral tests / independent QA: **NOT RUN**

## Live connection audit

Read-only Supabase inspection of Social OS connections, workspace membership and secret storage found:

- Exactly one Instagram connection exists, under the **Vinterro Digital** workspace.
- External account: `vinterro.digital`; source mode `connector_bridge`; recorded status `connected`.
- The only recorded scope is `instagram_business_manage_messages`.
- Last sync: 2026-09-29 15:51:13 UTC; `token_expires_at` is null; no `secret_reference`.
- `social_os_connection_secrets` has zero rows.
- No Instagram connection exists under Vinterro Social OS or Drag&Drop.
- `social_os_content_items`, `social_os_conversations` and `social_os_messages` each have zero rows.
- The `/integrations/instagram` route was not smoke-tested in this pass.
- The legacy `vinterro-instagram-connect` Edge Function was previously reported HTTP 410 on 2026-12-10; it was not called.

**Conclusion:** the stale `connected` label is not proof of a usable production connection. All provider-dependent reads/writes remain BLOCKED until the selected workspace has a current secure secret reference, fresh sync, exact account identity, documented login flow and endpoint-specific scopes. No OAuth credentials or permissions were changed.

## Meta login and permission findings

- Current official Meta documentation distinguishes page-less Instagram Login (`graph.instagram.com`) from Page-linked Facebook Login for Business / Business Login for Instagram. Do not mix their host, token type or scopes.
- Instagram Login documentation lists `instagram_business_basic`, `instagram_business_content_publishing`, `instagram_business_manage_comments` and `instagram_business_manage_messages`.
- The live connection records only `instagram_business_manage_messages`; this does not establish content publishing, comment management, Insights or even current messaging readiness without a secure token reference and fresh sync.
- The phrase **Unified Login** was not verified as a supported Meta login flow in current official docs reviewed on 2026-12-12. The corresponding source was disabled in the live agent source registry and the live curriculum no longer recommends it.
- Current official endpoint references reviewed show Graph API v27.0. The app's pinned version and endpoint changelog must still be checked before any migration or upgrade.
- Verify Standard versus Advanced Access and App Review state for each endpoint.

## Messaging and conversation control

- Meta's Instagram Messaging API has migrated from legacy Handover Protocol to Conversation Routing.
- When Meta Business Agent owns a thread and takeover is disabled, untagged Send API requests may fail with error 100/subcode 2534037. Wait for `messaging_handovers` with `pass_thread_control`.
- `is_owner` is available only when Conversation Routing is enabled; handle absence safely.
- `message.handoff_reason` is optional and can be `purchase_intent`, `payment_received`, `human_requested` or `other`. Do not depend on localized `admin_text` as sole routing authority.
- Ordinary entry points have a 24-hour window. Up to 7 days applies only to qualifying Click-to-Messenger/Click-to-Direct ad conversations, starting from the user's first message after clicking. Verify the exact entrypoint and timestamps; no unsolicited/bulk DMs.

## Publishing and Insights

- Publishing requires current endpoint permission, exact user approval and media preflight. The current v27.0 flow creates a media container, checks processing, then calls `media_publish` with `creation_id`; verify the returned media ID/permalink.
- Current live scope and secure-credential state do not authorize publishing; no post, Reel, Story or profile setting was changed.
- Insights availability depends on exact endpoint, account type, scope and access level. The `until` boundary is non-inclusive.
- Instagram `story_insights` values below 5 may be returned as `-1`; treat as a privacy suppression marker, not zero or negative performance.
- Distinguish rate-limit error 80002, permission error 200 and invalid-token error 190; monitor usage headers rather than assuming a fixed universal quota.

## Persisted learning

Five verified learning events were recorded:
1. `instagram_login_flow_and_scope_matrix`
2. `conversation_routing_and_message_windows`
3. `publishing_container_preflight_and_read_after_write`
4. `insights_metric_privacy_and_rate_limit_semantics`
5. `workspace_connection_and_production_release_gate`

Nine new official/project source records were added, relevant current Meta sources were refreshed, and the unverified Unified Login source was disabled. Live expertise health should report 25 enabled authority sources, 5 verified learning events and `CURRENT` freshness at a 72-hour refresh interval.

## Regression suite

Created `docs/evals/INSTAGRAM_SPECIALIST_REGRESSION.md` with 20 cases covering:
- workspace isolation and secure connection;
- login flow, scope matrix and API version;
- App Review access;
- media publishing and read-after-write;
- 24-hour/7-day DM windows and Conversation Routing;
- Meta Business Agent handoff and ownership;
- comment/moderation approvals;
- Insights time windows and privacy suppression;
- rate limits/OAuth errors;
- ad-spend delegation and creative rights.

**The cases are defined but not executed against the actual runtime.** Provider connection is BLOCKED; behavioral tests and independent QA are NOT RUN. The agent is not promoted to `TASK_VERIFIED` or `PRODUCTION_VERIFIED`.

## Sources

- Meta — [Instagram API with Instagram Login](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login)
- Meta — [Instagram Messaging API changelog](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog)
- Meta — [Instagram content publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing)
- Meta — [IGUser Media v27.0](https://developers.facebook.com/docs/graph-api/reference/shadow-ig-user/media/)
- Meta — [IGUser Media Publish v27.0](https://developers.facebook.com/docs/graph-api/reference/shadow-ig-user/media_publish/)
- Meta — [IGUser Insights v27.0](https://developers.facebook.com/docs/graph-api/reference/shadow-ig-user/insights/)
- Meta — [Messenger Send Messages](https://developers.facebook.com/docs/messenger-platform/send-messages/)
- Meta — [Insights API Reference](https://developers.facebook.com/docs/insights/references/)
- Meta — [Graph API versioning](https://developers.facebook.com/docs/graph-api/guides/versioning/)
- Meta — [Data Handling and Access FAQ](https://developers.facebook.com/docs/resp-plat-initiatives/individual-processes/data-handling-questions/faqs)


## Follow-up verification — 2026-12-13

- Live registry now records the specialist as version 1.1.0 with a versioned instruction contract and principal training curriculum.
- 26 source records are mapped; 25 are enabled. The Unified Login source remains disabled and excluded from supported login flows.
- Ten deterministic Instagram action-policy cases were defined and directly checked against the live policy table: **10/10 passed**.
- Structural mastery audit: **READY**. Behavioral mastery: **NOT_RUN**.
- Instagram connector remains `needs_authorization`; no live provider token or fresh sync is present.
- Worker watchdog: 0 fresh verified heartbeats and 0 execution receipts. The local worker implementation remains pending runtime activation and bridge deployment.
