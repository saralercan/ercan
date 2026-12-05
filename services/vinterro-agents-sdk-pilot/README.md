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

## v3.3 outbound staging heartbeat (review-only)

The bridge worker is an outbound-only process. It does not expose an HTTP listener, does not open a database connection, and does not execute tasks or send messages. When `VINTERRO_LIFECYCLE_BRIDGE_ENABLED` is not exactly `true`, it remains idle and makes no network request.

When deliberately enabled in the isolated staging environment it sends an HMAC-SHA256 authenticated heartbeat to the pinned Render QA HTTPS hostname. The Render gateway writes only worker liveness/nonce metadata into its own private isolated PostgreSQL database and returns a signed receipt. PostgreSQL is never exposed to Railway or the public internet. Requests are timestamp-bound, nonce-protected, bounded to 1 KiB and accepted only in `review-only` mode. The worker verifies the signed response and rejects redirects or other origins.

Required staging secrets/configuration:
- `VINTERRO_LIFECYCLE_BRIDGE_ENABLED=false` (default; must remain false until both sides have reviewed config)
- `VINTERRO_RENDER_GATEWAY_URL=https://draganddrop-support-pg-qa-q3pm.onrender.com`
- `VINTERRO_BRIDGE_HMAC_KEY` (64 hex characters, shared only between the Render QA gateway and Railway staging worker)
- `VINTERRO_WORKER_ID=vinterro-sdk-staging`

No key is stored in Git. The Railway service remains on its existing staging environment. Enabling the worker requires a separate reviewed staging change; this commit by itself does not deploy anything.
