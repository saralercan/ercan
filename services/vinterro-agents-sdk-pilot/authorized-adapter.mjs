import { createHash, createPublicKey } from "node:crypto";
import { verifySignedEvidence, verifySignedEvidenceV2 } from "./signed-evidence.mjs";
// Explicit, pre-authorized single-run adapter. No queue scan or release bypass.
// The caller must provide authenticated backend RPC and a separately approved
// provider implementation. A receipt means under_review, never completed.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function assertExecutionConfig({ runId, workerId, queue, rpc, provider, releaseApproved }) {
  if (releaseApproved !== true) throw Error("release_gate_closed");
  if (queue !== undefined && rpc !== undefined) throw Error("invalid_config");
  const queueCall = queue ?? rpc; // rpc is retained only as a legacy injected test dispatcher.
  if (typeof runId !== "string" || typeof workerId !== "string" ||
      !UUID.test(runId) || !/^[a-z0-9_.-]{3,128}$/i.test(workerId) ||
      typeof queueCall !== "function" || typeof provider !== "function") throw Error("invalid_config");
}

export async function executeAuthorized({runId, workerId, queue, rpc, provider, releaseApproved=false}) {
  const queueCall = queue ?? rpc;
  assertExecutionConfig({runId, workerId, queue, rpc, provider, releaseApproved});
  // These are injected port operations, not guessed Supabase RPC names.
  await queueCall("heartbeat", {workerId});
  const claimed = await queueCall("claim", {runId, workerId});
  if (claimed === null) return {status:"not_claimable",execution_verified:false};
  if (claimed !== runId) throw Error("claim_mismatch");
  // No retry after an ambiguous provider/receipt response. The operator must
  // reconcile the claimed run against the immutable receipt before any retry.
  const p = await provider({runId,workerId});
  if (p?.provider !== "openai-api" || typeof p.model !== "string" || p.model.trim().length < 2 ||
      typeof p.requestId !== "string" || p.requestId.trim().length < 3 ||
      !Number.isSafeInteger(p.inputTokens) || p.inputTokens < 0 ||
      !Number.isSafeInteger(p.outputTokens) || p.outputTokens < 0 ||
      !Number.isSafeInteger(p.inputTokens+p.outputTokens) || p.inputTokens+p.outputTokens <= 0 ||
      typeof p.text !== "string" || !p.text.trim() || p.text.length>16000) throw Error("invalid_provider_evidence");
  const receipt = await queueCall("submitReceipt", {
    runId,
    workerId,
    provider: p.provider,
    model: p.model,
    requestId: p.requestId,
    inputTokens: p.inputTokens,
    outputTokens: p.outputTokens,
    // The signed-submit RPC stores text on the run for independent review;
    // the immutable receipt row stores only the digest and signature metadata.
    outputText: p.text,
    evidence: p.evidence ?? null,
    signature: p.signature ?? null,
  });
  if (receipt?.ok !== true || receipt.run_id !== runId || receipt.status !== "under_review" ||
      receipt.independent_supervision_required !== true) throw Error("receipt_unverified");
  return {status:"under_review",execution_verified:false,receipt_recorded:true};
}

// Reserve the full per-run allowance before heartbeat or claim. This prevents
// a budget denial from leaving a queue item claimed. Reservations are deliberately
// not refunded when heartbeat/claim is unavailable or ambiguous; reconcile first.
export async function executeBudgeted({reserve, maxInputTokens, maxOutputTokens, provider, ...options}) {
  if (typeof reserve !== "function" || typeof provider !== "function" ||
      !Number.isSafeInteger(maxInputTokens) || maxInputTokens <= 0 ||
      !Number.isSafeInteger(maxOutputTokens) || maxOutputTokens <= 0 ||
      !Number.isSafeInteger(maxInputTokens + maxOutputTokens)) throw Error("invalid_budget");

  // Fail closed before touching the budget ledger.
  assertExecutionConfig({...options, provider, releaseApproved:options.releaseApproved});

  const limits = {runId:options.runId,workerId:options.workerId,maxInputTokens,maxOutputTokens};
  const grant = await reserve({...limits});
  if (grant?.approved !== true || grant.runId !== limits.runId ||
      grant.workerId !== limits.workerId || grant.maxInputTokens !== maxInputTokens ||
      grant.maxOutputTokens !== maxOutputTokens) throw Error("budget_denied");

  return executeAuthorized({...options, provider: async () => {
    const result = await provider({...limits});
    if (!Number.isSafeInteger(result?.inputTokens) || result.inputTokens < 0 ||
        result.inputTokens > maxInputTokens ||
        !Number.isSafeInteger(result?.outputTokens) || result.outputTokens < 0 ||
        result.outputTokens > maxOutputTokens ||
        !Number.isSafeInteger(result.inputTokens + result.outputTokens))
      throw Error("budget_exceeded");
    return result;
  }});
}

// Opt-in signed path: verify trusted evidence before submitting any receipt.
export async function executeSignedBudgeted({publicKey, provider, ...options}) {
  if (!publicKey || typeof provider !== "function") throw Error("invalid_signature_config");
  return executeBudgeted({...options, provider: async limits => {
    const result = await provider({...limits});
    if (typeof result?.text !== "string" || !verifySignedEvidence({
      evidence: result.evidence, signature: result.signature, publicKey,
      expected: {runId:limits.runId, workerId:limits.workerId, requestId:result.requestId,
        outputSha256:createHash("sha256").update(result.text, "utf8").digest("hex")}
    })) throw Error("invalid_signed_evidence");
    return result;
  }});
}

// V2 is an explicit isolated path; legacy callers are not silently migrated.
export async function executeSignedBudgetedV2({publicKey, provider, ...options}) {
  if (!publicKey || typeof provider !== "function") throw Error("invalid_signature_config");
  // Reject invalid trust configuration before budget reservation, heartbeat or claim.
  try {
    publicKey = publicKey?.type === "public" ? publicKey : createPublicKey(publicKey);
    if (publicKey.asymmetricKeyType !== "ed25519") throw Error("wrong_key_type");
  } catch { throw Error("invalid_signature_config"); }
  return executeBudgeted({...options, provider: async limits => {
    const raw = await provider({...limits});
    // Snapshot provider fields once: verification and receipt must use identical values.
    const result = Object.freeze({
      provider:raw?.provider, model:raw?.model, requestId:raw?.requestId,
      inputTokens:raw?.inputTokens, outputTokens:raw?.outputTokens, text:raw?.text,
      evidence:raw?.evidence, signature:raw?.signature
    });
    if (typeof result?.text !== "string" || !verifySignedEvidenceV2({
      evidence: result.evidence, signature: result.signature, publicKey,
      expected: {runId:limits.runId, workerId:limits.workerId, requestId:result.requestId,
        outputSha256:createHash("sha256").update(result.text, "utf8").digest("hex"),
        provider:result.provider, model:result.model,
        inputTokens:result.inputTokens, outputTokens:result.outputTokens}
    })) throw Error("invalid_signed_evidence");
    return result;
  }});
}
