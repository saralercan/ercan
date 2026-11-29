import test from "node:test";
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { createSupabaseAgentQueuePort, LIVE_AGENT_QUEUE_CONTRACT } from "./supabase-agent-queue-adapter.mjs";

const runId = "a1234567-1234-4123-8123-123456789abc";
const workerId = "pilot-worker";
const outputText = "synthetic reviewer result";

function signedPayload(pair, overrides = {}) {
  const base = {
    runId, workerId, provider: "openai-api", model: "test-model",
    requestId: "resp_synthetic_123", inputTokens: 4, outputTokens: 2,
    outputText, ...overrides,
  };
  const evidence = {
    runId: base.runId, workerId: base.workerId, requestId: base.requestId,
    outputSha256: createHash("sha256").update(base.outputText, "utf8").digest("hex"),
    provider: base.provider, model: base.model,
    inputTokens: base.inputTokens, outputTokens: base.outputTokens,
  };
  const payload = ["vinterro-receipt-v2", evidence.runId, evidence.workerId,
    evidence.requestId, evidence.outputSha256, evidence.provider, evidence.model,
    evidence.inputTokens, evidence.outputTokens];
  const signature = sign(null, Buffer.from(JSON.stringify(payload)), pair.privateKey).toString("base64url");
  return { ...base, evidence, signature };
}

function fakeClient(responses = {}) {
  const calls = [];
  return {
    calls,
    client: {
      rpc: async (name, args) => {
        calls.push({ name, args });
        const response = responses[name];
        if (typeof response === "function") return response(args);
        return response ?? { data: null, error: null };
      },
    },
  };
}

test("heartbeat maps to the exact service-role worker heartbeat contract", async () => {
  const { client, calls } = fakeClient({
    [LIVE_AGENT_QUEUE_CONTRACT.heartbeat.rpc]: { data: "2026-11-29T12:00:00.000Z", error: null },
  });
  const queue = createSupabaseAgentQueuePort({ serviceRoleClient: client, workerId });
  assert.equal(await queue("heartbeat", { workerId }), "2026-11-29T12:00:00.000Z");
  assert.deepEqual(calls, [{
    name: "vinterro_agent_worker_heartbeat",
    args: { p_worker_id: workerId },
  }]);
});

test("claim maps exact run and worker IDs and preserves NULL as not-claimable", async () => {
  const { client, calls } = fakeClient({
    [LIVE_AGENT_QUEUE_CONTRACT.claim.rpc]: ({ p_run_id }) => ({ data: p_run_id, error: null }),
  });
  const queue = createSupabaseAgentQueuePort({ serviceRoleClient: client, workerId });
  assert.equal(await queue("claim", { runId, workerId }), runId);
  assert.deepEqual(calls[0], {
    name: "vinterro_agent_claim_authorized_run",
    args: { p_run_id: runId, p_worker_id: workerId },
  });

  const empty = fakeClient({
    [LIVE_AGENT_QUEUE_CONTRACT.claim.rpc]: { data: null, error: null },
  });
  const emptyQueue = createSupabaseAgentQueuePort({ serviceRoleClient: empty.client, workerId });
  assert.equal(await emptyQueue("claim", { runId, workerId }), null);
});

test("claim rejects a mismatched returned run without invoking any provider", async () => {
  const { client } = fakeClient({
    [LIVE_AGENT_QUEUE_CONTRACT.claim.rpc]: { data: "b1234567-1234-4123-8123-123456789abc", error: null },
  });
  const queue = createSupabaseAgentQueuePort({ serviceRoleClient: client, workerId });
  await assert.rejects(queue("claim", { runId, workerId }), /claim_mismatch/);
});

test("fail uses only the existing allowlisted terminal error codes", async () => {
  const { client, calls } = fakeClient({
    [LIVE_AGENT_QUEUE_CONTRACT.fail.rpc]: { data: true, error: null },
  });
  const queue = createSupabaseAgentQueuePort({ serviceRoleClient: client, workerId });
  assert.equal(await queue.failClaimedRun({ runId, errorCode: "provider_response_invalid" }), true);
  assert.deepEqual(calls[0], {
    name: "vinterro_agent_fail_claimed_run",
    args: { p_run_id: runId, p_worker_id: workerId, p_error_code: "provider_response_invalid" },
  });
  await assert.rejects(queue.failClaimedRun({ runId, errorCode: "retry" }), /invalid_worker_error/);
  assert.equal(calls.length, 1);
});

test("signed submission is disabled until the reviewed V2 migration is applied", async () => {
  const { client, calls } = fakeClient();
  const queue = createSupabaseAgentQueuePort({ serviceRoleClient: client, workerId });
  await assert.rejects(queue("submitReceipt", signedPayload(generateKeyPairSync("ed25519"))), /signed_submit_not_enabled/);
  assert.deepEqual(calls, []);
});

test("signed submission verifies V2 evidence and calls only the proposed signed RPC", async () => {
  const pair = generateKeyPairSync("ed25519");
  const payload = signedPayload(pair);
  const { client, calls } = fakeClient({
    [LIVE_AGENT_QUEUE_CONTRACT.signedSubmit.rpc]: ({ p_run_id }) => ({
      data: {
        ok: true, run_id: p_run_id, status: "under_review",
        independent_supervision_required: true, idempotent_replay: false,
      },
      error: null,
    }),
  });
  const queue = createSupabaseAgentQueuePort({
    serviceRoleClient: client, workerId, publicKey: pair.publicKey, signedSubmitEnabled: true,
  });
  const result = await queue("submitReceipt", payload);
  assert.equal(result.status, "under_review");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].name, "vinterro_agent_submit_signed_provider_result");
  assert.equal(calls[0].args.p_output_text, outputText);
  assert.equal(calls[0].args.p_output_sha256, payload.evidence.outputSha256);
  assert.equal(calls[0].args.p_evidence_signature, payload.signature);
  assert.equal(Object.hasOwn(calls[0].args, "p_public_key"), false);
});

test("tampered output, accounting or signature is rejected before Supabase RPC", async () => {
  const pair = generateKeyPairSync("ed25519");
  const { client, calls } = fakeClient();
  const queue = createSupabaseAgentQueuePort({
    serviceRoleClient: client, workerId, publicKey: pair.publicKey, signedSubmitEnabled: true,
  });
  const original = signedPayload(pair);
  await assert.rejects(queue("submitReceipt", { ...original, outputText: "changed" }), /invalid_signed_evidence/);
  await assert.rejects(queue("submitReceipt", { ...original, outputTokens: 99 }), /invalid_signed_evidence/);
  await assert.rejects(queue("submitReceipt", { ...original, signature: "A".repeat(86) }), /invalid_signed_evidence/);
  assert.deepEqual(calls, []);
});

test("Supabase errors are sanitized and the unsigned legacy submit RPC is never used", async () => {
  const pair = generateKeyPairSync("ed25519");
  const { client, calls } = fakeClient({
    [LIVE_AGENT_QUEUE_CONTRACT.signedSubmit.rpc]: {
      data: null, error: { message: "sensitive database detail" },
    },
  });
  const queue = createSupabaseAgentQueuePort({
    serviceRoleClient: client, workerId, publicKey: pair.publicKey, signedSubmitEnabled: true,
  });
  await assert.rejects(queue("submitReceipt", signedPayload(pair)), error =>
    error.message === "signed_provider_submit_failed" && !error.message.includes("sensitive"));
  assert.equal(calls[0].name, "vinterro_agent_submit_signed_provider_result");
  assert.equal(calls.some(call => call.name === "vinterro_agent_submit_provider_result"), false);
});

test("proposed signed-submit SQL is service-role-only, digest-bound and metadata-only in the receipt table", async () => {
  const { readFile } = await import("node:fs/promises");
  const sql = (await readFile(
    new URL("../../supabase/vinterro-agent-execution-signed-submit-v2-20261129.sql", import.meta.url),
    "utf8",
  )).replace(/--.*$/gm, "");
  assert.match(sql, /create\s+or\s+replace\s+function\s+public\.vinterro_agent_submit_signed_provider_result/i);
  assert.match(sql, /security\s+definer/i);
  assert.match(sql, /coalesce\(\s*auth\.jwt\(\)\s*->>\s*'role'\s*,\s*''\s*\)\s*<>\s*'service_role'/i);
  assert.match(sql, /extensions\.digest\(pg_catalog\.convert_to\(p_output_text,\s*'UTF8'\),\s*'sha256'\)/i);
  assert.match(sql, /for\s+update\s+of\s+r\s+skip\s+locked/i);
  assert.match(sql, /signature_version,\s*output_sha256,\s*evidence_signature/i);
  assert.match(sql, /'provider_output_awaiting_independent_review'/i);
  assert.match(sql, /revoke\s+all\s+on\s+function[\s\S]*from\s+public,\s*anon,\s*authenticated/i);
  assert.match(sql, /grant\s+execute\s+on\s+function[\s\S]*to\s+service_role/i);
  const receiptInsert = sql.match(/insert\s+into\s+vinterro_internal\.agent_execution_receipts\s*\(([\s\S]*?)\)\s*values/i)?.[1] ?? "";
  assert.ok(receiptInsert);
  assert.doesNotMatch(receiptInsert, /text|output_text/i);
});
