import test from "node:test";
import assert from "node:assert/strict";
import {
  createReceiptAdapter,
  VERIFIED_RECEIPT_CONTRACT,
  UNVERIFIED_QUEUE_OPERATIONS,
} from "./supabase-receipt-adapter.mjs";

const runId = "a1234567-1234-4123-8123-123456789abc";
const receipt = {
  runId,
  workerId: "pilot-worker",
  provider: "openai-api",
  model: "test-model",
  requestId: "resp_synthetic_123",
  inputTokens: 4,
  outputTokens: 2,
};

function fakeClient({ insertError = null, lookup = true, lookupError = null } = {}) {
  const calls = [];
  const client = {
    rpc: async (name, args) => {
      calls.push({ kind: "rpc", name, args });
      return { data: lookup, error: lookupError };
    },
    schema: name => ({
      from: table => ({
        insert: async row => {
          calls.push({ kind: "insert", schema: name, table, row });
          return { data: null, error: insertError };
        },
      }),
    }),
  };
  return { client, calls };
}

test("receipt adapter uses only the checked-in immutable table and lookup RPC", async () => {
  const { client, calls } = fakeClient();
  const adapter = createReceiptAdapter({ serviceRoleClient: client });

  assert.deepEqual(await adapter.recordReceipt(receipt), { recorded: true });
  assert.equal(await adapter.hasReceipt(runId), true);
  assert.deepEqual(calls, [
    {
      kind: "insert",
      schema: VERIFIED_RECEIPT_CONTRACT.schema,
      table: VERIFIED_RECEIPT_CONTRACT.table,
      row: {
        run_id: runId,
        worker_id: receipt.workerId,
        provider: receipt.provider,
        model: receipt.model,
        provider_request_id: receipt.requestId,
        input_tokens: receipt.inputTokens,
        output_tokens: receipt.outputTokens,
      },
    },
    {
      kind: "rpc",
      name: VERIFIED_RECEIPT_CONTRACT.lookupRpc,
      args: { p_run_id: runId },
    },
  ]);
  assert.deepEqual(Object.keys(adapter).sort(), ["hasReceipt", "recordReceipt"]);
  assert.equal(JSON.stringify(calls).includes("synthetic output text"), false);
});

test("receipt adapter rejects invalid IDs and usage before any database call", async () => {
  const { client, calls } = fakeClient();
  const adapter = createReceiptAdapter({ serviceRoleClient: client });

  await assert.rejects(adapter.hasReceipt("not-a-uuid"), /invalid_run_id/);
  await assert.rejects(adapter.recordReceipt({ ...receipt, inputTokens: -1 }), /invalid_token_usage/);
  await assert.rejects(adapter.recordReceipt({ ...receipt, outputTokens: Number.MAX_SAFE_INTEGER }), /invalid_token_usage/);
  await assert.rejects(adapter.recordReceipt({ ...receipt, provider: "other-provider" }), /invalid_provider/);
  assert.deepEqual(calls, []);
});

test("receipt insert errors fail closed and are never retried or leaked", async () => {
  const { client, calls } = fakeClient({ insertError: { message: "sensitive backend detail" } });
  const adapter = createReceiptAdapter({ serviceRoleClient: client });

  await assert.rejects(adapter.recordReceipt(receipt), error =>
    error.message === "receipt_insert_failed" && !error.message.includes("sensitive"));
  assert.equal(calls.length, 1);
  assert.equal(calls[0].kind, "insert");
});

test("receipt lookup errors and non-boolean responses fail closed", async () => {
  const failed = fakeClient({ lookupError: { message: "private backend detail" } });
  const failedAdapter = createReceiptAdapter({ serviceRoleClient: failed.client });
  await assert.rejects(failedAdapter.hasReceipt(runId), /^Error: receipt_lookup_failed$/);
  assert.equal(failed.calls.length, 1);

  const malformed = fakeClient({ lookup: null });
  const malformedAdapter = createReceiptAdapter({ serviceRoleClient: malformed.client });
  await assert.rejects(malformedAdapter.hasReceipt(runId), /invalid_receipt_response/);
});

test("queue mutation operations remain explicitly unverified", () => {
  assert.deepEqual(UNVERIFIED_QUEUE_OPERATIONS, [
    "worker_heartbeat",
    "atomic_claim",
    "fail_retry",
  ]);
});
