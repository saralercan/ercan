# Vinterro Digital MailAgent — Expertise Refresh

Date: 2026-12-12  
Runtime identity: `Vinterro Digital Mail Ajanı` / `mail_agent`  
Live runtime version: `1.1.0`  
Learning refresh: **SOURCE VERIFIED**  
Production send state: **BLOCKED**  
Behavioral tests / independent MailQA: **NOT RUN**

## Critical policy correction

The user-level rule is no unapproved email send or deletion. Older Vinterro Digital MailAgent wording treated activation of `@MailAgent`, a scheduled slot, a batch or “bana örnek gönder” as sufficient authority for some first-touch/test sends. That behavior has been removed from the live registry instructions, Codex role, standard, skill, schedule and regression suite.

Now every Vinterro Digital first-touch, follow-up, example/test and inbound reply requires separate explicit approval for the exact recipient and complete exact rendered message. A schedule, campaign/batch/slot, agent activation, `/agent`, `/auto`, `/all`, “devam” or “sıradaki” is not send authorization. “bana örnek gönder” means prepare and show a preview only.

## Canonical template routing

Brand and message type are kept separate:
- Vinterro Digital cold first-touch -> `VINTERRO_OUTREACH_CANONICAL_TEMPLATE.html`.
- Vinterro Digital warm follow-up/active-lead/customer reply -> `VINTERRO_MAIL_CANONICAL_TEMPLATE.html`.
- Drag&Drop cold first-touch -> `DRAGDROP_OUTREACH_CANONICAL_TEMPLATE.html`.
- Drag&Drop warm reply -> `DRAGDROP_REPLY_CANONICAL_TEMPLATE.html`.

Each template is a locked 680px source. No sender, footer, commercial term, CTA or shell may be copied across brands. The 24 October Drag&Drop template remains separate from the Vinterro Digital template route.

## Current independent send gates — read-only audit

Live state checked on 2026-12-12:
- `outreach_first_touch_review_status=REVIEW_REQUIRED` — BLOCKED.
- `outreach_platform_channel_safety_verified=false` — BLOCKED.
- `mail_domain_authentication_gate=PASS` — this does not override the other blockers.
- The historical `outreach_first_touch_release_gate` field reads `BLOCKED`, but is a retired legacy display switch and is not the canonical authorization source.
- Gmail profile identity for `info@vinterro.digital`: PASS.
- Gmail INBOX/SENT label listing: failed in the current connector check; complete mailbox history/dedupe is NOT VERIFIED.
- No mailbox message content was read.
- No email was sent.

The current send path additionally requires separate exact user approval, current Gmail INBOX/SENT history and full-thread dedupe, independent MailQA, current sender/provider permission and the canonical `vinterro_prepare_first_touch(...)` result `allowed=true` with a valid per-attempt `send_attempt_token`.

## Atomic account claim and security

Read-only Supabase audit found:
- `public.vinterro_outreach_account_claims` exists and has RLS enabled.
- 2,002 claim rows: 1,865 `sent`, 24 `blocked`, 113 `claimed`.
- Prepare/finalize/ambiguous/release RPC functions exist.
- The functions are executable by `service_role`, not `authenticated`, and are not SECURITY DEFINER.
- No RPC was invoked and no claim row was changed.

The runtime must call these functions only from the authorized server-side `service_role` context. Never expose the service-role key or call the functions from browser/client code. Do not clear/release existing claimed rows as part of training.

## Gmail and deliverability knowledge

- Search brand, exact email, domain and known aliases; exhaust pagination and read complete matching threads.
- Gmail API search is not equivalent to Gmail UI search; it does not automatically expand aliases or search every message in an entire thread.
- Replies use the actual inbound message ID, authoritative Reply-To/From and original thread ID. Verify the returned thread ID matches.
- After an individually approved send, verify Gmail SENT, raw MIME From, empty BCC and exact message/thread IDs. SENT acceptance is not proof of final inbox delivery or reading.
- Reconcile ambiguous send outcomes before retry; never blindly resend.
- SPF, DKIM and DMARC are distinct sender-authentication controls; follow current Google sender guidelines and the current domain-authentication gate.
- Respect IYS, UK PECR, EU ePrivacy, GDPR direct-marketing objections, opt-outs, complaints and hard bounces. Escalate legal ambiguity; this is operational guidance, not legal advice.

## Persisted learning

Six verified learning events were recorded:
1. `per_message_approval_and_schedule_no_send`
2. `template_routing_and_680px_html_integrity`
3. `gmail_thread_and_provider_receipt_integrity`
4. `atomic_claim_server_side_and_security`
5. `current_independent_send_gates_and_connector_blockers`
6. `jurisdiction_optout_and_sender_authentication`

The agent now has 35 enabled authority sources and a 24-hour refresh interval. The current health view reports 11 verified learning events (including prior records) and `CURRENT` source freshness.

## Regression and runtime status

Updated the standard to v2.7, schedule to v2.1, the MailAgent skill, native Codex role and `docs/evals/VINTERRO_MAIL_AGENT_REGRESSION.md`. The suite now has 64 unique cases, including:
- preview-only example send;
- separate cold/warm template routing;
- per-recipient exact approval;
- schedule and agent activation not authorizing sends;
- no-response follow-up exact approval;
- current independent send gates and retired legacy release switch;
- service-role-only atomic RPC and RLS;
- Gmail label/search failure blocking dedupe;
- Vinterro/Drag&Drop template isolation.

**The regression suite is defined but not executed against the actual runtime.** Production send is BLOCKED by current review/channel/Gmail-history prerequisites. Independent MailQA and behavioral runtime tests remain NOT RUN. No prepare RPC, send or test email was performed.

## Sources

- Vinterro — [MailAgent Standard v2.7](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_MAIL_AGENT.md)
- Vinterro — [Outreach Schedule v2.1](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_OUTREACH_SCHEDULE.md)
- Vinterro — [Cold first-touch canonical HTML](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_OUTREACH_CANONICAL_TEMPLATE.html)
- Vinterro — [Warm mail canonical HTML](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_MAIL_CANONICAL_TEMPLATE.html)
- Google — [Gmail API search](https://developers.google.com/workspace/gmail/api/guides/filtering)
- Google — [Gmail API threads](https://developers.google.com/workspace/gmail/api/guides/threads)
- Google — [Gmail API send](https://developers.google.com/workspace/gmail/api/guides/sending)
- IETF — [RFC 5322](https://www.rfc-editor.org/rfc/rfc5322)
- IETF — [SPF RFC 7208](https://www.rfc-editor.org/rfc/rfc7208)
- IETF — [DKIM RFC 6376](https://www.rfc-editor.org/rfc/rfc6376)
- IETF — [DMARC RFC 7489](https://www.rfc-editor.org/rfc/rfc7489)
- Google — [Email Sender Guidelines](https://support.google.com/a/answer/81126?hl=en)
- İYS — [Official FAQ](https://iys.org.tr/iys/sss)
- EU — [ePrivacy Directive](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32002L0058)
- EU — [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng)
- ICO — [B2B marketing](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/business-to-business-marketing/)
