import test from "node:test";
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  createSignedReceiptAdapter,
  SIGNED_RECEIPT_CONTRACT,
} from "./supabase-signed-receipt-adapter.mjs";

const runId = "a1234567-1234-4123-8123-123456789abc";
const workerId = "pilot-worker";
const output = "synthetic reviewer result";

function makeSignedReceipt(pair, overrides = {}) {
  const base = {
    runId,
    workerId,
    provider: "openai-api",
    model: "test-model",
    requestId: "resp_synthetic_123",
    inputTokens: 4,
    outputTokens: 2,
    ...overrides,
  };
  const evidence = {
    runId: base.runId,
    workerId: base.workerId,
    requestId: base.requestId,
    outputSha256: createHash("sha256").update(output, "utf8").digest("hex"),
    provider: base.provider,
    model: base.model,
    inputTokens: base.inputTokens,
    outputTokens: base.outputTokens,
  };
  const payload = ["vinterro-receipt-v2", evidence.runId, evidence.workerId,
    evidence.requestId, evidence.outputSha256, evidence.provider, evidence.model,
    evidence.inputTokens, evidence.outputTokens];
  const signature = sign(null, Buffer.from(JSON.stringify(payload)), pair.privateKey).toString("base64url");
  return { ...base, evidence, signature };
}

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

test("only valid V2 evidence is persisted with its immutable receipt", async () => {
  const pair = generateKeyPairSync("ed25519");
  const { client, calls } = fakeClient();
  const adapter = createSignedReceiptAdapter({ serviceRoleClient: client, publicKey: pair.publicKey });
  const receipt = makeSignedReceipt(pair);

  assert.deepEqual(await adapter.recordSignedReceipt(receipt), { recorded: true, signatureVersion: 2 });
  assert.deepEqual(calls, [{
    kind: "insert",
    schema: SIGNED_RECEIPT_CONTRACT.schema,
    table: SIGNED_RECEIPT_CONTRACT.table,
    row: {
      run_id: runId,
      worker_id: workerId,
      provider: "openai-api",
      model: "test-model",
      provider_request_id: "resp_synthetic_123",
      input_tokens: 4,
      output_tokens: 2,
      signature_version: 2,
      output_sha256: receipt.evidence.outputSha256,
      evidence_signature: receipt.signature,
    },
  }]);
  assert.equal(JSON.stringify(calls).includes(output), false);
  assert.deepEqual(Object.keys(adapter).sort(), ["hasReceipt", "recordSignedReceipt"]);
});

test("tampered digest, identity, model, provider or token accounting is rejected before insert", async () => {
  const pair = generateKeyPairSync("ed25519");
  const mutations = [
    r => ({ ...r, evidence: { ...r.evidence, outputSha256: "b".repeat(64) } }),
    r => ({ ...r, runId: "b1234567-1234-4123-8123-123456789abc" }),
    r => ({ ...r, workerId: "other-worker" }),
    r => ({ ...r, requestId: "other-request" }),
    r => ({ ...r, model: "other-model" }),
    r => ({ ...r, provider: "other-provider" }),
    r => ({ ...r, inputTokens: 5 }),
    r => ({ ...r, outputTokens: 3 }),
    r => ({ ...r, signature: "A".repeat(86) }),
  ];
  for (const mutate of mutations) {
    const { client, calls } = fakeClient();
    const adapter = createSignedReceiptAdapter({ serviceRoleClient: client, publicKey: pair.publicKey });
    await assert.rejects(
      adapter.recordSignedReceipt(mutate(makeSignedReceipt(pair))),
      /invalid_signed_evidence|invalid_provider/,
    );
    assert.deepEqual(calls, []);
  }
});

test("malformed receipt and unsafe token accounting fail before database access", async () => {
  const pair = generateKeyPairSync("ed25519");
  const { client, calls } = fakeClient();
  const adapter = createSignedReceiptAdapter({ serviceRoleClient: client, publicKey: pair.publicKey });
  await assert.rejects(adapter.recordSignedReceipt({ ...makeSignedReceipt(pair), runId: "bad" }), /invalid_run_id/);
  await assert.rejects(
    adapter.recordSignedReceipt(makeSignedReceipt(pair, {
      inputTokens: Number.MAX_SAFE_INTEGER,
      outputTokens: 1,
    })),
    /invalid_token_usage/,
  );
  assert.deepEqual(calls, []);
});

test("untrusted or wrong-type public keys fail at construction", () => {
  const { client } = fakeClient();
  assert.throws(() => createSignedReceiptAdapter({ serviceRoleClient: client }), /invalid_signature_config/);
  assert.throws(
    () => createSignedReceiptAdapter({
      serviceRoleClient: client,
      publicKey: generateKeyPairSync("rsa", { modulusLength: 2048 }).publicKey,
    }),
    /invalid_signature_config/,
  );
});

test("lookup fails closed and signed insert is never retried", async () => {
  const pair = generateKeyPairSync("ed25519");
  const failedLookup = fakeClient({ lookupError: { message: "private backend detail" } });
  const lookupAdapter = createSignedReceiptAdapter({
    serviceRoleClient: failedLookup.client,
    publicKey: pair.publicKey,
  });
  await assert.rejects(lookupAdapter.hasReceipt(runId), /^Error: receipt_lookup_failed$/);
  assert.equal(failedLookup.calls.length, 1);

  const failedInsert = fakeClient({ insertError: { message: "sensitive backend detail" } });
  const insertAdapter = createSignedReceiptAdapter({
    serviceRoleClient: failedInsert.client,
    publicKey: pair.publicKey,
  });
  await assert.rejects(insertAdapter.recordSignedReceipt(makeSignedReceipt(pair)), error =>
    error.message === "signed_receipt_insert_failed" && !error.message.includes("sensitive"));
  assert.equal(failedInsert.calls.length, 1);
});

test("proposed migration stores V2 proof and keeps unsigned legacy receipts out of the gate", async () => {
  const sql = await readFile(
    new URL("../../supabase/vinterro-agent-execution-receipt-signature-v2-20261129.sql", import.meta.url),
    "utf8",
  );
  assert.match(sql, /add column if not exists signature_version smallint/i);
  assert.match(sql, /add column if not exists output_sha256 text/i);
  assert.match(sql, /add column if not exists evidence_signature text/i);
  assert.match(sql, /e\.signature_version = 2/i);
  assert.ok(sql.includes("and e.evidence_signature ~ '^[A-Za-z0-9_-]{86}
  assert.ok(sql.includes("and e.output_sha256 ~ '^[a-f0-9]{64}
  assert.match(sql, /join\s+public\.vinterro_sales_worker_credentials/i);
  assert.doesNotMatch(sql, /update\s+public\.ercan_os_runs/i);
  assert.doesNotMatch(sql, /claim|fail_retry|heartbeat/i);
});
"));
  assert.match(sql, /e\.output_sha256 ~ '\^[a-f0-9]\{64\}\$'/i);
  assert.match(sql, /join\s+public\.vinterro_sales_worker_credentials/i);
  assert.doesNotMatch(sql, /update\s+public\.ercan_os_runs/i);
  assert.doesNotMatch(sql, /claim|fail_retry|heartbeat/i);
});
"));
  assert.match(sql, /join\s+public\.vinterro_sales_worker_credentials/i);
  assert.doesNotMatch(sql, /update\s+public\.ercan_os_runs/i);
  assert.doesNotMatch(sql, /claim|fail_retry|heartbeat/i);
});
"));
  assert.match(sql, /e\.output_sha256 ~ '\^[a-f0-9]\{64\}\$'/i);
  assert.match(sql, /join\s+public\.vinterro_sales_worker_credentials/i);
  assert.doesNotMatch(sql, /update\s+public\.ercan_os_runs/i);
  assert.doesNotMatch(sql, /claim|fail_retry|heartbeat/i);
});
