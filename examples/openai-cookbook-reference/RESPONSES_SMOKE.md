# Single-request Responses API smoke reference

The existing multi-agent pilot must not use its final response ID to represent aggregate usage from several requests in a single-run receipt. This reference keeps the HTTP request ID (x-request-id), response ID and per-request token counts separate. No automatic retry, tools, background requests or storage request. Output capped at 512 tokens, not a monetary limit. Tests inject synthetic responses and do not prove live execution.

In an authorized isolated environment, install the audited, pinned OpenAI Python SDK, configure OPENAI_API_KEY and OPENAI_MODEL via secret store, and set VINTERRO_SDK_ALLOW_PAID_SMOKE=true for the explicit manual command: python responses_provider.py --synthetic-smoke. This can incur API charges. Do not add secrets to Git or CI. Never run against live queue data. The output is candidate evidence only, not a signed or independently verified receipt. Existing database receipt format and authorization must be verified before any live integration.

Sources: https://developers.openai.com/api/reference/resources/responses/methods/create and https://developers.openai.com/api/reference/overview
