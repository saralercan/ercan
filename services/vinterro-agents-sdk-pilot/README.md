# Agents SDK pilot (not production)

This isolated pilot checks an OpenAI Agents SDK coordinator-to-reviewer handoff using synthetic data. It does not scan the live queue, call external business tools, send email, or mark a production task complete.

## Verification
- Node.js 22+.
- `@openai/agents` is pinned to `0.22.0`; use `npm ci --ignore-scripts` to verify the committed lockfile.
- Run `npm test`. These tests use mock SDK responses and are not evidence of provider-backed execution.
- A real synthetic smoke requires an already authorized secret-store configuration, a verified existing API budget and explicit `VINTERRO_SDK_ALLOW_PAID_SMOKE=true`. It may incur provider charges. Never put secrets in git or logs.
- SDK import and Agent/handoff construction checks are not a real provider handoff.

## Supabase integration gate
The live worker contracts were read from Supabase catalog metadata on 2026-11-29 and recorded in [SUPABASE_LIVE_CONTRACT.md](./SUPABASE_LIVE_CONTRACT.md). The isolated adapter maps the exact heartbeat, atomic claim and terminal fail RPCs. It does not call them in tests.

Signed submission remains disabled by default. It requires both reviewed SQL proposals:
1. `supabase/vinterro-agent-execution-receipt-signature-v2-20261129.sql`
2. `supabase/vinterro-agent-execution-signed-submit-v2-20261129.sql`

The proposed signed-submit RPC stores only run/worker/provider/request/token metadata plus digest/signature in the immutable receipt row. It stores output text on `ercan_os_runs.output` for independent review. The legacy unsigned submit RPC is deliberately not used by the pilot. No migration has been applied to the live database.

The existing fail RPC is terminal: it marks a matching claimed run as `error` and sets `completed_at`; it is not a retry/requeue operation. Do not auto-fail ambiguous provider or receipt responses.

No production merge/deploy, live queue operation, Supabase mutation, paid resource, external business action, or Vinterro One health-tracking automation change is authorized by this pilot.
