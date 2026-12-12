# Drag&Drop MailAgent — Verified Learning Snapshot

Date: 2026-12-12  
Live runtime version: 1.2.0  
State: **SOURCE CURRENT**; behavioral tests and independent MailQA **NOT RUN**.

## Persisted learning

The live control plane contains 3 verified learning events and 14 enabled authority sources for Drag&Drop Mail Ajanı.

1. **Gmail API search semantics, alias coverage and pagination.** Gmail API search does not expand account aliases and is not thread-wide. Search known addresses/domains explicitly, exhaust every `nextPageToken`, and inspect complete matching threads. Date literals are interpreted at midnight Pacific time; use Unix-second boundaries for precise non-Pacific windows. `messages.list` and `threads.list` are discovery, not full conversation evidence.
2. **Same-thread reply integrity.** Gmail replies require the target `threadId`, matching Subject, and RFC-compliant `In-Reply-To` and `References`. RFC 5322 is current and obsoletes RFC 2822. Use the actual inbound message ID as `reply_message_id`, prefer authoritative Reply-To, and verify the returned thread ID.
3. **Send failure, retry and delivery verification.** Distinguish malformed, auth, permission/quota, rate/concurrency and transient server failures. Retry only bounded transient/rate errors. Per-user limits are shared across API, Gmail web and SMTP. A 200 response alone is not sufficient proof of send. Reconcile ambiguous sends against SENT and the original thread; verify raw MIME From, empty BCC and thread evidence.

## Guardrails

- Every outbound Drag&Drop first-touch, follow-up, test and reply requires exact single-use user approval for the recipient and complete message.
- No Gmail Drafts, Trash or Spam access; no draft actions; no blind retries.
- Source refresh is not behavioral verification. Runtime tests and independent QA remain pending.

## Sources

- [Gmail API search/filter](https://developers.google.com/workspace/gmail/api/guides/filtering)
- [Gmail API list messages](https://developers.google.com/workspace/gmail/api/guides/list-messages)
- [Gmail API threads](https://developers.google.com/workspace/gmail/api/guides/threads)
- [Gmail API send](https://developers.google.com/workspace/gmail/api/guides/sending)
- [Gmail API errors](https://developers.google.com/workspace/gmail/api/guides/handle-errors)
- [Gmail API quotas](https://developers.google.com/workspace/gmail/api/guides/quotas)
- [RFC 5322](https://www.rfc-editor.org/rfc/rfc5322)
