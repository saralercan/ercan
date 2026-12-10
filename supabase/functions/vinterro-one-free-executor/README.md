# Vinterro One Free Executor

Source-controlled mirror of the deployed Supabase Edge Function `vinterro-one-free-executor` (version 5 at initial import).

## Safety contract
- Requires a verified owner session; execution requires AAL2.
- Executes only one fresh, explicitly claimed synthetic read-only verification.
- The provider must return exactly `VINTERRO_ONE_QA_OK` plus bounded token usage and a provider response ID.
- Provider evidence is submitted as `under_review`; independent supervision is required before success.
- No queue scans, legacy queue replay, Gmail, Shopify, customer prompts or arbitrary tool execution.
- The claim RPC binds the run to the authenticated owner and current owner-organization memberships atomically; the previous owner-agnostic claim RPC is not used by this function.
- Provider quota errors are not retried automatically.
- Runtime release gate requires `VINTERRO_FREE_RELEASE_APPROVED=yes` and `VINTERRO_AI_UNBILLED_PROJECT_CONFIRMED=yes`.
- Never assume a model's free tier is unbilled; verify the provider account/project before opening the gate.

## Files
- `index.ts`: owner/AAL2 HTTP boundary and release gates.
- `core.mjs`: pure validation and one-shot execution.
- `core.test.mjs`: deterministic Node tests with mocked HTTP; no Supabase/Gemini network calls.

## Verify
Node.js 22+:
```bash
node --check supabase/functions/vinterro-one-free-executor/core.mjs
node --check supabase/functions/vinterro-one-free-executor/core.test.mjs
node --test supabase/functions/vinterro-one-free-executor/core.test.mjs
```
These tests do not verify deployed auth, MFA, Supabase RPCs, provider availability, billing or live worker readiness. The owner-scoped claim migration must be reviewed and applied before deploying the updated Edge Function.

Do not deploy this mirror automatically. Edge Function deployment replaces the live function immediately; compare deployed source and complete independent security review first.
