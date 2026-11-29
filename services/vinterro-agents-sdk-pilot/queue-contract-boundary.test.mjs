import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const executor = await readFile(new URL("./authorized-adapter.mjs", import.meta.url), "utf8");
const queueAdapter = await readFile(new URL("./supabase-agent-queue-adapter.mjs", import.meta.url), "utf8");
const receiptSql = await readFile(new URL("../../supabase/vinterro-agent-execution-receipt-gate-20261009.sql", import.meta.url), "utf8");
const signedReceiptSql = await readFile(new URL("../../supabase/vinterro-agent-execution-receipt-signature-v2-20261129.sql", import.meta.url), "utf8");
const signedSubmitSql = await readFile(new URL("../../supabase/vinterro-agent-execution-signed-submit-v2-20261129.sql", import.meta.url), "utf8");
const outreachClaimSql = await readFile(new URL("../../supabase/outreach-first-touch-prepare-transaction-lock.sql", import.meta.url), "utf8");

test("executor uses injected queue port operations, not guessed Supabase worker RPCs", () => {
  for (const operation of ["heartbeat", "claim", "submitReceipt"]) {
    assert.ok(executor.includes(`queueCall("${operation}"`), `missing queue port operation: ${operation}`);
  }
  for (const guessed of [
    "vinterro_agent_worker_heartbeat",
    "vinterro_agent_claim_authorized_run",
    "vinterro_agent_submit_provider_result",
    "vinterro_prepare_first_touch",
  ]) assert.equal(executor.includes(guessed), false, `must not hardcode ${guessed}`);
});

test("live queue adapter maps only the catalog-verified worker RPCs and the V2 proposal", () => {
  for (const rpc of [
    "vinterro_agent_worker_heartbeat",
    "vinterro_agent_claim_authorized_run",
    "vinterro_agent_fail_claimed_run",
    "vinterro_agent_submit_signed_provider_result",
  ]) assert.ok(queueAdapter.includes(rpc), `missing exact worker RPC ${rpc}`);
  assert.match(queueAdapter, /signedSubmitEnabled\s*=\s*false/);
  assert.match(queueAdapter, /case "fail"/);
  assert.doesNotMatch(queueAdapter, /vinterro_agent_submit_provider_result/);
});

test("receipt lookup remains a checked-in agent contract; Outreach claim is unrelated", () => {
  assert.match(receiptSql, /create or replace function public\.vinterro_has_agent_execution_receipt/i);
  assert.match(signedReceiptSql, /create or replace function public\.vinterro_has_agent_execution_receipt/i);
  assert.match(outreachClaimSql, /create or replace function public\.vinterro_prepare_first_touch/i);
  assert.doesNotMatch(`${receiptSql}\n${signedReceiptSql}`, /create\s+(?:or replace\s+)?function\s+public\.vinterro_agent_.*(?:heartbeat|claim|fail)/i);
});

test("provider text is sent only to the signed-submit run transition; receipt row stores proof metadata", () => {
  const start = executor.indexOf('queueCall("submitReceipt"');
  assert.notEqual(start, -1);
  const section = executor.slice(start, executor.indexOf("\n  });", start));
  assert.match(section, /outputText:\s*p\.text/);
  assert.match(section, /evidence:\s*p\.evidence/);
  assert.match(section, /signature:\s*p\.signature/);
  const insert = signedSubmitSql.match(/insert\s+into\s+vinterro_internal\.agent_execution_receipts\s*\(([\s\S]*?)\)\s*values/i)?.[1] ?? "";
  assert.ok(insert);
  assert.doesNotMatch(insert, /text|output_text/i);
  assert.match(signedSubmitSql, /'text',\s*p_output_text/i);
});
