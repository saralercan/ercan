# Agents SDK pilot (not production)

This isolated pilot checks a real OpenAI Agents SDK coordinator-to-reviewer handoff using synthetic data. It does not read or write the live queue, call external business tools, send email, or mark a production task complete.

## Verification
- Node.js 22+.
- Run `npm install --package-lock-only --ignore-scripts` and review/commit the generated lockfile before CI or deployment.
- Run `npm ci --ignore-scripts`, then `npm test`. These tests use mock SDK responses and are not evidence of live execution.
- In an authorized cloud environment, configure OPENAI_API_KEY via the secret store, OPENAI_MODEL to a model available to the account, and VINTERRO_SDK_ALLOW_PAID_SMOKE=true. Run `npm run smoke` manually. This can incur OpenAI API charges. Do not put secrets in git.
- A successful smoke is only evidence of a synthetic handoff. Provider quota, available model, runtime compatibility, trace evidence and costs must be independently verified.

## Integration gate
Only after the live smoke passes: inspect the existing authorized claim/fail/receipt contracts, implement a tenant-scoped adapter, add approved read-only tools with idempotency and budget guards, validate signed execution receipts, and test against an isolated queue. Preserve existing production workers. Do not run live queued jobs or enable side-effect tools without review. No deployment or paid infrastructure is enabled by this PR.


## Queue contract boundary (2026-11-29)
The execution orchestrator uses an injected queue port with internal operations `heartbeat`, `claim`, and `submitReceipt`; these are **not** Supabase RPC names. The checked-in SQL defines the immutable execution-receipt table and service-role-only `vinterro_has_agent_execution_receipt(p_run_id)` lookup. The repository does not define Agents worker heartbeat, atomic-claim, or fail/retry RPCs. The similarly named `vinterro_prepare_first_touch` is an outreach email lock and must not be reused for agent execution.

Do not connect a production Supabase queue adapter until the exact worker RPC/table contract is supplied and independently reviewed. The receipt port receives only identifiers, token accounting, V2 evidence and signature—not provider output text. No fail/retry behavior is inferred. The old `rpc` option is retained only as a legacy test-dispatcher alias; real integrations must use the explicit `queue` port.
