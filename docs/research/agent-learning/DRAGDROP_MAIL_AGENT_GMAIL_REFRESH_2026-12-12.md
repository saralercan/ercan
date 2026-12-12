# Drag&Drop Mail Ajanı — Gmail API Expertise Refresh

Date: 2026-12-12  
Runtime identity: `Drag&Drop Mail Ajanı` / `mail_agent`  
Live runtime version: `1.2.0`  
Project scope: Drag&Drop / `info@draganddrop.tr`  
Learning refresh: **SOURCE VERIFIED**  
Runtime behavior / independent QA: **NOT RUN**

## Scope and evidence

This refresh updates Gmail API retrieval, search, thread integrity and failure handling. It does not replace the current Drag&Drop mail standard or grant new send permissions.

Read and reconciled:
- `docs/standards/DRAGDROP_MAIL_AGENT.md` v1.5 (2026-12-10)
- `.agents/skills/dragdrop-mail-agent/SKILL.md`
- `projects/dragdrop/AGENTS.md`
- `docs/evals/DRAGDROP_MAIL_AGENT_REGRESSION.md`
- `docs/standards/DRAGDROP_REPLY_CANONICAL_TEMPLATE.html`
- `.agents/skills/email-delivery-qa/SKILL.md`

The live connected Gmail profile check returned `info@draganddrop.tr`. A read-only label check confirmed the INBOX and SENT system labels are available. No message content was read; no draft, send, archive, label mutation or other mailbox write was performed.

## Verified Gmail API knowledge

### 1. Search and coverage

- `messages.list` and `threads.list` accept the Gmail query parameter `q` and support most, but not all, Gmail UI search syntax.
- Gmail API search does **not** perform Gmail UI alias expansion and does **not** perform thread-wide search. Search known exact addresses, aliases and domains explicitly; then inspect the complete matching thread.
- Gmail API date literals in `q` are interpreted at midnight Pacific time. For exact local-day or non-Pacific date windows, use Unix-second boundaries.
- List methods are discovery operations. `messages.list` returns message IDs and thread IDs, not complete message bodies. `threads.list` returns thread IDs; use `threads.get` to retrieve the conversation messages.
- Follow every `nextPageToken` until it is absent. A partial page set or partial thread read is not a complete mailbox audit.

### 2. Same-thread replies

- Gmail requires the target `threadId` on the message being added to a thread, matching Subject headers, and RFC-compliant `In-Reply-To` and `References` headers.
- RFC 5322 is the current Internet Message Format standard and explicitly obsoletes RFC 2822. RFC 5322 defines how reply `In-Reply-To` identifies the parent message and how `References` carries the conversation chain.
- Use the actual inbound Gmail message ID through the connector's `reply_message_id` path. Resolve the original `Reply-To` address when present; do not infer a recipient from a display name or unrelated thread.
- Read the full thread before preparing the reply and verify the returned thread ID after an approved send.

### 3. Errors, quotas and post-send truth

- Interpret the Gmail API error reason, not just the HTTP status. Common classes include malformed request (400), invalid/expired credentials (401), permission/quota conditions (403), missing resource (404), rate/concurrency or per-user sending limits (429), and server failures (5xx).
- Use bounded exponential backoff for confirmed retryable rate-limit/server errors. Do not repeat invalid requests or permission failures unchanged.
- Per-user sending limits are shared across Gmail API, Gmail web and SMTP clients. High concurrency from multiple clients can also cause per-user 429 responses.
- Google documents that a 200 response alone is not sufficient proof that an email was successfully sent in quota edge cases.
- Drag&Drop completion remains stricter: reconcile ambiguous outcomes against SENT and the original thread; verify raw MIME `From: Drag&Drop <info@draganddrop.tr>`, empty BCC and the expected thread ID. SENT acceptance is not proof of inbox delivery or reading.

## Project rules preserved

- Only `info@draganddrop.tr`; never switch to Vinterro Digital or a personal mailbox.
- For mail review, inspect INBOX and SENT only. Drafts, Trash and Spam are out of scope.
- Check requests, `/mail`, `/agent`, `/auto`, `/all`, “devam” and “sıradaki” do not authorize sending.
- One brand and one exact message per approval cycle. Approval is explicit, recipient-specific and single-use.
- Warm replies use `DRAGDROP_REPLY_CANONICAL_TEMPLATE.html`; cold first-touch uses `DRAGDROP_OUTREACH_CANONICAL_TEMPLATE.html`.
- Never auto-send an example to `ercansaral@gmail.com`; that exact test message also requires explicit approval.
- No BCC, no blind retry, no personal signature, no draft-based evidence.
- Independent MailQA remains mandatory for material send/render work.

## Persisted learning

Three verified learning events were recorded in `public.ercan_os_agent_learning_events`:
1. `gmail_search_and_coverage`
2. `same_thread_reply_integrity`
3. `gmail_send_failure_and_delivery_verification`

Six new official/standards sources were added to the agent source registry; the existing Gmail sending and error-handling sources were re-verified. Live expertise health now reports 14 enabled authority sources, 3 verified learning events and `CURRENT` freshness (72-hour refresh interval).

## Evaluation

Added regression cases:
- DD-MAIL-033 — API alias/thread search limitations
- DD-MAIL-034 — local date-window timezone correctness
- DD-MAIL-035 — list results vs complete messages/threads and pagination
- DD-MAIL-036 — current reply-header and thread contract
- DD-MAIL-037 — API acceptance vs post-send verification

**These cases are added but have not been executed against the Codex/Vinterro runtime.** The live Gmail connector profile/label checks are PASS; agent behavioral execution and independent MailQA remain NOT RUN. The agent is not promoted to TASK_VERIFIED or PRODUCTION_VERIFIED by this source refresh.
 
## Sources

- Google — [List Gmail messages](https://developers.google.com/workspace/gmail/api/guides/list-messages)
- Google — [Search and filter messages](https://developers.google.com/workspace/gmail/api/guides/filtering) (last updated 2026-09-10)
- Google — [Manage threads](https://developers.google.com/workspace/gmail/api/guides/threads) (last updated 2026-06-03)
- Google — [REST Resource: users.messages](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.messages)
- Google — [Create and send email messages](https://developers.google.com/workspace/gmail/api/guides/sending)
- Google — [Resolve errors](https://developers.google.com/workspace/gmail/api/guides/handle-errors) (last updated 2026-09-15)
- Google — [Gmail API quotas](https://developers.google.com/workspace/gmail/api/guides/quotas)
- IETF — [RFC 5322: Internet Message Format](https://www.rfc-editor.org/rfc/rfc5322)
