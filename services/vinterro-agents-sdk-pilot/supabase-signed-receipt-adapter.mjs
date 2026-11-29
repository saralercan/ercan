// Stores only cryptographically verified V2 evidence in the existing immutable
// receipt table. The trusted Ed25519 public key must come from protected config,
// never from the provider result or receipt payload. No queue claim/fail calls.
import { createPublicKey } from "node:crypto";
import { verifySignedEvidenceV2 } from "./signed-evidence.mjs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const SIGNED_RECEIPT_CONTRACT = Object.freeze({
  schema: "vinterro_internal",
  table: "agent_execution_receipts",
  lookupRpc: "vinterro_has_agent_execution_receipt",
  signatureVersion: 2,
  requiredColumns: Object.freeze([
    "signature_version",
    "output_sha256",
    "evidence_signature",
  ]),
});

function snapshotAndValidate(input) {
  if (!input || typeof input !== "object") throw new Error("invalid_receipt");
  const evidenceInput = input.evidence;
  const evidence = evidenceInput && typeof evidenceInput === "object"
    ? Object.freeze({
        runId: evidenceInput.runId,
        workerId: evidenceInput.workerId,
        requestId: evidenceInput.requestId,
        outputSha256: evidenceInput.outputSha256,
        provider: evidenceInput.provider,
        model: evidenceInput.model,
        inputTokens: evidenceInput.inputTokens,
        outputTokens: evidenceInput.outputTokens,
      })
    : null;
  const receipt = Object.freeze({
    runId: input.runId,
    workerId: input.workerId,
    provider: input.provider,
    model: input.model,
    requestId: input.requestId,
    inputTokens: input.inputTokens,
    outputTokens: input.outputTokens,
    evidence,
    signature: input.signature,
  });

  if (typeof receipt.runId !== "string" || !UUID.test(receipt.runId))
    throw new Error("invalid_run_id");
  if (typeof receipt.workerId !== "string" || receipt.workerId.trim().length < 3 || receipt.workerId.trim().length > 128)
    throw new Error("invalid_worker_id");
  if (receipt.provider !== "openai-api") throw new Error("invalid_provider");
  if (typeof receipt.model !== "string" || receipt.model.trim().length < 2 || receipt.model.trim().length > 256)
    throw new Error("invalid_model");
  if (typeof receipt.requestId !== "string" || receipt.requestId.trim().length < 3 || receipt.requestId.trim().length > 256)
    throw new Error("invalid_request_id");
  if (!Number.isSafeInteger(receipt.inputTokens) || receipt.inputTokens < 0 ||
      !Number.isSafeInteger(receipt.outputTokens) || receipt.outputTokens < 0 ||
      !Number.isSafeInteger(receipt.inputTokens + receipt.outputTokens) ||
      receipt.inputTokens + receipt.outputTokens <= 0)
    throw new Error("invalid_token_usage");
  return receipt;
}

export function createSignedReceiptAdapter({ serviceRoleClient, publicKey } = {}) {
  if (!serviceRoleClient || typeof serviceRoleClient.rpc !== "function" ||
      typeof serviceRoleClient.schema !== "function")
    throw new Error("invalid_supabase_client");

  let trustedKey;
  try {
    trustedKey = publicKey?.type === "public" ? publicKey : createPublicKey(publicKey);
    if (trustedKey.asymmetricKeyType !== "ed25519") throw new Error("wrong_key_type");
  } catch {
    throw new Error("invalid_signature_config");
  }

  return Object.freeze({
    async hasReceipt(runId) {
      if (typeof runId !== "string" || !UUID.test(runId)) throw new Error("invalid_run_id");
      let response;
      try {
        response = await serviceRoleClient.rpc(
          SIGNED_RECEIPT_CONTRACT.lookupRpc,
          { p_run_id: runId },
        );
      } catch {
        throw new Error("receipt_lookup_failed");
      }
      if (!response || response.error) throw new Error("receipt_lookup_failed");
      if (typeof response.data !== "boolean") throw new Error("invalid_receipt_response");
      return response.data;
    },

    async recordSignedReceipt(input) {
      const receipt = snapshotAndValidate(input);
      const expected = {
        runId: receipt.runId,
        workerId: receipt.workerId,
        requestId: receipt.requestId,
        outputSha256: receipt.evidence?.outputSha256,
        provider: receipt.provider,
        model: receipt.model,
        inputTokens: receipt.inputTokens,
        outputTokens: receipt.outputTokens,
      };
      if (!verifySignedEvidenceV2({
        evidence: receipt.evidence,
        signature: receipt.signature,
        publicKey: trustedKey,
        expected,
      })) throw new Error("invalid_signed_evidence");

      const row = {
        run_id: receipt.runId,
        worker_id: receipt.workerId,
        provider: receipt.provider,
        model: receipt.model,
        provider_request_id: receipt.requestId,
        input_tokens: receipt.inputTokens,
        output_tokens: receipt.outputTokens,
        signature_version: SIGNED_RECEIPT_CONTRACT.signatureVersion,
        output_sha256: receipt.evidence.outputSha256,
        evidence_signature: receipt.signature,
      };
      try {
        const response = await serviceRoleClient
          .schema(SIGNED_RECEIPT_CONTRACT.schema)
          .from(SIGNED_RECEIPT_CONTRACT.table)
          .insert(row);
        if (!response || response.error) throw new Error("insert_failed");
      } catch {
        // One immutable insert only. Reconcile ambiguous results by run_id;
        // never retry a duplicate receipt or refund its budget reservation.
        throw new Error("signed_receipt_insert_failed");
      }
      return { recorded: true, signatureVersion: SIGNED_RECEIPT_CONTRACT.signatureVersion };
    },
  });
}
