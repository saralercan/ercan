// Read/write only the Supabase receipt contract checked into this repository.
// The checked-in SQL grants service_role INSERT/SELECT on the immutable receipt
// table and exposes a service_role-only boolean lookup RPC. It does not define
// worker-heartbeat, atomic-claim, or fail/retry RPCs; do not invent those calls.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const VERIFIED_RECEIPT_CONTRACT = Object.freeze({
  schema: "vinterro_internal",
  table: "agent_execution_receipts",
  lookupRpc: "vinterro_has_agent_execution_receipt",
  lookupArgs: Object.freeze(["p_run_id"]),
  source: "supabase/vinterro-agent-execution-receipt-gate-20261009.sql",
  role: "service_role",
});

export const UNVERIFIED_QUEUE_OPERATIONS = Object.freeze([
  "worker_heartbeat",
  "atomic_claim",
  "fail_retry",
]);

function validateReceipt({ runId, workerId, provider, model, requestId, inputTokens, outputTokens }) {
  if (typeof runId !== "string" || !UUID.test(runId)) throw new Error("invalid_run_id");
  if (typeof workerId !== "string" || workerId.trim().length < 3 || workerId.trim().length > 128)
    throw new Error("invalid_worker_id");
  if (provider !== "openai-api") throw new Error("invalid_provider");
  if (typeof model !== "string" || model.trim().length < 2 || model.trim().length > 256)
    throw new Error("invalid_model");
  if (typeof requestId !== "string" || requestId.trim().length < 3 || requestId.trim().length > 256)
    throw new Error("invalid_request_id");
  if (!Number.isSafeInteger(inputTokens) || inputTokens < 0 ||
      !Number.isSafeInteger(outputTokens) || outputTokens < 0 ||
      !Number.isSafeInteger(inputTokens + outputTokens) || inputTokens + outputTokens <= 0)
    throw new Error("invalid_token_usage");
}

export function createReceiptAdapter({ serviceRoleClient } = {}) {
  if (!serviceRoleClient || typeof serviceRoleClient.rpc !== "function" ||
      typeof serviceRoleClient.schema !== "function") throw new Error("invalid_supabase_client");

  return Object.freeze({
    async hasReceipt(runId) {
      if (typeof runId !== "string" || !UUID.test(runId)) throw new Error("invalid_run_id");
      let response;
      try {
        response = await serviceRoleClient.rpc(
          VERIFIED_RECEIPT_CONTRACT.lookupRpc,
          { p_run_id: runId },
        );
      } catch {
        throw new Error("receipt_lookup_failed");
      }
      if (!response || response.error) throw new Error("receipt_lookup_failed");
      if (typeof response.data !== "boolean") throw new Error("invalid_receipt_response");
      return response.data;
    },

    async recordReceipt(input) {
      validateReceipt(input ?? {});
      const row = {
        run_id: input.runId,
        worker_id: input.workerId,
        provider: input.provider,
        model: input.model,
        provider_request_id: input.requestId,
        input_tokens: input.inputTokens,
        output_tokens: input.outputTokens,
      };
      try {
        const response = await serviceRoleClient
          .schema(VERIFIED_RECEIPT_CONTRACT.schema)
          .from(VERIFIED_RECEIPT_CONTRACT.table)
          .insert(row);
        if (!response || response.error) throw new Error("insert_failed");
      } catch {
        // No retry: a duplicate or ambiguous insert must be reconciled by run_id.
        throw new Error("receipt_insert_failed");
      }
      return { recorded: true };
    },
  });
}
