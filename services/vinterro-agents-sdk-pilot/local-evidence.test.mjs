import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { generateKeyPairSync, sign } from "node:crypto";
import { archiveEvidence } from "./local-evidence.mjs";

test("signed archive is write-once and rejects tampering", async () => {
  const directory = await mkdtemp(join(tmpdir(),"vinterro-evidence-"));
  try {
    const {publicKey,privateKey}=generateKeyPairSync("ed25519");
    const evidence={runId:"synthetic-run",workerId:"test-worker",requestId:"test-request",
      outputSha256:"a".repeat(64),provider:"openai-api",model:"test-model",inputTokens:2,outputTokens:3};
    const signature=sign(null,Buffer.from(JSON.stringify(["vinterro-receipt-v2",
      ...Object.values(evidence)])),privateKey).toString("base64url");
    const args={directory,evidence,signature,publicKey,expected:{...evidence}};
    await assert.rejects(archiveEvidence({...args,evidence:{...evidence,inputTokens:9}}),/invalid_signed_evidence/);
    assert.deepEqual(await readdir(directory),[]);
    const outcomes=await Promise.allSettled([archiveEvidence(args),archiveEvidence(args)]);
    assert.equal(outcomes.filter(x=>x.status==="fulfilled").length,1);
    assert.equal(outcomes.find(x=>x.status==="rejected").reason.code,"EEXIST");
    const files=await readdir(directory);
    assert.equal(files.length,1);
    assert.deepEqual(JSON.parse(await readFile(join(directory,files[0]),"utf8")),{version:2,evidence,signature});
  } finally { await rm(directory,{recursive:true,force:true}); }
});
