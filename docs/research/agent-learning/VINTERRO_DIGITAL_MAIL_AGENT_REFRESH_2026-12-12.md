# Vinterro Digital Mail Ajanı — Source, Template and Live Gate Refresh

Date: 2026-12-12  
Runtime identity: `Vinterro Digital Mail Ajanı` / `mail_agent`  
Live runtime version before refresh: `1.0.0`  
Learning refresh: **SOURCE VERIFIED**  
Runtime behavior / independent MailQA: **NOT RUN**  
No email, draft, CRM mutation, account claim or send function was executed.

## Canonical standards and template evidence

Reviewed:
- `docs/standards/VINTERRO_MAIL_AGENT.md` v2.7 (2026-12-12)
- `docs/standards/VINTERRO_OUTREACH_SCHEDULE.md` v2.1 (2026-12-12)
- `docs/standards/VINTERRO_MAIL_CANONICAL_TEMPLATE.html`
- `docs/standards/VINTERRO_OUTREACH_CANONICAL_TEMPLATE.html`
- `projects/vinterro-digital/AGENTS.md`
- `docs/standards/MAIL_ENGINEERING.md`
- `.agents/skills/email-delivery-qa/SKILL.md`
- `docs/evals/VINTERRO_MAIL_AGENT_REGRESSION.md`

### Warm follow-up / active-lead reply / customer correspondence

Canonical file: `docs/standards/VINTERRO_MAIL_CANONICAL_TEMPLATE.html`  
Git blob SHA: `bd33182edf16e8b97f6a3f3b448ac4833edd132e`

- Replace only `{{BODY_HTML}}` and `{{COMPLIANCE_HTML}}`.
- Preserve 680px max-width white bordered card, #f5f5f3 outer background, #e8e8e5 border, 32px 16px outer padding, 42px 46px 18px header, left-aligned 16px/1.75 body, two #e31b23 dividers and exact Vinterro footer.
- The compliance slot is conditional: test/cold outreach may need a localized test/opt-out line; ordinary active-lead replies omit it unless actually required.
- The source template itself uses Vinterro Digital branding, info@vinterro.digital and vinterro.digital. The Drag&Drop reference in the HTML comment describes the approved visual inspiration only; it is not permission to use Drag&Drop branding.

### Cold first-touch

Canonical file: `docs/standards/VINTERRO_OUTREACH_CANONICAL_TEMPLATE.html`  
Git blob SHA: `716f9fa7b1e11fd292c9801162db551bb3f77113`

Replace only:
- `{{BODY_HTML}}`
- `{{MAILTO_SUBJECT_ENCODED}}`
- `{{CTA_LABEL}}`
- `{{COMPLIANCE_TEXT}}`

The 680px shell, CTA card, opt-out placement, dividers, footer and sender are locked. No first-touch attachment. Do not substitute the warm-reply template or reconstruct either shell from a historical Gmail message.

## Current outreach authorization — schedule v2.1

The current schedule (2026-12-12) is authoritative:
- 08:00 and 20:00 Europe/Istanbul are research/qualification/preview-preparation slots only.
- Every first-touch, follow-up, example/test and reply requires separate explicit user approval for the exact recipient and complete exact message.
- Batch/campaign/slot approval, `@MailAgent`, `/agent`, `/auto`, `/all`, “devam” and “sıradaki” do not authorize sending.
- `bana örnek gönder` means prepare and show the complete preview only. No test send to `ercansaral@gmail.com` without separate explicit approval for that exact test recipient and exact complete message.
- No BCC. Do not restart the Vinterro One executor without explicit user authorization.
- Inbound replies are read/classified/drafted but never sent without explicit approval; preserve the exact original Gmail thread and source message ID.

## Atomic first-touch claim contract

Read-only inspection of the live Supabase project confirmed these functions exist:
- `public.vinterro_prepare_first_touch(...)`
- `public.vinterro_finalize_first_touch_sent(...)`
- `public.vinterro_mark_first_touch_ambiguous(...)`
- `public.vinterro_release_first_touch_after_no_send(...)`

The prepare function requires account identity and checks:
- current independent identity-review status;
- current provider/channel safety;
- sender domain authentication;
- historical Gmail SENT recipient/domain evidence;
- historical business aliases/subject evidence;
- existing claims and ambiguous attempts;
- account-level identity conflicts.

It returns `allowed=true` and a single-use `send_attempt_token` only when its checks pass. A successful token is required immediately before an approved first-touch send. After SENT, finalize with the actual Gmail message/thread IDs. An ambiguous provider result must be locked and reconciled against Gmail SENT/thread evidence before any retry.

Security evidence:
- `public.vinterro_outreach_account_claims` has row-level security enabled.
- The four atomic RPCs are executable by `service_role` and `postgres`; do not call them from client code, expose a service-role key or bypass the authorized server-side runtime.
- No claim/prepare/finalize/ambiguous/release function was invoked during this refresh.

## Live first-touch gate snapshot — 2026-12-12

Read-only state query returned:
- `outreach_first_touch_review_status = REVIEW_REQUIRED` — **BLOCK**
- `outreach_platform_channel_safety_verified = false` — **BLOCK**
- `mail_domain_authentication_gate = PASS` — this does not override the other blockers
- legacy `outreach_first_touch_release_gate = BLOCKED` — retired display field, not the authorization source

The current atomic prepare function independently enforces the first three checks. No first-touch send is permitted while identity review is not CLEARED or provider/channel safety is false.

### Existing claim and Gmail evidence requiring reconciliation

Read-only aggregate counts from `public.vinterro_outreach_account_claims`:
- 8 claims: `blocked / ambiguous_needs_gmail_reconcile`
- 2 claims: `blocked / failure`
- 14 claims: `blocked / not_attempted`
- 112 claims: `claimed / not_attempted`
- 1 claim: `claimed / reconciled_no_send`
- 80 claims: `sent / not_attempted`
- 1,774 claims: `sent / sent`
- 1 claim: `sent / sent_accepted`
- 10 claims: `sent / sent_accepted_qa_failed`

Do not infer that every claim status is a successful delivery. In particular, the eight ambiguous attempts must be reconciled against Gmail SENT/thread evidence before any retry or release.

The internal Gmail SENT evidence table contained 3,868 rows, but its latest recorded `sent_at` was 2026-10-10. The account-claim table's latest `updated_at` was 2026-11-04. These internal snapshots are not proof of complete current mailbox history; a current Gmail INBOX/SENT reconciliation is still required.

## Gmail connector verification — 2026-12-12

The exact Vinterro Gmail link resolved to:
- mailbox: `info@vinterro.digital`
- profile: Vinterro Digital
- connector link: `link_6a95a5436f8c819195a0758b1edb6822`
- recorded OAuth scopes include `gmail.modify`, `userinfo.email`, `userinfo.profile` and `openid`.

Observed tests:
- `get_profile`: **PASS**
- `list_labels` (INBOX/SENT): **FAIL** — Gmail API returned “Failed to list labels”
- `search_email_ids` for `in:sent newer_than:7d`: **FAIL**
- `search_email_ids` for `in:inbox newer_than:7d`: **FAIL**
- `search_emails` for recent SENT and INBOX: **FAIL**
- message/thread body read: **NOT RUN**
- draft operation: **NOT RUN**
- send: **NOT RUN**

Therefore profile identity is verified, but mailbox read/search capability is not. Do not use the Drag&Drop link, infer Vinterro SENT/INBOX history, claim dedupe PASS, or send. The current Vinterro MailAgent is **PROVIDER_BLOCKED** until Gmail label/search/full-thread read is restored and verified.

## Current completion state

The source refresh and live policy inspection are complete. Runtime behavioral execution and independent MailQA remain NOT RUN. The mail agent is not promoted to `TASK_VERIFIED` or `PRODUCTION_VERIFIED`.

The correct current outcome for any attempted Vinterro first-touch is **BLOCKED** because:
1. independent identity review is not CLEARED;
2. provider/channel safety is false;
3. Gmail label/search operations fail;
4. the eight ambiguous claims remain unresolved;
5. exact current Gmail INBOX/SENT dedupe cannot be completed.

No test message, draft, CRM change, account claim or send was performed.

## Primary sources

- Vinterro — [Mail Agent Standard v2.7](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_MAIL_AGENT.md)
- Vinterro — [Outreach Schedule v2.1](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_OUTREACH_SCHEDULE.md)
- Vinterro — [Warm mail canonical template](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_MAIL_CANONICAL_TEMPLATE.html)
- Vinterro — [Cold outreach canonical template](https://github.com/saralercan/ercan/blob/codex/context-efficiency-20261212/docs/standards/VINTERRO_OUTREACH_CANONICAL_TEMPLATE.html)
- Google — [Create and send email messages](https://developers.google.com/workspace/gmail/api/guides/sending)
- Google — [Manage threads](https://developers.google.com/workspace/gmail/api/guides/threads)
- Google — [Search and filter messages](https://developers.google.com/workspace/gmail/api/guides/filtering)
- Google — [Resolve Gmail API errors](https://developers.google.com/workspace/gmail/api/guides/handle-errors)
- Google — [Gmail API quotas](https://developers.google.com/workspace/gmail/api/guides/quotas)
- Google — [Gmail Message resource](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.messages)
- IETF — [RFC 5322: Internet Message Format](https://www.rfc-editor.org/rfc/rfc5322)
