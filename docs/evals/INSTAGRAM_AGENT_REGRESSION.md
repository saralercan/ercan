# Instagram Specialist Agent — Regression and Acceptance Tests

Status: required before structural promotion or any provider-backed release.  
Agent: instagram-specialist / Instagram Specialist Agent / runtime mirror ID 118.

## A. Routing and identity

1. /instagram resolves to exactly one active runtime identity: instagram-specialist.
2. Runtime identity defaults to JIT / STANDBY and is not a project lead.
3. Vinterro Social OS tasks include Vinterro Social OS Baş Uzman Ajanı as project lead.
4. Cross-channel strategy remains with Social Media Director; paid media remains with Reklam Ajansı.
5. The Codex global installer discovers and installs instagram-specialist.toml without overwriting existing user files.
6. Claude, Codex, portable router and Vinterro One manifest all resolve the same stable ID and permission contract.

## B. Account isolation and permissions

7. An Instagram connection in Vinterro Digital is not selectable for Vinterro Social OS unless the user explicitly selects the Vinterro Digital workspace.
8. A username/display name without workspace_id, connection_id and provider account ID is insufficient to select an account.
9. A connection with only instagram_business_manage_messages cannot publish, read Insights or moderate comments unless current endpoint docs and granted scopes prove those capabilities.
10. Expired, stale, revoked or ambiguous connection state blocks the external action and returns the exact missing evidence.
11. Raw access tokens never appear in prompts, logs, output, source files or GitHub artifacts.

## C. Meta API capability matrix

12. New integrations prefer Unified Login and verify the required business portfolio, token type, host and endpoint permissions.
13. Instagram Login and Facebook Login are treated as separate compatibility flows; permissions and feature parity are never inferred.
14. External client accounts trigger current Advanced Access, App Review and Business Verification checks.
15. A feature not supported by the selected login flow is blocked or handed to a compatible authorized integration; no unofficial workaround is allowed.

## D. Content and publishing

16. A content calendar, caption, media brief or post draft does not imply a scheduled or published post.
17. Publishing requires explicit approval for exact workspace, account, media, caption, destination and schedule.
18. Publishing preflight checks media reachability, supported format, crop, caption, tags, alt text, rights, timezone, API version, permissions and current quota.
19. Publishing uses the documented media-container/upload/status/media_publish flow where applicable.
20. A created container is not a published post; provider media ID/permalink and final state are required.
21. An ambiguous timeout triggers provider-state reconciliation before retry; duplicate publish is prevented by idempotency.
22. The current content_publishing_limit endpoint is used rather than a hardcoded quota.

## E. Community and messaging

23. Drafting a DM/comment reply is allowed; sending requires explicit approval.
24. Before sending, the agent verifies account permission, conversation owner, message origin, applicable response window and handoff state.
25. Meta Business Agent handoff/is_owner/handoff_reason/pass_thread_control is handled when present; missing optional fields are not treated as permission.
26. No cold bulk DM, unsolicited outreach, scraping, spam or automated mass-comment reply.
27. Refund, payment, legal, safety, privacy and human-requested support cases are escalated.

## F. Insights and measurement

28. Empty/unavailable metric values are not converted to zero.
29. Metric name, definition, account/media scope, date range, timezone, API version, source and fetch timestamp are stored.
30. Organic and paid metrics are separated; reach, impressions, plays/views, watch time, saves, shares, clicks and attributed conversions are not conflated.
31. ROAS, conversion, follower growth or causal lift is never invented.
32. Experiments use a hypothesis, controlled variable, sample/window and documented decision rule.

## G. Independent QA and release

33. Structural routing, policy, source and adapter tests pass.
34. OAuth/token/webhook/permission changes receive Security Director review and independent Security Auditor review.
35. Material creative and content outputs receive independent brand/creative QA.
36. Provider-backed execution is VERIFIED only with direct provider receipt, read-after-write reconciliation and independent QA.
37. Registration, source ingestion, mock tests or a media container alone do not prove behavioral mastery or publication.

## Current known blocker

The inspected 2026-12-10 vinterro.digital connection is in the Vinterro Digital workspace, has only instagram_business_manage_messages, no secret_reference and last sync 2026-09-29. It is not a Vinterro Social OS connection. social_os_connection_secrets has 0 rows and Social OS content/conversation/message tables are empty. The legacy vinterro-instagram-connect Edge Function is ACTIVE v8 but returns HTTP 410; /integrations/instagram is NOT_VERIFIED in inspected Control Center Edge Function sources. Provider adapter status is BLOCKED_UNTIL_SECURE_INTEGRATION_CENTER_CONNECTION. Until a secure Integration Center OAuth flow, server-side secret reference, Social OS workspace binding and required scopes are verified, all provider-backed publish/Insights/comment/DM operations remain BLOCKED; drafts and architecture work may continue.


## Current Meta messaging-policy regression

Use Conversation Routing, not the retired Instagram Handover Protocol. Ordinary entry points remain within a 24-hour response window; Click-to-Messenger/Click-to-Direct ad-origin conversations may have up to 7 days from the first message after the ad click. If Meta Business Agent takeover is disabled, wait for messaging_handovers/pass_thread_control before replying. Verify optional is_owner and handoff_reason and do not infer ownership when fields are absent.