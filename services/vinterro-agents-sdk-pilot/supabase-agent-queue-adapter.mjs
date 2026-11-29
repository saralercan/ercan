// Adapter for the exact worker RPC contracts read from the connected
// Vinterro Supabase catalog on 2026-11-29. Never call these from tests against
// production. Signed submission remains disabled until both reviewed SQL
// migrations are applied by an authorized operator.
import { createPublicKey, createHash } from "node:crypto";
import { verifySignedEvidenceV2 } from "./signed-evidence.mjs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const WORKER_ID = /^[a-z0-9_.-]{3,128}$/i;
const FAIL_CODES = new Set([
  "provider_unavailable",
  "provider_response_invalid",
  "backend_unavailable",
  "job_failed",
]);

export const LIVE_AGENT_QUEUE_CONTRACT = Object.freeze({
  heartbeat: Object.freeze({
    rpc: "vinterro_agent_worker_heartbeat",
    args: Object.freeze(["p_worker_id"]),
    result: "timestamptz",
    security: "service_role_only",
  }),
  claim: Object.freeze({
    rpc: "vinterro_agent_claim_authorized_run",
    args: Object.freeze(["p_run_id", "p_worker_id"]),
    result: "uuid_or_null",
    security: "service_role_only",
  }),
  fail: Object.freeze({
    rpc: "vinterro_agent_fail_claimed_run",
    args: Object.freeze(["p_run_id", "p_worker_id", "p_error_code"]),
    result: "boolean",
    security: "service_role_only",
  }),
  readReceipt: Object.freeze({
    rpc: "vinterro_agent_read_immutable_receipt",
    args: Object.freeze(["p_run_id"]),
    result: "signed_receipt_or_null",
    security: "service_role_only",
    migrationRequired: true,
  }),
  signedSubmit: Object.freeze({
    rpc: "vinterro_agent_submit_signed_provider_result",
    args: Object.freeze([
      "p_run_id", "p_worker_id", "p_provider", "p_model",
      "p_provider_request_id", "p_input_tokens", "p_output_tokens",
      "p_output_text", "p_output_sha256", "p_evidence_signature",
    ]),
    result: "under_review_receipt",
    security: "service_role_only",
    migrationRequired: true,
  }),
});

function assertRunId(runId) {
  if (typeof runId !== "string" || !UUID.test(runId)) throw new Error("invalid_run_id");
}

function assertWorker(payload, configuredWorkerId) {
  if (payload?.workerId !== configuredWorkerId) throw new Error("worker_identity_mismatch");
}

function normalizePublicKey(publicKey) {
  try {
    const key = publicKey?.type === "public" ? publicKey : createPublicKey(publicKey);
    if (key.asymmetricKeyType !== "ed25519") throw new Error("wrong_key_type");
    return key;
  } catch {
    throw new Error("invalid_signature_config");
  }
}

export function createSupabaseAgentQueuePort({
  serviceRoleClient,
  workerId,
  publicKey,
  signedSubmitEnabled = false,
} = {}) {
  if (!serviceRoleClient || typeof serviceRoleClient.rpc !== "function")
    throw new Error("invalid_supabase_client");
  if (typeof workerId !== "string" || !WORKER_ID.test(workerId))
    throw new Error("invalid_worker_id");

  const trustedKey = signedSubmitEnabled === true ? normalizePublicKey(publicKey) : null;

  async function rpc(name, args, safeError) {
    let response;
    try {
      response = await serviceRoleClient.rpc(name, args);
    } catch {
      throw new Error(safeError);
    }
    if (!response || response.error) throw new Error(safeError);
    return response.data;
  }

  async function heartbeat(payload) {
    assertWorker(payload, workerId);
    const data = await rpc(
      LIVE_AGENT_QUEUE_CONTRACT.heartbeat.rpc,
      { p_worker_id: workerId },
      "worker_heartbeat_failed",
    );
    if (typeof data !== "string" || !Number.isFinite(Date.parse(data)))
      throw new Error("invalid_heartbeat_response");
    return data;
  }

  async function claim(payload) {
    assertRunId(payload?.runId);
    assertWorker(payload, workerId);
    const data = await rpc(
      LIVE_AGENT_QUEUE_CONTRACT.claim.rpc,
      { p_run_id: payload.runId, p_worker_id: workerId },
      "worker_claim_failed",
    );
    if (data === null) return null;
    if (data !== payload.runId) throw new Error("claim_mismatch");
    return data;
  }

  async function submitReceipt(payload) {
    if (signedSubmitEnabled !== true)
      throw new Error("signed_submit_not_enabled");
    assertRunId(payload?.runId);
    assertWorker(payload, workerId);

    const outputText = payload?.outputText;
    const totalTokens = payload?.inputTokens + payload?.outputTokens;
    if (payload?.provider !== "openai-api" ||
        typeof payload.model !== "string" || payload.model.trim().length < 2 ||
        typeof payload.requestId !== "string" || payload.requestId.trim().length < 3 ||
        !Number.isSafeInteger(payload.inputTokens) || payload.inputTokens < 0 ||
        !Number.isSafeInteger(payload.outputTokens) || payload.outputTokens < 0 ||
        !Number.isSafeInteger(totalTokens) || totalTokens <= 0 ||
        typeof outputText !== "string" || !outputText.trim() || outputText.length > 16000)
      throw new Error("invalid_signed_provider_result");

    const outputSha256 = createHash("sha256").update(outputText, "utf8").digest("hex");
    const expected = {
      runId: payload.runId,
      workerId,
      requestId: payload.requestId,
      outputSha256,
      provider: payload.provider,
      model: payload.model,
      inputTokens: payload.inputTokens,
      outputTokens: payload.outputTokens,
    };
    if (!verifySignedEvidenceV2({
      evidence: payload.evidence,
      signature: payload.signature,
      publicKey: trustedKey,
      expected,
    })) throw new Error("invalid_signed_evidence");

    const data = await rpc(
      LIVE_AGENT_QUEUE_CONTRACT.signedSubmit.rpc,
      {
        p_run_id: payload.runId,
        p_worker_id: workerId,
        p_provider: payload.provider,
        p_model: payload.model,
        p_provider_request_id: payload.requestId,
        p_input_tokens: payload.inputTokens,
        p_output_tokens: payload.outputTokens,
        p_output_text: outputText,
        p_output_sha256: outputSha256,
        p_evidence_signature: payload.signature,
      },
      "signed_provider_submit_failed",
    );

    if (!data || data.ok !== true || data.run_id !== payload.runId ||
        data.status !== "under_review" || data.independent_supervision_required !== true)
      throw new Error("signed_receipt_unverified");
    return data;
  }

  async function reconcileReceipt(payload) {
    if (signedSubmitEnabled !== true)
      throw new Error("signed_read_not_enabled");
    assertRunId(payload?.runId);
    assertWorker(payload, workerId);

    const source = payload?.expectedEvidence;
    const expected = source && Object.freeze({
      runId: source.runId,
      workerId: source.workerId,
      requestId: source.requestId,
      outputSha256: source.outputSha256,
      provider: source.provider,
      model: source.model,
      inputTokens: source.inputTokens,
      outputTokens: source.outputTokens,
    });
    const expectedSignature = payload?.expectedSignature;
    if (!expected || expected.runId !== payload.runId || expected.workerId !== workerId ||
        !verifySignedEvidenceV2({
          evidence: expected,
          signature: expectedSignature,
          publicKey: trustedKey,
          expected,
        })) throw new Error("invalid_expected_signed_evidence");

    const data = await rpc(
      LIVE_AGENT_QUEUE_CONTRACT.readReceipt.rpc,
      { p_run_id: payload.runId },
      "receipt_read_failed",
    );
    if (data === null)
      return { receiptFound: false, verified: false, retryAllowed: false };
    if (!data || typeof data !== "object" || Array.isArray(data) ||
        data.signature_version !== 2 ||
        data.run_id !== payload.runId ||
        data.worker_id !== workerId ||
        data.provider !== "openai-api" ||
        typeof data.model !== "string" || data.model.trim().length < 2 ||
        typeof data.provider_request_id !== "string" || data.provider_request_id.trim().length < 3 ||
        !Number.isSafeInteger(data.input_tokens) || data.input_tokens < 0 ||
        !Number.isSafeInteger(data.output_tokens) || data.output_tokens < 0 ||
        !Number.isSafeInteger(data.input_tokens + data.output_tokens) ||
        data.input_tokens + data.output_tokens <= 0 ||
        typeof data.output_sha256 !== "string" || !/^[a-f0-9]{64}$/.test(data.output_sha256) ||
        typeof data.evidence_signature !== "string" ||
        !/^[A-Za-z0-9_-]{86}$/.test(data.evidence_signature))
      throw new Error("invalid_signed_receipt_response");

    const evidence = Object.freeze({
      runId: data.run_id,
      workerId: data.worker_id,
      requestId: data.provider_request_id,
      outputSha256: data.output_sha256,
      provider: data.provider,
      model: data.model,
      inputTokens: data.input_tokens,
      outputTokens: data.output_tokens,
    });
    if (!verifySignedEvidenceV2({
      evidence,
      signature: data.evidence_signature,
      publicKey: trustedKey,
      expected: evidence,
    })) throw new Error("invalid_signed_receipt_signature");

    const fields = Object.keys(expected);
    if (fields.some(field => evidence[field] !== expected[field]) ||
        data.evidence_signature !== expectedSignature)
      throw new Error("receipt_conflict");

    return {
      receiptFound: true,
      verified: true,
      retryAllowed: false,
      evidence,
      signature: data.evidence_signature,
    };
  }

  async function failClaimedRun({ runId, errorCode }) {
    assertRunId(runId);
    if (!FAIL_CODES.has(errorCode)) throw new Error("invalid_worker_error");
    const data = await rpc(
      LIVE_AGENT_QUEUE_CONTRACT.fail.rpc,
      { p_run_id: runId, p_worker_id: workerId, p_error_code: errorCode },
      "worker_fail_failed",
    );
    if (typeof data !== "boolean") throw new Error("invalid_worker_fail_response");
    return data;
  }

  const queue = async (operation, payload = {}) => {
    switch (operation) {
      case "heartbeat": return heartbeat(payload);
      case "claim": return claim(payload);
      case "submitReceipt": return submitReceipt(payload);
      case "reconcileReceipt": return reconcileReceipt(payload);
      case "fail": return failClaimedRun(payload);
      default: throw new Error("unsupported_queue_operation");
    }
  };

  Object.defineProperties(queue, {
    failClaimedRun: { value: failClaimedRun, enumerable: true },
    reconcileReceipt: { value: reconcileReceipt, enumerable: true },
    contract: { value: LIVE_AGENT_QUEUE_CONTRACT, enumerable: true },
  });
  return Object.freeze(queue);
}
