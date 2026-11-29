# Supabase worker contract inventory (read-only, 2026-11-29)

This inventory was captured from the connected `vinterro-kesif` Supabase project's PostgreSQL catalog and table metadata. Only schema/function metadata and privilege checks were read. No queue rows, worker credential rows, Vault values, or provider secrets were read. No RPC was invoked and no migration was applied.

## Verified existing RPCs

| Operation | RPC | Arguments | Return | Execution privilege |
|---|---|---|---|---|
| Heartbeat | `vinterro_agent_worker_heartbeat` | `p_worker_id text` | `timestamptz` | service_role only |
| Atomic exact-run claim | `vinterro_agent_claim_authorized_run` | `p_run_id uuid, p_worker_id text` | `uuid or null` | service_role only |
| Fail claimed run | `vinterro_agent_fail_claimed_run` | `p_run_id uuid, p_worker_id text, p_error_code text` | `boolean` | service_role only |
| Read immutable receipt | `vinterro_agent_read_immutable_receipt` | `p_run_id uuid` | `jsonb` | service_role only |
| Legacy provider submit | `vinterro_agent_submit_provider_result` | run/worker/provider/model/request/tokens/output text | `jsonb` | service_role only |

### Claim contract

The claim function accepts one explicit run ID, requires a registered active worker with `agent.execute` and a heartbeat within three minutes, requires an owner-requested fresh run with MFA AAL2 and `read`/`research` scope, and uses `FOR UPDATE SKIP LOCKED`. A non-claimable run returns null. It is not a queue-scan API.

### Fail contract

The fail function only transitions a matching `running` run owned by the same worker to `error`. Its accepted error codes are `provider_unavailable`, `provider_response_invalid`, `backend_unavailable`, and `job_failed`; it sets `completed_at`. It is terminal failure, not a retry/requeue API. Ambiguous provider or receipt outcomes must not be auto-failed or retried.

### Receipt contract and V2 compatibility

The live `vinterro_internal.agent_execution_receipts` table has a primary key on `run_id`, a restrictive FK to `public.ercan_os_runs`, RLS enabled, and only service_role INSERT/SELECT privileges (anon/authenticated INSERT are false). The connected schema currently exposes only the legacy receipt columns; V2 columns `signature_version`, `output_sha256`, and `evidence_signature` are not present.

The existing `vinterro_agent_submit_provider_result` RPC inserts an unsigned receipt and stores provider output text on `ercan_os_runs.output`. It is not compatible with the proposed V2 receipt gate, which requires signature version 2. The pilot must not call this legacy submit RPC.

The live `vinterro_agent_read_immutable_receipt` currently returns legacy metadata only; it does not expose signature version, digest, or signature because those columns are not present in the live schema. The first V2 migration proposal also redefines that read RPC to return only the signed proof metadata (never output text). The isolated adapter's `reconcileReceipt` operation requires the caller's expected V2 evidence, verifies the returned Ed25519 signature with the protected public key, and reports `retryAllowed: false` even when no row is found. It never retries a provider call.

The new `vinterro_agent_submit_signed_provider_result` RPC in `supabase/vinterro-agent-execution-signed-submit-v2-20261129.sql` is a proposal that depends on the V2 receipt-column migration. It verifies the output digest, checks the claimed run and fresh worker, inserts only metadata/digest/signature into the immutable receipt table, and stores reviewable text only on the run row. It is service_role-only and includes an idempotent same-evidence replay path.

The queue adapter keeps signed submission disabled by default. Enable it only after both SQL proposals are independently reviewed and applied through an authorized change process.

## Security boundary

- All privileged worker RPCs are service_role-only and reject ordinary authenticated/anon callers.
- The worker token authorization check is `vinterro_internal.sales_worker_authorized(p_worker_id)`.
- The adapter never calls the Vault token-returning function; no secret value was retrieved.
- No live heartbeat, claim, fail, submit, receipt insert, or status transition was performed.
- No Vinterro One health-tracking automation, live service, or production queue was changed.
