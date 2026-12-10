import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign, createHash } from "node:crypto";
import { executeSignedBudgetedV2 } from "./authorized-adapter.mjs";

test("authentic V2 evidence cannot bypass reserved token limits", async () => {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const runId = "a1234567-1234-4123-8123-123456789abc";
  const workerId = "test-worker";
  for (const [inputTokens, outputTokens] of [[6,3],[5,4]]) {
    const output = "synthetic";
    const evidence = {runId, workerId, requestId:"test-response",
      outputSha256:createHash("sha256").update(output).digest("hex"),
      provider:"openai-api", model:"test-model", inputTokens, outputTokens};
    const signature = sign(null, Buffer.from(JSON.stringify(["vinterro-receipt-v2",
      runId,workerId,evidence.requestId,evidence.outputSha256,evidence.provider,
      evidence.model,inputTokens,outputTokens])),privateKey).toString("base64url");
    let submissions = 0;
    let providerCalls = 0;
    await assert.rejects(() => executeSignedBudgetedV2({
      runId,workerId,publicKey,releaseApproved:true,maxInputTokens:5,maxOutputTokens:3,
      reserve:async limits=>({...limits,approved:true}),
      provider:async()=>{providerCalls++;return {...evidence,text:output,evidence,signature};},
      rpc:async name=>{if(name.includes("submit")) submissions++;return runId;}
    }), /budget_exceeded/);
    assert.equal(providerCalls,1);
    assert.equal(submissions,0);
  }
});
