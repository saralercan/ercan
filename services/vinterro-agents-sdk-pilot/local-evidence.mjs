import { open, link, unlink } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID, createHash } from "node:crypto";
import { verifySignedEvidenceV2 } from "./signed-evidence.mjs";

// Caller supplies a private, existing local directory and trusted public key.
// No live RPC, provider calls, or output text persistence.
export async function archiveEvidence({directory, evidence, signature, publicKey, expected}) {
  const fields = ["runId","workerId","requestId","outputSha256","provider","model","inputTokens","outputTokens"];
  const snapshot = Object.fromEntries(fields.map(k=>[k,evidence?.[k]]));
  if (!verifySignedEvidenceV2({evidence:snapshot,signature,publicKey,expected}))
    throw Error("invalid_signed_evidence");
  const name = createHash("sha256").update(snapshot.runId).digest("hex");
  const target = join(directory,name+".json");
  const temporary = join(directory,"."+randomUUID()+".tmp");
  const file = await open(temporary,"wx",0o600);
  try {
    try {
      await file.writeFile(JSON.stringify({version:2,evidence:snapshot,signature})+"\n");
      await file.sync();
    } finally { await file.close(); }
    // Atomic no-replace publication; duplicate run IDs fail closed.
    await link(temporary,target);
    const dir = await open(directory,"r");
    try { await dir.sync(); } finally { await dir.close(); }
    return {archived:true};
  } finally { await unlink(temporary); }
}
